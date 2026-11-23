/**
 * Seed Connect profiles (WinSoft MachineCatalog) → Device + Endpoint.
 * npm run seed:connect
 */
import { MedplumClient } from '@medplum/core';

const BASE_URL = process.env.MEDPLUM_BASE_URL || 'http://localhost:8103/';
const MA = 'https://viethuong.vn/fhir/sid/ma-cskcb';
const CONNECT_ID = 'https://viethuong.vn/fhir/sid/connect-profile';
const DEVICE_KIND = 'https://viethuong.vn/fhir/CodeSystem/device-kind';
const EXT_PROTOCOL = 'https://viethuong.vn/fhir/StructureDefinition/connect-protocol';
const EXT_LISTEN = 'https://viethuong.vn/fhir/StructureDefinition/connect-listen';
const EXT_MAP = 'https://viethuong.vn/fhir/StructureDefinition/connect-parameter-map';

const HEMA_MAP = [
  { machineCode: 'WBC', hisCode: 'WBC', display: 'Bạch cầu (WBC)', unit: '10^9/L', refLow: 4, refHigh: 10 },
  { machineCode: 'RBC', hisCode: 'RBC', display: 'Hồng cầu (RBC)', unit: '10^12/L', refLow: 3.8, refHigh: 5.5 },
  { machineCode: 'HGB', hisCode: 'HGB', display: 'Huyết sắc tố (HGB)', unit: 'g/L', refLow: 120, refHigh: 160 },
  { machineCode: 'PLT', hisCode: 'PLT', display: 'Tiểu cầu (PLT)', unit: '10^9/L', refLow: 150, refHigh: 400 },
];

function catalog() {
  const out = [];
  for (const cskcb of ['75440', '75298', '75461', '75466']) {
    out.push({
      id: `${cskcb}-lab-hema`,
      name: `Máy huyết học (HL7) — ${cskcb}`,
      kind: 'lab',
      protocol: 'hl7-mllp',
      cskcbCode: cskcb,
      listenAddress: 'mllp://0.0.0.0:56000',
      sendingApp: `HEMA-${cskcb}`,
      active: true,
      parameterMap: HEMA_MAP,
      notes: 'WinSoft Lab_MapMachine → Agent HL7 → Bot ORU',
    });
    out.push({
      id: `${cskcb}-img-us`,
      name: `Siêu âm capture USB — ${cskcb}`,
      kind: 'imaging',
      protocol: 'capture-usb',
      cskcbCode: cskcb,
      active: true,
      parameterMap: [],
      notes: 'getUserMedia capture (WinSoft CapTure)',
    });
    out.push({
      id: `${cskcb}-img-xr-dicom`,
      name: `X-quang DICOM SCP — ${cskcb}`,
      kind: 'imaging',
      protocol: 'dicom-scp',
      cskcbCode: cskcb,
      listenAddress: 'dicom://0.0.0.0:11112',
      sendingApp: `XR-${cskcb}`,
      active: false,
      parameterMap: [],
      notes: 'Agent DIMSE — bật khi có máy',
    });
  }
  return out;
}

async function login(medplum) {
  const email = process.env.MEDPLUM_EMAIL || 'admin@example.com';
  const password = process.env.MEDPLUM_PASSWORD || 'medplum_admin';
  const r = await medplum.startLogin({ email, password });
  if (!r.code) throw new Error(JSON.stringify(r));
  await medplum.processCode(r.code);
}

async function upsertDevice(medplum, profile, org) {
  const existing = await medplum.searchOne('Device', {
    identifier: `${CONNECT_ID}|${profile.id}`,
  });
  const kind = profile.kind === 'imaging' ? 'imaging' : 'lab';
  const body = {
    resourceType: 'Device',
    status: profile.active ? 'active' : 'inactive',
    distinctIdentifier: profile.id,
    manufacturer: profile.sendingApp || 'VietHuong-Connect',
    deviceName: [{ name: profile.name, type: 'user-friendly-name' }],
    type: {
      coding: [{ system: DEVICE_KIND, code: kind, display: profile.name }],
      text: profile.name,
    },
    identifier: [
      { system: CONNECT_ID, value: profile.id },
      { system: MA, value: `${profile.cskcbCode}-connect-${profile.kind}` },
    ],
    owner: { reference: `Organization/${org.id}`, display: org.name },
    extension: [
      { url: EXT_PROTOCOL, valueCode: profile.protocol },
      ...(profile.listenAddress ? [{ url: EXT_LISTEN, valueString: profile.listenAddress }] : []),
      ...(profile.parameterMap.length
        ? [{ url: EXT_MAP, valueString: JSON.stringify(profile.parameterMap) }]
        : []),
    ],
    note: profile.notes ? [{ text: profile.notes }] : undefined,
    meta: { accounts: [{ reference: `Organization/${org.id}`, display: org.name }] },
  };
  if (existing?.id) return medplum.updateResource({ ...existing, ...body, id: existing.id });
  return medplum.createResource(body);
}

async function upsertEndpoint(medplum, profile, org) {
  if (!profile.listenAddress?.startsWith('mllp://') && !profile.listenAddress?.startsWith('dicom://')) {
    return null;
  }
  const epId = `ep-${profile.id}`;
  const existing = await medplum.searchOne('Endpoint', {
    identifier: `${CONNECT_ID}|${epId}`,
  });
  const isHl7 = profile.protocol === 'hl7-mllp';
  const body = {
    resourceType: 'Endpoint',
    status: profile.active ? 'active' : 'off',
    connectionType: {
      system: 'http://terminology.hl7.org/CodeSystem/endpoint-connection-type',
      code: isHl7 ? 'hl7v2-mllp' : 'ihe-xds',
      display: isHl7 ? 'HL7 v2 MLLP' : 'DICOM',
    },
    name: `Connect ${profile.name}`,
    managingOrganization: { reference: `Organization/${org.id}`, display: org.name },
    payloadType: [{ text: 'any' }],
    address: profile.listenAddress,
    identifier: [{ system: CONNECT_ID, value: epId }],
    meta: { accounts: [{ reference: `Organization/${org.id}` }] },
  };
  if (existing?.id) return medplum.updateResource({ ...existing, ...body, id: existing.id });
  return medplum.createResource(body);
}

async function main() {
  const medplum = new MedplumClient({ baseUrl: BASE_URL });
  await login(medplum);
  const list = catalog();
  console.log(`Seeding ${list.length} Connect profiles…`);
  for (const profile of list) {
    const org = await medplum.searchOne('Organization', { identifier: `${MA}|${profile.cskcbCode}` });
    if (!org) {
      console.warn(`  skip ${profile.id}`);
      continue;
    }
    const device = await upsertDevice(medplum, profile, org);
    const ep = await upsertEndpoint(medplum, profile, org);
    console.log(`  ${profile.id} → Device/${device.id}` + (ep ? ` + Endpoint` : ''));
  }
  console.log('\nDone. HIS → Connect máy (/cls/connect)');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
