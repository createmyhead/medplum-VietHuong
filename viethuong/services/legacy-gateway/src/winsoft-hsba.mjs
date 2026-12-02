/**
 * HSBA (hồ sơ bệnh án) — đọc CSDL WinSoft, CHỈ ĐỌC.
 *
 * Parity:
 *   frmHis_HSBA_TraCuu  → hsbaSearch()        (HSBA_NgoaiTru_New_DAL.TableViewSearchPatient, đã tham số hóa)
 *   frmHis_HSBA_HoSo    → HSBA_OPS (gọi đúng SP WinSoft dùng; tất cả là SELECT, đã rà trong s2-sql-modules.sql)
 *
 * Chỉ các thao tác trong HSBA_OPS được phép (whitelist) — client không gửi tên SP / SQL tùy ý.
 */
import sql from 'mssql';

const str = (v, max = 100) => String(v ?? '').trim().replace(/'/g, '').slice(0, max);

/**
 * Tra cứu HSBA — giữ nguyên ngữ nghĩa WinSoft:
 *  - phần 1: hồ sơ cũ (View_HSBA_VaoVien / View_HSBA_Medical) — isOLD='True'
 *  - phần 2: lượt tiếp nhận mới (PatientReceive) — isOLD='False'
 *  - LIKE '%x' (khớp ĐUÔI) cho mã BN, nghề nghiệp, dân tộc, quốc tịch, địa chỉ, SĐT, công ty, MST, CMND, đối tượng;
 *    LIKE '%x%' cho họ tên, email, phòng khám.
 *  - giới tính: -1 = bỏ qua; 0 = Nữ; 1 = Nam; 2 = Khác (SelectedIndex combobox WinSoft).
 */
export function buildHsbaSearchSql(f = {}) {
  const has = (k) => str(f[k]) !== '';
  const oldW = [];
  const newW = [];
  const add = (cond, o, n) => {
    if (cond) {
      oldW.push(o);
      newW.push(n);
    }
  };
  add(has('patientCode'), "vv.MABN LIKE '%' + @patientCode", "pr.PatientCode LIKE '%' + @patientCode");
  add(has('fullname'), "vv.HOTEN LIKE N'%' + @fullname + N'%'", "p.PatientName LIKE N'%' + @fullname + N'%'");
  const gender = f.gender == null || f.gender === '' ? -1 : Number(f.gender);
  add(gender === 0 || gender === 1 || gender === 2, 'vv.GIOITINH = @gender', 'p.PatientGender = @gender');
  add(has('birthDate'), 'vv.NGAYSINH = @birthDate', 'CONVERT(char(10), p.PatientBirthday, 103) = @birthDate');
  add(
    has('birthYear'),
    '(vv.NAMSINH = @birthYear OR (YEAR(GETDATE()) - vv.NAMSINH) = @birthYear)',
    '(p.PatientBirthyear = @birthYear OR (YEAR(GETDATE()) - p.PatientBirthyear) = @birthYear)'
  );
  add(has('career'), "vv.NGHENGHIEP LIKE N'%' + @career", "nn.CareerName LIKE N'%' + @career");
  add(has('ethnic'), "vv.DANTOC LIKE N'%' + @ethnic", "dt.EThnicName LIKE N'%' + @ethnic");
  add(has('nationality'), "vv.QUOCTICH LIKE N'%' + @nationality", "qt.NationalityName LIKE N'%' + @nationality");
  add(has('address'), "vv.DIACHI LIKE N'%' + @address", "pr.Address LIKE N'%' + @address");
  add(has('mobile'), "vv.SO_DIENTHOAI LIKE '%' + @mobile", "p.PatientMobile LIKE '%' + @mobile");
  add(has('email'), "vv.EMAIL LIKE '%' + @email + '%'", "p.PatientEmail LIKE '%' + @email + '%'");
  add(has('company'), "vv.CONGTY LIKE N'%' + @company", "pr.CompanyInfo LIKE N'%' + @company");
  add(has('taxCode'), "vv.MA_SOTHUE LIKE '%' + @taxCode", "pr.CompanyInfo_MST LIKE '%' + @taxCode");
  add(has('cmnd'), "vv.CMND LIKE '%' + @cmnd", "p.CMND LIKE '%' + @cmnd");
  add(has('objectName'), "vv.TEN_DOITUONG LIKE N'%' + @objectName", "ob.ObjectName LIKE N'%' + @objectName");
  add(has('department'), "m.TEN_KP LIKE N'%' + @department + N'%'", "dp.DepartmentName LIKE N'%' + @department + N'%'");

  const oldPart = `SELECT TOP 500 vv.MABN, vv.HOTEN,
      (CASE WHEN vv.GIOITINH = 1 THEN N'Nam' WHEN vv.GIOITINH = 0 THEN N'Nữ' ELSE N'Khác' END) AS GIOITINH,
      vv.NAMSINH, (YEAR(GETDATE()) - vv.NAMSINH) AS TUOI, vv.CMND, vv.SO_DIENTHOAI, vv.DIACHI,
      CONVERT(varchar(25), vv.MA_VAOVIEN) AS MA_VAOVIEN, ISNULL(m.TEN_KP, '') AS TEN_KP, ISNULL(CONVERT(varchar(20), m.NGAY_KB), '') AS NGAY_KB,
      vv.EMAIL, vv.DANTOC, vv.NGHENGHIEP, vv.TEN_DOITUONG, ISNULL(m.MA_HOSO, '') AS MA_HOSO, 'True' AS isOLD, ISNULL(m.TYPE_HS, '') AS TYPE_HS
    FROM View_HSBA_VaoVien vv LEFT JOIN View_HSBA_Medical m ON vv.MA_VAOVIEN = m.MA_VAOVIEN
    WHERE 1=1 ${oldW.map((w) => `AND ${w}`).join(' ')}`;

  const newJoinsBase = `FROM PatientReceive pr INNER JOIN Patients p ON pr.PatientCode = p.PatientCode
      INNER JOIN Catalog_EThnic dt ON pr.EThnicID = dt.EThnicID INNER JOIN Career nn ON pr.CareerCode = nn.CareerCode
      INNER JOIN Object ob ON pr.ObjectCode = ob.ObjectCode INNER JOIN Catalog_Nationality qt ON pr.NationalityID = qt.NationalityID`;
  const byDept = has('department');
  const newPart = byDept
    ? `SELECT TOP 500 pr.PatientCode AS MABN, p.PatientName AS HOTEN,
        (CASE WHEN p.PatientGender = 1 THEN N'Nam' WHEN p.PatientGender = 0 THEN N'Nữ' ELSE N'Khác' END) AS GIOITINH,
        p.PatientBirthyear AS NAMSINH, (YEAR(GETDATE()) - p.PatientBirthyear) AS TUOI, p.CMND, p.PatientMobile AS SO_DIENTHOAI, p.PatientAddress AS DIACHI,
        CONVERT(varchar(25), pr.PatientReceiveID) AS MA_VAOVIEN, ISNULL(dp.DepartmentName, '') AS TEN_KP, ISNULL(CONVERT(varchar(10), m.PostingDate, 103), '') AS NGAY_KB,
        p.PatientEmail AS EMAIL, dt.EThnicName AS DANTOC, nn.CareerName AS NGHENGHIEP, ob.ObjectName AS TEN_DOITUONG,
        ISNULL(m.MedicalRecordCode, '') AS MA_HOSO, 'False' AS isOLD,
        (CASE WHEN dp.KBHYT = 'K30' THEN 'HS_MAT' WHEN dp.KBHYT = 'K29' THEN 'HS_RHM' WHEN dp.KBHYT = 'K28' THEN 'HS_TMH' ELSE 'HS_KB' END) AS TYPE_HS
      FROM PatientReceive pr INNER JOIN Patients p ON pr.PatientCode = p.PatientCode
        LEFT JOIN MedicalRecord m ON pr.PatientReceiveID = m.PatientReceiveID LEFT JOIN Department dp ON m.DepartmentCode = dp.DepartmentCode
        INNER JOIN Catalog_EThnic dt ON pr.EThnicID = dt.EThnicID INNER JOIN Career nn ON pr.CareerCode = nn.CareerCode
        INNER JOIN Object ob ON pr.ObjectCode = ob.ObjectCode INNER JOIN Catalog_Nationality qt ON pr.NationalityID = qt.NationalityID
      WHERE 1=1 ${newW.map((w) => `AND ${w}`).join(' ')}`
    : `SELECT TOP 500 pr.PatientCode AS MABN, p.PatientName AS HOTEN,
        (CASE WHEN p.PatientGender = 1 THEN N'Nam' WHEN p.PatientGender = 0 THEN N'Nữ' ELSE N'Khác' END) AS GIOITINH,
        p.PatientBirthyear AS NAMSINH, (YEAR(GETDATE()) - p.PatientBirthyear) AS TUOI, p.CMND, p.PatientMobile AS SO_DIENTHOAI, p.PatientAddress AS DIACHI,
        CONVERT(varchar(25), pr.PatientReceiveID) AS MA_VAOVIEN, '' AS TEN_KP, ISNULL(CONVERT(varchar(10), pr.CreateDate, 103), '') AS NGAY_KB,
        p.PatientEmail AS EMAIL, dt.EThnicName AS DANTOC, nn.CareerName AS NGHENGHIEP, ob.ObjectName AS TEN_DOITUONG,
        '' AS MA_HOSO, 'False' AS isOLD, 'HS_KB' AS TYPE_HS
      ${newJoinsBase}
      WHERE 1=1 ${newW.map((w) => `AND ${w}`).join(' ')}`;

  return {
    empty: oldW.length === 0,
    gender,
    text: `SELECT * FROM (${oldPart} UNION ALL ${newPart}) x ORDER BY TRY_CONVERT(decimal(18,0), x.MA_VAOVIEN) DESC`,
  };
}

export async function hsbaSearch(pool, f = {}) {
  const q = buildHsbaSearchSql(f);
  if (q.empty) return { error: 'Nhập thông tin tìm kiếm bệnh nhân!' };
  const r = pool.request();
  for (const k of [
    'patientCode', 'fullname', 'birthDate', 'birthYear', 'career', 'ethnic', 'nationality', 'address',
    'mobile', 'email', 'company', 'taxCode', 'cmnd', 'objectName', 'department',
  ]) {
    if (str(f[k]) !== '') r.input(k, sql.NVarChar(200), str(f[k], 200));
  }
  if (q.gender >= 0 && q.gender <= 2) r.input('gender', sql.Int, q.gender);
  const res = await r.query(q.text);
  return { rows: res.recordset };
}

/** Danh mục cho các ô lookup của màn Tra cứu HSBA. */
export async function hsbaCatalogs(pool) {
  const [career, ethnic, nationality, object, department] = await Promise.all([
    pool.request().query('SELECT CareerCode AS code, CareerName AS name FROM Career WHERE Hide = 0 ORDER BY CareerCode'),
    pool.request().query('SELECT EThnicID AS code, EThnicName AS name FROM Catalog_EThnic ORDER BY EThnicID'),
    pool.request().query('SELECT NationalityID AS code, NationalityName AS name FROM Catalog_Nationality ORDER BY NationalityID'),
    pool.request().query('SELECT ObjectCode AS code, ObjectName AS name FROM Object WHERE ObjectCode NOT IN (5) ORDER BY ObjectCode'),
    pool
      .request()
      .query("SELECT DepartmentCode AS code, DepartmentName AS name FROM Department WHERE ServiceGroupCode = 'KCB' AND DepartmentCode NOT IN ('KP0000') ORDER BY RowID DESC"),
  ]);
  return {
    career: career.recordset,
    ethnic: ethnic.recordset,
    nationality: nationality.recordset,
    object: object.recordset,
    department: department.recordset,
  };
}

// ----------------------------------------------------------------- HỒ SƠ KHÁM BỆNH

const P = {
  patientCode: (b) => ['PatientCode', sql.VarChar(15), str(b.patientCode, 15)],
  receiveId: (b) => ['PatientReceiveID', sql.Decimal(18, 0), Number(b.patientReceiveId) || 0],
  recordCode: (b) => ['MedicalRecordCode', sql.VarChar(25), str(b.medicalRecordCode, 25)],
  year: (b) => ['YYYY', sql.SmallInt, Number(b.year) || new Date().getFullYear()],
  dotDT: (b) => ['isView_Dot_DT', sql.Bit, b.byEpisode ? 1 : 0],
};

/** Thao tác được phép trên màn Hồ sơ khám bệnh — mỗi thao tác = đúng 1 SP/câu SELECT WinSoft dùng. */
export const HSBA_OPS = {
  // MA_LK của lần vào viện (mẫu in "BK - Chi phí KCB" lấy hồ sơ XML 130 theo MA_LK)
  maLk: {
    query: 'SELECT TOP 1 MA_LK, CONVERT(varchar(10), CreateDate, 23) AS NGAY FROM PatientReceive WHERE PatientReceiveID = @PatientReceiveID',
    params: [P.receiveId],
  },
  // Năm có lượt khám (lkupNam_KCB)
  years: {
    query: 'SELECT DISTINCT YEAR(CreateDate) AS YYYY FROM PatientReceive WHERE PatientCode = @PatientCode ORDER BY YYYY DESC',
    params: [P.patientCode],
  },
  // Cây "Lịch sử KCB": lần vào viện theo năm
  visits: {
    sp: 'prView_HSBA_LanVaoVien_AllowYear',
    params: [P.patientCode, (b) => ['_Year', sql.Int, Number(b.year) || new Date().getFullYear()]],
  },
  // Cây: các phòng khám (hồ sơ) trong 1 lần vào viện
  records: {
    sp: 'prViewHSBA_New_Medical',
    params: [
      (b) => ['MA_VAOVIEN', sql.VarChar(25), str(b.patientReceiveId, 25)],
      (b) => ['isOLD', sql.Bit, b.isOld ? 1 : 0],
      () => ['isList', sql.Bit, 1],
    ],
  },
  // THÔNG TIN BỆNH NHÂN
  patient: {
    sp: 'prView_HSBA_VaoVien',
    params: [
      (b) => ['MABN', sql.VarChar(15), str(b.patientCode, 15)],
      (b) => ['MA_VAOVIEN', sql.VarChar(25), str(b.patientReceiveId, 25)],
      () => ['isList', sql.Bit, 0],
      (b) => ['isOLD', sql.Bit, b.isOld ? 1 : 0],
    ],
    omitColumns: ['HINHANH'],
    // DAL WinSoft đọc cột thứ 46 (index 45) là isKSK_CTy (GetBoolean(45))
    indexAlias: { 45: 'isKSK_CTy' },
  },
  // Hồ sơ cũ (View_HSBA_Medical)
  recordOld: {
    sp: 'prViewHSBA_New_Medical',
    params: [
      (b) => ['MA_HOSO', sql.VarChar(25), str(b.medicalRecordCode, 25)],
      (b) => ['MA_VAOVIEN', sql.VarChar(25), str(b.patientReceiveId, 25)],
      () => ['isOLD', sql.Bit, 1],
      () => ['isList', sql.Bit, 0],
    ],
  },
  // MedicalRecord (chẩn đoán RV, ngày khám)
  medicalRecord: { sp: 'p_Medical_ObjMedicalRecordFor_Code', params: [P.recordCode] },
  // Bệnh án ngoại trú theo chuyên khoa
  outputKB: { sp: 'p_MedicalRecordOutput_KB_Allow_Code', params: [P.recordCode] },
  outputMAT: { sp: 'p_MedicalRecordOutput_MAT_Allow_Code', params: [P.recordCode] },
  outputRHM: { sp: 'p_MedicalRecordOutput_RHM_Allow_Code', params: [P.recordCode] },
  outputTMH: { sp: 'p_MedicalRecordOutput_TMH_Allow_Code', params: [P.recordCode] },
  outputYHCT: {
    query: `SELECT MedicalRecordCode, PatientReceiveID, PatientCode, DateIn, HourIn, DateOut, HourOut, Pathological_Process,
              ReasonIn, KQ_TTRaVien, KQ_DieuTri, KQ_MaICD10_YHCT, KQ_TenICD10_YHCT
            FROM MedicalRecordOutput_YHCT WHERE MedicalRecordCode = @MedicalRecordCode`,
    params: [P.recordCode],
  },
  // Bệnh kèm theo
  diagnosisEnclosed: {
    query: `SELECT a.RowID, CONCAT(ISNULL(b.MaICD10, a.DiagnosisCode), ' - ', (CASE WHEN LEN(b.NameICD10) < 1 THEN a.DiagnosisName ELSE b.NameICD10 END)) AS DiagnosisName,
              ISNULL(b.MaICD10, a.DiagnosisCode) AS ICD10, ISNULL(b.NameICD10, a.DiagnosisName) AS ICD10Name
            FROM MedicalRecordDiagnosisEnclosed b INNER JOIN Diagnosis a ON b.RowIDDiagnosis = a.RowID
            WHERE b.MedicalRecordCode = @MedicalRecordCode ORDER BY b.STT`,
    params: [P.recordCode],
  },
  diagnosisEnclosedYHCT: {
    query: `SELECT a.RowID, ISNULL(b.MaICD10, a.DiagnosisCode) AS ICD10, ISNULL(b.NameICD10, a.DiagnosisName) AS ICD10Name
            FROM ICD10_YHCT a INNER JOIN MedicalRecordDiagnosisEnclosed b ON a.DiagnosisCode = b.MaICD10
            WHERE b.MedicalRecordCode = @MedicalRecordCode`,
    params: [P.recordCode],
  },
  // Tab "KQ CLS, XN, PTTT, ..."
  clsResults: {
    sp: 'p_HSBA_view_ResultService_Allow_Year',
    params: [P.patientCode, P.receiveId, P.recordCode, P.year, P.dotDT],
  },
  // Tab "Dịch vụ CLS CĐ"
  clsOrders: {
    sp: 'proView_ChiTietBenhNhanDV',
    params: [
      P.patientCode,
      P.receiveId,
      (b) => ['ReferenceCode', sql.VarChar(25), b.byEpisode ? str(b.medicalRecordCode, 25) : ''],
    ],
  },
  // Tab "Toa Thuốc PK"
  prescriptions: {
    sp: 'p_hsba_Get_Prescriptions_YHHD_YHCT_Allow_Year',
    params: [P.patientCode, P.receiveId, P.recordCode, P.year, P.dotDT],
  },
  // Tab "Toa Mua Ngoài"
  prescriptionsOut: {
    sp: 'p_hsba_Get_ResultMedicalRecord_Out',
    params: [P.patientCode, P.receiveId, P.recordCode, P.year, P.dotDT],
  },
  // Tab "Thuốc Tủ Trực"
  realMedicines: {
    sp: 'p_hsba_Get_RealMedicinesForPatients_Allow_Year',
    params: [P.patientCode, P.receiveId, P.recordCode, P.year, P.dotDT],
  },
};

export async function hsbaOp(pool, op, body = {}) {
  const def = Object.prototype.hasOwnProperty.call(HSBA_OPS, op) ? HSBA_OPS[op] : null;
  if (!def) return { error: `Thao tác HSBA không hợp lệ: ${op}` };
  if (!str(body.patientCode) && !str(body.medicalRecordCode)) return { error: 'Thiếu mã bệnh nhân / mã hồ sơ' };
  const r = pool.request();
  for (const mk of def.params) {
    const [name, type, value] = mk(body);
    r.input(name, type, value);
  }
  const res = def.sp ? await r.execute(def.sp) : await r.query(def.query);
  let rows = res.recordset || [];
  if (def.indexAlias && res.recordset?.columns) {
    const cols = Object.values(res.recordset.columns);
    for (const [idx, alias] of Object.entries(def.indexAlias)) {
      const col = cols.find((c) => c.index === Number(idx));
      if (col && col.name !== alias) rows = rows.map((r) => (alias in r ? r : { ...r, [alias]: r[col.name] }));
    }
  }
  if (def.omitColumns?.length) {
    rows = rows.map((row) => {
      const o = { ...row };
      for (const c of def.omitColumns) delete o[c];
      return o;
    });
  }
  return { rows };
}
