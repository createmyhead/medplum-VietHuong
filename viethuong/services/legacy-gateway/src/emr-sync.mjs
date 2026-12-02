/**
 * Đồng bộ hồ sơ khám WinSoft → FHIR (Medplum) — nền cho hồ sơ bệnh án điện tử (TT 13/2025/TT-BYT).
 * WinSoft frmHSBA_Synchronize / frmRpt_DSDotDieuTri ("DS BN điều trị && Đồng bộ HSBA").
 *
 * Nguồn: CSDL WinSoft của cơ sở (bản sao máy dev hoặc server production — CHỈ ĐỌC, chỉ SELECT).
 * Đích: Medplum, ghi bằng PUT có điều kiện theo identifier → chạy lại bao nhiêu lần cũng không nhân bản.
 *
 * Lượt 1 (bản này): Patient · Coverage (thẻ BHYT) · Encounter (PatientReceive) · Condition (MedicalRecord: ICD-10,
 * triệu chứng, hướng điều trị) · Observation sinh hiệu (SurviveSign).
 * Lượt sau: chỉ định / kết quả CLS, toa thuốc, bệnh án ngoại trú (Composition) + ký số.
 *
 * Identifier theo cơ sở (mã BN / mã tiếp nhận WinSoft chỉ duy nhất trong CSDL 1 cơ sở):
 *   https://viethuong.vn/fhir/sid/ihis-<mã CSKCB>-patient | -receive | -record | -survive
 */
import sql from 'mssql';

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
  return { receives, patients, cards, records, vitals };
}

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
    meta: { accounts: [orgRef] },
  };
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
export function buildBundle(cs, orgRef, data, receiveIds) {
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
 * Chạy đồng bộ (nền). medplum: client quản trị (adminMedplum). dryRun: chỉ đọc + đếm, không ghi Medplum.
 */
export function startEmrSync({ cskcb, pool, medplum, from, to, dryRun, by }) {
  const job = {
    id: `${Date.now().toString(36)}${(++seq).toString(36)}`,
    cskcb,
    from,
    to,
    dryRun: !!dryRun,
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
      log(`Đọc WinSoft cơ sở ${cskcb}: ${from} → ${to}`);
      const data = await readWinsoft(pool, { from, to });
      log(
        `Đọc xong: ${data.receives.length} lượt khám · ${data.patients.length} BN · ${data.cards.length} thẻ BHYT · ${data.records.length} hồ sơ khám · ${data.vitals.length} lần đo sinh hiệu`
      );
      const ids = data.receives.map((r) => r.PatientReceiveID);
      job.total = ids.length;
      const CHUNK = 20;
      for (let i = 0; i < ids.length; i += CHUNK) {
        const part = ids.slice(i, i + CHUNK);
        const bundle = buildBundle(cskcb, orgRef, data, part);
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
    }
  })();
  return job;
}
