/**
 * Dược — đọc danh mục WinSoft để lập phiếu kho trên HIS mới (chỉ SELECT, READ UNCOMMITTED).
 * Thuốc/VTTH (Items) + NCC, hãng SX, nước SX, ĐVT, đường dùng, cách dùng, nhóm, loại, đơn vị thầu, kho,
 * và các danh mục dùng chung His_* (dân tộc, triệu chứng, lời dặn, địa bàn, CCHN…) — chỉ SELECT.
 */
import sql from 'mssql';

const RU = 'SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; ';

export const DUOC_DM = {
  ncc: { label: 'Nhà cung cấp', q: 'SELECT VendorCode AS code, VendorName AS name, Address AS address, Phone AS phone, VendorTaxNo AS taxNo FROM Vendor ORDER BY VendorName' },
  hsx: { label: 'Hãng sản xuất', q: 'SELECT ProducerCode AS code, ProducerName AS name FROM Producer WHERE ISNULL(Hide,0) = 0 ORDER BY ProducerName' },
  nsx: { label: 'Nước sản xuất', q: 'SELECT CountryCode AS code, CountryName AS name FROM Country ORDER BY CountryName' },
  dvt: { label: 'Đơn vị tính', q: 'SELECT UnitOfMeasureCode AS code, UnitOfMeasureName AS name FROM UnitOfMeasure ORDER BY UnitOfMeasureName' },
  'duong-dung': { label: 'Đường dùng', q: 'SELECT UsageCode AS code, UsageName AS name, BHYT_MaDuongDung AS bhyt FROM Usage ORDER BY STT, UsageName' },
  'cach-dung': { label: 'Cách dùng', q: 'SELECT CAST(RowID AS varchar(20)) AS code, InstructionName AS name FROM Instruction ORDER BY InstructionName' },
  'phan-nhom': { label: 'Phân nhóm', q: 'SELECT GroupCode AS code, GroupName AS name FROM ItemGroup ORDER BY GroupName' },
  'phan-loai': { label: 'Phân loại', q: 'SELECT ItemCategoryCode AS code, ItemCategoryName AS name, GroupCode AS groupCode FROM ItemCategory ORDER BY ItemCategoryName' },
  'don-vi-thau': { label: 'Đơn vị thầu', q: 'SELECT MaDonViThau AS code, TenDonViThau AS name FROM Items_DM_DonViThau WHERE ISNULL(Hide,0) = 0 ORDER BY TenDonViThau' },
  kho: { label: 'Kho', q: 'SELECT RepositoryCode AS code, RepositoryName AS name, RepositoryGroupCode AS groupCode FROM RepositoryCatalog WHERE ISNULL(Hide,0) = 0 ORDER BY RowID' },
  // Toàn bộ thuốc-VTYT (frmDuoc_DMThuoc_VTTH) để nhập vào danh mục Dược HIS mới — trường đặt theo dm_thuoc.
  thuoc: {
    label: 'Thuốc - VTYT',
    q: `SELECT i.ItemCode AS code, i.ItemName AS name, ipk.ActiceName_BYT_XML AS activeIngredient, i.ATCCode AS atcCode,
               i.ItemContent AS content, i.DosageForms AS dosageForm, ISNULL(u.UnitOfMeasureName, i.UnitOfMeasureCode) AS unit,
               i.QUYCACH AS packing, i.SODKGP AS regNo, i.UsageCode AS routeCode, it.GroupCode AS groupCode, i.ItemCategoryCode AS categoryCode,
               p.ProducerName AS producer, c.CountryName AS country, i.VendorCode AS vendorCode, ipk.MaDauThau_PK AS bidCode,
               i.UnitPrice AS unitCost, i.SalesPrice AS sellPrice, i.BHYTPrice AS bhytPrice, i.VAT AS vatPct, i.SafelyQuantity AS minQty,
               CASE WHEN LEN(ISNULL(i.ItemCode_PK,'')) > 0 THEN 1 ELSE 0 END AS isBhyt,
               CASE WHEN ISNULL(i.Active,1) = 1 THEN 0 ELSE 1 END AS hidden
          FROM Items i
          LEFT JOIN UnitOfMeasure u ON u.UnitOfMeasureCode = i.UnitOfMeasureCode
          LEFT JOIN ItemCategory it ON it.ItemCategoryCode = i.ItemCategoryCode
          LEFT JOIN Producer p ON p.ProducerCode = i.ProducerCode
          LEFT JOIN Country c ON c.CountryCode = i.CountryCode
          OUTER APPLY (SELECT TOP 1 x.ActiceName_BYT_XML, x.MaDauThau_PK FROM Items_BHYT_PK x
                        WHERE x.ItemCode_PK = i.ItemCode_PK AND LEN(ISNULL(i.ItemCode_PK,'')) > 0
                        ORDER BY ISNULL(x.Hide,0), x.Ngay_Hieu_Luc DESC) ipk
         ORDER BY i.ItemName`,
  },
  // Danh mục dùng chung (winHIS.Master) — mã/tên theo đúng bảng WinSoft mà form đọc.
  'dan-toc': { label: 'Dân tộc', q: 'SELECT ISNULL(EThnic_Code, CAST(EThnicID AS varchar(20))) AS code, EThnicName AS name FROM Catalog_EThnic ORDER BY STT' },
  'quoc-tich': { label: 'Quốc tịch', q: 'SELECT CAST(NationalityID AS varchar(20)) AS code, NationalityName AS name FROM Catalog_Nationality ORDER BY STT' },
  'nghe-nghiep': { label: 'Nghề nghiệp', q: 'SELECT CareerCode AS code, CareerName AS name FROM Career WHERE ISNULL(Hide,0) = 0 ORDER BY CareerCode' },
  'ly-do-vao-vien': { label: 'Lý do vào viện', q: 'SELECT ReasonCode AS code, ReasonName AS name FROM Hospital_Reason ORDER BY STT' },
  'trieu-chung': { label: 'Triệu chứng', q: 'SELECT CAST(RowID AS varchar(20)) AS code, SymptomsName AS name FROM Symptoms ORDER BY RowID' },
  'loi-dan': { label: 'Lời dặn', q: 'SELECT CAST(RowID AS varchar(20)) AS code, AdvicesName AS name FROM Advices ORDER BY RowID' },
  'viet-tat': { label: 'Viết tắt', q: 'SELECT CharacterCode AS code, CharacterName AS name FROM DiagnosisAbbreviations WHERE ISNULL(is_Generic,0) = 1 ORDER BY CharacterCode' },
  cchn: { label: 'CCHN', q: 'SELECT CCHNHospitalCode AS code, Content AS name FROM CCHNHospital ORDER BY CCHNHospitalCode' },
  'tinh-thanh': { label: 'Tỉnh / thành', q: 'SELECT ProvincialCode AS code, ProvincialName AS name FROM Catalog_Provincial ORDER BY ProvincialCode' },
  'quan-huyen': { label: 'Quận / huyện', q: 'SELECT DistrictCode AS code, DistrictName AS name FROM Catalog_District WHERE ISNULL(Hide,0) = 0 ORDER BY STT' },
  'phuong-xa': { label: 'Phường / xã', q: 'SELECT WardCode AS code, WardName AS name FROM Catalog_Ward WHERE ISNULL(Hide,0) = 0 ORDER BY STT' },
  'lab-don-vi-do': { label: 'Đơn vị đo XN', q: 'SELECT CAST(RowID AS varchar(20)) AS code, UnitValuesName AS name FROM UnitValues ORDER BY RowID' },
  'vi-tri-nv': { label: 'Vị trí / cấp bậc nhân viên', q: 'SELECT PositionCode AS code, PositionName AS name FROM EmployeePosition ORDER BY PositionCode' },
  tntt: { label: 'Tai nạn thương tích', q: 'SELECT CAST(Ma AS varchar(20)) AS code, Ten AS name FROM DMTaiNanTT ORDER BY Ma' },
  'bhxh-don-vi': { label: 'Đơn vị cấp giấy nghỉ hưởng BHXH', q: 'SELECT MaDonVi AS code, TenDonVi AS name FROM Catalog_BHXH_DonVi ORDER BY TenDonVi' },
  'ong-mau': { label: 'Ống chứa mẫu XN', q: 'SELECT CAST(RowID AS varchar(20)) AS code, Sample_Name AS name FROM Lab_Sample_Container WHERE ISNULL(Hide,0) = 0 ORDER BY Sample_Name' },
  'ly-do-kham': { label: 'Lý do khám', q: 'SELECT CAST(RowID AS varchar(20)) AS code, ReasonName AS name FROM MedicalReason ORDER BY RowID' },
  // ICD10 (frmKB_ViewChiTiet_ICD10_ICD10KT) — Diagnosis / ICD10_YHCT, chỉ SELECT
  icd10: {
    label: 'ICD10',
    q: 'SELECT DiagnosisCode AS code, DiagnosisName AS name, MaICD10 AS ma_bhyt, DiagnosisChapter AS chapter, Explain AS explain, CAST(ISNULL(isNot_ICD10_Main,0) AS int) AS not_main FROM Diagnosis WHERE ISNULL(Hide,0) = 0 ORDER BY DiagnosisCode',
  },
  'icd10-yhct': { label: 'ICD10 YHCT', q: 'SELECT DiagnosisCode AS code, DiagnosisName AS name, MaICD10 AS ma_icd10, DiagnosisChapter AS chapter FROM ICD10_YHCT WHERE ISNULL(Hide,0) = 0 ORDER BY DiagnosisCode' },
};

export async function duocDm(pool, loai) {
  const d = DUOC_DM[loai];
  if (!d) throw new Error('Danh mục không hợp lệ');
  return (await pool.request().query(RU + d.q)).recordset;
}

/** Tìm thuốc/VTTH (Items) kèm ĐVT, giá, VAT, NCC/hãng/nước, số ĐK, quy cách. */
export async function duocItems(pool, text) {
  const t = String(text || '').trim();
  if (t.length < 2) return [];
  return (
    await pool
      .request()
      .input('t', sql.NVarChar(100), `%${t}%`)
      .query(
        RU +
          `SELECT TOP 50 i.ItemCode AS code, i.ItemName AS name, ISNULL(u.UnitOfMeasureName, i.UnitOfMeasureCode) AS unit,
                  i.ItemContent AS content, i.QUYCACH AS packing, i.SODKGP AS regNo, i.UnitPrice AS unitCost, i.SalesPrice AS sellPrice,
                  i.BHYTPrice AS bhytPrice, i.VAT AS vatPct, i.VendorCode AS vendorCode, i.ProducerCode AS producerCode, i.CountryCode AS countryCode,
                  i.SafelyQuantity AS minQty
             FROM Items i LEFT JOIN UnitOfMeasure u ON u.UnitOfMeasureCode = i.UnitOfMeasureCode
            WHERE ISNULL(i.Active, 1) = 1 AND (i.ItemName LIKE @t OR i.ItemCode LIKE @t)
            ORDER BY i.ItemName`
      )
  ).recordset;
}
