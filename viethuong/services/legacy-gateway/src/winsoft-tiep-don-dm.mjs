/**
 * Danh mục cho màn Tiếp đón khi làm việc trên DB WinSoft — đúng câu truy vấn của e.Medical
 * (frmHis_TiepDonBHYT_New_130_02Cap), chỉ đọc, có tham số (không ghép chuỗi):
 *   Đối tượng      ObjectDal.DTObjectListNotIn(5)
 *   Loại BN        PatientsDal.DT_PatientType
 *   Công khám      ServicePriceDal.DTListPrice_MapService(0, ObjectCode, "'KCB'")  (ServiceMenuID = 1)
 *   Phòng khám     DepartmentDal.TableDepartmentForScheduleForDoctor(Service.DepartmentCode, ngày) — kèm BS theo lịch
 *   Đối tượng KCB  rpt_General_DAL.TableView_DMDC_DOITUONG_KCB
 *   Ưu tiên        ObjectPriorityBO.ListObject(0)  (Object_Priority, theo STT; mặc định RowID 1)
 */
import sql from 'mssql';

const NO_LOCK = 'SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED;';

/** Đối tượng, loại BN, DMDC đối tượng đến KCB (nạp 1 lần khi mở màn). */
export async function tiepDonInit(pool) {
  const [obj, pt, dt, pr] = await Promise.all([
    pool.request().query(`${NO_LOCK} SELECT ObjectCode, ObjectName, ObjectCard FROM [Object] WHERE ObjectCode NOT IN (5) ORDER BY ObjectCode`),
    pool.request().query(`${NO_LOCK} SELECT RowID, TypeName FROM PatientType ORDER BY RowID`),
    pool.request().query(`${NO_LOCK} SELECT Ma, DienGiai FROM DMDC_DOITUONG_KCB ORDER BY STT`).catch(() => ({ recordset: [] })),
    pool.request().query(`${NO_LOCK} SELECT RowID, ObjectName, ShortName FROM Object_Priority ORDER BY STT`).catch(() => ({ recordset: [] })),
  ]);
  return {
    objects: obj.recordset.map((r) => ({ code: Number(r.ObjectCode), name: String(r.ObjectName || '').trim(), card: Number(r.ObjectCard) === 1 })),
    patientTypes: pt.recordset.map((r) => ({ code: Number(r.RowID), name: String(r.TypeName || '').trim() })),
    doiTuongKcb: dt.recordset.map((r) => ({ code: String(r.Ma || '').trim(), name: String(r.DienGiai || '').trim() })),
    priorities: pr.recordset.map((r) => ({
      code: Number(r.RowID),
      name: String(r.ObjectName || '').trim() || 'Thường',
      short: String(r.ShortName || '').trim(),
    })),
  };
}

/** Công khám theo đối tượng (nhóm KCB, menu tiếp đón). DepartmentCode = danh sách phòng khám được phép, cách nhau dấu phẩy. */
export async function tiepDonServices(pool, objectCode) {
  const r = await pool
    .request()
    .input('o', sql.Int, Number(objectCode))
    .query(`${NO_LOCK}
      SELECT a.RowID, a.ServiceCode, a.UnitPrice, a.DisparityPrice, b.ServiceName, b.DepartmentCode, b.MaKP_BYT
      FROM [ServicePrice] a
      INNER JOIN [Service] b ON a.ServiceCode = b.ServiceCode
      INNER JOIN ServiceGroup c ON b.ServiceGroupCode = c.ServiceGroupCode
      INNER JOIN ServiceMenuForService b1 ON b.ServiceCode = b1.ServiceCode
      WHERE a.Hide = 0 AND b1.ServiceMenuID = 1 AND b.Hide = 0 AND a.ObjectCode = @o AND c.ServiceGroupCode = 'KCB'
      ORDER BY c.ServiceGroupName, b.Serial`);
  return r.recordset.map((x) => ({
    priceRowId: Number(x.RowID),
    code: String(x.ServiceCode).trim(),
    name: String(x.ServiceName || '').trim(),
    price: Number(x.UnitPrice) || 0,
    disparity: Number(x.DisparityPrice) || 0,
    departments: String(x.DepartmentCode || '')
      .split(',')
      .map((d) => d.trim())
      .filter(Boolean),
    maKpByt: String(x.MaKP_BYT || '').trim(),
  }));
}

/** Phòng khám của 1 công khám + BS trực theo lịch ngày (His_ScheduleForDoctor). ngay: 'YYYY-MM-DD'. */
export async function tiepDonRooms(pool, departmentCodes, ngay) {
  const codes = [...new Set((departmentCodes || []).map((c) => String(c).trim()).filter((c) => /^[A-Za-z0-9_.-]{1,50}$/.test(c)))].slice(0, 50);
  if (!codes.length) return [];
  const req = pool.request().input('d', sql.Date, ngay);
  codes.forEach((c, i) => req.input(`c${i}`, sql.VarChar(50), c));
  const r = await req.query(`${NO_LOCK}
    SELECT d.DepartmentCode, d.DepartmentName, d.Floor_, d.Serial, ISNULL(d.KBHYT, '') AS MaKhoaBYT,
      (SELECT TOP 1 ep.EmployeeName FROM His_ScheduleForDoctor pc JOIN Employee ep ON ep.EmployeeCode = pc.DoctorCode
        WHERE pc.DepartmentCode = d.DepartmentCode AND CONVERT(date, pc.StartTime) = @d) AS DoctorName
    FROM Department d
    WHERE d.DepartmentCode IN (${codes.map((_, i) => `@c${i}`).join(',')})
    ORDER BY d.DepartmentName`);
  return r.recordset.map((x) => ({
    code: String(x.DepartmentCode).trim(),
    name: String(x.DepartmentName || '').trim(),
    label: `${String(x.DepartmentName || '').trim()} - Lầu ${x.Floor_ ?? ''} - Phòng ${String(x.Serial ?? '').trim()}`,
    maKhoaByt: String(x.MaKhoaBYT || '').trim(),
    doctor: x.DoctorName ? String(x.DoctorName).trim() : '',
  }));
}
