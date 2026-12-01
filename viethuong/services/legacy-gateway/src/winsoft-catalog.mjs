/**
 * Danh mục BHYT của WinSoft — CHỈ ĐỌC, dùng để nhập vào HIS mới (mỗi cơ sở một bộ).
 * Trường lấy đúng nguồn mà SP p_130_xml2 / p_130_xml3 của WinSoft dùng khi sinh XML 130:
 *   DV kỹ thuật / khám (Service):  MA_DICH_VU = MaTuongDuong_BHYT, MA_NHOM = MaNhomTT_BHYT,
 *                                  TEN_DICH_VU = ServiceName_BHYT, TYLE_TT_DV = Rate_BHYT
 *   Thuốc / VTYT (Items + Items_BHYT_PK + ItemGroup):
 *                                  MA_THUOC = ActiceCode, MA_VAT_TU = MaBYT_PK, TEN = ItemName_BYT_XML,
 *                                  HAM_LUONG = ItemContent_BYT_XML, DUONG_DUNG = UsageCode_BYT_XML,
 *                                  SO_DANG_KY = SODKGP, TT_THAU = TTThau_4210, TYLE_TT_BH = Rate_BHYT,
 *                                  MA_NHOM = ItemGroup.GroupID_BHYT
 *   Giá dịch vụ: ServicePrice còn hiệu lực — ObjectCode 1 (BHYT) và 2 (viện phí).
 */

export async function bhytServices(pool) {
  const r = await pool.request().query(`
    SELECT s.ServiceCode, s.ServiceName, s.ServiceName_BHYT, s.MaTuongDuong_BHYT, s.MaNhomTT_BHYT,
           s.Rate_BHYT, s.Hide, s.Non_BHYT, s.ServiceGroupCode, sg.ServiceGroupName, sg.ServiceModuleCode,
           s.ServiceCategoryCode, s.MaTT37_BHYT, s.TenTT37_BHYT, s.MaTT50_BHYT, s.TenTT50_BHYT,
           un.UnitOfMeasureName, s.DepartmentCode,
           pBh.UnitPrice AS PriceBHYT, pVp.UnitPrice AS PriceVP
    FROM Service s
    LEFT JOIN ServiceGroup sg ON sg.ServiceGroupCode = s.ServiceGroupCode
    LEFT JOIN UnitOfMeasure un ON un.UnitOfMeasureCode = s.UnitOfMeasureCode
    OUTER APPLY (SELECT TOP 1 sp.UnitPrice FROM ServicePrice sp
                 WHERE sp.ServiceCode = s.ServiceCode AND sp.ObjectCode = 1 AND ISNULL(sp.Hide, 0) = 0
                   AND sp.DateOfApplication <= GETDATE()
                   AND (sp.DateOfApplicationEnd IS NULL OR sp.DateOfApplicationEnd >= CAST(GETDATE() AS date))
                 ORDER BY sp.DateOfApplication DESC) pBh
    OUTER APPLY (SELECT TOP 1 sp.UnitPrice FROM ServicePrice sp
                 WHERE sp.ServiceCode = s.ServiceCode AND sp.ObjectCode = 2 AND ISNULL(sp.Hide, 0) = 0
                   AND sp.DateOfApplication <= GETDATE()
                   AND (sp.DateOfApplicationEnd IS NULL OR sp.DateOfApplicationEnd >= CAST(GETDATE() AS date))
                 ORDER BY sp.DateOfApplication DESC) pVp
    ORDER BY s.ServiceGroupCode, s.ServiceCode`);
  return { rows: r.recordset };
}

export async function bhytItems(pool) {
  const r = await pool.request().query(`
    SELECT i.ItemCode, i.ItemName, i.Active, i.ItemContent, i.UnitPrice, i.SalesPrice, i.BHYTPrice AS ItemBHYTPrice,
           i.RateBHYT AS ItemRateBHYT, i.SODKGP AS ItemSODKGP, i.DosageForms, i.ItemCode_PK, i.ATCCode,
           un.UnitOfMeasureName, ig.GroupCode, ig.GroupName, ig.ServiceModuleCode, ig.GroupID_BHYT,
           u.UsageName, u.BHYT_MaDuongDung,
           ipk.MaDauThau_PK, ipk.MaBYT_PK, ipk.ActiceCode, ipk.ActiceName_BYT_XML, ipk.ItemName_BYT_XML,
           ipk.ItemContent_BYT_XML, ipk.UsageCode_BYT_XML, ipk.SODKGP AS PkSODKGP, ipk.TTThau_4210,
           ipk.Rate_BHYT AS PkRateBHYT, ipk.BHYTPrice AS PkBHYTPrice, ipk.Ngay_Hieu_Luc, ipk.Hide AS PkHide,
           ipk.TenDonViThau_PK, ipk.HANG_SX, ipk.NUOC_SX, ipk.MA_GOITHAU, ipk.PheDuyet_BHXH
    FROM Items i
    LEFT JOIN UnitOfMeasure un ON un.UnitOfMeasureCode = i.UnitOfMeasureCode
    LEFT JOIN ItemCategory it ON it.ItemCategoryCode = i.ItemCategoryCode
    LEFT JOIN ItemGroup ig ON ig.GroupCode = it.GroupCode
    LEFT JOIN Usage u ON u.UsageCode = i.UsageCode
    OUTER APPLY (SELECT TOP 1 * FROM Items_BHYT_PK p
                 WHERE p.ItemCode_PK = i.ItemCode_PK AND LEN(ISNULL(i.ItemCode_PK, '')) > 0
                 ORDER BY ISNULL(p.Hide, 0), p.Ngay_Hieu_Luc DESC) ipk
    ORDER BY ig.GroupCode, i.ItemCode`);
  return { rows: r.recordset };
}

/** Danh mục tham chiếu (đúng tuyến, quyền lợi, nơi ĐK KCB BĐ, mức chi phí BHYT trả). */
export async function bhytRefCatalogs(pool) {
  const [dungTuyen, quyenLoi, kcbbd, params] = await Promise.all([
    pool.request().query('SELECT RowID, Content, RateTrue, Note, Hide FROM His_Catalog_DungTuyen ORDER BY RowID'),
    pool.request().query('SELECT RowID, BenefitName, Rate, Rate_SYT, Note FROM His_Catalog_Benefit ORDER BY RowID'),
    pool
      .request()
      .query('SELECT RowID, KCBBDCode, KCBBDName, ProvincialIDBHYT, TT, Hospital_Rank, Hospital_Route, Hospital_Address, Note, CV FROM KCBBD ORDER BY ProvincialIDBHYT, KCBBDCode'),
    pool.request().query('SELECT RowID, BHYTUnderPrice, BHYTOnPrice FROM BHYTParameters ORDER BY RowID'),
  ]);
  // Danh mục dùng chung BYT (DMDC) — bảng có thể chưa có ở bản WinSoft cũ → trả mảng rỗng
  const opt = async (q) => {
    try {
      return (await pool.request().query(q)).recordset;
    } catch {
      return [];
    }
  };
  const [doiTuongKcb, loaiKcb, hinhThucKtThe] = await Promise.all([
    opt('SELECT Ma, DienGiai, Ma_Cha, STT FROM DMDC_DOITUONG_KCB WHERE ISNULL(Hide,0)=0 ORDER BY STT, Ma'),
    opt('SELECT Ma, DienGiai, STT FROM DMDC_LOAIHINH_KCB ORDER BY STT, Ma'),
    opt('SELECT Ma, Content FROM DMDC_Form_CheckCard WHERE ISNULL(Hide,0)=0 ORDER BY Ma'),
  ]);
  return {
    dungTuyen: dungTuyen.recordset,
    quyenLoi: quyenLoi.recordset,
    kcbbd: kcbbd.recordset,
    chiPhiBhytTra: params.recordset,
    doiTuongKcb,
    loaiKcb,
    hinhThucKtThe,
  };
}
