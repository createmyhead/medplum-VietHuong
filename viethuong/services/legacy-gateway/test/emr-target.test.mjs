// node test/emr-target.test.mjs — cấu hình DB HSBA ĐT + lịch đồng bộ (không cần Medplum / SQL Server)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'emr-target-'));
process.env.EMR_TARGET_DIR = dir;
process.env.LEGACY_BRIDGE_SECRET = 'test-secret';
const m = await import('../src/emr-target.mjs');

let pass = 0;
let fail = 0;
async function t(name, fn) {
  try {
    await fn();
    pass++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    fail++;
    console.log(`  ✗ ${name}\n    ${err.message}`);
  }
}

await t('Mặc định: DB HSBA ĐT = Medplum của hệ thống, lịch tắt', () => {
  const pub = m.publicEmrConfig(m.loadEmrConfig());
  assert.equal(pub.target.mode, 'local');
  assert.equal(pub.schedule['75461'].enabled, false);
  assert.equal(pub.schedule['75461'].everyMinutes, 60);
});

await t('Mã hóa / giải mã Client Secret', () => {
  const enc = m.encryptSecret('s3cret-ÁÂ');
  assert.ok(enc.startsWith('v1:'));
  assert.ok(!enc.includes('s3cret'));
  assert.equal(m.decryptSecret(enc), 's3cret-ÁÂ');
  const bad = enc.slice(0, -4) + 'AAAA';
  assert.throws(() => m.decryptSecret(bad));
});

await t('Kiểm tra địa chỉ server: chặn giao thức lạ và user:pass trong URL', () => {
  assert.equal(m.normalizeBaseUrl('https://emr.viethuong.vn/'), 'https://emr.viethuong.vn');
  assert.equal(m.normalizeBaseUrl('ftp://x'), null);
  assert.equal(m.normalizeBaseUrl('http://u:p@x'), null);
  assert.equal(m.normalizeBaseUrl('abc'), null);
});

await t('Lưu server HSBA ĐT riêng: secret không lộ ra trình duyệt, file 0600 không chứa secret thô', () => {
  assert.ok(m.saveTarget({ mode: 'remote', baseUrl: 'http://emr:8103', clientId: 'cid' }, 'a@x').error, 'thiếu secret phải lỗi');
  assert.deepEqual(m.saveTarget({ mode: 'remote', baseUrl: 'http://emr:8103', clientId: 'cid', clientSecret: 'topsecret' }, 'a@x'), { ok: true });
  const pub = m.publicEmrConfig(m.loadEmrConfig());
  assert.equal(pub.target.mode, 'remote');
  assert.equal(pub.target.hasSecret, true);
  assert.ok(!JSON.stringify(pub).includes('topsecret'));
  assert.ok(!JSON.stringify(pub).includes('secretEnc'));
  assert.ok(!fs.readFileSync(path.join(dir, 'emr-target.json'), 'utf8').includes('topsecret'));
});

await t('Sửa server cùng URL + Client ID: để trống secret thì giữ secret cũ; đổi URL thì bắt nhập lại', () => {
  const before = m.loadEmrConfig().target.secretEnc;
  assert.deepEqual(m.saveTarget({ mode: 'remote', baseUrl: 'http://emr:8103/', clientId: 'cid' }, 'a@x'), { ok: true });
  assert.equal(m.loadEmrConfig().target.secretEnc, before);
  assert.ok(m.saveTarget({ mode: 'remote', baseUrl: 'http://emr2:8103', clientId: 'cid' }, 'a@x').error);
  assert.deepEqual(m.saveTarget({ mode: 'local' }, 'a@x'), { ok: true });
  assert.equal(m.loadEmrConfig().target.secretEnc, undefined);
});

await t('Lịch đồng bộ: kiểm tra giới hạn + chỉ trả lịch các cơ sở được xem', () => {
  assert.ok(m.saveSchedule('75461', { enabled: true, everyMinutes: 5, lookbackDays: 2 }).error);
  assert.ok(m.saveSchedule('75461', { enabled: true, everyMinutes: 60, lookbackDays: 0 }).error);
  assert.ok(m.saveSchedule('99999', { enabled: true, everyMinutes: 60, lookbackDays: 2 }).error);
  assert.deepEqual(m.saveSchedule('75461', { enabled: true, everyMinutes: 30, lookbackDays: 3 }, 'a@x'), { ok: true });
  const pub = m.publicEmrConfig(m.loadEmrConfig(), ['75461']);
  assert.deepEqual(Object.keys(pub.schedule), ['75461']);
  assert.equal(pub.schedule['75461'].everyMinutes, 30);
});

await t('Tới hạn: bật lịch, chưa chạy / quá chu kỳ, không đang chạy', () => {
  const now = Date.parse('2026-12-08T03:00:00Z');
  const cfg = {
    target: { mode: 'local' },
    schedule: {
      '75440': { enabled: true, everyMinutes: 60 },
      '75298': { enabled: true, everyMinutes: 60, lastRun: { at: '2026-12-08T02:30:00Z' } },
      '75461': { enabled: true, everyMinutes: 30, lastRun: { at: '2026-12-08T02:30:00Z' } },
      '75466': { enabled: false, everyMinutes: 15 },
    },
  };
  assert.deepEqual(m.dueSites(cfg, now), ['75440', '75461']);
  assert.deepEqual(m.dueSites(cfg, now, new Set(['75440'])), ['75461']);
});

await t('Khoảng ngày quét theo giờ Việt Nam', () => {
  // 18:00 UTC 07/12 = 01:00 08/12 giờ VN
  assert.deepEqual(m.syncWindow(1, new Date('2026-12-07T18:00:00Z')), { from: '2026-12-08', to: '2026-12-08' });
  assert.deepEqual(m.syncWindow(3, new Date('2026-12-07T18:00:00Z')), { from: '2026-12-06', to: '2026-12-08' });
});

await t('Ghi trạng thái lần chạy giữ nguyên cài đặt lịch', () => {
  m.recordRun('75461', { at: 'x', status: 'done', counts: { Encounter: 3 } });
  const s = m.scheduleFor(m.loadEmrConfig(), '75461');
  assert.equal(s.everyMinutes, 30);
  assert.equal(s.lastRun.counts.Encounter, 3);
});

await t('local: emrMedplum dùng client quản trị truyền vào', async () => {
  m.saveTarget({ mode: 'local' }, 'a@x');
  const fake = { tag: 'admin' };
  const r = await m.emrMedplum(async () => ({ medplum: fake }));
  assert.equal(r.medplum, fake);
  assert.match(r.label, /Medplum của hệ thống/);
});

fs.rmSync(dir, { recursive: true, force: true });
console.log(`DB HSBA ĐT: ${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
