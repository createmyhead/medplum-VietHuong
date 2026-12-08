/**
 * Đồng bộ hồ sơ khám WinSoft → FHIR (Medplum) — nền cho hồ sơ bệnh án điện tử (TT 13/2025/TT-BYT).
 * WinSoft frmHSBA_Synchronize / frmRpt_DSDotDieuTri ("DS BN điều trị && Đồng bộ HSBA").
 *
 * Nguồn: CSDL WinSoft của cơ sở (bản sao máy dev hoặc server production — CHỈ ĐỌC, chỉ SELECT).
 * Đích: Medplum, ghi bằng PUT có điều kiện theo identifier → chạy lại bao nhiêu lần cũng không nhân bản.
 *
 * Lượt 1: Patient · Coverage (thẻ BHYT) · Encounter (PatientReceive) · Condition (MedicalRecord: ICD-10,
 * triệu chứng, hướng điều trị) · Observation sinh hiệu (SurviveSign).
 * Lượt 2: ServiceRequest (SuggestedServiceReceipt) · DiagnosticReport + Observation xét nghiệm
 * (ServiceLaboratoryEntry/Detail) · DiagnosticReport CĐHA-TDCN (ServiceRadiologyEntry) · MedicationRequest
 * (MedicalPrescriptionDetail). Liên kết lượt khám đúng như SP HSBA WinSoft (SSR.RefID = PatientReceiveID, toa theo MedicalRecord).
 * Lượt sau: bệnh án ngoại trú (Composition) + ký số.
 *
 * Identifier theo cơ sở (mã BN / mã tiếp nhận WinSoft chỉ duy nhất trong CSDL 1 cơ sở):
 *   https://viethuong.vn/fhir/sid/ihis-<mã CSKCB>-patient | -receive | -record | -survive
 */
import sql from 'mssql';
import { linkedPatientResource, resolvePatients } from './patient-link.mjs';

export const SID = (cskcb, kind) => `https://viethuong.vn/fhir/sid/ihis-${cskcb}-${kind}`;
const CCCD_SYSTEM = 'https://viethuong.vn/fhir/sid/cccd';
const BHYT_CARD_SYSTEM = 'https://viethuong.vn/fhir/sid/ma-the-bhyt';
const MALK_SYSTEM = 'https://viethuong.vn/fhir/sid/xml130-malik';
const DOI_TUONG_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/doi-tuong';
const DMDC_DOITUONG_KCB_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/dmdc-doituong-kcb';
const ICD10 = 'http://hl7.org/fhir/sid/icd-10';
const LOINC = 'http://loinc.org';

const s = (v) => (v == null ? '' : String(v)).trim();

/**
 * datetime SQL Server (giờ VN, mssql đọc như UTC) → ISO kèm +07:00.
 */
export function vnIso(d) {
  if (!d) return undefined;
  const t = d instanceof Date ? d : new Date(d);
  if (Number.isNaN(t.getTime())) return undefined;
  return t.toISOString().replace(/\.\d{3}Z$/, '+07:00').replace(/Z$/, '+07:00');
}

/** Ngày sinh WinSoft: 'dd/MM/yyyy' hoặc chỉ năm sinh. */
export function birthDate(birthday, birthyear) {
  const b = s(birthday);
  let m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(b);
  if (m) return `${m[3]}-${m[2].padStart(2, '0')}-${m[1].padStart(2, '0')}`;
  m = /^(\d{4})-(\d{2})-(\d{2})/.exec(b);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  const y = Number(birthyear) || Number(b);
  return y > 1880 && y < 2200 ? String(y) : undefined;
}

const num = (v) => {
  const n = Number(String(v ?? '').replace(',', '.').trim());
  return Number.isFinite(n) && n > 0 ? n : undefined;
};

// ---------------------------------------------------------------- đọc WinSoft (chỉ SELECT)

const RANGE = 'CAST(pr.CreateDate AS date) BETWEEN @f AND @t';

export async function readWinsoft(pool, { from, to }) {
  const q = async (text) => {
    const rq = pool.request().input('f', sql.Date, from).input('t', sql.Date, to);
    return (await rq.query(`SET TRANSACTION ISOLATION LEVEL READ UNCOMMITTED; ${text}`)).recordset || [];
  };
  // Bảng lượt 2: lỗi 1 truy vấn (bản WinSoft khác cột) không chặn phần còn lại
  const warnings = [];
  const opt = async (name, text) => {
    try {
      return await q(text);
    } catch (err) {
      warnings.push(`${name}: ${err.message}`);
      return [];
    }
  };
  const [orders, labs, labDetails, rads, rx] = await Promise.all([
    opt(
      'Chỉ định',
      `SELECT sg.ReceiptID, sg.RefID, sg.ServiceCode, sv.ServiceName, sv.ServiceGroupCode, sg.Quantity, sg.CreateDate, sg.WorkDateOrder,
              sg.WorkDateDone, e.EmployeeName AS DoctorName
         FROM SuggestedServiceReceipt sg INNER JOIN PatientReceive pr ON pr.PatientReceiveID = sg.RefID
         LEFT JOIN Service sv ON sv.ServiceCode = sg.ServiceCode LEFT JOIN Employee e ON e.EmployeeCode = sg.EmployeeCodeDoctor
        WHERE ${RANGE} AND sg.ServiceCode <> 'DV000000' AND ISNULL(sg.ReceiptID_DisparityPrice, 0) = 0`
    ),
    opt(
      'Phiếu xét nghiệm',
      `SELECT le.RowID, le.PatientReceiveID, le.PostingDate, le.Conclusion
         FROM ServiceLaboratoryEntry le INNER JOIN PatientReceive pr ON pr.PatientReceiveID = le.PatientReceiveID WHERE ${RANGE}`
    ),
    opt(
      'Kết quả xét nghiệm',
      `SELECT d.RowID, d.RowIDLaboratoryEnTry, d.ServiceCode, d.LaboratoryName, d.ValuesEntry, d.UnitValues, d.ValuedMale, d.ValuedFemale,
              d.SuggestedID, d.Ma_ChiSoXN_CLS, d.STT
         FROM ServiceLaboratoryDetail d INNER JOIN ServiceLaboratoryEntry le ON le.RowID = d.RowIDLaboratoryEnTry
         INNER JOIN PatientReceive pr ON pr.PatientReceiveID = le.PatientReceiveID WHERE ${RANGE}`
    ),
    opt(
      'Kết quả CĐHA',
      `SELECT r.RowID, r.PatientReceiveID, r.ServiceCode, sv.ServiceName, r.Contents, r.Conclusion, r.PostingDate, r.SuggestedID,
              e.EmployeeName AS DoctorName
         FROM ServiceRadiologyEntry r INNER JOIN PatientReceive pr ON pr.PatientReceiveID = r.PatientReceiveID
         LEFT JOIN Service sv ON sv.ServiceCode = r.ServiceCode LEFT JOIN Employee e ON e.EmployeeCode = r.EmployeeCodeDoctor
        WHERE ${RANGE}`
    ),
    opt(
      'Toa thuốc',
      `SELECT a1.RowID, m.PatientReceiveID, m.MedicalRecordCode, a1.ItemCode, i.ItemName, i.ItemContent, a1.Quantity, a1.Morning, a1.Noon,
              a1.Afternoon, a1.Evening, a1.Instruction, a1.DateOfIssues, a1.PostingDate, dvt.UnitOfMeasureName, dd.UsageName,
              e.EmployeeName AS DoctorName
         FROM MedicalPrescriptionDetail a1 INNER JOIN MedicalRecord m ON m.MedicalRecordCode = a1.MedicalRecordCode
         INNER JOIN PatientReceive pr ON pr.PatientReceiveID = m.PatientReceiveID
         LEFT JOIN Items i ON i.ItemCode = a1.ItemCode LEFT JOIN UnitOfMeasure dvt ON dvt.UnitOfMeasureCode = a1.UnitOfMeasureCode_Medi
         LEFT JOIN Usage dd ON dd.UsageCode = i.UsageCode LEFT JOIN Employee e ON e.EmployeeCode = m.EmployeeCodeDoctor
        WHERE ${RANGE}`
    ),
  ]);
  const [receives, patients, cards, records, vitals] = await Promise.all([
    q(`SELECT pr.PatientReceiveID, pr.PatientCode, pr.CreateDate, pr.OutDate, pr.Reason, pr.ObjectCode, pr.MA_LK,
              pr.MA_DOITUONG_KCB, pr.MA_LOAI_KCB, pr.DepartmentCode, d.DepartmentName, pr.Status
         FROM PatientReceive pr LEFT JOIN Department d ON d.DepartmentCode = pr.DepartmentCode
        WHERE ${RANGE} ORDER BY pr.PatientReceiveID`),
    q(`SELECT DISTINCT p.PatientCode, p.PatientName, p.PatientGender, p.PatientBirthday, p.PatientBirthyear,
              p.PatientAddress, p.PatientMobile, p.CMND, p.Allergy, p.MedicalHistory
         FROM Patients p INNER JOIN PatientReceive pr ON pr.PatientCode = p.PatientCode
        WHERE ${RANGE}`),
    q(`SELECT b.PatientReceiveID, b.PatientCode, b.Serial, b.KCBBDCodeFull, b.KCBBDCode, b.StartDate, b.EndDate
         FROM BHYT b INNER JOIN PatientReceive pr ON pr.PatientReceiveID = b.PatientReceiveID
        WHERE ${RANGE} AND ISNULL(b.Serial,'') <> ''`),
    q(`SELECT m.MedicalRecordCode, m.PatientReceiveID, m.PatientCode, m.PostingDate, m.ICD10_Custom, m.ICD10Name_Custom,
              m.DiagnosisCustom, m.Symptoms, m.Treatments, m.Advices, m.ICD10KT_RV_Full, e.EmployeeName AS DoctorName
         FROM MedicalRecord m INNER JOIN PatientReceive pr ON pr.PatientReceiveID = m.PatientReceiveID
         LEFT JOIN Employee e ON e.EmployeeCode = m.EmployeeCodeDoctor
        WHERE ${RANGE} AND ISNULL(m.Hide,0) = 0`),
    q(`SELECT sv.RowID, sv.PatientCode, sv.RefID, sv.CreateDate, sv.Pulse, sv.Temperature, sv.BloodPressure,
              sv.BloodPressure1, sv.Weight, sv.Hight, sv.Breath, sv.BMI, sv.SPO2
         FROM SurviveSign sv INNER JOIN PatientReceive pr ON pr.PatientReceiveID = sv.RefID
        WHERE ${RANGE}`),
  ]);
  return { receives, patients, cards, records, vitals, orders, labs, labDetails, rads, rx, warnings };
}

/** RTF → văn bản: bỏ nhóm khai báo (fonttbl, colortbl, stylesheet, info, \\*…), đổi \\par → xuống dòng, \\uN / \\'hh → ký tự. */
export function rtfToText(rtf) {
  const SKIP = /^(fonttbl|colortbl|stylesheet|info|pict|header|footer|listtable|listoverridetable|generator|themedata|latentstyles|rsidtbl|xmlnstbl|datastore)$/;
  let out = '';
  const stack = [];
  let skip = false;
  let ucSkip = 0;
  for (let i = 0; i < rtf.length; i++) {
    const c = rtf[i];
    if (c === '{') {
      stack.push(skip);
      continue;
    }
    if (c === '}') {
      skip = stack.pop() ?? false;
      continue;
    }
    if (c === '\\') {
      const n = rtf[i + 1];
      if (n === '\\' || n === '{' || n === '}') {
        if (!skip) out += n;
        i++;
        continue;
      }
      if (n === '*') {
        skip = true;
        i++;
        continue;
      }
      if (n === "'") {
        const hex = rtf.slice(i + 2, i + 4);
        if (!skip && ucSkip <= 0) out += String.fromCharCode(parseInt(hex, 16));
        ucSkip = Math.max(0, ucSkip - 1);
        i += 3;
        continue;
      }
      const m = /^([a-zA-Z]+)(-?\d+)? ?/.exec(rtf.slice(i + 1));
      if (!m) {
        i++;
        continue;
      }
      i += m[0].length;
      const word = m[1];
      if (SKIP.test(word)) skip = true;
      else if (!skip) {
        if (word === 'par' || word === 'line') out += '\n';
        else if (word === 'tab') out += '\t';
        else if (word === 'u') {
          const code = Number(m[2]);
          out += String.fromCharCode(code < 0 ? code + 65536 : code);
          ucSkip = 1;
        }
      }
      continue;
    }
    if (c === '\r' || c === '\n') continue;
    if (!skip) {
      if (ucSkip > 0) ucSkip--;
      else out += c;
    }
  }
  return out;
}

/** Nội dung kết quả CĐHA WinSoft có thể là RTF / HTML → văn bản thường. */
export function plainText(v) {
  let t = s(v);
  if (!t) return '';
  if (t.startsWith('{\\rtf')) {
    t = rtfToText(t);
  } else if (/<\/?[a-z][^>]*>/i.test(t)) {
    t = t.replace(/<br\s*\/?>/gi, '\n').replace(/<\/p>/gi, '\n').replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
  }
  return t.replace(/\r/g, '').replace(/\n{3,}/g, '\n\n').trim();
}

const b64 = (t) => Buffer.from(t, 'utf8').toString('base64');

// ---------------------------------------------------------------- ánh xạ → FHIR (thuần, test được)

function patientRes(cs, p, orgRef) {
  const ids = [{ system: SID(cs, 'patient'), value: s(p.PatientCode) }];
  if (/^\d{9,12}$/.test(s(p.CMND))) ids.push({ system: CCCD_SYSTEM, value: s(p.CMND) });
  const g = Number(p.PatientGender);
  return {
    resourceType: 'Patient',
    active: true,
    identifier: ids,
    name: [{ use: 'official', text: s(p.PatientName) }],
    gender: g === 1 ? 'male' : g === 0 ? 'female' : 'unknown',
    birthDate: birthDate(p.PatientBirthday, p.PatientBirthyear),
    telecom: s(p.PatientMobile) ? [{ system: 'phone', value: s(p.PatientMobile) }] : undefined,
    address: s(p.PatientAddress) ? [{ use: 'home', text: s(p.PatientAddress), country: 'VN' }] : undefined,
    managingOrganization: orgRef,
    meta: { accounts: [orgRef], tag: [{ system: 'https://viethuong.vn/fhir/CodeSystem/nguon-du-lieu', code: 'winsoft' }] },
  };
}

/** Thông tin để ghép BN với hồ sơ đã có (mã WinSoft · CCCD · thẻ BHYT · năm sinh). */
export function patientKeys(cs, orgRef, data, receiveIds) {
  const want = new Set(receiveIds.map(String));
  const codes = new Set(data.receives.filter((r) => want.has(String(r.PatientReceiveID))).map((r) => s(r.PatientCode)));
  const out = [];
  for (const code of codes) {
    const p = data.patients.find((x) => s(x.PatientCode) === code);
    if (!p) continue;
    const resource = patientRes(cs, p, orgRef);
    const card = s(data.cards.find((c) => s(c.PatientCode) === code)?.Serial).toUpperCase();
    out.push({ code, cccd: /^\d{9,12}$/.test(s(p.CMND)) ? s(p.CMND) : '', card, birthDate: resource.birthDate, resource });
  }
  return out;
}

const VITALS = [
  ['Pulse', '8867-4', 'Mạch', '/min'],
  ['Temperature', '8310-5', 'Nhiệt độ', 'Cel'],
  ['Breath', '9279-1', 'Nhịp thở', '/min'],
  ['Weight', '29463-7', 'Cân nặng', 'kg'],
  ['Hight', '8302-2', 'Chiều cao', 'cm'],
  ['BMI', '39156-5', 'BMI', 'kg/m2'],
  ['SPO2', '59408-5', 'SpO2', '%'],
];

/** Bundle transaction cho các lượt khám (ref nội bộ urn:uuid, PUT có điều kiện theo identifier). */
/** linked: Map mã BN WinSoft → Patient có sẵn (đã gộp, có id) — ghi vào đó thay vì tạo BN mới. */
export function buildBundle(cs, orgRef, data, receiveIds, linked) {
  const want = new Set(receiveIds.map(String));
  const recs = data.receives.filter((r) => want.has(String(r.PatientReceiveID)));
  const entries = [];
  const put = (res, idSys, idVal) => {
    const fullUrl = `urn:uuid:${idSys.split('/').pop()}-${idVal}`.replace(/[^a-zA-Z0-9:\-.]/g, '-');
    entries.push({
      fullUrl,
      resource: res,
      request: { method: 'PUT', url: `${res.resourceType}?identifier=${encodeURIComponent(`${idSys}|${idVal}`)}` },
    });
    return { reference: fullUrl };
  };
  const patRef = new Map();
  for (const code of new Set(recs.map((r) => s(r.PatientCode)))) {
    const p = data.patients.find((x) => s(x.PatientCode) === code);
    if (!p) continue;
    const lk = linked?.get(code);
    if (lk?.id) {
      entries.push({ resource: lk, request: { method: 'PUT', url: `Patient/${lk.id}` } });
      patRef.set(code, { reference: `Patient/${lk.id}`, display: s(p.PatientName) });
      continue;
    }
    const ref = put(patientRes(cs, p, orgRef), SID(cs, 'patient'), code);
    patRef.set(code, { ...ref, display: s(p.PatientName) });
  }
  for (const r of recs) {
    const id = s(r.PatientReceiveID);
    const subject = patRef.get(s(r.PatientCode));
    if (!subject) continue;
    const ids = [{ system: SID(cs, 'receive'), value: id }];
    if (s(r.MA_LK)) ids.push({ system: MALK_SYSTEM, value: s(r.MA_LK) });
    const obj = Number(r.ObjectCode);
    const encRef = put(
      {
        resourceType: 'Encounter',
        status: r.OutDate ? 'finished' : 'in-progress',
        class: { system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode', code: 'AMB', display: 'ambulatory' },
        identifier: ids,
        subject,
        serviceProvider: orgRef,
        period: { start: vnIso(r.CreateDate), end: vnIso(r.OutDate) },
        type: [{ coding: [{ system: DOI_TUONG_SYSTEM, code: obj === 1 ? '1' : '2' }], text: obj === 1 ? 'BHYT' : 'Dịch vụ' }],
        reasonCode: s(r.Reason) ? [{ text: s(r.Reason) }] : undefined,
        location: s(r.DepartmentName) ? [{ location: { display: s(r.DepartmentName) } }] : undefined,
        hospitalization: s(r.MA_DOITUONG_KCB)
          ? { admitSource: { coding: [{ code: 'dung-tuyen' }, { system: DMDC_DOITUONG_KCB_SYSTEM, code: s(r.MA_DOITUONG_KCB) }] } }
          : undefined,
        meta: { accounts: [orgRef], tag: [{ system: 'https://viethuong.vn/fhir/CodeSystem/nguon-du-lieu', code: 'winsoft' }] },
      },
      SID(cs, 'receive'),
      id
    );
    const enc = { ...encRef, display: `Lượt khám WinSoft ${id}` };
    for (const c of data.cards.filter((x) => s(x.PatientReceiveID) === id).slice(0, 1)) {
      const serial = s(c.Serial).toUpperCase();
      put(
        {
          resourceType: 'Coverage',
          status: 'active',
          identifier: [{ system: BHYT_CARD_SYSTEM, value: serial }],
          subscriberId: serial,
          beneficiary: subject,
          payor: [{ display: 'BHXH Việt Nam' }],
          type: { coding: [{ system: DOI_TUONG_SYSTEM, code: '1', display: 'BHYT' }], text: 'BHYT' },
          period: { start: c.StartDate ? vnIso(c.StartDate)?.slice(0, 10) : undefined, end: c.EndDate ? vnIso(c.EndDate)?.slice(0, 10) : undefined },
          class: s(c.KCBBDCodeFull || c.KCBBDCode)
            ? [{ type: { text: 'Nơi KCB ban đầu' }, value: s(c.KCBBDCodeFull || c.KCBBDCode).replace(/[-\s]/g, ''), name: 'Mã ĐKBĐ' }]
            : undefined,
          meta: { accounts: [orgRef] },
        },
        BHYT_CARD_SYSTEM,
        serial
      );
    }
    for (const m of data.records.filter((x) => s(x.PatientReceiveID) === id)) {
      const icd = s(m.ICD10_Custom);
      const notes = [
        s(m.Symptoms) && `Triệu chứng: ${s(m.Symptoms)}`,
        s(m.Treatments) && `Điều trị: ${s(m.Treatments)}`,
        s(m.Advices) && `Lời dặn: ${s(m.Advices)}`,
        s(m.ICD10KT_RV_Full) && `Bệnh kèm: ${s(m.ICD10KT_RV_Full)}`,
      ].filter(Boolean);
      put(
        {
          resourceType: 'Condition',
          identifier: [{ system: SID(cs, 'record'), value: s(m.MedicalRecordCode) }],
          clinicalStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-clinical', code: 'active' }] },
          verificationStatus: { coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-ver-status', code: 'confirmed' }] },
          category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/condition-category', code: 'encounter-diagnosis' }] }],
          code: icd
            ? { coding: [{ system: ICD10, code: icd, display: s(m.ICD10Name_Custom) || undefined }], text: s(m.ICD10Name_Custom) || s(m.DiagnosisCustom) || icd }
            : { text: s(m.DiagnosisCustom) || 'Chưa ghi chẩn đoán' },
          subject,
          encounter: enc,
          recordedDate: vnIso(m.PostingDate),
          asserter: s(m.DoctorName) ? { display: s(m.DoctorName) } : undefined,
          note: notes.length ? notes.map((text) => ({ text })) : undefined,
          meta: { accounts: [orgRef] },
        },
        SID(cs, 'record'),
        s(m.MedicalRecordCode)
      );
    }
    for (const v of data.vitals.filter((x) => s(x.RefID) === id)) {
      const when = vnIso(v.CreateDate);
      const base = (code, display, extra) => ({
        resourceType: 'Observation',
        status: 'final',
        category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'vital-signs' }] }],
        code: { coding: [{ system: LOINC, code, display }], text: display },
        subject,
        encounter: enc,
        effectiveDateTime: when,
        meta: { accounts: [orgRef] },
        ...extra,
      });
      for (const [col, code, display, unit] of VITALS) {
        const val = num(v[col]);
        if (val == null) continue;
        const key = `${s(v.RowID)}-${code}`;
        put(
          base(code, display, {
            identifier: [{ system: SID(cs, 'survive'), value: key }],
            valueQuantity: { value: val, unit, system: 'http://unitsofmeasure.org', code: unit },
          }),
          SID(cs, 'survive'),
          key
        );
      }
      // Huyết áp: "120/80" hoặc BloodPressure (tâm thu) + BloodPressure1 (tâm trương)
      const bp = /^(\d{2,3})\s*\/\s*(\d{2,3})$/.exec(s(v.BloodPressure));
      const sys = bp ? Number(bp[1]) : num(v.BloodPressure);
      const dia = bp ? Number(bp[2]) : num(v.BloodPressure1);
      if (sys && dia) {
        const key = `${s(v.RowID)}-85354-9`;
        put(
          base('85354-9', 'Huyết áp', {
            identifier: [{ system: SID(cs, 'survive'), value: key }],
            component: [
              { code: { coding: [{ system: LOINC, code: '8480-6', display: 'Tâm thu' }] }, valueQuantity: { value: sys, unit: 'mm[Hg]', system: 'http://unitsofmeasure.org', code: 'mm[Hg]' } },
              { code: { coding: [{ system: LOINC, code: '8462-4', display: 'Tâm trương' }] }, valueQuantity: { value: dia, unit: 'mm[Hg]', system: 'http://unitsofmeasure.org', code: 'mm[Hg]' } },
            ],
          }),
          SID(cs, 'survive'),
          key
        );
      }
    }
    // ---- Lượt 2: chỉ định, kết quả CLS, toa thuốc
    const srRef = new Map();
    for (const o of (data.orders || []).filter((x) => s(x.RefID) === id)) {
      const key = s(o.ReceiptID);
      const ref = put(
        {
          resourceType: 'ServiceRequest',
          identifier: [{ system: SID(cs, 'order'), value: key }],
          status: o.WorkDateDone ? 'completed' : 'active',
          intent: 'order',
          category: [{ text: s(o.ServiceGroupCode) === 'XN' ? 'Xét nghiệm' : s(o.ServiceGroupCode) || 'Dịch vụ' }],
          code: { coding: [{ system: SID(cs, 'service'), code: s(o.ServiceCode), display: s(o.ServiceName) || undefined }], text: s(o.ServiceName) || s(o.ServiceCode) },
          quantityQuantity: num(o.Quantity) ? { value: num(o.Quantity) } : undefined,
          subject,
          encounter: enc,
          authoredOn: vnIso(o.WorkDateOrder || o.CreateDate),
          requester: s(o.DoctorName) ? { display: s(o.DoctorName) } : undefined,
          occurrenceDateTime: vnIso(o.WorkDateDone),
          meta: { accounts: [orgRef] },
        },
        SID(cs, 'order'),
        key
      );
      srRef.set(key, ref);
    }
    for (const le of (data.labs || []).filter((x) => s(x.PatientReceiveID) === id)) {
      const when = vnIso(le.PostingDate);
      const details = (data.labDetails || []).filter((d) => s(d.RowIDLaboratoryEnTry) === s(le.RowID));
      const results = [];
      const basedOn = new Map();
      for (const d of details) {
        const key = s(d.RowID);
        const raw = s(d.ValuesEntry);
        const n = /^-?\d+([.,]\d+)?$/.test(raw) ? Number(raw.replace(',', '.')) : undefined;
        const range = [s(d.ValuedMale) && `Nam: ${s(d.ValuedMale)}`, s(d.ValuedFemale) && `Nữ: ${s(d.ValuedFemale)}`].filter(Boolean).join(' · ');
        const sr = srRef.get(s(d.SuggestedID));
        if (sr) basedOn.set(s(d.SuggestedID), sr);
        results.push(
          put(
            {
              resourceType: 'Observation',
              identifier: [{ system: SID(cs, 'labresult'), value: key }],
              status: 'final',
              category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'laboratory' }] }],
              code: {
                coding: s(d.Ma_ChiSoXN_CLS) ? [{ system: SID(cs, 'chiso-xn'), code: s(d.Ma_ChiSoXN_CLS), display: s(d.LaboratoryName) || undefined }] : undefined,
                text: s(d.LaboratoryName) || s(d.ServiceCode),
              },
              subject,
              encounter: enc,
              basedOn: sr ? [sr] : undefined,
              effectiveDateTime: when,
              valueQuantity: n != null ? { value: n, unit: s(d.UnitValues) || undefined } : undefined,
              valueString: n == null && raw ? raw : undefined,
              referenceRange: range ? [{ text: range }] : undefined,
              meta: { accounts: [orgRef] },
            },
            SID(cs, 'labresult'),
            key
          )
        );
      }
      put(
        {
          resourceType: 'DiagnosticReport',
          identifier: [{ system: SID(cs, 'lab'), value: s(le.RowID) }],
          status: 'final',
          category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/v2-0074', code: 'LAB', display: 'Xét nghiệm' }] }],
          code: { text: 'Phiếu kết quả xét nghiệm' },
          subject,
          encounter: enc,
          basedOn: basedOn.size ? [...basedOn.values()] : undefined,
          effectiveDateTime: when,
          issued: when,
          result: results.length ? results : undefined,
          conclusion: s(le.Conclusion) || undefined,
          meta: { accounts: [orgRef] },
        },
        SID(cs, 'lab'),
        s(le.RowID)
      );
    }
    for (const r of (data.rads || []).filter((x) => s(x.PatientReceiveID) === id)) {
      const when = vnIso(r.PostingDate);
      const moTa = plainText(r.Contents);
      const sr = srRef.get(s(r.SuggestedID));
      put(
        {
          resourceType: 'DiagnosticReport',
          identifier: [{ system: SID(cs, 'rad'), value: s(r.RowID) }],
          status: 'final',
          category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/v2-0074', code: 'RAD', display: 'Chẩn đoán hình ảnh - TDCN' }] }],
          code: { coding: [{ system: SID(cs, 'service'), code: s(r.ServiceCode), display: s(r.ServiceName) || undefined }], text: s(r.ServiceName) || s(r.ServiceCode) },
          subject,
          encounter: enc,
          basedOn: sr ? [sr] : undefined,
          effectiveDateTime: when,
          issued: when,
          resultsInterpreter: s(r.DoctorName) ? [{ display: s(r.DoctorName) }] : undefined,
          conclusion: plainText(r.Conclusion) || undefined,
          presentedForm: moTa ? [{ contentType: 'text/plain; charset=utf-8', language: 'vi', title: 'Mô tả', data: b64(moTa) }] : undefined,
          meta: { accounts: [orgRef] },
        },
        SID(cs, 'rad'),
        s(r.RowID)
      );
    }
    for (const m of (data.rx || []).filter((x) => s(x.PatientReceiveID) === id)) {
      const key = s(m.RowID);
      const lieu = [
        s(m.Morning) && `Sáng ${s(m.Morning)}`,
        s(m.Noon) && `Trưa ${s(m.Noon)}`,
        s(m.Afternoon) && `Chiều ${s(m.Afternoon)}`,
        s(m.Evening) && `Tối ${s(m.Evening)}`,
      ]
        .filter(Boolean)
        .join(', ');
      const days = num(m.DateOfIssues);
      put(
        {
          resourceType: 'MedicationRequest',
          identifier: [{ system: SID(cs, 'rx'), value: key }],
          status: 'completed',
          intent: 'order',
          medicationCodeableConcept: {
            coding: [{ system: SID(cs, 'item'), code: s(m.ItemCode), display: s(m.ItemName) || undefined }],
            text: [s(m.ItemName), s(m.ItemContent)].filter(Boolean).join(' ') || s(m.ItemCode),
          },
          subject,
          encounter: enc,
          authoredOn: vnIso(m.PostingDate),
          requester: s(m.DoctorName) ? { display: s(m.DoctorName) } : undefined,
          dosageInstruction: [
            {
              text: [s(m.UsageName), lieu, s(m.Instruction)].filter(Boolean).join(' · ') || undefined,
              route: s(m.UsageName) ? { text: s(m.UsageName) } : undefined,
            },
          ],
          dispenseRequest: {
            quantity: num(m.Quantity) ? { value: num(m.Quantity), unit: s(m.UnitOfMeasureName) || undefined } : undefined,
            expectedSupplyDuration: days ? { value: days, unit: 'ngày', system: 'http://unitsofmeasure.org', code: 'd' } : undefined,
          },
          meta: { accounts: [orgRef] },
        },
        SID(cs, 'rx'),
        key
      );
    }
  }
  return { resourceType: 'Bundle', type: 'transaction', entry: entries };
}

// ---------------------------------------------------------------- chạy job

const jobs = new Map();
let seq = 0;

export function emrJob(id) {
  return jobs.get(id);
}

/**
 * Chạy đồng bộ (nền). medplum: client ghi vào DB HSBA ĐT (emr-target.mjs → emrMedplum). dryRun: chỉ đọc + đếm, không ghi.
 * onDone(job): gọi khi kết thúc (lịch đồng bộ ghi lại trạng thái lần chạy).
 */
export function startEmrSync({ cskcb, pool, medplum, from, to, dryRun, by, target, onDone }) {
  const job = {
    id: `${Date.now().toString(36)}${(++seq).toString(36)}`,
    cskcb,
    from,
    to,
    dryRun: !!dryRun,
    target: target || 'Medplum của hệ thống',
    by,
    status: 'running',
    startedAt: new Date().toISOString(),
    counts: {},
    done: 0,
    total: 0,
    errors: [],
    logs: [],
  };
  const log = (m) => {
    job.logs.push(`${new Date().toISOString().slice(11, 19)}  ${m}`);
    if (job.logs.length > 300) job.logs.shift();
  };
  jobs.set(job.id, job);
  (async () => {
    try {
      const org = await medplum.searchOne('Organization', { identifier: `https://viethuong.vn/fhir/sid/ma-cskcb|${cskcb}` });
      if (!org?.id) throw new Error(`Chưa có Organization cơ sở ${cskcb} (npm run seed:orgs)`);
      const orgRef = { reference: `Organization/${org.id}`, display: org.name };
      log(`Đọc WinSoft cơ sở ${cskcb}: ${from} → ${to} · ghi vào DB HSBA ĐT: ${job.target}`);
      const data = await readWinsoft(pool, { from, to });
      for (const w of data.warnings || []) {
        job.errors.push(`Không đọc được ${w}`);
        log(`! Không đọc được ${w}`);
      }
      log(
        `Đọc xong: ${data.receives.length} lượt khám · ${data.patients.length} BN · ${data.cards.length} thẻ BHYT · ${data.records.length} hồ sơ khám · ${data.vitals.length} lần đo sinh hiệu · ${data.orders.length} chỉ định · ${data.labDetails.length} chỉ số XN · ${data.rads.length} kết quả CĐHA · ${data.rx.length} dòng toa`
      );
      const ids = data.receives.map((r) => r.PatientReceiveID);
      job.total = ids.length;
      const CHUNK = 10;
      for (let i = 0; i < ids.length; i += CHUNK) {
        const part = ids.slice(i, i + CHUNK);
        // Ghép với BN đã có (cùng cơ sở): mã WinSoft → CCCD → thẻ BHYT — chỉ đọc Medplum
        const keys = patientKeys(cskcb, orgRef, data, part);
        const linked = new Map();
        try {
          const found = await resolvePatients(medplum, org.id, keys, SID(cskcb, 'patient'));
          for (const k of keys) {
            const m = found.get(k.code);
            if (m?.existing) {
              linked.set(k.code, linkedPatientResource(m, k.resource));
              if (m.how !== 'winsoft') job.counts[`Ghép BN theo ${m.how === 'cccd' ? 'CCCD' : 'thẻ BHYT'}`] = (job.counts[`Ghép BN theo ${m.how === 'cccd' ? 'CCCD' : 'thẻ BHYT'}`] || 0) + 1;
            } else if (m?.ambiguous) {
              job.counts['BN trùng cần ghép tay'] = (job.counts['BN trùng cần ghép tay'] || 0) + 1;
              log(`! BN WinSoft ${k.code}: trùng ${m.ambiguous.length} hồ sơ theo ${m.how} — tạo riêng, ghép tay ở "Ghép hồ sơ trùng"`);
            }
          }
        } catch (err) {
          log(`! không dò được BN có sẵn: ${err.message}`);
        }
        const bundle = buildBundle(cskcb, orgRef, data, part, linked);
        for (const e of bundle.entry) job.counts[e.resource.resourceType] = (job.counts[e.resource.resourceType] || 0) + 1;
        if (!job.dryRun && bundle.entry.length) {
          try {
            await medplum.executeBatch(bundle);
          } catch (err) {
            job.errors.push(`Lượt ${part[0]}…${part[part.length - 1]}: ${err.message}`);
            log(`! lỗi ghi nhóm lượt ${part[0]}…: ${err.message}`);
          }
        }
        job.done = Math.min(ids.length, i + CHUNK);
        if (job.done % 200 === 0 || job.done === ids.length) log(`${job.done}/${ids.length} lượt khám`);
      }
      job.status = job.errors.length ? 'done-with-errors' : 'done';
      log(
        `${job.dryRun ? 'CHẠY THỬ (không ghi) — ' : ''}Xong: ${Object.entries(job.counts)
          .map(([k, v]) => `${v} ${k}`)
          .join(', ')}`
      );
    } catch (err) {
      job.status = 'failed';
      job.errors.push(err.message || String(err));
      log(`LỖI: ${err.message || err}`);
    } finally {
      job.finishedAt = new Date().toISOString();
      await pool.close().catch(() => {});
      try {
        onDone?.(job);
      } catch (err) {
        console.warn(`[emr-sync] onDone: ${err.message}`);
      }
    }
  })();
  return job;
}
