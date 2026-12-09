/**
 * L1 — đọc nghiệp vụ WinSoft (whitelist SELECT, chỉ đọc).
 * Không trả raw SQL; giới hạn TOP; không ghi.
 */
import sql from 'mssql';

const QUEUE_TOP = Number(process.env.LEGACY_QUEUE_TOP || 200);
const SEARCH_TOP = Number(process.env.LEGACY_SEARCH_TOP || 40);

/** @param {import('mssql').ConnectionPool} pool */
export async function queueToday(pool, { departmentCode } = {}) {
  const req = pool.request();
  let deptFilter = '';
  if (departmentCode) {
    req.input('dept', sql.VarChar(20), String(departmentCode).trim());
    deptFilter = 'AND pr.DepartmentCode = @dept';
  }
  req.input('topN', sql.Int, QUEUE_TOP);
  const r = await req.query(`
    SELECT TOP (@topN)
      pr.OrderNumber AS stt,
      pr.PatientReceiveID AS patientReceiveId,
      pr.PatientCode AS patientCode,
      p.PatientName AS patientName,
      p.PatientBirthyear AS birthYear,
      p.PatientGender AS gender,
      p.PatientMobile AS mobile,
      p.CMND AS cmnd,
      pr.DepartmentCode AS departmentCode,
      d.DepartmentName AS departmentName,
      pr.ObjectCode AS objectCode,
      o.ObjectName AS objectName,
      pr.Status AS status,
      pr.CreateDate AS createDate,
      pr.Reason AS reason,
      pr.MA_LK AS maLk,
      pr.ReferenceCode AS referenceCode
    FROM PatientReceive pr
    INNER JOIN Patients p ON p.PatientCode = pr.PatientCode
    LEFT JOIN Department d ON d.DepartmentCode = pr.DepartmentCode
    LEFT JOIN [Object] o ON o.ObjectCode = pr.ObjectCode
    WHERE CAST(pr.CreateDate AS date) = CAST(GETDATE() AS date)
      ${deptFilter}
    ORDER BY pr.OrderNumber DESC
  `);
  const countR = await pool.request().query(`
    SELECT COUNT(*) AS cnt
    FROM PatientReceive
    WHERE CAST(CreateDate AS date) = CAST(GETDATE() AS date)
  `);
  return {
    rows: r.recordset || [],
    totalToday: countR.recordset?.[0]?.cnt ?? 0,
  };
}

/** @param {import('mssql').ConnectionPool} pool */
export async function searchPatients(pool, q) {
  const term = String(q || '').trim();
  if (term.length < 2) {
    return { error: 'Nhập ít nhất 2 ký tự (tên / mã BN / CCCD / SĐT)' };
  }
  const like = `%${term.replace(/[%_\[\]]/g, '')}%`;
  const r = await pool
    .request()
    .input('q', sql.NVarChar(80), like)
    .input('exact', sql.NVarChar(40), term)
    .input('topN', sql.Int, SEARCH_TOP)
    .query(`
      SELECT TOP (@topN)
        p.PatientCode AS patientCode,
        p.PatientName AS patientName,
        p.PatientBirthyear AS birthYear,
        p.PatientGender AS gender,
        p.PatientMobile AS mobile,
        p.CMND AS cmnd,
        p.PatientAddress AS address
      FROM Patients p
      -- Không dấu vẫn tìm được ("nguyen van", "dang" → Đặng); quét như LIKE '%..%' cũ (~40–70 ms / 161k BN)
      WHERE p.PatientName COLLATE Latin1_General_CI_AI LIKE @q
         OR p.PatientCode = @exact
         OR p.CMND = @exact
         OR p.PatientMobile LIKE @q
      ORDER BY p.RowID DESC
    `);
  return { rows: r.recordset || [] };
}

/** Thống kê phòng hôm nay — cột Chưa T.Hiện / T.Hiện / Tổng (WinSoft THÔNG TIN ĐĂNG KÝ). */
export async function deptStatsToday(pool) {
  const r = await pool.request().query(`
    SELECT
      ISNULL(NULLIF(LTRIM(RTRIM(pr.DepartmentCode)), ''), '(chưa chọn)') AS departmentCode,
      ISNULL(d.DepartmentName, ISNULL(NULLIF(LTRIM(RTRIM(pr.DepartmentCode)), ''), '(chưa chọn)')) AS departmentName,
      SUM(CASE WHEN pr.Status = 0 THEN 1 ELSE 0 END) AS chua,
      SUM(CASE WHEN pr.Status <> 0 THEN 1 ELSE 0 END) AS da,
      COUNT(*) AS tong
    FROM PatientReceive pr
    LEFT JOIN Department d ON d.DepartmentCode = pr.DepartmentCode
    WHERE CAST(pr.CreateDate AS date) = CAST(GETDATE() AS date)
    GROUP BY
      ISNULL(NULLIF(LTRIM(RTRIM(pr.DepartmentCode)), ''), '(chưa chọn)'),
      ISNULL(d.DepartmentName, ISNULL(NULLIF(LTRIM(RTRIM(pr.DepartmentCode)), ''), '(chưa chọn)'))
    ORDER BY tong DESC
  `);
  return { rows: r.recordset || [] };
}

/**
 * WinSoft BHYT Kiểm duyệt BV01 — danh sách theo ngày + phase.
 * phase: cho (ConfirmBV01=0) | luu (=1) | gui (ReportBHYT.SendFile=1) | all
 */
export async function bv01List(pool, { date, from, to, phase } = {}) {
  const day = String(date || '').trim() || null;
  const isoDay = (v) => (/^\d{4}-\d{2}-\d{2}$/.test(String(v || '')) ? String(v) : null);
  const f = isoDay(from);
  const t = isoDay(to);
  const ph = String(phase || 'cho').toLowerCase();
  const req = pool.request();
  req.input('topN', sql.Int, Number(process.env.LEGACY_BV01_TOP || (f && t ? 1000 : 150)));
  let dateFilter = 'CAST(pr.CreateDate AS date) = CAST(GETDATE() AS date)';
  if (f && t) {
    // Khoảng ngày (như WinSoft: lọc từ ngày – đến ngày)
    req.input('f', sql.Date, f);
    req.input('t', sql.Date, t);
    dateFilter = 'CAST(pr.CreateDate AS date) BETWEEN @f AND @t';
  } else if (day) {
    req.input('d', sql.Date, day);
    dateFilter = 'CAST(pr.CreateDate AS date) = @d';
  }
  let phaseFilter = 'AND pr.ConfirmBV01 = 0';
  if (ph === 'luu') phaseFilter = 'AND pr.ConfirmBV01 = 1';
  else if (ph === 'gui') {
    phaseFilter = 'AND EXISTS (SELECT 1 FROM ReportBHYT rb WHERE rb.PatientReceiveID = pr.PatientReceiveID AND ISNULL(rb.Cancel,0)=0 AND ISNULL(rb.SendFile,0)=1)';
  } else if (ph === 'all') phaseFilter = '';

  const r = await req.query(`
    SELECT TOP (@topN)
      pr.PatientReceiveID AS patientReceiveId,
      pr.PatientCode AS patientCode,
      p.PatientName AS patientName,
      p.PatientBirthyear AS birthYear,
      p.PatientGender AS gender,
      pr.ConfirmBV01 AS confirmBv01,
      pr.CreateDate AS createDate,
      pr.OutDate AS outDate,
      pr.MA_LK AS maLk,
      pr.Status AS status,
      pr.DepartmentCode AS departmentCode,
      d.DepartmentName AS departmentName,
      pr.ObjectCode AS objectCode,
      o.ObjectName AS objectName,
      rb.ReportID AS reportId,
      rb.SendFile AS sendFile,
      rb.TotalAmount AS totalAmount,
      rb.TongBH AS tongBh,
      rb.BNTraBH AS bnTraBh,
      rb.Serial AS serial,
      rb.ICD10_Custom AS icd10,
      rb.ICD10Name_Custom AS icd10Name
    FROM PatientReceive pr
    INNER JOIN Patients p ON p.PatientCode = pr.PatientCode
    LEFT JOIN Department d ON d.DepartmentCode = pr.DepartmentCode
    LEFT JOIN [Object] o ON o.ObjectCode = pr.ObjectCode
    LEFT JOIN ReportBHYT rb ON rb.PatientReceiveID = pr.PatientReceiveID AND ISNULL(rb.Cancel,0)=0
    WHERE ${dateFilter}
      AND pr.ObjectCode = 1
      ${phaseFilter}
    ORDER BY pr.PatientReceiveID DESC
  `);
  return { rows: r.recordset || [], phase: ph };
}

/** Chi tiết BV01 / ReportBHYT theo PatientReceiveID. */
export async function bv01Detail(pool, patientReceiveId) {
  const id = Number(patientReceiveId);
  if (!Number.isFinite(id) || id <= 0) return { error: 'Thiếu patientReceiveId' };
  const r = await pool
    .request()
    .input('id', sql.Numeric(18, 0), id)
    .query(`
      SELECT TOP 1
        pr.PatientReceiveID AS patientReceiveId,
        pr.PatientCode AS patientCode,
        p.PatientName AS patientName,
        p.PatientBirthyear AS birthYear,
        p.PatientGender AS gender,
        p.PatientAddress AS address,
        p.CMND AS cmnd,
        pr.ConfirmBV01 AS confirmBv01,
        pr.CreateDate AS createDate,
        pr.OutDate AS outDate,
        pr.MA_LK AS maLk,
        pr.Reason AS reason,
        pr.DepartmentCode AS departmentCode,
        d.DepartmentName AS departmentName,
        rb.ReportID AS reportId,
        rb.Symptoms AS symptoms,
        rb.DiagnosisCustom AS diagnosisCustom,
        rb.Treatments AS treatments,
        rb.Advices AS advices,
        rb.ICD10_Custom AS icd10,
        rb.ICD10Name_Custom AS icd10Name,
        rb.ICD10_KT AS icd10Kt,
        rb.ICD10Name_KT AS icd10NameKt,
        rb.Serial AS serial,
        rb.KCBBDCode AS kcbbdCode,
        rb.StartDate AS bhytStart,
        rb.EndDate AS bhytEnd,
        rb.RateBHYT AS rateBhyt,
        rb.TraiTuyen AS traiTuyen,
        rb.DateInto AS dateInto,
        rb.DateOut AS dateOut,
        rb.Pulse AS pulse,
        rb.Temperature AS temperature,
        rb.BloodPressure AS bloodPressure,
        rb.BloodPressure1 AS bloodPressure1,
        rb.Weight AS weight,
        rb.Hight AS height,
        rb.Breath AS breath,
        rb.TotalAmount AS totalAmount,
        rb.BHYTPay AS bhytPay,
        rb.PatientPay AS patientPay,
        rb.TongBH AS tongBh,
        rb.BNTraBH AS bnTraBh,
        rb.T_BNTT AS tBntt,
        rb.SendFile AS sendFile,
        rb.EmployeeNameDoctor_KB AS doctorName,
        rb.LY_DO_VV AS lyDoVv,
        rb.MA_LOAI_KCB AS maLoaiKcb
      FROM PatientReceive pr
      INNER JOIN Patients p ON p.PatientCode = pr.PatientCode
      LEFT JOIN Department d ON d.DepartmentCode = pr.DepartmentCode
      LEFT JOIN ReportBHYT rb ON rb.PatientReceiveID = pr.PatientReceiveID AND ISNULL(rb.Cancel,0)=0
      WHERE pr.PatientReceiveID = @id
    `);
  const row = r.recordset?.[0];
  if (!row) return { error: 'Không tìm thấy hồ sơ' };

  let details = [];
  if (row.reportId) {
    try {
      const d = await pool
        .request()
        .input('rid', sql.VarChar(30), String(row.reportId))
        .query(`
          SELECT TOP 80
            ServiceCode AS serviceCode,
            Quantity AS quantity,
            ServicePrice AS servicePrice,
            BHYTPrice AS bhytPrice,
            Amount AS amount,
            BHYTPay AS bhytPay,
            PatientPay AS patientPay,
            RateBHYT AS rateBhyt,
            Ordinal AS ordinal
          FROM ReportBHYTDetail
          WHERE ReportID = @rid
          ORDER BY Ordinal, ServiceCode
        `);
      details = d.recordset || [];
    } catch {
      details = [];
    }
  }
  return { row, details };
}

/**
 * Danh mục phòng WinSoft (Department) — modal CHỌN PHÒNG & BÁC SỸ.
 * kindHint: clinic | lab | imaging | pharmacy | (empty = all)
 */
export async function listDepartments(pool, { kindHint } = {}) {
  const r = await pool.request().query(`
    SELECT
      d.DepartmentCode AS departmentCode,
      d.DepartmentName AS departmentName,
      d.Hide AS hide
    FROM Department d
    WHERE ISNULL(d.Hide, 0) = 0
    ORDER BY d.DepartmentName
  `);
  let rows = r.recordset || [];
  const kind = String(kindHint || '').toLowerCase();
  if (kind) {
    const match = (name) => {
      const n = String(name || '').toLowerCase();
      if (kind === 'lab') {
        return n.includes('xét nghiệm') || n.includes('xn') || n.includes('lấy mẫu');
      }
      if (kind === 'imaging') {
        return (
          n.includes('siêu âm') ||
          n.includes('x-quang') ||
          n.includes('xquang') ||
          n.includes('cdha') ||
          n.includes('nội soi') ||
          n.includes('điện tim')
        );
      }
      if (kind === 'pharmacy') {
        return n.includes('dược') || n.includes('nhà thuốc') || n.includes('tủ trực');
      }
      if (kind === 'clinic') {
        return (
          n.includes('phòng khám') ||
          n.includes('khám') ||
          n.includes('tiếp nhận') ||
          n.includes('tiếp đón')
        );
      }
      return true;
    };
    const filtered = rows.filter((row) => match(row.departmentName));
    if (filtered.length) rows = filtered;
  }
  return { rows };
}

/** Nhân viên WinSoft (Employee) — Bác sĩ / Người TH / KTV. */
export async function listEmployees(pool, { departmentCode } = {}) {
  const req = pool.request();
  let deptFilter = '';
  if (departmentCode) {
    req.input('dept', sql.VarChar(20), String(departmentCode).trim());
    deptFilter = 'AND (e.DepartmentCode = @dept OR e.DepartmentCode IS NULL OR LTRIM(RTRIM(e.DepartmentCode)) = \'\')';
  }
  const r = await req.query(`
    SELECT TOP 200
      e.EmployeeCode AS employeeCode,
      e.EmployeeName AS employeeName,
      e.Username AS username,
      e.DepartmentCode AS departmentCode,
      e.EmployeeGroupID AS groupId
    FROM Employee e
    WHERE ISNULL(e.OffWork, 0) = 0
      ${deptFilter}
    ORDER BY e.EmployeeName
  `);
  return { rows: r.recordset || [] };
}

/** @param {import('mssql').ConnectionPool} pool */
export async function patientReceives(pool, patientCode) {
  const code = String(patientCode || '').trim();
  if (!code) return { error: 'Thiếu patientCode' };
  const r = await pool
    .request()
    .input('code', sql.VarChar(20), code)
    .query(`
      SELECT TOP 30
        pr.PatientReceiveID AS patientReceiveId,
        pr.PatientCode AS patientCode,
        pr.CreateDate AS createDate,
        pr.OutDate AS outDate,
        pr.DepartmentCode AS departmentCode,
        d.DepartmentName AS departmentName,
        pr.ObjectCode AS objectCode,
        o.ObjectName AS objectName,
        pr.Status AS status,
        pr.Reason AS reason,
        pr.OrderNumber AS stt,
        pr.MA_LK AS maLk,
        pr.ReferenceCode AS referenceCode
      FROM PatientReceive pr
      LEFT JOIN Department d ON d.DepartmentCode = pr.DepartmentCode
      LEFT JOIN [Object] o ON o.ObjectCode = pr.ObjectCode
      WHERE pr.PatientCode = @code
      ORDER BY pr.CreateDate DESC
    `);
  return { rows: r.recordset || [] };
}


/**
 * Hồ sơ XML 130 của WinSoft cho 1 MA_LK — gọi đúng SP WinSoft dùng khi xuất XML (p_130_xml1 … p_130_xml15).
 * Các SP này chỉ SELECT (đã rà trong docs/parity/schema/s2-sql-modules.sql). Dữ liệu lấy từ ReportBHYT
 * (BV01 đã lưu trên WinSoft); SP lọc theo SendFile nên thử cả 0 (chưa gửi) và 1 (đã gửi).
 */
const XML130_SPS = Array.from({ length: 15 }, (_, i) => `p_130_xml${i + 1}`);
export async function bv01Xml130(pool, { maLk, date }) {
  const lk = String(maLk || '').trim().replace(/[^A-Za-z0-9_.\-]/g, '').slice(0, 100);
  if (!lk) return { error: 'Thiếu MA_LK' };
  const d = /^\d{4}-\d{2}-\d{2}$/.test(String(date || '')) ? String(date) : new Date().toISOString().slice(0, 10);
  const run = async (sp, sendFile) => {
    const r = await pool
      .request()
      .input('frDate', sql.Date, d)
      .input('toDate', sql.Date, d)
      .input('MA_LK', sql.VarChar(2000), lk)
      .input('SendFile', sql.Int, sendFile)
      .input('THANG_QT', sql.Int, 0)
      .input('NAM_QT', sql.Int, 0)
      .input('isFor_QT_BHYT', sql.Bit, 0)
      .execute(sp);
    return r.recordset || [];
  };
  let sendFile = 0;
  let xml1 = await run('p_130_xml1', 0);
  if (!xml1.length) {
    xml1 = await run('p_130_xml1', 1);
    sendFile = 1;
  }
  if (!xml1.length) return { maLk: lk, tables: {}, sendFile: null, empty: true };
  const tables = { XML1: xml1 };
  for (const sp of XML130_SPS.slice(1)) {
    try {
      const rows = await run(sp, sendFile);
      if (rows.length) tables[`XML${sp.slice('p_130_xml'.length)}`] = rows;
    } catch (err) {
      // Bản WinSoft cũ có thể thiếu SP bảng phụ — bỏ qua bảng đó
      tables[`_err_XML${sp.slice('p_130_xml'.length)}`] = String(err.message || err);
    }
  }
  return { maLk: lk, tables, sendFile };
}
