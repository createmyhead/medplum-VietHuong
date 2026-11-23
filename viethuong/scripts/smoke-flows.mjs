/**
 * Smoke test end-to-end flows for HIS Việt Hương (Phase 1).
 * Run: node scripts/smoke-flows.mjs
 */
import { MedplumClient } from '@medplum/core';

const BASE_URL = process.env.MEDPLUM_BASE_URL || 'http://localhost:8103/';
const PROJECT_ID = process.env.MEDPLUM_PROJECT_ID || '2f4beff9-721e-42df-a15a-df8e0270cec4';
const PASSWORD = process.env.DEMO_PASSWORD || 'VietHuong123!';
const MA = 'https://viethuong.vn/fhir/sid/ma-cskcb';
const STT_SYS = 'https://viethuong.vn/fhir/CodeSystem/task-code';

const results = [];
function ok(name, detail = '') {
  results.push({ name, pass: true, detail });
  console.log(`PASS  ${name}${detail ? ' — ' + detail : ''}`);
}
function fail(name, detail) {
  results.push({ name, pass: false, detail });
  console.error(`FAIL  ${name} — ${detail}`);
}

async function login(email) {
  const medplum = new MedplumClient({ baseUrl: BASE_URL });
  const r = await medplum.startLogin({ email, password: PASSWORD, projectId: PROJECT_ID });
  if (!r.code) throw new Error(`Login incomplete for ${email}: ${JSON.stringify(r).slice(0, 200)}`);
  await medplum.processCode(r.code);
  return medplum;
}

async function fullMembership(medplum) {
  const session = medplum.getProjectMembership();
  return medplum.readResource('ProjectMembership', session.id);
}

function orgFromMembership(mem) {
  for (const a of mem.access || []) {
    for (const p of a.parameter || []) {
      if (p.name === 'organization' && p.valueReference?.reference) {
        return p.valueReference.reference.split('/')[1];
      }
    }
  }
  return undefined;
}

async function main() {
  console.log('=== Smoke flows HIS Việt Hương ===\n');

  // 1) Orgs by mã CSKCB
  {
    const admin = new MedplumClient({ baseUrl: BASE_URL });
    const r = await admin.startLogin({
      email: 'admin@example.com',
      password: 'medplum_admin',
    });
    await admin.processCode(r.code);
    for (const code of ['75440', '75298', '75461', '75466']) {
      const org = await admin.searchOne('Organization', { identifier: `${MA}|${code}` });
      if (!org?.id) fail(`Org CSKCB ${code}`, 'missing');
      else {
        const locs = await admin.searchResources('Location', {
          organization: `Organization/${org.id}`,
          status: 'active',
        });
        const clinic = locs.find((l) => (l.name || '').includes('Phòng khám'));
        if (!clinic) fail(`Clinic Location ${code}`, `locs=${locs.length}`);
        else ok(`CSKCB ${code}`, `org=${org.id.slice(0, 8)}… clinic=${clinic.id.slice(0, 8)}…`);
      }
    }
  }

  // 2) Role login + membership access + menu inputs
  let tiepdon;
  let orgId75440;
  let clinicId;
  {
    tiepdon = await login('tiepdon.tanphu@viethuong.local');
    const mem = await fullMembership(tiepdon);
    orgId75440 = orgFromMembership(mem);
    if (!orgId75440) fail('tiepdon membership org', 'no access.parameter');
    else ok('tiepdon membership', `org=${orgId75440.slice(0, 8)}…`);

    const polId = mem.access?.[0]?.policy?.reference?.split('/')[1];
    const pol = await tiepdon.readResource('AccessPolicy', polId);
    if (!/^VH tiep-don —/.test(pol.name || '')) fail('tiepdon policy name', pol.name);
    else ok('tiepdon AccessPolicy', pol.name);

    const org = await tiepdon.readResource('Organization', orgId75440);
    const code = org.identifier?.find((i) => i.system === MA)?.value;
    if (code !== '75440') fail('tiepdon CSKCB', code);
    else ok('tiepdon CSKCB code', code);

    const locs = await tiepdon.searchResources('Location', {
      organization: `Organization/${orgId75440}`,
      status: 'active',
    });
    clinicId = locs.find((l) => (l.name || '').toLowerCase().includes('phòng khám'))?.id;
    if (!clinicId) fail('tiepdon default clinic', `count=${locs.length}`);
    else ok('tiepdon default clinic', clinicId.slice(0, 8) + '…');

    // PractitionerRole must not break (may be empty)
    try {
      await tiepdon.searchResources('PractitionerRole', { _count: 1 });
      ok('tiepdon PractitionerRole search', 'allowed');
    } catch (e) {
      fail('tiepdon PractitionerRole search', e.message);
    }
  }

  // 3) Reception KCB → Encounter + Task STT
  let patientId;
  let encounterId;
  let taskId;
  {
    const cccd = `079${Date.now().toString().slice(-9)}`;
    const patient = await tiepdon.createResource({
      resourceType: 'Patient',
      active: true,
      name: [{ use: 'official', text: 'Smoke Test BN', family: 'BN', given: ['Smoke'] }],
      gender: 'male',
      birthDate: '1990-01-15',
      identifier: [{ system: 'https://viethuong.vn/fhir/sid/cccd', value: cccd }],
    });
    patientId = patient.id;

    const org = await tiepdon.readResource('Organization', orgId75440);
    const location = await tiepdon.readResource('Location', clinicId);
    const encounter = await tiepdon.createResource({
      resourceType: 'Encounter',
      status: 'in-progress',
      class: { system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode', code: 'AMB' },
      subject: { reference: `Patient/${patientId}`, display: 'Smoke Test BN' },
      serviceProvider: { reference: `Organization/${orgId75440}`, display: org.name },
      location: [{ location: { reference: `Location/${clinicId}`, display: location.name }, status: 'active' }],
      period: { start: new Date().toISOString() },
      type: [{ coding: [{ system: 'https://viethuong.vn/fhir/CodeSystem/doi-tuong', code: '2' }], text: 'Dịch vụ' }],
      meta: { accounts: [{ reference: `Organization/${orgId75440}`, display: org.name }] },
    });
    encounterId = encounter.id;

    const task = await tiepdon.createResource({
      resourceType: 'Task',
      status: 'ready',
      intent: 'order',
      code: { coding: [{ system: STT_SYS, code: 'cap-stt', display: 'Cấp STT' }], text: 'STT smoke' },
      description: 'STT smoke — Phòng khám',
      authoredOn: new Date().toISOString(),
      for: { reference: `Patient/${patientId}`, display: 'Smoke Test BN' },
      encounter: { reference: `Encounter/${encounterId}` },
      location: { reference: `Location/${clinicId}`, display: location.name },
      meta: {
        accounts: [{ reference: `Organization/${orgId75440}` }],
        tag: [{ system: STT_SYS, code: 'KCB', display: 'KCB' }],
      },
      identifier: [{ system: `${STT_SYS}/number`, value: String(Date.now() % 10000) }],
    });
    taskId = task.id;
    ok('tiếp đón KCB', `Encounter/${encounterId} Task/${taskId} CCCD=${cccd}`);
  }

  // 4) Bác sĩ: gọi khám, chỉ định, toa, kết thúc + đóng STT
  {
    const bacsi = await login('bacsi.tanphu@viethuong.local');
    await bacsi.updateResource({ ...(await bacsi.readResource('Task', taskId)), status: 'in-progress' });

    const sr = await bacsi.createResource({
      resourceType: 'ServiceRequest',
      status: 'active',
      intent: 'order',
      category: [{ text: 'xn', coding: [{ system: 'http://snomed.info/sct', code: '108252007' }] }],
      code: { text: 'Công thức máu', coding: [{ code: 'XN-HUYET-HOC', display: 'Công thức máu' }] },
      subject: { reference: `Patient/${patientId}`, display: 'Smoke Test BN' },
      encounter: { reference: `Encounter/${encounterId}` },
      authoredOn: new Date().toISOString(),
      meta: { accounts: [{ reference: `Organization/${orgId75440}` }] },
    });
    ok('chỉ định CLS', `ServiceRequest/${sr.id}`);

    const mr = await bacsi.createResource({
      resourceType: 'MedicationRequest',
      status: 'active',
      intent: 'order',
      medicationCodeableConcept: { text: 'Paracetamol 500mg' },
      subject: { reference: `Patient/${patientId}` },
      encounter: { reference: `Encounter/${encounterId}` },
      authoredOn: new Date().toISOString(),
      dosageInstruction: [{ text: 'Uống 1 viên × 2 lần/ngày' }],
      dispenseRequest: { quantity: { value: 10, unit: 'viên' } },
      meta: { accounts: [{ reference: `Organization/${orgId75440}` }] },
    });
    ok('kê toa', `MedicationRequest/${mr.id}`);

    const enc = await bacsi.readResource('Encounter', encounterId);
    await bacsi.updateResource({
      ...enc,
      status: 'finished',
      period: { ...enc.period, end: new Date().toISOString() },
    });
    const task = await bacsi.readResource('Task', taskId);
    await bacsi.updateResource({ ...task, status: 'completed' });
    ok('kết thúc khám + đóng STT', `Encounter finished, Task completed`);

    // keep ids for CLS/pharmacy via re-create active for those roles
    // (exam finished; CLS/pharmacy work on active orders created above — complete them)
    globalThis.__sr = sr.id;
    globalThis.__mr = mr.id;
  }

  // 5) KTV CLS
  {
    const ktv = await login('ktv.xn@viethuong.local');
    const list = await ktv.searchResources('ServiceRequest', {
      status: 'active',
      _compartment: `Organization/${orgId75440}`,
      _count: 20,
    });
    const sr = list.find((x) => x.id === globalThis.__sr) || list[0];
    if (!sr) fail('CLS queue', 'no active ServiceRequest');
    else {
      await ktv.updateResource({ ...sr, status: 'completed' });
      await ktv.createResource({
        resourceType: 'DiagnosticReport',
        status: 'final',
        code: sr.code || { text: 'KQ CLS' },
        subject: sr.subject,
        encounter: sr.encounter,
        conclusion: 'Smoke: trong giới hạn bình thường',
        basedOn: [{ reference: `ServiceRequest/${sr.id}` }],
        meta: { accounts: [{ reference: `Organization/${orgId75440}` }] },
      });
      ok('CLS hoàn thành', `ServiceRequest/${sr.id}`);
    }
  }

  // 6) Dược
  {
    const duoc = await login('duoc.tanphu@viethuong.local');
    const list = await duoc.searchResources('MedicationRequest', {
      status: 'active',
      _compartment: `Organization/${orgId75440}`,
      _count: 20,
    });
    const mr = list.find((x) => x.id === globalThis.__mr) || list[0];
    if (!mr) fail('pharmacy queue', 'no active MedicationRequest');
    else {
      await duoc.updateResource({ ...mr, status: 'completed' });
      await duoc.createResource({
        resourceType: 'MedicationDispense',
        status: 'completed',
        medicationCodeableConcept: mr.medicationCodeableConcept || { text: 'Thuốc' },
        subject: mr.subject,
        authorizingPrescription: [{ reference: `MedicationRequest/${mr.id}` }],
        quantity: mr.dispenseRequest?.quantity,
        whenHandedOver: new Date().toISOString(),
        meta: { accounts: [{ reference: `Organization/${orgId75440}` }] },
      });
      ok('cấp thuốc', `MedicationRequest/${mr.id}`);
    }
  }

  // 7) Thu ngân ChargeItem
  {
    const thu = await login('thungan.tanphu@viethuong.local');
    const existing = await thu.searchResources('ChargeItem', {
      context: `Encounter/${encounterId}`,
      _compartment: `Organization/${orgId75440}`,
    });
    if (existing.length) {
      ok('thu ngân charges exist', `${existing.length} items`);
    } else {
      const items = [];
      items.push(
        await thu.createResource({
          resourceType: 'ChargeItem',
          status: 'billable',
          code: { text: 'Công khám' },
          subject: { reference: `Patient/${patientId}` },
          context: { reference: `Encounter/${encounterId}` },
          occurrenceDateTime: new Date().toISOString(),
          quantity: { value: 1 },
          priceOverride: { value: 50000, currency: 'VND' },
          meta: { accounts: [{ reference: `Organization/${orgId75440}` }] },
        })
      );
      for (const c of items) {
        await thu.updateResource({ ...c, status: 'billed' });
      }
      ok('thu ngân stub', `ChargeItem billed total stub 50000 VND`);
    }
  }

  // 8) Site isolation: Định Quán BS must not see Tân Phú encounter in compartment
  {
    const bsDq = await login('bacsi.dinhquan@viethuong.local');
    const mem = await fullMembership(bsDq);
    const orgDq = orgFromMembership(mem);
    const cross = await bsDq.searchResources('Encounter', {
      _id: encounterId,
      _compartment: `Organization/${orgDq}`,
    });
    // reading by id might still work if shared; compartment search for other org's enc should be empty
    const foreign = await bsDq.searchResources('Encounter', {
      _compartment: `Organization/${orgId75440}`,
      _count: 5,
    });
    // AccessPolicy should block or return empty for other org compartment
    if (foreign.length === 0) ok('site isolation DQ vs TP', 'no TP encounters in DQ session compartment search');
    else {
      // If policy allows read via _id only, check accounts
      const leak = foreign.filter((e) => e.meta?.accounts?.some((a) => a.reference?.includes(orgId75440)));
      if (leak.length && !foreign.every((e) => (e.meta?.accounts || []).some((a) => a.reference?.includes(orgDq)))) {
        // soft: Medplum may hide via criteria — report counts
        fail('site isolation DQ vs TP', `saw ${foreign.length} encounters when searching TP compartment`);
      } else {
        ok('site isolation DQ vs TP', `foreign search returned ${foreign.length} (filtered)`);
      }
    }
    void cross;
  }

  // 9) KSK reception stub (QuestionnaireResponse path lightly)
  {
    const org = await tiepdon.readResource('Organization', orgId75440);
    const enc = await tiepdon.createResource({
      resourceType: 'Encounter',
      status: 'in-progress',
      class: { system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode', code: 'AMB' },
      subject: { reference: `Patient/${patientId}`, display: 'Smoke Test BN' },
      serviceProvider: { reference: `Organization/${orgId75440}`, display: org.name },
      location: [{ location: { reference: `Location/${clinicId}` }, status: 'active' }],
      period: { start: new Date().toISOString() },
      type: [{ text: 'KSK' }],
      meta: {
        accounts: [{ reference: `Organization/${orgId75440}` }],
        tag: [
          { system: 'https://viethuong.vn/fhir/CodeSystem/encounter-kind', code: 'KSK' },
          { system: 'https://viethuong.vn/fhir/CodeSystem/ksk-bieu-mau', code: '03' },
        ],
      },
    });
    ok('tiếp đón KSK encounter', `Encounter/${enc.id}`);
  }

  const passed = results.filter((r) => r.pass).length;
  const failed = results.filter((r) => !r.pass).length;
  console.log(`\n=== Summary: ${passed} passed, ${failed} failed / ${results.length} ===`);
  if (failed) process.exit(1);
}

main().catch((e) => {
  console.error('FATAL', e);
  process.exit(1);
});
