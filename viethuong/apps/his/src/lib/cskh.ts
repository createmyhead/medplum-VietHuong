import type { MedplumClient } from '@medplum/core';
import type { Basic, Communication, Patient, Reference } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const CSKH_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/cskh';
export const REFERRAL_SYSTEM = 'https://viethuong.vn/fhir/sid/nguoi-gioi-thieu';

export type SmsTemplate = 'nhac-hen' | 'ket-qua' | 'sinh-nhat' | 'khuyen-mai' | 'tuy-chinh';

const TEMPLATE_TEXT: Record<SmsTemplate, string> = {
  'nhac-hen': 'PK Việt Hương nhắc lịch khám của quý khách. Vui lòng đến đúng giờ.',
  'ket-qua': 'Kết quả CLS đã sẵn sàng. Vui lòng đến nhận hoặc xem trên portal.',
  'sinh-nhat': 'PK Việt Hương chúc mừng sinh nhật quý khách!',
  'khuyen-mai': 'Ưu đãi khám sức khỏe tháng này tại PK Việt Hương.',
  'tuy-chinh': '',
};

/** Stub gửi SMS/Zalo — tạo Communication completed, không gọi nhà mạng. */
export async function sendSmsStub(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient?: Patient | Reference<Patient>;
    phone?: string;
    template: SmsTemplate;
    body?: string;
  }
): Promise<Communication> {
  const text =
    opts.template === 'tuy-chinh'
      ? opts.body?.trim() || ''
      : TEMPLATE_TEXT[opts.template] + (opts.body ? ` ${opts.body}` : '');
  if (!text) throw new Error('Nội dung SMS trống');

  const recipient = opts.patient
    ? 'resourceType' in opts.patient
      ? ({
          reference: `Patient/${opts.patient.id}`,
          display: opts.patient.name?.[0]?.text,
        } as Reference<Patient>)
      : opts.patient
    : opts.phone
      ? { display: opts.phone }
      : undefined;
  if (!recipient) throw new Error('Cần Patient hoặc SĐT');

  return medplum.createResource<Communication>({
    resourceType: 'Communication',
    status: 'completed',
    category: [
      {
        coding: [{ system: CSKH_SYSTEM, code: 'sms-stub', display: 'SMS/Zalo stub' }],
        text: 'SMS stub',
      },
    ],
    medium: [{ coding: [{ code: 'sms', display: 'SMS' }], text: 'SMS/Zalo stub' }],
    subject: 'reference' in recipient && recipient.reference?.startsWith('Patient/')
      ? (recipient as Reference<Patient>)
      : undefined,
    recipient: [recipient],
    sent: new Date().toISOString(),
    payload: [{ contentString: text }],
    note: opts.phone ? [{ text: `SĐT: ${opts.phone}` }] : undefined,
    meta: {
      ...siteMeta(opts.site),
      tag: [
        { system: CSKH_SYSTEM, code: opts.template },
        { system: CSKH_SYSTEM, code: 'sent-stub', display: 'Đã gửi stub' },
      ],
    },
  });
}

export async function listSms(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<Communication[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('Communication', {
    category: `${CSKH_SYSTEM}|sms-stub`,
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-sent',
    _count: 40,
  });
}

/** Stub email (EntryEmail / HSBA_SendEmail / KH_SendMail) — không SMTP. */
export async function sendEmailStub(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    patient?: Patient | Reference<Patient>;
    email?: string;
    subject?: string;
    body: string;
  }
): Promise<Communication> {
  const text = opts.body.trim();
  if (!text) throw new Error('Nội dung email trống');
  const to = opts.email?.trim();
  if (!to && !opts.patient) throw new Error('Cần email hoặc Patient');

  const subject = opts.subject?.trim() || 'Thông báo từ PK Việt Hương';
  const recipient = opts.patient
    ? 'resourceType' in opts.patient
      ? ({
          reference: `Patient/${opts.patient.id}`,
          display: opts.patient.name?.[0]?.text || to,
        } as Reference<Patient>)
      : opts.patient
    : { display: to };

  return medplum.createResource<Communication>({
    resourceType: 'Communication',
    status: 'completed',
    category: [
      {
        coding: [{ system: CSKH_SYSTEM, code: 'email-stub', display: 'Email stub' }],
        text: 'Email stub',
      },
    ],
    medium: [{ coding: [{ code: 'email', display: 'Email' }], text: 'Email stub' }],
    subject:
      'reference' in recipient && recipient.reference?.startsWith('Patient/')
        ? (recipient as Reference<Patient>)
        : undefined,
    recipient: [recipient],
    topic: { text: subject },
    sent: new Date().toISOString(),
    payload: [{ contentString: `${subject}\n\n${text}` }],
    note: to ? [{ text: `Email: ${to}` }] : undefined,
    meta: {
      ...siteMeta(opts.site),
      tag: [{ system: CSKH_SYSTEM, code: 'sent-stub', display: 'Đã gửi stub' }],
    },
  });
}

export async function listEmails(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<Communication[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('Communication', {
    category: `${CSKH_SYSTEM}|email-stub`,
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-sent',
    _count: 40,
  });
}

/** Hoa hồng người giới thiệu — Basic stub. */
export async function recordReferral(
  medplum: MedplumClient,
  opts: {
    site: ActiveSite;
    referrerName: string;
    patientDisplay?: string;
    amount?: number;
    note?: string;
  }
): Promise<Basic> {
  if (!opts.referrerName.trim()) throw new Error('Nhập người giới thiệu');
  return medplum.createResource<Basic>({
    resourceType: 'Basic',
    code: {
      coding: [{ system: CSKH_SYSTEM, code: 'referral', display: 'Hoa hồng giới thiệu' }],
      text: 'Hoa hồng giới thiệu',
    },
    identifier: [{ system: REFERRAL_SYSTEM, value: `${opts.referrerName}-${Date.now()}` }],
    created: new Date().toISOString().slice(0, 10),
    extension: [
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/referral-amount',
        valueMoney: { value: opts.amount ?? 0, currency: 'VND' },
      },
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/referral-note',
        valueString: opts.note || opts.patientDisplay || '',
      },
    ],
    author: { display: opts.referrerName.trim() },
    meta: siteMeta(opts.site),
  });
}

export async function listReferrals(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<Basic[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('Basic', {
    code: `${CSKH_SYSTEM}|referral`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 40,
  });
}
