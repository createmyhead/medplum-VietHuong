import type { MedplumClient } from '@medplum/core';
import type { Encounter, Location, Patient } from '@medplum/fhirtypes';
import {
  KSK_BIEU_MAU_SYSTEM,
  KSK_CONTRACT_SYSTEM,
  KSK_HINH_THUC_SYSTEM,
  KSK_TYPE_SYSTEM,
  labelBieuMau,
  labelHinhThuc,
  type KskBieuMau,
  type KskHinhThuc,
} from './ksk';
import { findOrCreatePatient, type ReceptionInput, type ReceptionResult } from './reception';
import type { ActiveSite } from './site';
import { createSttTask, nextSttNumber } from './stt';
import { saveVitals } from './vitals';
import { siteMeta } from './site-meta';

export type KskReceptionInput = Omit<ReceptionInput, 'doiTuong' | 'bhyt'> & {
  hinhThuc: KskHinhThuc;
  bieuMau: KskBieuMau;
  lyDoKsk?: string;
  ngheNghiep?: string;
  noiLamViec?: string;
  tenCongTy?: string;
  soHopDong?: string;
  maNhanVienCty?: string;
  nguonChiTra?: string;
};

export async function receiveKskPatient(
  medplum: MedplumClient,
  input: KskReceptionInput
): Promise<ReceptionResult> {
  if (!input.site.organizationId) {
    throw new Error('Chưa chọn cơ sở làm việc');
  }
  if (!input.hinhThuc || !input.bieuMau) {
    throw new Error('Chọn hình thức và biểu mẫu KSK');
  }

  const patientInput: ReceptionInput = {
    ...input,
    doiTuong: '2',
  };
  const patient = input.patientId
    ? await medplum.readResource('Patient', input.patientId)
    : await findOrCreatePatient(medplum, patientInput);

  // Enrich occupation / work on Patient when provided
  if (input.ngheNghiep || input.noiLamViec) {
    await medplum.updateResource<Patient>({
      ...patient,
      extension: [
        ...(patient.extension || []).filter(
          (e) =>
            e.url !== 'https://viethuong.vn/fhir/StructureDefinition/nghe-nghiep' &&
            e.url !== 'https://viethuong.vn/fhir/StructureDefinition/noi-lam-viec'
        ),
        ...(input.ngheNghiep
          ? [
              {
                url: 'https://viethuong.vn/fhir/StructureDefinition/nghe-nghiep',
                valueString: input.ngheNghiep,
              },
            ]
          : []),
        ...(input.noiLamViec
          ? [
              {
                url: 'https://viethuong.vn/fhir/StructureDefinition/noi-lam-viec',
                valueString: input.noiLamViec,
              },
            ]
          : []),
      ],
    });
  }

  const location = await medplum.readResource('Location', input.locationId);
  const displayName =
    input.fullName.trim() ||
    patient.name?.[0]?.text ||
    `Patient/${patient.id}`;
  const patientRef = { reference: `Patient/${patient.id}`, display: displayName };

  const identifiers = [];
  if (input.soHopDong?.trim()) {
    identifiers.push({ system: KSK_CONTRACT_SYSTEM, value: input.soHopDong.trim() });
  }
  if (input.maNhanVienCty?.trim()) {
    identifiers.push({
      system: `${KSK_CONTRACT_SYSTEM}/employee`,
      value: input.maNhanVienCty.trim(),
    });
  }

  const encounter = await medplum.createResource<Encounter>({
    resourceType: 'Encounter',
    status: 'in-progress',
    class: {
      system: 'http://terminology.hl7.org/CodeSystem/v3-ActCode',
      code: 'AMB',
      display: 'ambulatory',
    },
    subject: patientRef,
    serviceProvider: input.site.organizationRef,
    location: [
      {
        location: { reference: `Location/${location.id}`, display: location.name },
        status: 'active',
      },
    ],
    period: { start: new Date().toISOString() },
    identifier: identifiers.length ? identifiers : undefined,
    type: [
      {
        coding: [{ system: KSK_TYPE_SYSTEM, code: 'KSK', display: 'Khám sức khỏe' }],
        text: 'Khám sức khỏe',
      },
      {
        coding: [
          {
            system: KSK_HINH_THUC_SYSTEM,
            code: input.hinhThuc,
            display: labelHinhThuc(input.hinhThuc),
          },
        ],
        text: labelHinhThuc(input.hinhThuc),
      },
      {
        coding: [
          {
            system: KSK_BIEU_MAU_SYSTEM,
            code: input.bieuMau,
            display: labelBieuMau(input.bieuMau),
          },
        ],
        text: labelBieuMau(input.bieuMau),
      },
    ],
    reasonCode: input.chiefComplaint?.trim()
      ? [{ text: input.chiefComplaint.trim() }]
      : input.lyDoKsk?.trim()
        ? [{ text: input.lyDoKsk.trim() }]
        : [{ text: labelHinhThuc(input.hinhThuc) }],
    serviceType: input.tenCongTy?.trim()
      ? { text: `KSK — ${input.tenCongTy.trim()}` }
      : { text: 'KSK' },
    meta: {
      ...siteMeta(input.site),
      tag: [
        { system: KSK_TYPE_SYSTEM, code: 'KSK' },
        { system: KSK_BIEU_MAU_SYSTEM, code: input.bieuMau },
        { system: KSK_HINH_THUC_SYSTEM, code: input.hinhThuc },
        ...(input.nguonChiTra
          ? [
              {
                system: 'https://viethuong.vn/fhir/CodeSystem/ksk-nguon-chi-tra',
                code: input.nguonChiTra,
              },
            ]
          : []),
      ],
    },
  });

  if (input.vitals && Object.values(input.vitals).some((v) => v != null)) {
    await saveVitals(medplum, {
      site: input.site,
      patient: patientRef,
      encounter: { reference: `Encounter/${encounter.id}` },
      vitals: input.vitals,
    });
  }

  const stt = await nextSttNumber(medplum, input.site, input.locationId);
  const task = await createSttTask(medplum, {
    site: input.site,
    patient: patientRef,
    encounterRef: { reference: `Encounter/${encounter.id}` },
    location: location as Location,
    stt,
    kind: 'KSK',
    tags: [
      { system: KSK_TYPE_SYSTEM, code: 'KSK' },
      { system: KSK_BIEU_MAU_SYSTEM, code: input.bieuMau },
      { system: KSK_HINH_THUC_SYSTEM, code: input.hinhThuc },
    ],
  });

  return {
    patient,
    encounter,
    stt,
    taskId: task.id as string,
  };
}

export type { ActiveSite };
