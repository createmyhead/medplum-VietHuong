/**
 * Giả lập máy XN gửi ORU (dev). Cần barcode Specimen đã lấy mẫu.
 *
 *   node scripts/sim-lis-oru.mjs <barcode>
 */
import { MedplumClient } from '@medplum/core';

const BASE_URL = process.env.MEDPLUM_BASE_URL || 'http://localhost:8103/';
const BARCODE = process.argv[2];
const MA = 'https://viethuong.vn/fhir/sid/ma-cskcb';
const BARCODE_SYS = 'https://viethuong.vn/fhir/sid/specimen-barcode';
const CONNECT_ID = 'https://viethuong.vn/fhir/sid/connect-profile';

function buildOru(barcode, name) {
  const now = new Date().toISOString().replace(/[-:TZ.]/g, '').slice(0, 14);
  return [
    `MSH|^~\\&|HEMA-SIM|VH|HIS|VH|${now}||ORU^R01|SIM${now}|P|2.5.1`,
    `PID|1||${barcode}^^^VH||${(name || 'BN^SIM').replace(/\s+/g, '^')}`,
    `OBR|1|${barcode}|${barcode}|CBC^Cong thuc mau|||${now}`,
    `OBX|1|NM|WBC^WBC||7.5|10^9/L||N|||F`,
    `OBX|2|NM|RBC^RBC||4.6|10^12/L||N|||F`,
    `OBX|3|NM|HGB^HGB||138|g/L||N|||F`,
    `OBX|4|NM|PLT^PLT||245|10^9/L||N|||F`,
  ].join('\r');
}

function parseOru(raw) {
  const lines = raw.split('\r').filter(Boolean);
  const obs = [];
  let barcode;
  for (const line of lines) {
    const f = line.split('|');
    if (line.startsWith('OBR')) barcode = (f[3] || '').split('^')[0];
    if (line.startsWith('OBX')) {
      obs.push({
        code: (f[3] || '').split('^')[0],
        value: f[5],
        unit: f[6],
      });
    }
  }
  return { barcode, obs };
}

async function main() {
  if (!BARCODE) {
    console.error('Usage: node scripts/sim-lis-oru.mjs <specimen-barcode>');
    process.exit(1);
  }
  const medplum = new MedplumClient({ baseUrl: BASE_URL });
  const r = await medplum.startLogin({
    email: process.env.MEDPLUM_EMAIL || 'admin@example.com',
    password: process.env.MEDPLUM_PASSWORD || 'medplum_admin',
  });
  await medplum.processCode(r.code);

  const specimen = await medplum.searchOne('Specimen', {
    identifier: `${BARCODE_SYS}|${BARCODE}`,
  });
  if (!specimen) throw new Error(`Không thấy Specimen barcode=${BARCODE}`);
  const srRef = specimen.request?.[0]?.reference;
  const srId = srRef?.split('/')[1];
  if (!srId) throw new Error('Specimen chưa gắn ServiceRequest');
  const sr = await medplum.readResource('ServiceRequest', srId);
  const orgRef = sr.meta?.accounts?.[0];

  const raw = buildOru(BARCODE, sr.subject?.display);
  const { obs } = parseOru(raw);
  console.log('ORU →', obs.length, 'OBX');

  const observations = [];
  for (const o of obs) {
    const n = Number(o.value);
    const created = await medplum.createResource({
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
      code: { coding: [{ code: o.code, display: o.code }], text: o.code },
      subject: sr.subject,
      encounter: sr.encounter,
      valueQuantity: { value: n, unit: o.unit },
      specimen: { reference: `Specimen/${specimen.id}` },
      basedOn: [{ reference: `ServiceRequest/${sr.id}` }],
      note: [{ text: 'Connect: HEMA-SIM' }],
      meta: {
        accounts: orgRef ? [orgRef] : undefined,
        tag: [{ system: CONNECT_ID, code: 'sim-lis' }],
      },
    });
    observations.push(created);
  }

  const report = await medplum.createResource({
    resourceType: 'DiagnosticReport',
    status: 'preliminary',
    category: [{ text: 'xn' }],
    code: sr.code || { text: 'Từ máy (sim)' },
    subject: sr.subject,
    encounter: sr.encounter,
    basedOn: [{ reference: `ServiceRequest/${sr.id}` }],
    specimen: [{ reference: `Specimen/${specimen.id}` }],
    result: observations.map((o) => ({ reference: `Observation/${o.id}` })),
    issued: new Date().toISOString(),
    conclusion: 'Simulator Connect LIS',
    meta: { accounts: orgRef ? [orgRef] : undefined },
  });

  console.log('OK DiagnosticReport/', report.id, 'preliminary — mở workbench XN để duyệt final');
  console.log('CSKCB tip: org', orgRef?.reference, '| kiểm MA', MA);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
