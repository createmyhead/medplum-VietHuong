/**
 * Fake dữ liệu demo để xem UI HIS (Tân Phú 75440 + vài lượt Định Quán).
 *
 *   npm run seed:fake
 *
 * Tạo: Patient, Encounter+STT, ServiceRequest khám/CLS (có/không cổng thu),
 * MedicationRequest, vài Specimen/DiagnosticReport stub.
 */
import { MedplumClient } from '@medplum/core';

const BASE_URL = process.env.MEDPLUM_BASE_URL || 'http://localhost:8103/';
const MA = 'https://viethuong.vn/fhir/sid/ma-cskcb';
const CCCD = 'https://viethuong.vn/fhir/sid/cccd';
const DOI_TUONG = 'https://viethuong.vn/fhir/CodeSystem/doi-tuong';
const STT_SYS = 'https://viethuong.vn/fhir/CodeSystem/task-code';
const STT_CODE = 'cap-stt';
const PAY_SYS = 'https://viethuong.vn/fhir/CodeSystem/payment-gate';
const DV_KHAM = 'https://viethuong.vn/fhir/CodeSystem/dich-vu-kham';
const ROLE_SYS = 'https://viethuong.vn/fhir/CodeSystem/staff-role';
const KSK_SYS = 'https://viethuong.vn/fhir/CodeSystem/ksk';

const PATIENTS_75440 = [
  { name: 'Nguyễn Văn An', gender: 'male', birthDate: '1985-03-12', cccd: '079085001001', phone: '0901111001', doiTuong: '2', room: 'clinic-1', exam: 'cong-kham', sttStatus: 'ready' },
  { name: 'Trần Thị Bình', gender: 'female', birthDate: '1992-07-22', cccd: '079092002002', phone: '0901111002', doiTuong: '1', room: 'clinic-1', exam: 'kham-noi', sttStatus: 'ready', bhyt: 'DN4012345678901' },
  { name: 'Lê Minh Cường', gender: 'male', birthDate: '1978-11-05', cccd: '079078003003', phone: '0901111003', doiTuong: '2', room: 'clinic-2', exam: 'kham-ngoai', sttStatus: 'ready' },
  { name: 'Phạm Thu Dung', gender: 'female', birthDate: '2015-01-18', cccd: '079015004004', phone: '0901111004', doiTuong: '1', room: 'clinic-nhi', exam: 'kham-nhi', sttStatus: 'ready', bhyt: 'DN4098765432109' },
  { name: 'Hoàng Văn Em', gender: 'male', birthDate: '1960-09-30', cccd: '079060005005', phone: '0901111005', doiTuong: '3', room: 'clinic-1', exam: 'cong-kham', sttStatus: 'in-progress' },
  { name: 'Võ Thị Phương', gender: 'female', birthDate: '1988-04-08', cccd: '079088006006', phone: '0901111006', doiTuong: '2', room: 'clinic-2', exam: 'kham-tmh', sttStatus: 'ready', cls: ['xn', 'cdha'], clsPaid: false },
  { name: 'Đặng Quốc Huy', gender: 'male', birthDate: '1995-12-01', cccd: '079095007007', phone: '0901111007', doiTuong: '2', room: 'clinic-1', exam: 'cong-kham', sttStatus: 'ready', cls: ['xn'], clsPaid: true },
  { name: 'Bùi Thị Lan', gender: 'female', birthDate: '2001-06-14', cccd: '079001008008', phone: '0901111008', doiTuong: '2', room: 'clinic-2', exam: 'kham-mat', sttStatus: 'ready', cls: ['cdha'], clsPaid: true },
  { name: 'Ngô Văn Khoa', gender: 'male', birthDate: '1972-02-28', cccd: '079072009009', phone: '0901111009', doiTuong: '1', room: 'clinic-1', exam: 'kham-noi', sttStatus: 'ready', pharmacy: true },
  { name: 'Đỗ Thị Mai', gender: 'female', birthDate: '1990-08-19', cccd: '079090010010', phone: '0901111010', doiTuong: '2', room: 'clinic-nhi', exam: 'kham-nhi', sttStatus: 'completed' },
  { name: 'Lý Hoàng Nam', gender: 'male', birthDate: '1983-05-25', cccd: '079083011011', phone: '0901111011', doiTuong: '2', room: 'clinic-1', exam: 'cong-kham', ksk: true, hinhThuc: 'dinh-ky', bieuMau: '03', sttStatus: 'ready' },
  { name: 'Trịnh Thị Oanh', gender: 'female', birthDate: '1998-10-03', cccd: '079098012012', phone: '0901111012', doiTuong: '2', room: 'clinic-2', exam: 'cong-kham', ksk: true, hinhThuc: 'theo-yeu-cau', bieuMau: '03', sttStatus: 'ready' },
];

const PATIENTS_75298 = [
  { name: 'Phan Văn Quang', gender: 'male', birthDate: '1987-01-09', cccd: '075087013013', phone: '0902222001', doiTuong: '2', room: 'clinic-1', exam: 'cong-kham', sttStatus: 'ready' },
  { name: 'Huỳnh Thị Rạng', gender: 'female', birthDate: '1993-03-17', cccd: '075093014014', phone: '0902222002', doiTuong: '1', room: 'clinic-1', exam: 'kham-noi', sttStatus: 'ready', bhyt: 'DN4011122233344' },
];

const EXAM_LABEL = {
  'cong-kham': 'Công khám đa khoa',
  'kham-noi': 'Khám nội',
  'kham-ngoai': 'Khám ngoại',
  'kham-nhi': 'Khám nhi',
  'kham-tmh': 'Khám TMH',
  'kham-mat': 'Khám mắt',
};

function splitName(fullName) {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return { family: parts[0], given: [parts[0]] };
  return { family: parts[parts.length - 1], given: parts.slice(0, -1) };
}

function doiTuongText(code) {
  return code === '1' ? 'BHYT' : code === '3' ? 'Miễn phí' : 'Dịch vụ';
}

async function login(medplum) {
  const email = process.env.MEDPLUM_EMAIL || 'admin@example.com';
  const password = process.env.MEDPLUM_PASSWORD || 'medplum_admin';
  const result = await medplum.startLogin({ email, password });
  if (!result.code) throw new Error(`Login incomplete: ${JSON.stringify(result)}`);
  await medplum.processCode(result.code);
  console.log(`Logged in as ${email}`);
}

async function loadSite(medplum, cskcb) {
  const org = await medplum.searchOne('Organization', { identifier: `${MA}|${cskcb}` });
  if (!org?.id) throw new Error(`Missing Organization ${cskcb} — chạy seed:orgs`);

  const locs = await medplum.searchResources('Location', {
    organization: `Organization/${org.id}`,
    status: 'active',
    _count: 50,
  });
  const byCode = {};
  for (const loc of locs) {
    const code = loc.identifier?.find((i) => i.system === MA)?.value;
    if (code) byCode[code.replace(`${cskcb}-`, '')] = loc;
  }

  const roles = await medplum.searchResources('PractitionerRole', {
    organization: `Organization/${org.id}`,
    role: `${ROLE_SYS}|bac-si`,
    _count: 20,
  });
  const doctor = roles[0];
  const doctorId = doctor?.practitioner?.reference?.split('/')[1];
  const doctorDisplay = doctor?.practitioner?.display || 'Bác sĩ demo';

  return {
    org,
    orgRef: { reference: `Organization/${org.id}`, display: org.name },
    cskcb,
    locs: byCode,
    doctorId,
    doctorDisplay,
  };
}

async function upsertPatient(medplum, p) {
  const existing = await medplum.searchOne('Patient', { identifier: `${CCCD}|${p.cccd}` });
  const name = splitName(p.name);
  const body = {
    resourceType: 'Patient',
    active: true,
    name: [{ use: 'official', family: name.family, given: name.given, text: p.name }],
    birthDate: p.birthDate,
    gender: p.gender,
    telecom: [{ system: 'phone', value: p.phone }],
    identifier: [{ system: CCCD, value: p.cccd }],
  };
  if (existing?.id) {
    return medplum.updateResource({ ...existing, ...body, id: existing.id });
  }
  return medplum.createResource(body);
}

async function nextStt(medplum, site, startFrom) {
  const day = new Date().toISOString().slice(0, 10);
  const list = await medplum.searchResources('Task', {
    code: `${STT_SYS}|${STT_CODE}`,
    'authored-on': `ge${day}`,
    _compartment: `Organization/${site.org.id}`,
    _count: 200,
  });
  let max = startFrom - 1;
  for (const t of list) {
    const raw = t.identifier?.find((i) => i.system === `${STT_SYS}/number`)?.value;
    const n = Number(raw);
    if (Number.isFinite(n) && n > max) max = n;
  }
  return String(max + 1);
}

async function createVisit(medplum, site, p, sttNum) {
  const room = site.locs[p.room] || site.locs['clinic-1'];
  if (!room?.id) throw new Error(`No room ${p.room} for ${site.cskcb}`);

  const patient = await upsertPatient(medplum, p);
  const patientRef = {
    reference: `Patient/${patient.id}`,
    display: p.name,
  };
  const examLabel = EXAM_LABEL[p.exam] || p.exam;
  const kind = p.ksk ? 'KSK' : 'KCB';
  const day = new Date().toISOString().slice(0, 10);

  const type = [
    {
      coding: [{ system: DOI_TUONG, code: p.doiTuong }],
      text: doiTuongText(p.doiTuong),
    },
    {
      coding: [{ system: DV_KHAM, code: p.exam, display: examLabel }],
      text: examLabel,
    },
  ];
  if (p.ksk) {
    type.push({
      coding: [{ system: KSK_SYS, code: 'KSK' }],
      text: 'Khám sức khỏe',
    });
  }

  const tags = [{ system: STT_SYS, code: kind, display: kind }];
  if (p.ksk) {
    tags.push(
      { system: KSK_SYS, code: 'hinh-thuc', display: p.hinhThuc || 'dinh-ky' },
      { system: KSK_SYS, code: `mau-${p.bieuMau || '03'}`, display: `Mẫu ${p.bieuMau || '03'}` }
    );
  }

  const encounter = await medplum.createResource({
    resourceType: 'Encounter',
    status: p.sttStatus === 'completed' ? 'finished' : 'in-progress',
    class: {
      system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
      code: 'AMB',
      display: 'ambulatory',
    },
    subject: patientRef,
    serviceProvider: site.orgRef,
    location: [
      {
        location: { reference: `Location/${room.id}`, display: room.name },
        status: 'active',
      },
    ],
    participant: site.doctorId
      ? [
          {
            type: [
              {
                coding: [
                  {
                    system: 'http://terminology.hl7.org/CodeSystem/v3-ParticipationType',
                    code: 'PPRF',
                  },
                ],
                text: 'Bác sĩ khám',
              },
            ],
            individual: {
              reference: `Practitioner/${site.doctorId}`,
              display: site.doctorDisplay,
            },
          },
        ]
      : undefined,
    period: { start: new Date().toISOString() },
    type,
    serviceType: {
      coding: [{ system: DV_KHAM, code: p.exam, display: examLabel }],
      text: examLabel,
    },
    meta: { accounts: [site.orgRef], tag: tags },
  });

  await medplum.createResource({
    resourceType: 'ServiceRequest',
    status: p.sttStatus === 'completed' ? 'completed' : 'active',
    intent: 'order',
    category: [{ text: 'kham' }],
    code: {
      coding: [{ system: DV_KHAM, code: p.exam, display: examLabel }],
      text: examLabel,
    },
    subject: patientRef,
    encounter: { reference: `Encounter/${encounter.id}` },
    authoredOn: new Date().toISOString(),
    performer: site.doctorId
      ? [{ reference: `Practitioner/${site.doctorId}`, display: site.doctorDisplay }]
      : [{ reference: `Location/${room.id}`, display: room.name }],
    locationReference: [{ reference: `Location/${room.id}`, display: room.name }],
    meta: { accounts: [site.orgRef] },
  });

  if (p.bhyt) {
    await medplum.createResource({
      resourceType: 'Coverage',
      status: 'active',
      beneficiary: patientRef,
      subscriberId: p.bhyt,
      payor: [{ display: 'BHXH' }],
      period: { start: '2025-01-01', end: '2026-12-31' },
      meta: { accounts: [site.orgRef] },
    });
  }

  const task = await medplum.createResource({
    resourceType: 'Task',
    status: p.sttStatus || 'ready',
    intent: 'order',
    code: {
      coding: [{ system: STT_SYS, code: STT_CODE, display: 'Cấp STT' }],
      text: `STT ${sttNum}`,
    },
    description: `STT ${sttNum} — ${room.type?.[0]?.text || room.name}${kind === 'KSK' ? ' · KSK' : ''}`,
    authoredOn: new Date().toISOString(),
    for: patientRef,
    encounter: { reference: `Encounter/${encounter.id}`, display: p.name },
    location: { reference: `Location/${room.id}`, display: room.name },
    meta: {
      accounts: [site.orgRef],
      tag: tags,
    },
    identifier: [
      { system: `${STT_SYS}/number`, value: String(sttNum) },
      { system: `${STT_SYS}/daily`, value: `${site.cskcb}|${day}|${sttNum}` },
      { system: `${STT_SYS}/fake`, value: `fake-${site.cskcb}-${p.cccd}` },
    ],
  });

  const clsCreated = [];
  for (const cat of p.cls || []) {
    const label = cat === 'xn' ? 'Công thức máu (fake)' : 'Siêu âm bụng (fake)';
    const waiting = p.clsPaid === false && p.doiTuong === '2';
    const price = cat === 'xn' ? 150000 : 250000;
    const sr = await medplum.createResource({
      resourceType: 'ServiceRequest',
      status: 'active',
      intent: 'order',
      category: [{ text: cat }],
      code: { text: label },
      subject: patientRef,
      encounter: { reference: `Encounter/${encounter.id}` },
      authoredOn: new Date().toISOString(),
      meta: {
        accounts: [site.orgRef],
        tag: waiting
          ? [{ system: PAY_SYS, code: 'cho-thanh-toan', display: 'Chờ thanh toán' }]
          : undefined,
      },
    });
    await medplum.createResource({
      resourceType: 'ChargeItem',
      status: waiting || !p.clsPaid ? 'billable' : 'billed',
      code: { text: label },
      subject: patientRef,
      context: { reference: `Encounter/${encounter.id}` },
      quantity: { value: 1 },
      priceOverride: { value: price, currency: 'VND' },
      supportingInformation: [{ reference: `ServiceRequest/${sr.id}` }],
      meta: { accounts: [site.orgRef] },
    });
    clsCreated.push({ cat, id: sr.id, waiting });

    if (cat === 'xn' && p.clsPaid) {
      const specimen = await medplum.createResource({
        resourceType: 'Specimen',
        status: 'available',
        type: { text: 'Máu toàn phần' },
        subject: patientRef,
        request: [{ reference: `ServiceRequest/${sr.id}` }],
        collection: { collectedDateTime: new Date().toISOString() },
        identifier: [
          {
            system: 'https://viethuong.vn/fhir/sid/specimen-barcode',
            value: `${site.cskcb}-${day.replace(/-/g, '')}-F${sttNum}`,
          },
        ],
        meta: { accounts: [site.orgRef] },
      });
      const obs = await medplum.createResource({
        resourceType: 'Observation',
        status: 'preliminary',
        category: [
          {
            coding: [
              {
                system: 'http://terminology.hl7.org/CodeSystem/observation-category',
                code: 'laboratory',
              },
            ],
          },
        ],
        code: { text: 'WBC', coding: [{ code: 'WBC', display: 'Bạch cầu' }] },
        subject: patientRef,
        encounter: { reference: `Encounter/${encounter.id}` },
        valueQuantity: { value: 7.2, unit: '10^9/L' },
        specimen: { reference: `Specimen/${specimen.id}` },
        basedOn: [{ reference: `ServiceRequest/${sr.id}` }],
        meta: { accounts: [site.orgRef] },
      });
      await medplum.createResource({
        resourceType: 'DiagnosticReport',
        status: 'preliminary',
        category: [{ text: 'xn' }],
        code: { text: label },
        subject: patientRef,
        encounter: { reference: `Encounter/${encounter.id}` },
        basedOn: [{ reference: `ServiceRequest/${sr.id}` }],
        specimen: [{ reference: `Specimen/${specimen.id}` }],
        result: [{ reference: `Observation/${obs.id}` }],
        issued: new Date().toISOString(),
        meta: { accounts: [site.orgRef] },
      });
    }
  }

  if (p.pharmacy) {
    const mr = await medplum.createResource({
      resourceType: 'MedicationRequest',
      status: 'active',
      intent: 'order',
      medicationCodeableConcept: { text: 'Paracetamol 500mg (fake)' },
      subject: patientRef,
      encounter: { reference: `Encounter/${encounter.id}` },
      authoredOn: new Date().toISOString(),
      dosageInstruction: [{ text: '1 viên × 3 lần/ngày sau ăn' }],
      meta: {
        accounts: [site.orgRef],
        tag:
          p.doiTuong === '2'
            ? [{ system: PAY_SYS, code: 'cho-thanh-toan', display: 'Chờ thanh toán' }]
            : undefined,
      },
    });
    if (p.doiTuong === '2') {
      await medplum.createResource({
        resourceType: 'ChargeItem',
        status: 'billable',
        code: { text: 'Paracetamol 500mg (fake)' },
        subject: patientRef,
        context: { reference: `Encounter/${encounter.id}` },
        quantity: { value: 1 },
        priceOverride: { value: 25000, currency: 'VND' },
        supportingInformation: [{ reference: `MedicationRequest/${mr.id}` }],
        meta: { accounts: [site.orgRef] },
      });
    }
  }

  return {
    name: p.name,
    stt: sttNum,
    room: room.type?.[0]?.text || room.name,
    kind,
    task: task.status,
    cls: clsCreated.length,
    encounterId: encounter.id,
  };
}

/** Xóa Task fake cũ trong ngày (để chạy lại seed không chồng STT rác). */
async function clearFakeTasksToday(medplum, orgId) {
  const day = new Date().toISOString().slice(0, 10);
  const list = await medplum.searchResources('Task', {
    code: `${STT_SYS}|${STT_CODE}`,
    'authored-on': `ge${day}`,
    _compartment: `Organization/${orgId}`,
    _count: 200,
  });
  let n = 0;
  for (const t of list) {
    if (t.identifier?.some((i) => i.system === `${STT_SYS}/fake`)) {
      await medplum.deleteResource('Task', t.id);
      n++;
    }
  }
  return n;
}

async function seedSite(medplum, cskcb, patients) {
  const site = await loadSite(medplum, cskcb);
  console.log(`\n=== CSKCB ${cskcb} · ${site.org.name} ===`);
  console.log(`  Rooms: ${Object.keys(site.locs).join(', ') || '(none)'}`);
  console.log(`  Doctor: ${site.doctorDisplay || '(chưa seed PractitionerRole)'}`);

  const cleared = await clearFakeTasksToday(medplum, site.org.id);
  if (cleared) console.log(`  Cleared ${cleared} fake Task hôm nay`);

  let stt = Number(await nextStt(medplum, site, 1));
  const rows = [];
  for (const p of patients) {
    const row = await createVisit(medplum, site, p, stt);
    rows.push(row);
    console.log(
      `  STT ${row.stt} · ${row.kind} · ${row.room} · ${row.name} · Task=${row.task}` +
        (row.cls ? ` · CLS×${row.cls}` : '')
    );
    stt++;
  }
  return rows;
}

async function main() {
  const medplum = new MedplumClient({ baseUrl: BASE_URL });
  await login(medplum);

  const a = await seedSite(medplum, '75440', PATIENTS_75440);
  const b = await seedSite(medplum, '75298', PATIENTS_75298);

  console.log('\n=== Xong ===');
  console.log(`Tân Phú: ${a.length} lượt · Định Quán: ${b.length} lượt`);
  console.log('\nĐăng nhập xem:');
  console.log('  tiepdon.tanphu@viethuong.local / VietHuong123!  → /tiep-don, /hang-doi');
  console.log('  bacsi.tanphu@viethuong.local   / VietHuong123!  → /hang-doi (lọc phòng), /kham');
  console.log('  ktv.xn@viethuong.local         / VietHuong123!  → /cls (XN đã thanh toán)');
  console.log('  ktv.cdha@viethuong.local       / VietHuong123!  → /cls (CĐHA)');
  console.log('  thungan.tanphu@viethuong.local / VietHuong123!  → /thu-ngan (chờ thu CLS)');
  console.log('  duoc.tanphu@viethuong.local    / VietHuong123!  → /duoc');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
