/**
 * Sync CSDL WinSoft của 1 cơ sở → SQL Server dev (container winsoft-<CSKCB>). Dòng lệnh cho sync-winsoft.cmd.
 * Lõi nằm ở services/legacy-gateway/src/winsoft-sync-core.mjs (giao diện HIS dùng chung qua sync-agent).
 *
 *   node scripts/winsoft-sync.mjs --site 75298 [--db iHIS_VietHuong,iLAB_VietHuong]
 *        [--with-images] [--tables "^Patient"] [--skip-existing] [--skip-modules] [--batch 2000] [--no-nolock]
 *        [--from 2026-10-01 --to 2026-11-30 | --days 7] [--merge]   (lọc theo ngày tiếp nhận; --merge = bổ sung vào bản sao)
 */
import {
  defaultDatabases,
  runSync,
  sourceConfig,
  summarize,
  targetConfig,
} from '../services/legacy-gateway/src/winsoft-sync-core.mjs';

export {
  q,
  typeDecl,
  selectExpr,
  bulkType,
  createTableSql,
} from '../services/legacy-gateway/src/winsoft-sync-core.mjs';

export function parseArgs(argv) {
  const out = { batch: 2000, nolock: true };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    if (a === '--site') out.site = next();
    else if (a === '--db') out.db = next();
    else if (a === '--tables') out.tables = next();
    else if (a === '--batch') out.batch = Number(next()) || 2000;
    else if (a === '--with-images') out.withImages = true;
    else if (a === '--skip-existing') out.skipExisting = true;
    else if (a === '--skip-modules') out.skipModules = true;
    else if (a === '--no-nolock') out.nolock = false;
    else if (a === '--from') out.from = next();
    else if (a === '--to') out.to = next();
    else if (a === '--days') out.days = Number(next());
    else if (a === '--merge') out.mode = 'merge';
  }
  return out;
}

export function sourceEnv(code, key, env = process.env) {
  // Kết nối nhập tay lúc chạy sync-winsoft.cmd (SYNC_SRC_*) được ưu tiên hơn kết nối đã lưu
  const direct = env[`SYNC_SRC_${key}`];
  if (direct != null && direct !== '') return direct;
  const prefixes = code === '75298' ? ['LEGACY_75298_', 'LEGACY_DQ_'] : [`LEGACY_${code}_`];
  for (const p of prefixes) {
    const v = env[`${p}${key}`];
    if (v != null && v !== '') return v;
  }
  return undefined;
}

const log = (...a) => console.log(new Date().toISOString().slice(11, 19), ...a);

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const code = String(opts.site || '').trim();
  if (!/^\d{5}$/.test(code)) {
    console.error('Thiếu --site <mã CSKCB> (75440 | 75298 | 75461 | 75466)');
    process.exit(2);
  }
  const host = sourceEnv(code, 'HOST');
  const user = sourceEnv(code, 'USER');
  const password = sourceEnv(code, 'PASSWORD');
  if (!host || !user || !password) {
    console.error(`Chưa có kết nối WinSoft cho cơ sở ${code}. Chạy .\\cau-hinh-winsoft.cmd trước.`);
    process.exit(2);
  }
  const tgtPassword = process.env.WINSOFT_DEV_SA_PASSWORD;
  if (!tgtPassword) {
    console.error('Thiếu WINSOFT_DEV_SA_PASSWORD (sync-winsoft.cmd tự tạo trong viethuong/.env).');
    process.exit(2);
  }
  const dbs = opts.db
    ? opts.db.split(',').map((x) => x.trim()).filter(Boolean)
    : defaultDatabases(sourceEnv(code, 'DATABASE'), opts.withImages);
  const srcBase = sourceConfig({
    host,
    port: sourceEnv(code, 'PORT'),
    user,
    password,
    encrypt: sourceEnv(code, 'ENCRYPT') === 'true',
  });
  const tgtBase = targetConfig({ host: `winsoft-${code}`, password: tgtPassword });

  log(`=== Sync WinSoft ${code}: ${host} → winsoft-${code} | DB: ${dbs.join(', ')} | nolock=${opts.nolock} ===`);
  const range = opts.from || opts.to ? { kind: 'between', from: opts.from, to: opts.to || opts.from } : opts.days ? { kind: 'lastDays', days: opts.days } : { kind: 'all' };
  const r = await runSync({
    srcBase,
    tgtBase,
    dbs,
    opts: { ...opts, log, range, mode: opts.mode === 'merge' ? 'merge' : 'replace', mainDb: dbs[0] },
  });
  console.log('\n================ TÓM TẮT ================');
  for (const l of summarize(r.results)) console.log(l);
  console.log(`Thời gian: ${(r.ms / 60000).toFixed(1)} phút`);
  console.log(r.ok ? 'SYNC_DONE' : 'SYNC_FAILED');
  process.exit(r.ok ? 0 : 1);
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].replace(/\\/g, '/').split('/').pop())) {
  main().catch((err) => {
    console.error('SYNC_FAILED', err);
    process.exit(1);
  });
}
