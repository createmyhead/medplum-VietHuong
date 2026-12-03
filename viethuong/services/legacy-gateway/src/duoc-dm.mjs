/**
 * Dược — đọc danh mục WinSoft để lập phiếu kho trên HIS mới (chỉ SELECT, READ UNCOMMITTED).
 * Thuốc/VTTH (Items) + NCC, hãng SX, nước SX, ĐVT, đường dùng, cách dùng, nhóm, loại, đơn vị thầu, kho.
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
