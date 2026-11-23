import type { MedplumClient } from '@medplum/core';
import type {
  Composition,
  Encounter,
  MedicationRequest,
  Patient,
  Reference,
  ServiceRequest,
} from '@medplum/fhirtypes';
import {
  DUOC_QG_SYSTEM,
  registerDuocQgMaps,
  reprocessSyncPayload,
  stubSubmitChuyenTuyen,
  stubSubmitDonThuocQg,
  stubSubmitDuocQg,
  stubSubmitNghiBhxh,
  stubSubmitSkbmte,
  type ChuyenTuyenInput,
  type DonThuocQgInput,
  type DuocQgPhieuInput,
  type NghiBhxhInput,
  type SkbmteInput,
  type StubSubmitResult,
  type SyncChannel,
} from '@viethuong/lien-thong';
import {
  enqueueSync,
  getSyncItem,
  listDuocQgMapDb,
  updateSync,
  upsertDuocQgMapDb,
} from './core-api';
import { CLAIM_XML_SYSTEM } from './bhyt-claim';
import type { ActiveSite } from './site';

export const DON_THUOC_QG_SYSTEM = 'https://viethuong.vn/fhir/sid/don-thuoc-qg';
export const NGHI_BHXH_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/nghi-bhxh';
export const NGHI_BHXH_ID_SYSTEM = 'https://viethuong.vn/fhir/sid/nghi-bhxh';
export const CHUYEN_TUYEN_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/chuyen-tuyen';
export const CHUYEN_TUYEN_ID_SYSTEM = 'https://viethuong.vn/fhir/sid/chuyen-tuyen';

async function persistSync(
  site: ActiveSite,
  result: StubSubmitResult,
  originalInput: unknown,
  refType?: string,
  refId?: string
): Promise<number | undefined> {
  if (!site.cskcbCode) return undefined;
  try {
    const row = await enqueueSync({
      cskcbCode: site.cskcbCode,
      channel: result.channel,
      refType,
      refId,
      payload: { input: originalInput, snapshot: result.payload },
      status: result.ok ? 'acked' : 'error',
      remoteId: result.remoteId || undefined,
      message: result.message,
      attempts: 1,
    });
    return row.id;
  } catch {
    return undefined;
  }
}

/** Nạp map từ core DB vào runtime package. */
export async function loadDuocQgMapsFromCore(): Promise<number> {
  try {
    const rows = await listDuocQgMapDb();
    registerDuocQgMaps(
      rows.map((r) => ({ medicationCode: r.medication_code, maDuocQg: r.ma_duoc_qg }))
    );
    return rows.length;
  } catch {
    return 0;
  }
}

export async function saveDuocQgMap(
  medicationCode: string,
  maDuocQg: string,
  tenThuoc?: string
): Promise<void> {
  await upsertDuocQgMapDb({ medicationCode, maDuocQg, tenThuoc });
  registerDuocQgMaps([{ medicationCode, maDuocQg }]);
}

export async function retrySyncItem(
  site: ActiveSite,
  id: number
): Promise<StubSubmitResult> {
  const item = await getSyncItem(id);
  const channel = item.channel as SyncChannel;
  const payload = item.payload_json;
  const result = reprocessSyncPayload(channel, payload);
  await updateSync({
    id,
    status: result.ok ? 'acked' : 'error',
    remoteId: result.remoteId || undefined,
    message: result.message,
    attempts: (item.attempts || 0) + 1,
    payload: { input: (payload as { input?: unknown })?.input ?? payload, snapshot: result.payload },
  });
  return result;
}

export async function retryFailedSync(
  site: ActiveSite,
  rows: { id: number; status: string }[]
): Promise<{ ok: number; fail: number }> {
  let ok = 0;
  let fail = 0;
  for (const row of rows.filter((r) => r.status === 'error' || r.status === 'pending')) {
    try {
      const r = await retrySyncItem(site, row.id);
      if (r.ok) ok += 1;
      else fail += 1;
    } catch {
      fail += 1;
    }
  }
  return { ok, fail };
}

export async function submitDonThuocQgForEncounter(
  medplum: MedplumClient,
  site: ActiveSite,
  encounterId: string
): Promise<StubSubmitResult> {
  const encounter = await medplum.readResource('Encounter', encounterId);
  const patientId = encounter.subject?.reference?.split('/')[1];
  const patient = patientId ? await medplum.readResource('Patient', patientId) : undefined;
  const meds = site.organizationId
    ? await medplum.searchResources('MedicationRequest', {
        encounter: `Encounter/${encounterId}`,
        _compartment: `Organization/${site.organizationId}`,
        _count: 50,
      })
    : [];
  const active = meds.filter((m) => m.status === 'active' || m.status === 'completed');
  if (!active.length) {
    return {
      ok: false,
      channel: 'don-thuoc-qg',
      remoteId: '',
      message: 'Không có toa thuốc để gửi',
      payload: {},
      at: new Date().toISOString(),
    };
  }
  const bacSi = encounter.participant?.[0]?.individual;

  const input: DonThuocQgInput = {
    maCskcb: site.cskcbCode || '',
    maLk: encounter.identifier?.find((i) => i.system === CLAIM_XML_SYSTEM)?.value,
    maBacSi: bacSi?.reference?.split('/')[1],
    tenBacSi: bacSi?.display || 'BS stub',
    maBn: patient?.id,
    hoTen: patient?.name?.[0]?.text || encounter.subject?.display || '',
    ngaySinh: patient?.birthDate,
    gioiTinh: patient?.gender === 'female' ? '2' : '1',
    ngayKe: new Date().toISOString(),
    chanDoan: encounter.reasonCode?.[0]?.text,
    lines: active.map((m) => ({
      maThuoc: m.medicationCodeableConcept?.coding?.[0]?.code,
      tenThuoc: m.medicationCodeableConcept?.text || 'Thuốc',
      soLuong: m.dispenseRequest?.quantity?.value || 1,
      lieuDung: m.dosageInstruction?.[0]?.text,
    })),
  };

  const result = stubSubmitDonThuocQg(input);
  await persistSync(site, result, input, 'Encounter', encounterId);

  if (result.ok) {
    for (const m of active) {
      const ids = [
        ...(m.identifier || []).filter((i) => i.system !== DON_THUOC_QG_SYSTEM),
        { system: DON_THUOC_QG_SYSTEM, value: result.remoteId },
      ];
      await medplum.updateResource<MedicationRequest>({ ...m, identifier: ids });
    }
    try {
      await medplum.createResource({
        resourceType: 'AuditEvent',
        type: { code: 'rest', display: 'Restful Operation' },
        action: 'C',
        recorded: new Date().toISOString(),
        agent: [{ who: bacSi || { display: 'his' }, requestor: true }],
        source: { observer: site.organizationRef },
        entity: [
          {
            what: { reference: `Encounter/${encounterId}` },
            detail: [{ type: 'don-thuoc-qg', valueString: result.remoteId }],
          },
        ],
        outcome: '0',
        outcomeDesc: result.message,
        meta: { accounts: [site.organizationRef] },
      });
    } catch {
      /* AccessPolicy */
    }
  }
  return result;
}

export async function submitDuocQgPhieu(
  site: ActiveSite,
  input: Omit<DuocQgPhieuInput, 'maCskcb'> & { maCskcb?: string }
): Promise<StubSubmitResult> {
  await loadDuocQgMapsFromCore();
  const full: DuocQgPhieuInput = {
    ...input,
    maCskcb: input.maCskcb || site.cskcbCode || '',
  };
  const result = stubSubmitDuocQg(full);
  await persistSync(site, result, full, 'StockDoc', full.soPhieu);
  return result;
}

export async function submitSkbmteStub(
  site: ActiveSite,
  input: Omit<SkbmteInput, 'maCskcb'> & { maCskcb?: string }
): Promise<StubSubmitResult> {
  const full: SkbmteInput = {
    ...input,
    maCskcb: input.maCskcb || site.cskcbCode || '',
  };
  const result = stubSubmitSkbmte(full);
  await persistSync(site, result, full, 'Patient', full.maBn);
  return result;
}

export async function issueNghiBhxh(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: {
    encounter?: Encounter;
    patient?: Patient;
    soNgay: number;
    tuNgay: string;
    denNgay: string;
    lyDo?: string;
    chanDoan?: string;
  }
): Promise<StubSubmitResult & { composition?: Composition }> {
  const patient = opts.patient;
  const encounter = opts.encounter;
  const bacSi = encounter?.participant?.[0]?.individual;
  const input: NghiBhxhInput = {
    maCskcb: site.cskcbCode || '',
    maLk: encounter?.identifier?.find((i) => i.system === CLAIM_XML_SYSTEM)?.value,
    hoTen: patient?.name?.[0]?.text || encounter?.subject?.display || '',
    ngaySinh: patient?.birthDate,
    soNgay: opts.soNgay,
    tuNgay: opts.tuNgay,
    denNgay: opts.denNgay,
    lyDo: opts.lyDo,
    chanDoan: opts.chanDoan,
    maBacSi: bacSi?.reference?.split('/')[1],
    tenBacSi: bacSi?.display || 'BS stub',
  };

  const result = stubSubmitNghiBhxh(input);
  await persistSync(site, result, input, 'Encounter', encounter?.id);

  if (!result.ok || !('xml' in result)) {
    return result;
  }

  const subject = (encounter?.subject ||
    (patient?.id
      ? { reference: `Patient/${patient.id}`, display: patient.name?.[0]?.text }
      : undefined)) as Reference<Patient> | undefined;

  let composition: Composition | undefined;
  if (subject?.reference) {
    const attachment = await medplum.createAttachment({
      data: result.xml,
      contentType: 'application/xml',
      filename: `nghi-bhxh-${result.remoteId}.xml`,
    });
    composition = await medplum.createResource<Composition>({
      resourceType: 'Composition',
      status: 'final',
      type: {
        coding: [{ system: NGHI_BHXH_SYSTEM, code: 'nghi-huong', display: 'Nghỉ hưởng BHXH' }],
        text: 'Giấy nghỉ hưởng BHXH',
      },
      subject,
      date: new Date().toISOString(),
      title: `Nghỉ BHXH ${opts.soNgay} ngày · ${result.remoteId}`,
      author: bacSi ? [bacSi] : [{ display: 'HIS' }],
      section: [
        {
          title: 'Nội dung',
          text: {
            status: 'generated',
            div: `<div xmlns="http://www.w3.org/1999/xhtml">Từ ${opts.tuNgay} đến ${opts.denNgay}. Ký stub: ${result.kySo.signature}</div>`,
          },
        },
      ],
      extension: [
        {
          url: 'https://viethuong.vn/fhir/StructureDefinition/ky-so-stub',
          valueString: JSON.stringify(result.kySo),
        },
      ],
      identifier: { system: NGHI_BHXH_ID_SYSTEM, value: result.remoteId },
      meta: {
        accounts: [site.organizationRef],
        tag: [
          { system: NGHI_BHXH_SYSTEM, code: 'signed-stub', display: 'Đã ký stub' },
          { system: NGHI_BHXH_SYSTEM, code: 'submitted-stub', display: result.remoteId },
        ],
      },
    });

    await medplum.createResource({
      resourceType: 'DocumentReference',
      status: 'current',
      type: { text: 'Giấy nghỉ hưởng BHXH' },
      subject,
      date: new Date().toISOString(),
      description: result.remoteId,
      content: [{ attachment }],
      context: encounter?.id
        ? { encounter: [{ reference: `Encounter/${encounter.id}` }] }
        : undefined,
      meta: { accounts: [site.organizationRef] },
    });
  }

  return { ...result, composition };
}

export async function listNghiBhxhCompositions(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<Composition[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('Composition', {
    type: `${NGHI_BHXH_SYSTEM}|nghi-huong`,
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-date',
    _count: 30,
  });
}

export async function issueChuyenTuyen(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: {
    encounter: Encounter;
    patient?: Patient;
    maNoiDen: string;
    lyDo: string;
    maLoaiRv?: string;
  }
): Promise<StubSubmitResult & { composition?: Composition; serviceRequest?: ServiceRequest }> {
  const bacSi = opts.encounter.participant?.[0]?.individual;
  const input: ChuyenTuyenInput = {
    maCskcb: site.cskcbCode || '',
    maLk: opts.encounter.identifier?.find((i) => i.system === CLAIM_XML_SYSTEM)?.value,
    hoTen: opts.patient?.name?.[0]?.text || opts.encounter.subject?.display || '',
    maNoiDen: opts.maNoiDen,
    lyDo: opts.lyDo,
    maLoaiRv: opts.maLoaiRv || '2',
    chanDoan: opts.encounter.reasonCode?.[0]?.text,
    ngay: new Date().toISOString(),
  };
  const result = stubSubmitChuyenTuyen(input);
  await persistSync(site, result, input, 'Encounter', opts.encounter.id);

  if (!result.ok || !opts.encounter.subject?.reference) {
    return result;
  }

  const subject = opts.encounter.subject as Reference<Patient>;
  const attachment = await medplum.createAttachment({
    data: result.xml,
    contentType: 'application/xml',
    filename: `chuyen-tuyen-${result.remoteId}.xml`,
  });

  const serviceRequest = await medplum.createResource<ServiceRequest>({
    resourceType: 'ServiceRequest',
    status: 'active',
    intent: 'order',
    category: [{ text: 'referral' }],
    code: { text: 'Chuyển tuyến BHYT' },
    subject,
    encounter: { reference: `Encounter/${opts.encounter.id}` },
    authoredOn: new Date().toISOString(),
    reasonCode: [{ text: opts.lyDo }],
    performer: [{ display: `CSKCB ${opts.maNoiDen}` }],
    identifier: [{ system: CHUYEN_TUYEN_ID_SYSTEM, value: result.remoteId }],
    meta: {
      accounts: [site.organizationRef],
      tag: [{ system: CHUYEN_TUYEN_SYSTEM, code: 'submitted-stub', display: result.remoteId }],
    },
  });

  const composition = await medplum.createResource<Composition>({
    resourceType: 'Composition',
    status: 'final',
    type: {
      coding: [{ system: CHUYEN_TUYEN_SYSTEM, code: 'chuyen-tuyen', display: 'Giấy chuyển tuyến' }],
      text: 'Giấy chuyển tuyến',
    },
    subject,
    date: new Date().toISOString(),
    title: `Chuyển tuyến → ${opts.maNoiDen} · ${result.remoteId}`,
    author: bacSi ? [bacSi] : [{ display: 'HIS' }],
    section: [
      {
        title: 'Chuyển tuyến',
        text: {
          status: 'generated',
          div: `<div xmlns="http://www.w3.org/1999/xhtml">Đến ${opts.maNoiDen}: ${opts.lyDo}</div>`,
        },
      },
    ],
    identifier: { system: CHUYEN_TUYEN_ID_SYSTEM, value: result.remoteId },
    meta: { accounts: [site.organizationRef] },
  });

  await medplum.createResource({
    resourceType: 'DocumentReference',
    status: 'current',
    type: { text: 'Giấy chuyển tuyến' },
    subject,
    date: new Date().toISOString(),
    description: result.remoteId,
    content: [{ attachment }],
    context: { encounter: [{ reference: `Encounter/${opts.encounter.id}` }] },
    meta: { accounts: [site.organizationRef] },
  });

  return { ...result, composition, serviceRequest };
}

export { DUOC_QG_SYSTEM };
