#!/usr/bin/env node
/**
 * Dry-run migrate iHIS fixture → FHIR transaction Bundle (conditional create).
 * Usage: node migration/ihis-to-fhir/migrate-dry-run.mjs [--post] [--base http://localhost:8103]
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SID = {
  patient: 'https://viethuong.vn/fhir/sid/ihis-patient',
  receive: 'https://viethuong.vn/fhir/sid/ihis-receive',
  maLk: 'https://viethuong.vn/fhir/sid/ihis-ma-lk',
  cccd: 'https://viethuong.vn/fhir/sid/cccd',
};

const args = process.argv.slice(2);
const doPost = args.includes('--post');
const baseIdx = args.indexOf('--base');
const baseUrl = baseIdx >= 0 ? args[baseIdx + 1] : process.env.MEDPLUM_BASE_URL || 'http://localhost:8103';

const fixture = JSON.parse(
  fs.readFileSync(path.join(__dirname, 'fixtures/sample-patients.json'), 'utf8')
);

/** Conditional create — idempotent khi chạy lại cùng identifier. */
function entryCreate(resource, fullUrl) {
  const id = resource.identifier?.[0];
  return {
    fullUrl,
    resource,
    request: {
      method: 'POST',
      url: resource.resourceType,
      ifNoneExist: id ? `identifier=${id.system}|${id.value}` : undefined,
    },
  };
}

const entries = [];
let n = 0;

for (const p of fixture.patients) {
  n += 1;
  const patientUrl = `urn:uuid:patient-${n}`;
  const encUrl = `urn:uuid:encounter-${n}`;

  entries.push(
    entryCreate(
      {
        resourceType: 'Patient',
        identifier: [
          { system: SID.patient, value: p.ihisPatientCode },
          ...(p.cccd ? [{ system: SID.cccd, value: p.cccd }] : []),
        ],
        name: [
          {
            text: p.fullName,
            family: p.fullName.split(' ').slice(-1)[0],
            given: p.fullName.split(' ').slice(0, -1),
          },
        ],
        gender: p.gender,
        birthDate: p.birthDate,
        active: true,
      },
      patientUrl
    )
  );

  const identifiers = [{ system: SID.receive, value: p.receiveCode }];
  if (p.maLk) identifiers.push({ system: SID.maLk, value: p.maLk });

  entries.push(
    entryCreate(
      {
        resourceType: 'Encounter',
        status: 'finished',
        class: { system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode', code: 'AMB' },
        identifier: identifiers,
        subject: { reference: patientUrl, display: p.fullName },
        period: { start: p.receiveDate },
      },
      encUrl
    )
  );
}

const bundle = {
  resourceType: 'Bundle',
  type: 'transaction',
  timestamp: new Date().toISOString(),
  meta: { tag: [{ system: 'https://viethuong.vn/fhir/CodeSystem/migrate', code: 'ihis-dry-run' }] },
  entry: entries,
};

const outPath = path.join(__dirname, 'out-dry-run-bundle.json');
fs.writeFileSync(outPath, JSON.stringify(bundle, null, 2), 'utf8');

console.log(`CSKCB fixture: ${fixture.cskcbCode}`);
console.log(`Patients: ${fixture.patients.length} → Bundle entries: ${entries.length}`);
console.log(`Wrote ${outPath}`);
console.log('Idempotent keys: ihis-patient / ihis-receive / ihis-ma-lk');

if (!doPost) {
  console.log('Dry-run only. Pass --post to POST Bundle to Medplum (needs auth token in MEDPLUM_ACCESS_TOKEN).');
  process.exit(0);
}

const token = process.env.MEDPLUM_ACCESS_TOKEN;
if (!token) {
  console.error('MEDPLUM_ACCESS_TOKEN required for --post');
  process.exit(1);
}

const res = await fetch(`${baseUrl.replace(/\/$/, '')}/fhir/R4`, {
  method: 'POST',
  headers: {
    'content-type': 'application/fhir+json',
    authorization: `Bearer ${token}`,
  },
  body: JSON.stringify(bundle),
});
const text = await res.text();
console.log('POST', res.status, text.slice(0, 500));
process.exit(res.ok ? 0 : 1);
