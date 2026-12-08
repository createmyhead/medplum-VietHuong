// node test/winsoft-write.test.mjs — đường ghi DB WinSoft + Tiếp đón (giả lập giao dịch, không cần SQL Server)
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ws-write-'));
process.env.EMR_TARGET_DIR = dir;
const w = await import('../src/winsoft-write.mjs');
const td = await import('../src/winsoft-tiep-don.mjs');

let pass = 0;
let fail = 0;
async function t(name, fn) {
  try {
    await fn();
    pass++;
    console.log(`  ✓ ${name}`);
  } catch (err) {
    fail++;
    console.log(`  ✗ ${name}\n    ${err.stack || err.message}`);
  }
}

/** Tham số giả theo mã nguồn WinSoft (eClinicDAL). */
const P = (names, out = []) => [
  ...names.map((n) => ({ name: `@${n}`, type: 'nvarchar', maxLength: 200, isOutput: false })),
  ...out.map((n) => ({ name: `@${n}`, type: 'varchar', maxLength: 25, isOutput: true })),
];
const SP_PARAMS = {
  pro_GetPatientCode: P([], ['vresult']),
  pro_Ins_Patients: P(td.PATIENT_FIELDS),
  pro_Ins_PatientReceive: P(td.RECEIVE_FIELDS, ['vresult']),
  p_PatientReceive_Upd_CCCD: P(['PatientReceiveID', 'CMND', 'CMND_NgayCap', 'CMND_NoiCap']),
  p_PatientReceive_Upd_HinhThuc_KCB_QD130: P(['PatientReceiveID', 'PatientCode', 'MA_LOAI_KCB', 'MA_DOITUONG_KCB']),
};

const DOCKER = { edition: 'Developer Edition (64-bit)', version: 'Microsoft SQL Server 2022 (RTM) ... on Linux (Ubuntu 22.04.4 LTS)' };
const PROD = { edition: 'Standard Edition (64-bit)', version: 'Microsoft SQL Server 2016 (SP2) ... on Windows Server 2016 Standard' };

function fakeCtx({ existing = [], failOn, server = DOCKER } = {}) {
  const log = [];
  return {
    calls: [],
    log,
    async spParams(n) {
      return SP_PARAMS[n] || [];
    },
    serverInfo: server,
    async exec(name, inputs, outputs) {
      log.push({ name, inputs: Object.fromEntries(inputs.map((i) => [i.name, i.value])), outputs: outputs.map((o) => o.name) });
      if (name === failOn) throw new Error(`lỗi giả ở ${name}`);
      if (name === 'pro_GetPatientCode') return { output: { vresult: 'BN000123' } };
      if (name === 'pro_Ins_PatientReceive') return { output: { vresult: 'TN2612080001' } };
      return { output: {} };
    },
    async query(text, params) {
      if (/SERVERPROPERTY/.test(text)) return [server];
      log.push({ query: text, params: Object.fromEntries(Object.entries(params).map(([k, v]) => [k, v[1]])) });
      if (/FROM Patients/.test(text)) return existing.includes(params.c[1]) ? [{ PatientCode: params.c[1] }] : [];
      if (/FROM PatientReceive/.test(text)) return [{ PatientReceiveID: 98765 }];
      return [];
    },
  };
}

const NOW = new Date('2026-12-08T09:30:00+07:00');
const INPUT = {
  patient: { PatientName: 'NGUYEN VAN A', PatientGender: 1, PatientBirthyear: 1980, PatientBirthday: '01/02/1980', PatientAddress: 'Phú Túc', CMND: '075080000001' },
  receive: { DepartmentCode: 'PK01', ObjectCode: 2, PatientType: 1, Reason: 'Ho', MA_LOAI_KCB: '01', MA_DOITUONG_KCB: '1.1' },
};

await t('Chỉ cho ghi bản sao; server thật cần WINSOFT_WRITE_LIVE theo cơ sở', () => {
  assert.deepEqual(w.writeAllowed('75461', true, {}), { ok: true, source: 'copy' });
  assert.equal(w.writeAllowed('75461', false, {}).ok, false);
  assert.match(w.writeAllowed('75461', false, {}).error, /chưa được ghi vào server thật/);
  assert.equal(w.writeAllowed('75461', false, { WINSOFT_WRITE_LIVE: '75298' }).ok, false);
  assert.deepEqual(w.writeAllowed('75461', false, { WINSOFT_WRITE_LIVE: '75298, 75461' }), { ok: true, source: 'live' });
});

await t('callSp: chặn SP ngoài danh sách và tham số lạ; không truyền = giá trị như model WinSoft', async () => {
  const ctx = fakeCtx();
  await assert.rejects(w.callSp(ctx, 'pro_Del_PatientReceive', {}), /không nằm trong danh sách/);
  await assert.rejects(w.callSp(ctx, 'p_PatientReceive_Upd_CCCD', { PatientReceiveID: 1, Hack: 'x' }), /không có tham số @Hack/);
  await w.callSp(ctx, 'p_PatientReceive_Upd_CCCD', { patientreceiveid: 5, CMND: null });
  const last = ctx.log.at(-1);
  assert.deepEqual(last.inputs, { PatientReceiveID: 5, CMND: null, CMND_NgayCap: '', CMND_NoiCap: '' });
  assert.equal(w.winsoftZero({ type: 'int' }), 0);
  assert.equal(w.winsoftZero({ type: 'bit' }), false);
  assert.equal(w.winsoftZero({ type: 'image' }), null);
});

await t('Tham số có mặc định trong đầu SP: không truyền thì để SP dùng mặc định', async () => {
  // Trích đầu SP thật pro_Ins_PatientReceive (bản sao 75298)
  const def = `CREATE procedure [dbo].[pro_Ins_PatientReceive]
(
	@PatientReceiveID numeric(18,0),
	@EThnicID int=-1,
	@CareerCode varchar(10),
	@vresult varchar(25) output,
	--@IDAppointment247 varchar(50)='',
	@CreateDate datetime,
	@ChaMeNCS_Loai smallint =- 1,
	@Amount decimal(18, 2) = 0,
	@CMND nvarchar(25)=''
)
as
begin
	declare @x int = 1
end`;
  assert.deepEqual([...w.parseSpDefaults(def)].sort(), ['amount', 'chamencs_loai', 'cmnd', 'ethnicid']);
  const ctx = {
    calls: [],
    log: [],
    spParams: async () => [
      { name: '@PatientReceiveID', type: 'numeric', isOutput: false },
      { name: '@EThnicID', type: 'int', isOutput: false },
      { name: '@CareerCode', type: 'varchar', isOutput: false },
      { name: '@CMND', type: 'nvarchar', isOutput: false },
    ],
    spDefaults: async () => w.parseSpDefaults(def),
    exec: async (n, inputs) => ((ctx.log = inputs.map((i) => [i.name, i.value])), { output: {} }),
  };
  await w.callSp(ctx, 'pro_Ins_PatientReceive', { PatientReceiveID: 0 });
  assert.deepEqual(ctx.log, [['PatientReceiveID', 0], ['CareerCode', '']]);
});

await t('Kiểu tham số mssql theo sys.types', () => {
  assert.ok(w.sqlType({ type: 'nvarchar', maxLength: 200 }));
  assert.ok(w.sqlType({ type: 'decimal', precision: 18, scale: 0 }));
  assert.ok(w.sqlType({ type: 'varchar', maxLength: -1 }));
  assert.throws(() => w.sqlType({ type: 'geography' }), /chưa hỗ trợ/);
});

await t('Kiểm tra dữ liệu tiếp đón', () => {
  assert.deepEqual(td.validateTiepDon(INPUT, NOW), []);
  const errs = td.validateTiepDon({ patient: { PatientName: '', PatientGender: 3, PatientBirthyear: 2100, Foo: 1 }, receive: { EmployeeCode: 'X' } }, NOW);
  assert.ok(errs.some((e) => /patient.Foo/.test(e)));
  assert.ok(errs.some((e) => /họ tên/.test(e)));
  assert.ok(errs.some((e) => /Giới tính/.test(e)));
  assert.ok(errs.some((e) => /Năm sinh/.test(e)));
  assert.ok(errs.some((e) => /hệ thống điền/.test(e)));
  assert.ok(errs.some((e) => /phòng khám/.test(e)));
});

await t('Tiếp đón BN mới: đúng thứ tự SP như WinSoft, mã BN + mã tiếp nhận do WinSoft sinh', async () => {
  const ctx = fakeCtx();
  const r = await td.tiepDon(ctx, INPUT, { employeeCode: 'NV01', now: NOW });
  assert.deepEqual(
    ctx.log.map((x) => x.name || 'SELECT'),
    ['pro_GetPatientCode', 'pro_Ins_Patients', 'pro_Ins_PatientReceive', 'SELECT', 'p_PatientReceive_Upd_CCCD', 'p_PatientReceive_Upd_HinhThuc_KCB_QD130']
  );
  assert.deepEqual({ ...r, logRef: undefined }, { patientCode: 'BN000123', newPatient: true, referenceCode: 'TN2612080001', patientReceiveId: 98765, logRef: undefined });
  const pat = ctx.log[1].inputs;
  assert.equal(pat.PatientCode, 'BN000123');
  assert.equal(pat.PatientAge, 46);
  assert.equal(pat.PatientBirthday_TheBHYT, '01/02/1980');
  const rec = ctx.log[2].inputs;
  assert.equal(rec.PatientCode, 'BN000123');
  assert.equal(rec.EmployeeCode, 'NV01');
  assert.equal(rec.DepartmentCode, 'PK01');
  assert.equal(rec.Address, 'Phú Túc');
  assert.equal(rec.Status, 0);
  assert.equal(rec.ReferenceCode, '');
  assert.equal(ctx.log[4].inputs.CMND, '075080000001');
  assert.equal(ctx.log[5].inputs.MA_LOAI_KCB, '01');
});

await t('Tiếp đón BN cũ: không sinh mã mới; BN không có trong DB → lỗi', async () => {
  const ctx = fakeCtx({ existing: ['BN000001'] });
  const r = await td.tiepDon(ctx, { ...INPUT, patient: { ...INPUT.patient, PatientCode: 'BN000001' } }, { employeeCode: 'NV01', now: NOW });
  assert.equal(r.newPatient, false);
  assert.ok(!ctx.log.some((x) => x.name === 'pro_GetPatientCode'));
  await assert.rejects(td.tiepDon(fakeCtx(), { ...INPUT, patient: { ...INPUT.patient, PatientCode: 'BN999' } }, { employeeCode: 'NV01', now: NOW }), /Không thấy BN/);
});

await t('Thiếu mã nhân viên WinSoft → không ghi', async () => {
  const ctx = fakeCtx();
  await assert.rejects(td.tiepDon(ctx, INPUT, { now: NOW }), /mã nhân viên WinSoft/);
  assert.equal(ctx.log.length, 0);
});

/** Giao dịch giả cho runWrite. */
function fakePool(state) {
  return {
    transaction: () => ({
      begin: async () => state.push('begin'),
      commit: async () => state.push('commit'),
      rollback: async () => state.push('rollback'),
    }),
    close: async () => state.push('close'),
  };
}

await t('runWrite: commit / chạy thử hoàn tác / lỗi giữa chừng hoàn tác; nhật ký không có dữ liệu BN', async () => {
  for (const [mode, failOn, expect] of [
    ['commit', undefined, ['begin', 'commit', 'close']],
    ['rollback', undefined, ['begin', 'rollback', 'close']],
    ['commit', 'pro_Ins_PatientReceive', ['begin', 'rollback', 'close']],
  ]) {
    const state = [];
    const r = await w.runWrite({
      code: '75461',
      isCopy: true,
      by: 'nv@x',
      op: 'tiep-don',
      mode,
      connect: async () => fakePool(state),
      makeCtx: () => fakeCtx({ failOn }),
      fn: (ctx) => td.tiepDon(ctx, INPUT, { employeeCode: 'NV01', now: NOW }),
    });
    assert.deepEqual(state, expect, `${mode} ${failOn || ''}`);
    assert.equal(r.ok, !failOn);
  }
  const log = fs.readFileSync(path.join(dir, 'winsoft-write.log.jsonl'), 'utf8');
  assert.equal(log.trim().split('\n').length, 3);
  assert.ok(!log.includes('NGUYEN VAN A') && !log.includes('075080000001'));
  assert.match(log, /"sps":\["pro_GetPatientCode","pro_Ins_Patients","pro_Ins_PatientReceive"/);
});

await t('runWrite: server thật chưa bật → 403, không mở kết nối', async () => {
  let opened = false;
  const r = await w.runWrite({ code: '75461', isCopy: false, env: {}, op: 'tiep-don', connect: async () => ((opened = true), fakePool([])), fn: async () => ({}) });
  assert.equal(r.ok, false);
  assert.equal(r.status, 403);
  assert.equal(opened, false);
});

await t('Bản sao: server không phải SQL Server Linux bản Developer (Docker) → dừng, không gọi SP nào', async () => {
  assert.equal(w.copyServerProblem(DOCKER), null);
  assert.match(w.copyServerProblem(PROD), /không giống bản sao/);
  assert.equal(w.copyServerProblem({ ...DOCKER, identityCols: 412 }), null);
  assert.match(w.copyServerProblem({ ...DOCKER, identityCols: 0 }), /không có cột IDENTITY/);
  const state = [];
  let ctxRef;
  const r = await w.runWrite({
    code: '75461',
    isCopy: true,
    op: 'tiep-don',
    connect: async () => fakePool(state),
    makeCtx: () => (ctxRef = fakeCtx({ server: PROD })),
    fn: (ctx) => td.tiepDon(ctx, INPUT, { employeeCode: 'NV01', now: NOW }),
  });
  assert.equal(r.ok, false);
  assert.match(r.error, /không giống bản sao/);
  assert.equal(ctxRef.log.filter((x) => x.name).length, 0);
  assert.deepEqual(state, ['begin', 'rollback', 'close']);
});

await t('Bản sao ở máy khác (Tailscale) phải khai báo rõ host:port', () => {
  assert.deepEqual(w.declaredCopyHosts({ WINSOFT_COPY_HOSTS: '100.76.189.71:14361, Host2:14340' }), ['100.76.189.71:14361', 'host2:14340']);
  assert.deepEqual(w.declaredCopyHosts({}), []);
});

await t('Pool ghi: bỏ readOnlyIntent', () => {
  const c = w.writeConfig({ server: 'h', options: { readOnlyIntent: true, encrypt: false } });
  assert.equal(c.options.readOnlyIntent, false);
  assert.equal(c.options.encrypt, false);
});

fs.rmSync(dir, { recursive: true, force: true });
console.log(`Ghi DB WinSoft: ${pass} đạt, ${fail} lỗi`);
process.exit(fail ? 1 : 0);
