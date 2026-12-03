/**
 * Đối soát HIS mới ↔ WinSoft: lấy số liệu WinSoft đã xuất XML 130 (p_130_xml1/2/3, chỉ đọc) theo khoảng ngày,
 * gom theo MA_LK, chỉ giữ các trường cần để tính lại tiền (không trả họ tên / địa chỉ bệnh nhân).
 * Việc tính lại + so sánh làm ở HIS (packages/bhyt-calc reconcile130.ts) để dùng đúng một bộ quy tắc với thu ngân.
 */
import sql from 'mssql';
import { ensureReadOnlySp } from './sp-guard.mjs';

const KEEP = {
  XML1: ['MA_LK', 'MA_THE_BHYT', 'MA_DKBD', 'MA_DOITUONG_KCB', 'GIAY_CHUYEN_TUYEN', 'MA_LOAI_KCB', 'NGAY_VAO', 'NGAY_RA', 'T_THUOC', 'T_VTYT', 'T_TONGCHI_BV', 'T_TONGCHI_BH', 'T_BHTT', 'T_BNCCT', 'T_BNTT', 'T_NGUONKHAC'],
  XML2: ['MA_LK', 'STT', 'MA_THUOC', 'TEN_THUOC', 'MA_NHOM', 'SO_LUONG', 'DON_GIA', 'TYLE_TT_BH', 'THANH_TIEN_BV', 'THANH_TIEN_BH', 'MUC_HUONG', 'T_BHTT', 'T_BNCCT', 'T_BNTT', 'T_NGUONKHAC'],
  XML3: ['MA_LK', 'STT', 'MA_DICH_VU', 'MA_VAT_TU', 'TEN_DICH_VU', 'TEN_VAT_TU', 'MA_NHOM', 'SO_LUONG', 'DON_GIA_BV', 'DON_GIA_BH', 'TYLE_TT_DV', 'TYLE_TT_BH', 'THANH_TIEN_BV', 'THANH_TIEN_BH', 'MUC_HUONG', 'T_BHTT', 'T_BNCCT', 'T_BNTT', 'T_NGUONKHAC'],
};
const pick = (row, keys) => {
  const o = {};
  for (const k of keys) if (row[k] !== undefined && row[k] !== null && row[k] !== '') o[k] = row[k];
  return o;
};

export async function xml130Range(pool, { from, to }) {
  for (const sp of ['p_130_xml1', 'p_130_xml2', 'p_130_xml3']) {
    const g = await ensureReadOnlySp(pool, sp, 'doi-soat');
    if (!g.ok) return { error: `Từ chối chạy ${sp}: ${g.reasons.slice(0, 2).join('; ')}` };
  }
  const run = async (sp, sendFile) =>
    (
      await pool
        .request()
        .input('frDate', sql.Date, from)
        .input('toDate', sql.Date, to)
        .input('MA_LK', sql.VarChar(2000), '')
        .input('SendFile', sql.Int, sendFile)
        .input('THANG_QT', sql.Int, 0)
        .input('NAM_QT', sql.Int, 0)
        .input('isFor_QT_BHYT', sql.Bit, 0)
        .execute(sp)
    ).recordset || [];
  const byLk = new Map();
  for (const sendFile of [0, 1]) {
    const x1 = await run('p_130_xml1', sendFile);
    const fresh = new Set();
    for (const r of x1) {
      const lk = String(r.MA_LK || '').trim();
      if (!lk || byLk.has(lk)) continue;
      byLk.set(lk, { maLk: lk, sendFile, XML1: [pick(r, KEEP.XML1)], XML2: [], XML3: [] });
      fresh.add(lk);
    }
    if (!fresh.size) continue;
    for (const k of ['XML2', 'XML3']) {
      const rows = await run(`p_130_xml${k.slice(3)}`, sendFile);
      for (const r of rows) {
        const lk = String(r.MA_LK || '').trim();
        if (fresh.has(lk)) byLk.get(lk)[k].push(pick(r, KEEP[k]));
      }
    }
  }
  return { hoSo: [...byLk.values()] };
}
