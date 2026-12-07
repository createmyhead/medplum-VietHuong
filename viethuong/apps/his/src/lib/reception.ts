import type { MedplumClient } from '@medplum/core';
import { gioiThieuExt } from './chiet-khau';
import type {
  CodeableConcept,
  Coverage,
  Encounter,
  Location,
  Patient,
  ServiceRequest,
} from '@medplum/fhirtypes';
import { ensureBhytCoverage, recordCardCheck, type BhytCardInput, type ThongTuyenStub } from './bhyt';
import { DMDC_DOITUONG_KCB_SYSTEM, DMDC_LOAI_KCB_SYSTEM } from './bhyt-dmdc';
import { stubCheckIn130 } from './bhyt-claim';
import { examServiceByCode, EXAM_SERVICE_SYSTEM } from './exam-services';
import { CCCD_SYSTEM, DOI_TUONG_SYSTEM, type ActiveSite } from './site';
import { createSttTask, nextSttNumber } from './stt';
import { saveVitals, type VitalsInput } from './vitals';
import { siteMeta } from './site-meta';

export type ReceptionInput = {
  site: ActiveSite;
  fullName: string;
  birthDate?: string;
  gender?: 'male' | 'female' | 'other' | 'unknown';
  cccd?: string;
  phone?: string;
  /** Địa chỉ từ QR CCCD / His_CapNhatThongTinBN */
  address?: string;
  doiTuong: '1' | '2' | '3';
  locationId: string;
  /** Bác sĩ khám (WinSoft) */
  practitionerId?: string;
  practitionerDisplay?: string;
  /** Mã dịch vụ khám (WinSoft) */
  examServiceCode?: string;
  /** Lý do / triệu chứng lúc tiếp đón */
  chiefComplaint?: string;
  /** His_DSLyDoVaoVien */
  lyDoVaoVien?: string;
  /** His_DSUuTien: 0 thường · 1 ưu tiên · 2 cấp cứu · 3 khác */
  uuTien?: string;
  /** Người giới thiệu (/dmc/nguoi-gioi-thieu) — tính chiết khấu giới thiệu / gửi mẫu */
  gioiThieu?: { ma: string; ten: string };
  /** Sinh hiệu đo tại tiếp đón (tùy chọn) */
  vitals?: VitalsInput;
  bhyt?: BhytCardInput;
  /** Reuse existing Patient instead of create */
  patientId?: string;
};

export type ReceptionResult = {
  patient: Patient;
  encounter: Encounter;
  stt: string;
  taskId: string;
  coverage?: Coverage;
  thongTuyen?: ThongTuyenStub;
};

function splitName(fullName: string): { family: string; given: string[] } {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length === 1) {
    return { family: parts[0], given: [parts[0]] };
  }
  return { family: parts[parts.length - 1], given: parts.slice(0, -1) };
}

export async function findOrCreatePatient(
  medplum: MedplumClient,
  input: ReceptionInput
): Promise<Patient> {
  if (input.cccd) {
    const existing = await medplum.searchOne('Patient', {
      identifier: `${CCCD_SYSTEM}|${input.cccd}`,
    });
    if (existing) {
      return existing;
    }
  }

  const name = splitName(input.fullName);
  return medplum.createResource<Patient>({
    resourceType: 'Patient',
    active: true,
    name: [{ use: 'official', family: name.family, given: name.given, text: input.fullName.trim() }],
    birthDate: input.birthDate || undefined,
    gender: input.gender || 'unknown',
    telecom: input.phone ? [{ system: 'phone', value: input.phone }] : undefined,
    address: input.address?.trim()
      ? [{ use: 'home', text: input.address.trim(), country: 'VN' }]
      : undefined,
    identifier: input.cccd
      ? [{ system: CCCD_SYSTEM, value: input.cccd }]
      : undefined,
  });
}

export async function receivePatient(
  medplum: MedplumClient,
  input: ReceptionInput
): Promise<ReceptionResult> {
  if (!input.site.organizationId) {
    throw new Error('Chưa chọn cơ sở làm việc');
  }
  if (input.doiTuong === '1' && !input.bhyt?.maThe?.trim()) {
    throw new Error('Đối tượng BHYT cần nhập mã thẻ');
  }

  const patient = input.patientId
    ? await medplum.readResource('Patient', input.patientId)
    : await findOrCreatePatient(medplum, input);
  const location = await medplum.readResource('Location', input.locationId);
  const displayName =
    input.fullName.trim() ||
    patient.name?.[0]?.text ||
    [patient.name?.[0]?.given?.join(' '), patient.name?.[0]?.family].filter(Boolean).join(' ') ||
    `Patient/${patient.id}`;
  const patientRef = { reference: `Patient/${patient.id}`, display: displayName };

  let coverage: Coverage | undefined;
  let thongTuyen: ThongTuyenStub | undefined;
  if (input.doiTuong === '1' && input.bhyt) {
    coverage = await ensureBhytCoverage(medplum, input.site, patient, input.bhyt);
    thongTuyen = await recordCardCheck(medplum, input.site, patientRef, coverage, input.bhyt);
  }

  const exam = examServiceByCode(input.examServiceCode);
  const type: CodeableConcept[] = [
    {
      coding: [{ system: DOI_TUONG_SYSTEM, code: input.doiTuong }],
      text: input.doiTuong === '1' ? 'BHYT' : input.doiTuong === '2' ? 'Dịch vụ' : 'Miễn phí',
    },
  ];
  if (exam) {
    type.push({
      coding: [{ system: EXAM_SERVICE_SYSTEM, code: exam.code, display: exam.label }],
      text: exam.label,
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
    participant: input.practitionerId
      ? [
          {
            type: [
              {
                coding: [
                  {
                    system: 'http://terminology.hl7.org/CodeSystem/v3-ParticipationType',
                    code: 'PPRF',
                    display: 'primary performer',
                  },
                ],
                text: 'Bác sĩ khám',
              },
            ],
            individual: {
              reference: `Practitioner/${input.practitionerId}`,
              display: input.practitionerDisplay || input.practitionerId,
            },
          },
        ]
      : undefined,
    period: { start: new Date().toISOString() },
    extension: input.gioiThieu?.ma ? [gioiThieuExt(input.gioiThieu.ma, input.gioiThieu.ten)] : undefined,
    type,
    priority:
      input.uuTien && input.uuTien !== '0'
        ? {
            coding: [
              {
                system: 'https://viethuong.vn/fhir/CodeSystem/uu-tien',
                code: input.uuTien,
                display:
                  input.uuTien === '2'
                    ? 'Cấp cứu'
                    : input.uuTien === '1'
                      ? 'Ưu tiên'
                      : 'Ưu tiên khác',
              },
            ],
          }
        : undefined,
    reasonCode: (() => {
      const codes: CodeableConcept[] = [];
      if (input.lyDoVaoVien) {
        codes.push({
          coding: [
            {
              system: 'https://viethuong.vn/fhir/CodeSystem/ly-do-vao-vien',
              code: input.lyDoVaoVien,
            },
          ],
          text: input.lyDoVaoVien,
        });
      }
      if (input.chiefComplaint?.trim()) {
        codes.push({ text: input.chiefComplaint.trim() });
      }
      return codes.length ? codes : undefined;
    })(),
    serviceType: exam
      ? {
          coding: [{ system: EXAM_SERVICE_SYSTEM, code: exam.code, display: exam.label }],
          text: exam.label,
        }
      : undefined,
    hospitalization: thongTuyen
      ? {
          // coding[0]: đúng/trái tuyến (tính mức hưởng) · coding[1]: MA_DOITUONG_KCB (XML 130) · coding[2]: MA_LOAI_KCB
          admitSource: {
            coding: [
              {
                code: thongTuyen.ketQua,
                display: thongTuyen.ketQua === 'trai-tuyen' ? 'Trái tuyến' : 'Đúng tuyến / thông tuyến',
              },
              ...(input.bhyt?.maDoiTuongKcb
                ? [{ system: DMDC_DOITUONG_KCB_SYSTEM, code: input.bhyt.maDoiTuongKcb, display: input.bhyt.maDoiTuongKcbText }]
                : []),
              { system: DMDC_LOAI_KCB_SYSTEM, code: input.bhyt?.maLoaiKcb || '01' },
            ],
            text: thongTuyen.message,
          },
        }
      : undefined,
    meta: {
      ...siteMeta(input.site),
    },
  });

  if (exam) {
    await medplum.createResource<ServiceRequest>({
      resourceType: 'ServiceRequest',
      status: 'active',
      intent: 'order',
      category: [{ text: 'kham' }],
      code: {
        coding: [{ system: EXAM_SERVICE_SYSTEM, code: exam.code, display: exam.label }],
        text: exam.label,
      },
      subject: patientRef,
      encounter: { reference: `Encounter/${encounter.id}` },
      authoredOn: new Date().toISOString(),
      performer: input.practitionerId
        ? [
            {
              reference: `Practitioner/${input.practitionerId}`,
              display: input.practitionerDisplay,
            },
          ]
        : [{ reference: `Location/${location.id}`, display: location.name }],
      locationReference: [{ reference: `Location/${location.id}`, display: location.name }],
      meta: siteMeta(input.site),
    });
  }

  if (input.vitals && Object.values(input.vitals).some((v) => v != null)) {
    await saveVitals(medplum, {
      site: input.site,
      patient: patientRef,
      encounter: { reference: `Encounter/${encounter.id}` },
      vitals: input.vitals,
    });
  }

  let finalEncounter = encounter;
  if (input.doiTuong === '1') {
    finalEncounter = await stubCheckIn130(medplum, encounter, input.site, {
      patientName: displayName,
      maThe: input.bhyt?.maThe,
    });
  }

  const stt = await nextSttNumber(medplum, input.site, input.locationId);
  const task = await createSttTask(medplum, {
    site: input.site,
    patient: patientRef,
    encounterRef: { reference: `Encounter/${finalEncounter.id}` },
    location: location as Location,
    stt,
    kind: 'KCB',
  });

  return {
    patient,
    encounter: finalEncounter,
    stt,
    taskId: task.id as string,
    coverage,
    thongTuyen,
  };
}
