import { readChargeSnapshot } from './bhyt-catalog';
import { chargeAmountVnd, effectiveMucHuong } from './bhyt-share';
import type { MedplumClient, WithId } from '@medplum/core';
import type {
  ChargeItem,
  Claim,
  ClaimResponse,
  ClinicalImpression,
  Condition,
  Coverage,
  DocumentReference,
  Encounter,
  Observation,
  Patient,
  Reference,
} from '@medplum/fhirtypes';
import { benefitRateFromCard, splitBangKe, type BhytLine } from '@viethuong/bhyt-calc';
import {
  buildXml130,
  summarizeBhytReport,
  validateXml130Input,
  type BhytReportRow,
  type BhytReportSummary,
  type ValidateIssue,
  type Xml130BuildResult,
  type Xml130Input,
  type Xml130OptionalDocs,
} from '@viethuong/xml130';
import { BHYT_CARD_SYSTEM } from './bhyt';
import { DMDC_DOITUONG_KCB_SYSTEM, DMDC_LOAI_KCB_SYSTEM } from './bhyt-dmdc';
import { DOI_TUONG_SYSTEM, type ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const CHECKIN_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/bhyt-checkin';
export const CLAIM_XML_SYSTEM = 'https://viethuong.vn/fhir/sid/xml130-malik';
export const CLAIM_STATUS_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/bhyt-claim-status';

export type BhytClaimStatus = 'draft' | 'validation-error' | 'ready' | 'submitted' | 'rejected';

export function isBhytEncounter(enc?: Encounter): boolean {
  return !!enc?.type?.some((t) =>
    t.coding?.some((c) => c.system === DOI_TUONG_SYSTEM && c.code === '1')
  );
}

export function maLkFromEncounter(enc: Encounter): string {
  return enc.identifier?.find((i) => i.system === CLAIM_XML_SYSTEM)?.value || enc.id || '';
}

export function claimStatusOf(claim?: Claim): BhytClaimStatus {
  const code = claim?.meta?.tag?.find((t) => t.system === CLAIM_STATUS_SYSTEM)?.code;
  if (
    code === 'draft' ||
    code === 'validation-error' ||
    code === 'ready' ||
    code === 'submitted' ||
    code === 'rejected'
  ) {
    return code;
  }
  if (claim?.meta?.tag?.some((t) => t.code === 'xml-submitted')) return 'submitted';
  if (claim) return 'ready';
  return 'draft';
}

function statusTag(status: BhytClaimStatus, display?: string) {
  return {
    system: CLAIM_STATUS_SYSTEM,
    code: status,
    display: display || status,
  };
}

/** Check-in QĐ 130 stub — MA_LK + tag + DocumentReference XML0. */
export async function stubCheckIn130(
  medplum: MedplumClient,
  encounter: Encounter,
  site: ActiveSite,
  opts?: { patientName?: string; maThe?: string }
): Promise<WithId<Encounter>> {
  const day = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const maLk = `${site.cskcbCode || 'CSKCB'}-${day}-${(encounter.id || '').slice(0, 8).toUpperCase()}`;
  const tags = [
    ...(encounter.meta?.tag || []).filter((t) => t.system !== CHECKIN_SYSTEM),
    {
      system: CHECKIN_SYSTEM,
      code: 'checked-in',
      display: `Check-in stub ${new Date().toISOString()}`,
    },
  ];
  const identifiers = [
    ...(encounter.identifier || []).filter((i) => i.system !== CLAIM_XML_SYSTEM),
    { system: CLAIM_XML_SYSTEM, value: maLk },
  ];
  const updated = await medplum.updateResource<Encounter>({
    ...encounter,
    identifier: identifiers,
    meta: {
      ...encounter.meta,
      accounts: encounter.meta?.accounts,
      tag: tags,
    },
  });

  try {
    const checkInXml = buildXml130(
      {
        maLk,
        maCskcb: site.cskcbCode || '',
        ngayVao: encounter.period?.start || new Date().toISOString(),
        trangThai: '1',
        patient: {
          hoTen: opts?.patientName || encounter.subject?.display || '',
          maThe: opts?.maThe,
        },
        chiPhi: [],
      },
      { includeCheckIn: true, includeOptional: false }
    ).files.find((f) => f.table === 'XML0');

    if (checkInXml && encounter.subject?.reference) {
      const attachment = await medplum.createAttachment({
        data: checkInXml.xml,
        contentType: 'application/xml',
        filename: checkInXml.name,
      });
      await medplum.createResource<DocumentReference>({
        resourceType: 'DocumentReference',
        status: 'current',
        type: { text: 'BHYT check-in XML0' },
        subject: encounter.subject as Reference<Patient>,
        date: new Date().toISOString(),
        description: `Check-in ${maLk}`,
        content: [{ attachment }],
        context: { encounter: [{ reference: `Encounter/${encounter.id}` }] },
        identifier: [{ system: CLAIM_XML_SYSTEM, value: `${maLk}-checkin` }],
        meta: {
          ...siteMeta(site),
          tag: [{ system: CHECKIN_SYSTEM, code: 'checkin-xml', display: 'XML0 stub' }],
        },
      });
    }
  } catch {
    // AccessPolicy / Binary có thể chưa seed — check-in Encounter vẫn đủ
  }

  return updated;
}

export type BangKeBundle = {
  encounter: Encounter;
  patient?: Patient;
  coverage?: Coverage;
  charges: ChargeItem[];
  conditions: Condition[];
  observations: Observation[];
  clinicalNotes: string;
  optional: Xml130OptionalDocs;
  split: ReturnType<typeof splitBangKe>;
  maLk: string;
  dungTuyen: boolean;
};

export async function loadBangKe(
  medplum: MedplumClient,
  encounterId: string,
  site: ActiveSite
): Promise<BangKeBundle> {
  const encounter = await medplum.readResource('Encounter', encounterId);
  const patientId = encounter.subject?.reference?.split('/')[1];
  const patient = patientId ? await medplum.readResource('Patient', patientId) : undefined;

  let coverage: Coverage | undefined;
  if (patientId) {
    coverage = await medplum.searchOne('Coverage', {
      beneficiary: `Patient/${patientId}`,
      status: 'active',
    });
  }

  const org = site.organizationId;
  const charges = org
    ? await medplum.searchResources('ChargeItem', {
        context: `Encounter/${encounterId}`,
        _compartment: `Organization/${org}`,
        _count: 100,
      })
    : [];

  const conditions = org
    ? await medplum.searchResources('Condition', {
        encounter: `Encounter/${encounterId}`,
        _compartment: `Organization/${org}`,
        _count: 20,
      })
    : [];

  const observations = org
    ? await medplum.searchResources('Observation', {
        encounter: `Encounter/${encounterId}`,
        _compartment: `Organization/${org}`,
        _count: 50,
      })
    : [];

  let clinicalNotes = '';
  try {
    const impressions = org
      ? await medplum.searchResources('ClinicalImpression', {
          encounter: `Encounter/${encounterId}`,
          _compartment: `Organization/${org}`,
          _count: 5,
        })
      : [];
    clinicalNotes =
      impressions
        .map((c: ClinicalImpression) => c.summary || c.description || '')
        .filter(Boolean)
        .join('\n') || '';
  } catch {
    clinicalNotes = '';
  }

  const lines: BhytLine[] = charges
    .filter((c) => c.status !== 'entered-in-error')
    .map((c) => ({
      code: c.code?.coding?.[0]?.code || c.code?.text || 'DV',
      name: c.code?.text || 'Chi phí',
      amount: chargeAmountVnd(c),
      inCatalog: true,
    }));

  const admitCode = encounter.hospitalization?.admitSource?.coding?.[0]?.code;
  const dungTuyen = admitCode !== 'trai-tuyen';

  const maThe =
    coverage?.subscriberId ||
    coverage?.identifier?.find((i) => i.system === BHYT_CARD_SYSTEM)?.value;

  const split = splitBangKe({ lines, maThe, dungTuyen, copayRate: 0 });
  const maLk = maLkFromEncounter(encounter) || encounter.id || '';

  const optional: Xml130OptionalDocs = {
    tomTat: clinicalNotes ? { qtBenhly: clinicalNotes, tomtatKq: clinicalNotes } : undefined,
    raVien:
      encounter.status === 'finished'
        ? {
            ngayRa: encounter.period?.end,
            chanDoanRv: 'Ra viện / kết thúc khám (stub)',
          }
        : undefined,
  };

  return {
    encounter,
    patient,
    coverage,
    charges,
    conditions,
    observations,
    clinicalNotes,
    optional,
    split,
    maLk,
    dungTuyen,
  };
}

export function toXmlInput(bundle: BangKeBundle, site: ActiveSite): Xml130Input {
  const icd = bundle.conditions[0];
  const maThe =
    bundle.coverage?.subscriberId ||
    bundle.coverage?.identifier?.find((i) => i.system === BHYT_CARD_SYSTEM)?.value;
  const maDkbd = bundle.coverage?.class?.[0]?.value;
  /** WinSoft ReportBHYT.RateBHYT — % mức hưởng từ RateBHYT catalog */
  // Mức hưởng thẻ; = 100% khi tổng chi phí BHYT của lần khám < 15% lương cơ sở (như thu ngân)
  const mucHuongPct = effectiveMucHuong(bundle.charges, Math.round(benefitRateFromCard(maThe, bundle.dungTuyen) * 100));

  const admit = bundle.encounter.hospitalization?.admitSource?.coding || [];
  return {
    maLk: bundle.maLk,
    maCskcb: site.cskcbCode || '',
    maDoiTuongKcb: admit.find((c) => c.system === DMDC_DOITUONG_KCB_SYSTEM)?.code,
    maLoaiKcb: admit.find((c) => c.system === DMDC_LOAI_KCB_SYSTEM)?.code,
    ngayVao: bundle.encounter.period?.start,
    ngayRa: bundle.encounter.period?.end || new Date().toISOString(),
    maBenh: icd?.code?.coding?.find((c) => c.system?.includes('icd'))?.code || icd?.code?.coding?.[0]?.code,
    tenBenh: icd?.code?.text,
    patient: {
      maBn: bundle.patient?.id,
      hoTen: bundle.patient?.name?.[0]?.text || bundle.encounter.subject?.display || '',
      ngaySinh: bundle.patient?.birthDate,
      gioiTinh: bundle.patient?.gender === 'female' ? '2' : '1',
      maThe,
      maDkbd,
    },
    chiPhi: bundle.charges
      .filter((c) => c.status !== 'entered-in-error')
      // Dòng ngoài BHYT (danh mục hoặc F4 - Sửa đánh dấu) không đưa vào XML 130 — BN tự trả ở thu ngân
      .filter((c) => !readChargeSnapshot(c.extension)?.nonBhyt)
      .map((c) => {
        const snap = readChargeSnapshot(c.extension);
        const name = c.code?.text || 'DV';
        // Loại chi phí theo chỉ định gốc: MedicationRequest = thuốc, ServiceRequest = DVKT, "Công khám" = khám
        const src = c.supportingInformation?.[0]?.reference || '';
        const isThuoc = src.startsWith('MedicationRequest/') || (!src && /paracetamol|amoxicillin|thuốc|mg/i.test(name));
        const soLuong = c.quantity?.value || 1;
        // ChargeItem thuốc lưu priceOverride = thành tiền (đơn giá × SL); DVKT lưu đơn giá
        const thanhTien = isThuoc ? c.priceOverride?.value || 0 : (c.priceOverride?.value || 0) * soLuong;
        const donGia = soLuong ? thanhTien / soLuong : 0;
        if (snap) {
          // Thuộc tính BHYT chụp từ danh mục cơ sở lúc chỉ định / kê toa (đúng nguồn WinSoft p_130_xml2/3)
          const gia = snap.priceBhyt ?? donGia;
          return {
            maDichVu: snap.maBhyt || '',
            tenDichVu: snap.tenBhyt || name,
            soLuong,
            donGia: gia,
            thanhTien: Math.round(gia * soLuong * 100) / 100,
            mucHuong: mucHuongPct,
            tyLeTtBh: snap.kind === 'thuoc' || snap.kind === 'vtyt' ? snap.tyLeTt ?? 100 : 100,
            tyLeTtDv: snap.kind === 'thuoc' || snap.kind === 'vtyt' ? 100 : snap.tyLeTt ?? 100,
            maNhom: snap.maNhom,
            donViTinh: snap.unit,
            hamLuong: snap.hamLuong,
            duongDung: snap.duongDung,
            soDangKy: snap.soDangKy,
            ttThau: snap.ttThau,
            dangBaoChe: snap.dangBaoChe,
            loai: (snap.kind || 'dvkt') as 'thuoc' | 'dvkt' | 'vtyt' | 'kham',
          };
        }
        const tBhtt = Math.round((thanhTien * mucHuongPct) / 100);
        return {
          maDichVu: c.code?.coding?.[0]?.code || name.slice(0, 20),
          tenDichVu: name,
          soLuong,
          donGia,
          thanhTien,
          mucHuong: mucHuongPct,
          tyLeTtBh: 100,
          tBhtt,
          tBncct: thanhTien - tBhtt,
          loai: (isThuoc
            ? 'thuoc'
            : name.includes('Công khám') || name.includes('Khám')
              ? 'kham'
              : 'dvkt') as 'thuoc' | 'dvkt' | 'vtyt' | 'kham',
        };
      }),
    cls: bundle.observations
      .filter((o) => o.category?.[0]?.coding?.[0]?.code === 'laboratory' || o.code?.text)
      .slice(0, 30)
      .map((o) => ({
        maChiSo: o.code?.coding?.[0]?.code || o.code?.text || 'CLS',
        giaTri:
          o.valueQuantity?.value != null
            ? String(o.valueQuantity.value)
            : o.valueString || '',
        donVi: o.valueQuantity?.unit,
      })),
    dienBien: bundle.clinicalNotes,
    t_tongchi: bundle.split.catalogTotal + bundle.split.outOfCatalog,
    t_bhtt: bundle.split.bhytPaid,
    t_bncct: bundle.split.patientCopay,
    t_bntt: bundle.split.patientSelfPay,
    optional: bundle.optional,
  };
}

async function upsertClaimForMaLk(
  medplum: MedplumClient,
  site: ActiveSite,
  maLk: string,
  body: Omit<Claim, 'resourceType'>
): Promise<WithId<Claim>> {
  const existing = await medplum.searchOne('Claim', {
    identifier: `${CLAIM_XML_SYSTEM}|${maLk}`,
    _compartment: site.organizationId ? `Organization/${site.organizationId}` : undefined,
  });
  if (existing?.id) {
    return medplum.updateResource<Claim>({
      ...existing,
      ...body,
      id: existing.id,
      identifier: [{ system: CLAIM_XML_SYSTEM, value: maLk }],
      meta: {
        ...existing.meta,
        ...body.meta,
        ...siteMeta(site),
        tag: body.meta?.tag,
      },
    });
  }
  return medplum.createResource<Claim>({
    resourceType: 'Claim',
    ...body,
    identifier: [{ system: CLAIM_XML_SYSTEM, value: maLk }],
  });
}

export async function buildAndStoreXml130(
  medplum: MedplumClient,
  bundle: BangKeBundle,
  site: ActiveSite,
  opts?: { forceErrors?: boolean }
): Promise<{
  xml: Xml130BuildResult;
  issues: ValidateIssue[];
  claim: Claim;
  doc: DocumentReference;
}> {
  const input = toXmlInput(bundle, site);
  const issues = validateXml130Input(input);
  const hasError = issues.some((i) => i.level === 'error');
  if (hasError && !opts?.forceErrors) {
    throw new Error(issues.filter((i) => i.level === 'error').map((i) => i.message).join('; '));
  }

  const xml = buildXml130(input, { includeCheckIn: false, includeOptional: true });
  const patientRef = (bundle.encounter.subject ||
    (bundle.patient?.id
      ? { reference: `Patient/${bundle.patient.id}`, display: bundle.patient.name?.[0]?.text }
      : undefined)) as Reference<Patient> | undefined;
  if (!patientRef?.reference) {
    throw new Error('Encounter thiếu subject Patient');
  }

  const status: BhytClaimStatus = hasError ? 'validation-error' : 'ready';
  const claim = await upsertClaimForMaLk(medplum, site, bundle.maLk, {
    status: 'active',
    type: { coding: [{ code: 'institutional', display: 'Institutional' }], text: 'BHYT XML130' },
    use: 'claim',
    patient: patientRef,
    created: new Date().toISOString(),
    provider: site.organizationRef,
    priority: { coding: [{ code: 'normal' }] },
    insurance: bundle.coverage
      ? [{ sequence: 1, focal: true, coverage: { reference: `Coverage/${bundle.coverage.id}` } }]
      : [{ sequence: 1, focal: true, coverage: { display: 'BHYT' } }],
    item: bundle.charges.slice(0, 50).map((c, i) => ({
      sequence: i + 1,
      productOrService: c.code || { text: 'DV' },
      unitPrice: c.priceOverride,
      quantity: c.quantity,
    })),
    total: {
      value: bundle.split.catalogTotal + bundle.split.outOfCatalog,
      currency: 'VND',
    },
    extension: [
      {
        url: 'https://viethuong.vn/fhir/StructureDefinition/bhyt-split',
        valueString: JSON.stringify({
          t_bhtt: bundle.split.bhytPaid,
          t_bncct: bundle.split.patientCopay,
          t_bntt: bundle.split.patientSelfPay,
          issues,
        }),
      },
    ],
    meta: {
      ...siteMeta(site),
      tag: [statusTag(status, hasError ? 'Lỗi validator' : 'Sẵn sàng gửi')],
    },
  });

  const attachment = await medplum.createAttachment({
    data: xml.combinedXml,
    contentType: 'application/xml',
    filename: `HSGD_${bundle.maLk}.xml`,
  });

  const doc = await medplum.createResource<DocumentReference>({
    resourceType: 'DocumentReference',
    status: 'current',
    type: { text: 'HSGDBHYT XML130' },
    subject: patientRef,
    date: new Date().toISOString(),
    description: `XML130 ${bundle.maLk} · ${xml.files.map((f) => f.table).join(',')}`,
    content: [{ attachment }],
    context: {
      encounter: [{ reference: `Encounter/${bundle.encounter.id}` }],
      related: [{ reference: `Claim/${claim.id}` }],
    },
    identifier: [{ system: CLAIM_XML_SYSTEM, value: bundle.maLk }],
    meta: siteMeta(site),
  });

  return { xml, issues, claim, doc };
}

export async function listBhytEncounters(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<Encounter[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('Encounter', {
    type: `${DOI_TUONG_SYSTEM}|1`,
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-date',
    _count: 40,
  });
}

export async function listClaims(
  medplum: MedplumClient,
  site: ActiveSite
): Promise<Claim[]> {
  if (!site.organizationId) return [];
  return medplum.searchResources('Claim', {
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-created',
    _count: 50,
  });
}

/** WinSoft GDBH_DSChinhSuaHSBADaGuiBV01 — mở lại Claim đã gửi để chỉnh. */
export async function reopenSubmittedClaim(
  medplum: MedplumClient,
  claim: Claim,
  site: ActiveSite
): Promise<Claim> {
  if (claimStatusOf(claim) !== 'submitted' && claimStatusOf(claim) !== 'rejected') {
    throw new Error('Chỉ mở Claim đã gửi / từ chối');
  }
  return medplum.updateResource<Claim>({
    ...claim,
    status: 'active',
    meta: {
      ...claim.meta,
      ...siteMeta(site),
      tag: [statusTag('ready', 'Mở lại để chỉnh (GDBH_DSChinhSuaHSBADaGuiBV01)')],
    },
  });
}

/**
 * Đánh dấu đã gửi giám định sau khi cán bộ tải file GIAMDINHHS lên cổng BHXH thủ công
 * (tương đương WinSoft chuyển trạng thái "Đã GĐ"). Không gọi cổng.
 */
export async function markSubmittedManual(
  medplum: MedplumClient,
  claim: Claim,
  site: ActiveSite,
  fileName: string
): Promise<Claim> {
  return medplum.updateResource<Claim>({
    ...claim,
    status: 'active',
    meta: {
      ...claim.meta,
      ...siteMeta(site),
      tag: [statusTag('submitted', `Đã tải lên cổng BHXH (thủ công) · ${fileName} · ${new Date().toLocaleString('vi-VN')}`)],
    },
  });
}

/** Lượt khám BHYT trong khoảng ngày (theo ngày bắt đầu) của cơ sở. */
export async function listBhytEncountersBetween(
  medplum: MedplumClient,
  site: ActiveSite,
  from: string,
  to: string
): Promise<Encounter[]> {
  if (!site.organizationId) return [];
  const q = new URLSearchParams({
    type: `${DOI_TUONG_SYSTEM}|1`,
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-date',
    _count: '500',
  });
  q.append('date', `ge${from}`);
  q.append('date', `le${to}T23:59:59`);
  return medplum.searchResources('Encounter', q);
}

/** Claim theo MA_LK (trạng thái giám định) của cơ sở. */
export async function claimsByMaLk(medplum: MedplumClient, site: ActiveSite): Promise<Map<string, Claim>> {
  const out = new Map<string, Claim>();
  if (!site.organizationId) return out;
  const list = await medplum.searchResources('Claim', {
    _compartment: `Organization/${site.organizationId}`,
    _sort: '-created',
    _count: 1000,
  });
  for (const c of list) {
    const k = c.identifier?.find((i) => i.system === CLAIM_XML_SYSTEM)?.value;
    if (k && !out.has(k)) out.set(k, c);
  }
  return out;
}

/** Stub gửi cổng — ClaimResponse + trạng thái submitted. */
export async function stubSubmitClaim(
  medplum: MedplumClient,
  claim: Claim,
  site: ActiveSite,
  opts?: { reject?: boolean }
): Promise<ClaimResponse> {
  const reject = opts?.reject === true;
  const response = await medplum.createResource<ClaimResponse>({
    resourceType: 'ClaimResponse',
    status: 'active',
    type: claim.type,
    use: 'claim',
    patient: claim.patient,
    created: new Date().toISOString(),
    insurer: { display: 'BHXH (stub)' },
    outcome: reject ? 'error' : 'complete',
    disposition: reject
      ? 'Từ chối stub — sửa nguồn rồi sinh lại'
      : `Tiếp nhận giám định stub · TXN-${Date.now()}`,
    request: { reference: `Claim/${claim.id}` },
    meta: siteMeta(site),
  });
  await medplum.updateResource<Claim>({
    ...claim,
    status: 'active',
    meta: {
      ...claim.meta,
      ...siteMeta(site),
      tag: [statusTag(reject ? 'rejected' : 'submitted', response.disposition)],
    },
  });
  return response;
}

export async function stubSubmitBatch(
  medplum: MedplumClient,
  claims: Claim[],
  site: ActiveSite
): Promise<{ ok: number; fail: number }> {
  let ok = 0;
  let fail = 0;
  for (const claim of claims) {
    if (claimStatusOf(claim) !== 'ready') {
      fail += 1;
      continue;
    }
    try {
      await stubSubmitClaim(medplum, claim, site);
      ok += 1;
    } catch {
      fail += 1;
    }
  }
  return { ok, fail };
}

function splitFromClaim(claim: Claim): {
  t_bhtt: number;
  t_bncct: number;
  t_bntt: number;
} {
  const raw = claim.extension?.find(
    (e) => e.url === 'https://viethuong.vn/fhir/StructureDefinition/bhyt-split'
  )?.valueString;
  if (raw) {
    try {
      const j = JSON.parse(raw) as { t_bhtt?: number; t_bncct?: number; t_bntt?: number };
      return {
        t_bhtt: j.t_bhtt ?? 0,
        t_bncct: j.t_bncct ?? 0,
        t_bntt: j.t_bntt ?? 0,
      };
    } catch {
      /* fall through */
    }
  }
  const total = claim.total?.value || 0;
  return { t_bhtt: Math.round(total * 0.8), t_bncct: 0, t_bntt: Math.round(total * 0.2) };
}

export async function buildBhytReport(
  medplum: MedplumClient,
  site: ActiveSite,
  mau: BhytReportSummary['mau'],
  periodYm: string
): Promise<BhytReportSummary> {
  const claims = await listClaims(medplum, site);
  const rows: BhytReportRow[] = claims
    .filter((c) => {
      const st = claimStatusOf(c);
      if (mau === 'BV01') return st === 'submitted' || st === 'ready';
      return st === 'submitted' || st === 'ready';
    })
    .filter((c) => (c.created || '').startsWith(periodYm))
    .map((c) => {
      const split = splitFromClaim(c);
      const maLk = c.identifier?.find((i) => i.system === CLAIM_XML_SYSTEM)?.value || c.id || '';
      return {
        maLk,
        hoTen: c.patient?.display || c.patient?.reference || '',
        t_tongchi: c.total?.value || 0,
        t_bhtt: split.t_bhtt,
        t_bncct: split.t_bncct,
        t_bntt: split.t_bntt,
      };
    });
  return summarizeBhytReport(mau, periodYm, site.cskcbCode || '', rows);
}

/** Sau khi khóa Encounter BHYT — cố gắng draft XML nếu đủ dữ liệu. */
export async function maybeDraftClaimOnFinish(
  medplum: MedplumClient,
  encounter: Encounter,
  site: ActiveSite
): Promise<Claim | undefined> {
  if (!isBhytEncounter(encounter) || !encounter.id) return undefined;
  try {
    let enc = encounter;
    if (!maLkFromEncounter(enc)) {
      enc = await stubCheckIn130(medplum, enc, site, {
        patientName: enc.subject?.display,
      });
    }
    const bundle = await loadBangKe(medplum, enc.id as string, site);
    const { claim } = await buildAndStoreXml130(medplum, bundle, site);
    return claim;
  } catch {
    return undefined;
  }
}

/** Mức hưởng theo thẻ BHYT (đã xét đúng/trái tuyến) của 1 lượt khám — 0–100; undefined nếu không phải BHYT. */
export async function mucHuongForEncounter(
  medplum: MedplumClient,
  encounter: Encounter
): Promise<number | undefined> {
  if (!isBhytEncounter(encounter)) return undefined;
  const patientId = encounter.subject?.reference?.split('/')[1];
  const coverage = patientId
    ? await medplum.searchOne('Coverage', { beneficiary: `Patient/${patientId}`, status: 'active' })
    : undefined;
  const maThe = coverage?.subscriberId || coverage?.identifier?.find((i) => i.system === BHYT_CARD_SYSTEM)?.value;
  const dungTuyen = encounter.hospitalization?.admitSource?.coding?.[0]?.code !== 'trai-tuyen';
  return Math.round(benefitRateFromCard(maThe, dungTuyen) * 100);
}

/** WinSoft "Hủy" trên Kiểm duyệt BV01: bỏ trạng thái đã lưu BV01 (chưa gửi giám định). */
export async function cancelSavedClaim(medplum: MedplumClient, claim: Claim, site: ActiveSite): Promise<Claim> {
  if (claimStatusOf(claim) === 'submitted') throw new Error('Hồ sơ đã gửi giám định — không hủy được');
  return medplum.updateResource<Claim>({
    ...claim,
    meta: { ...claim.meta, ...siteMeta(site), tag: [statusTag('draft', `Hủy lưu BV01 · ${new Date().toLocaleString('vi-VN')}`)] },
  });
}
