import type { MedplumClient } from '@medplum/core';
import type { Patient } from '@medplum/fhirtypes';
import { KSK_CONTRACT_SYSTEM } from './ksk';
import { CCCD_SYSTEM, type ActiveSite } from './site';

export type KskImportRow = {
  fullName: string;
  cccd?: string;
  birthDate?: string;
  gender?: 'male' | 'female' | 'other' | 'unknown';
  maNv?: string;
  phone?: string;
};

/** Parse CSV: ho_ten,cccd,ngay_sinh,gioi_tinh,ma_nv,sdt */
export function parseKskCsv(text: string): KskImportRow[] {
  const lines = text
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  if (!lines.length) return [];
  const start = /ho_ten|họ|ten/i.test(lines[0]) ? 1 : 0;
  const rows: KskImportRow[] = [];
  for (let i = start; i < lines.length; i++) {
    const cols = lines[i].split(',').map((c) => c.trim().replace(/^"|"$/g, ''));
    const fullName = cols[0];
    if (!fullName) continue;
    const genderRaw = (cols[3] || '').toLowerCase();
    const gender =
      genderRaw === 'nam' || genderRaw === 'male' || genderRaw === '1'
        ? 'male'
        : genderRaw === 'nu' || genderRaw === 'nữ' || genderRaw === 'female' || genderRaw === '2'
          ? 'female'
          : 'unknown';
    rows.push({
      fullName,
      cccd: cols[1] || undefined,
      birthDate: cols[2] || undefined,
      gender,
      maNv: cols[4] || undefined,
      phone: cols[5] || undefined,
    });
  }
  return rows;
}

function splitName(fullName: string): { family: string; given: string[] } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) return { family: parts[0], given: [parts[0]] };
  return { family: parts[parts.length - 1], given: parts.slice(0, -1) };
}

export async function importKskEmployees(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: { rows: KskImportRow[]; soHopDong?: string; companyName?: string }
): Promise<{ created: number; reused: number; patients: Patient[] }> {
  let created = 0;
  let reused = 0;
  const patients: Patient[] = [];

  for (const row of opts.rows) {
    let patient: Patient | undefined;
    if (row.cccd) {
      patient = await medplum.searchOne('Patient', {
        identifier: `${CCCD_SYSTEM}|${row.cccd}`,
      });
    }
    if (patient) {
      reused += 1;
      patients.push(patient);
      continue;
    }
    const name = splitName(row.fullName);
    const identifiers = [];
    if (row.cccd) identifiers.push({ system: CCCD_SYSTEM, value: row.cccd });
    if (row.maNv && opts.soHopDong) {
      identifiers.push({
        system: `${KSK_CONTRACT_SYSTEM}/employee`,
        value: `${opts.soHopDong}:${row.maNv}`,
      });
    }
    patient = await medplum.createResource<Patient>({
      resourceType: 'Patient',
      active: true,
      name: [{ use: 'official', family: name.family, given: name.given, text: row.fullName }],
      birthDate: row.birthDate,
      gender: row.gender || 'unknown',
      telecom: row.phone ? [{ system: 'phone', value: row.phone }] : undefined,
      identifier: identifiers.length ? identifiers : undefined,
      extension: opts.companyName
        ? [
            {
              url: 'https://viethuong.vn/fhir/StructureDefinition/noi-lam-viec',
              valueString: opts.companyName,
            },
          ]
        : undefined,
    });
    created += 1;
    patients.push(patient);
  }

  return { created, reused, patients };
}
