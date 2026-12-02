/**
 * Báo cáo BHYT mẫu 19 / 20 / 21 / 79a / 80a — WinSoft frmBC_BHYT_19_20_21_79_80_TE.
 * Gọi đúng SP WinSoft dùng (whitelist bên dưới). Đã rà trong docs/parity/schema/s2-sql-modules.sql:
 * các SP chỉ SELECT (biến bảng @Table là bộ nhớ tạm, không ghi CSDL).
 *
 * Ngày truyền dạng dd/MM/yyyy (SP so `convert(date, x, 103)`).
 * Kỳ: theo ngày ra viện (from/to) hoặc theo tháng quyết toán (THANG_QT/NAM_QT, isFor_QT_BHYT = 1).
 */
import sql from 'mssql';
import { ensureReadOnlySp } from './sp-guard.mjs';

/** mẫu → SP + tham số SP khai báo (chỉ truyền tham số SP có). */
export const BHYT_REPORTS = {
  '19': { sp: 'pro_BM19', title: 'Mẫu 19/BHYT — Thống kê vật tư y tế thanh toán BHYT', params: ['frDate', 'toDate', 'THANG_QT', 'NAM_QT', 'isFor_QT_BHYT', 'Round'] },
  '20': {
    sp: 'pro_BM20_3360',
    title: 'Mẫu 20/BHYT — Thống kê thuốc thanh toán BHYT',
    params: ['frDate', 'toDate', 'THANG_QT', 'NAM_QT', 'isFor_QT_BHYT', 'Round', 'isFile_XML', 'isAll_TheBHYT', 'isGroup_KCBBD', 'MaKhoa'],
  },
  '21': { sp: 'pro_BM21_3360', title: 'Mẫu 21/BHYT — Thống kê dịch vụ kỹ thuật thanh toán BHYT', params: ['frDate', 'toDate', 'THANG_QT', 'NAM_QT', 'isFor_QT_BHYT', 'Round'] },
  '79a': { sp: 'pro_BM_79a', title: 'Mẫu 79a-HD — Danh sách người bệnh BHYT KCB ngoại trú (chi tiết)', params: ['frDate', 'toDate', 'Round'], dayOnly: true },
  '79a-qt': { sp: 'pro_BM_79a_QT_BHYT', title: 'Mẫu 79a-HD — Danh sách theo tháng quyết toán', params: ['THANG_QT', 'NAM_QT', 'Round'], qtOnly: true },
  '79a-th': {
    sp: 'pro_BM_79a_QT_BHYT_TH',
    title: 'Mẫu 79a-HD — Tổng hợp chi phí KCB ngoại trú',
    params: ['frDate', 'toDate', 'THANG_QT', 'NAM_QT', 'isFor_QT_BHYT', 'Round'],
  },
  '79a-tt102': {
    sp: 'pro_BM_79aTH_QT_BHYT_TT102_2018',
    title: 'Mẫu 79a CT — TT 102/2018/BTC',
    params: ['frDate', 'toDate', 'THANG_QT', 'NAM_QT', 'isFor_QT_BHYT', 'Round', 'MaKhoa'],
  },
  '80a': { sp: 'pro_BM_80a', title: 'Mẫu 80a-HD — Danh sách người bệnh BHYT KCB nội trú', params: ['frDate', 'toDate'], dayOnly: true },
};

const dmy = (iso) => {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(String(iso || ''));
  return m ? `${m[3]}/${m[2]}/${m[1]}` : null;
};

export async function bhytReport(pool, body = {}) {
  const def = BHYT_REPORTS[String(body.mau || '')];
  if (!def) return { error: `Mẫu báo cáo không hỗ trợ: ${body.mau}` };
  const byQt = body.kind === 'qt' || def.qtOnly;
  if (byQt && def.dayOnly) return { error: 'Mẫu này chỉ xem theo ngày ra viện' };
  const thang = Number(body.thangQt) || 0;
  const nam = Number(body.namQt) || 0;
  if (byQt && (!thang || !nam)) return { error: 'Chọn tháng / năm quyết toán' };
  const fr = dmy(body.from);
  const to = dmy(body.to);
  if (!byQt && (!fr || !to)) return { error: 'Chọn từ ngày – đến ngày' };
  const round = Math.max(0, Math.min(3, Number(body.round) || 0));

  const values = {
    frDate: [sql.Char(10), fr || '01/01/1900'],
    toDate: [sql.Char(10), to || '01/01/1900'],
    THANG_QT: [sql.Int, byQt ? thang : 0],
    NAM_QT: [sql.Int, byQt ? nam : 0],
    isFor_QT_BHYT: [sql.Int, byQt ? 1 : 0],
    Round: [sql.SmallInt, round],
    isFile_XML: [sql.Bit, 0],
    isAll_TheBHYT: [sql.SmallInt, 0],
    isGroup_KCBBD: [sql.Bit, body.groupKcbbd === false ? 0 : 1],
    MaKhoa: [sql.VarChar(3), String(body.maKhoa || '').slice(0, 3)],
  };
  const rq = pool.request();
  for (const p of def.params) rq.input(p, values[p][0], values[p][1]);
  const guard = await ensureReadOnlySp(pool, def.sp, 'bhyt');
  if (!guard.ok) return { error: `Từ chối chạy ${def.sp}: SP ghi dữ liệu WinSoft trên server này (${guard.reasons.slice(0, 3).join('; ')})` };
  const r = await rq.execute(def.sp);
  const sets = r.recordsets || [];
  const rows = sets.find((x) => x?.length) || sets[0] || [];
  const columns = rows.columns ? Object.keys(rows.columns) : Object.keys(rows[0] || {});
  return { mau: body.mau, title: def.title, sp: def.sp, kind: byQt ? 'qt' : 'ngay', columns, rows: [...rows] };
}
