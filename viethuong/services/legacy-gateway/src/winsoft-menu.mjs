/**
 * Phân quyền menu như e.Medical (frmStartupMedical_CongTy.CheckMenuHIS):
 *   MenuSecurity(EmployeeCode, MenuCode) — MenuCode = tên nút trên ribbon; tab ribbon chỉ hiện khi có ≥ 1 nút được phép.
 *   Không có dòng nào → "Chưa được phân quyền!".
 * winsoft-menu-map.json: nút → tab, trích từ mã giao diện e.Medical (chỉ tên, không dữ liệu).
 */
import fs from 'node:fs';
import sql from 'mssql';

const MAP = JSON.parse(fs.readFileSync(new URL('./winsoft-menu-map.json', import.meta.url), 'utf8'));
/** Tab WinSoft → id ribbon HIS */
const RIB_TO_HIS = {
  rib_TiepNhan: 'tiep-nhan',
  rib_KhamBenh: 'kham-benh',
  rib_VienPhi: 'vien-phi',
  rib_PTTT: 'pt-tt',
  rib_CanLamSang: 'can-lam-sang',
  rib_XetNghiem: 'xet-nghiem',
  rib_TiemChung: 'tiem-chung',
  rib_VLTL_YHCT: 'yhct-vltl',
  rib_KhamSucKhoe: 'ksk',
  rib_DuocNhaThuoc: 'duoc',
  rib_BaoCao: 'bao-cao',
  rib_BHYT: 'bhyt',
  rib_TienIch: 'tien-ich',
  rib_HSBA: 'hsba',
};

export async function winsoftMenuPages(pool, employeeCode) {
  const r = await pool
    .request()
    .input('e', sql.VarChar(50), String(employeeCode))
    .query('SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; SELECT DISTINCT MenuCode FROM MenuSecurity WHERE EmployeeCode = @e');
  const codes = (r.recordset || []).map((x) => String(x.MenuCode || '').trim()).filter(Boolean);
  const pages = new Set();
  const unknown = [];
  for (const c of codes) {
    const p = MAP.items[c];
    if (p) pages.add(p);
    else unknown.push(c);
  }
  return {
    menuCount: codes.length,
    pages: [...pages],
    ribbon: [...pages].map((p) => RIB_TO_HIS[p]).filter(Boolean),
    /** Tên nút được phép (MenuSecurity.MenuCode) — HIS ẩn từng nút như CheckMenuHIS */
    codes: codes.filter((c) => MAP.items[c]),
    unmapped: unknown.slice(0, 50),
  };
}
