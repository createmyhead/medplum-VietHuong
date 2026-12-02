import type { MedplumClient } from '@medplum/core';
import type {
  Condition,
  Coverage,
  DiagnosticReport,
  DocumentReference,
  Encounter,
  MedicationRequest,
  Observation,
  Patient,
  Provenance,
  ServiceRequest,
} from '@medplum/fhirtypes';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

/**
 * Bệnh án ngoại trú điện tử (TT 13/2025/TT-BYT): dựng từ dữ liệu FHIR của lượt khám (HIS mới hoặc đồng bộ WinSoft),
 * bác sĩ ký số bằng chứng thư cá nhân (gateway /legacy/emr/sign), lưu:
 *   DocumentReference (HTML bệnh án nguyên bản, docStatus final; bản ký lại → bản cũ "superseded")
 *   Provenance (người ký, thời điểm, chữ ký JWS kèm chứng thư).
 */
export const EMR_DOC_SYSTEM = 'https://viethuong.vn/fhir/sid/emr-doc';
const LOINC_SUMMARY = { system: 'http://loinc.org', code: '34133-9', display: 'Summary of episode note' };

export type EmrData = {
  encounter: Encounter;
  patient?: Patient;
  coverage?: Coverage;
  conditions: Condition[];
  observations: Observation[];
  orders: ServiceRequest[];
  reports: DiagnosticReport[];
  meds: MedicationRequest[];
};

export async function loadEmrData(medplum: MedplumClient, encounterId: string): Promise<EmrData> {
  const encounter = await medplum.readResource('Encounter', encounterId);
  const ref = `Encounter/${encounterId}`;
  const patient = encounter.subject?.reference ? await medplum.readReference(encounter.subject as { reference: string }).catch(() => undefined) : undefined;
  const [conditions, observations, orders, reports, meds, coverage] = await Promise.all([
    medplum.searchResources('Condition', { encounter: ref, _count: 100 }),
    medplum.searchResources('Observation', { encounter: ref, _count: 500 }),
    medplum.searchResources('ServiceRequest', { encounter: ref, _count: 200 }),
    medplum.searchResources('DiagnosticReport', { encounter: ref, _count: 100 }),
    medplum.searchResources('MedicationRequest', { encounter: ref, _count: 200 }),
    patient?.id ? medplum.searchOne('Coverage', { beneficiary: `Patient/${patient.id}`, _sort: '-_lastUpdated' }).catch(() => undefined) : Promise.resolve(undefined),
  ]);
  return { encounter, patient: patient as Patient | undefined, coverage: coverage as Coverage | undefined, conditions, observations, orders, reports, meds };
}

const esc = (v: unknown): string =>
  String(v ?? '')
    .trim()
    .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const nl = (v: unknown): string => esc(v).replace(/\r?\n/g, '<br/>');
const pad = (n: number): string => String(n).padStart(2, '0');
/** Giờ VN cố định (không phụ thuộc múi giờ máy) — để HTML dựng lại cho cùng kết quả. */
export function vnDateTime(iso?: string, withTime = true): string {
  if (!iso) return '';
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso;
  const d = new Date(t + 7 * 3600000);
  const day = `${pad(d.getUTCDate())}/${pad(d.getUTCMonth() + 1)}/${d.getUTCFullYear()}`;
  return withTime ? `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())} ${day}` : day;
}
const by = <T,>(arr: T[], key: (x: T) => string): T[] => [...arr].sort((a, b) => key(a).localeCompare(key(b)));
const decodeB64 = (b64?: string): string => {
  if (!b64) return '';
  try {
    return new TextDecoder().decode(Uint8Array.from(atob(b64), (c) => c.charCodeAt(0)));
  } catch {
    return '';
  }
};
const qty = (o: Observation): string =>
  o.valueQuantity?.value != null
    ? `${o.valueQuantity.value}${o.valueQuantity.unit ? ` ${o.valueQuantity.unit}` : ''}`
    : o.component?.length
      ? o.component.map((c) => c.valueQuantity?.value).filter((x) => x != null).join('/') + (o.component[0]?.valueQuantity?.unit ? ` ${o.component[0].valueQuantity.unit}` : '')
      : o.valueString || o.valueCodeableConcept?.text || '';

export function doctorOf(d: EmrData): string {
  return (
    d.conditions.find((c) => c.asserter?.display)?.asserter?.display ||
    d.meds.find((m) => m.requester?.display)?.requester?.display ||
    d.encounter.participant?.find((p) => p.individual?.display)?.individual?.display ||
    ''
  );
}

/** HTML bệnh án ngoại trú — nội dung xác định theo dữ liệu (cùng dữ liệu → cùng HTML → cùng mã băm). */
export function renderBenhAnHtml(d: EmrData, site: { name: string; code?: string }): string {
  const p = d.patient;
  const e = d.encounter;
  const name = p?.name?.[0]?.text || [p?.name?.[0]?.family, ...(p?.name?.[0]?.given || [])].filter(Boolean).join(' ') || e.subject?.display || '';
  const gender = p?.gender === 'male' ? 'Nam' : p?.gender === 'female' ? 'Nữ' : 'Khác';
  const vitals = by(d.observations.filter((o) => o.category?.some((c) => c.coding?.some((x) => x.code === 'vital-signs'))), (o) => `${o.effectiveDateTime || ''}${o.code?.text || ''}`);
  const labs = by(d.observations.filter((o) => o.category?.some((c) => c.coding?.some((x) => x.code === 'laboratory'))), (o) => `${o.effectiveDateTime || ''}${o.code?.text || ''}`);
  const rads = by(d.reports.filter((r) => r.category?.some((c) => c.coding?.some((x) => x.code === 'RAD'))), (r) => `${r.effectiveDateTime || ''}${r.id || ''}`);
  const labReports = by(d.reports.filter((r) => r.category?.some((c) => c.coding?.some((x) => x.code === 'LAB'))), (r) => `${r.effectiveDateTime || ''}${r.id || ''}`);
  const conds = by(d.conditions, (c) => `${c.recordedDate || ''}${c.id || ''}`);
  const orders = by(d.orders, (o) => `${o.authoredOn || ''}${o.code?.text || ''}`);
  const meds = by(d.meds, (m) => `${m.authoredOn || ''}${m.medicationCodeableConcept?.text || ''}`);
  const cov = d.coverage;
  const row = (cells: unknown[]): string => `<tr>${cells.map((c) => `<td>${esc(c)}</td>`).join('')}</tr>`;
  const table = (head: string[], rows: string): string =>
    rows ? `<table class="g"><tr>${head.map((h) => `<th>${esc(h)}</th>`).join('')}</tr>${rows}</table>` : '<div><i>Không có</i></div>';
  return `<!DOCTYPE html><html lang="vi"><head><meta charset="utf-8"><title>Bệnh án ngoại trú - ${esc(name)}</title><style>
@page { size: A4; margin: 12mm 12mm 12mm 15mm; }
body { font-family: 'Times New Roman', serif; font-size: 12.5pt; line-height: 1.35; }
.hd { display: flex; justify-content: space-between; font-size: 11pt; }
h1 { text-align: center; font-size: 15pt; margin: 10px 0 6px; }
.sec { font-weight: bold; margin-top: 8px; text-transform: uppercase; font-size: 12pt; }
table.g { border-collapse: collapse; width: 100%; font-size: 11pt; margin-top: 4px; }
table.g th, table.g td { border: 1px solid #000; padding: 2px 4px; vertical-align: top; }
table.g th { background: #f0f0f0; }
.sign { margin-top: 16px; text-align: right; }
</style></head><body>
<div class="hd"><div>SỞ Y TẾ ĐỒNG NAI<br/><b>${esc(site.name)}</b>${site.code ? `<br/>Mã CSKCB: ${esc(site.code)}` : ''}</div><div style="text-align:right">Mã hồ sơ: ${esc(
    e.identifier?.[0]?.value || e.id
  )}</div></div>
<h1>BỆNH ÁN NGOẠI TRÚ</h1>
<div class="sec">I. Hành chính</div>
<div>Họ và tên: <b>${esc(name.toUpperCase())}</b> &nbsp; Giới: ${gender} &nbsp; Ngày sinh: ${esc(p?.birthDate)}</div>
<div>Địa chỉ: ${esc(p?.address?.[0]?.text)} &nbsp; Điện thoại: ${esc(p?.telecom?.find((t) => t.system === 'phone')?.value)}</div>
<div>Đối tượng: ${esc(e.type?.[0]?.text)}${
    cov?.subscriberId ? ` &nbsp; Thẻ BHYT: <b>${esc(cov.subscriberId)}</b> (${esc(cov.period?.start)} – ${esc(cov.period?.end)}) &nbsp; Nơi ĐKBĐ: ${esc(cov.class?.[0]?.value)}` : ''
  }</div>
<div>Vào khám: ${esc(vnDateTime(e.period?.start))} &nbsp; Kết thúc: ${esc(vnDateTime(e.period?.end))} &nbsp; Nơi khám: ${esc(e.location?.[0]?.location?.display)}</div>
<div class="sec">II. Lý do khám</div><div>${nl(e.reasonCode?.map((r) => r.text).join('; ')) || '<i>Không ghi</i>'}</div>
<div class="sec">III. Dấu hiệu sinh tồn</div>${table(
    ['Thời điểm', 'Chỉ số', 'Giá trị'],
    vitals.map((o) => row([vnDateTime(o.effectiveDateTime), o.code?.text, qty(o)])).join('')
  )}
<div class="sec">IV. Chẩn đoán</div>${
    conds.length
      ? conds
          .map(
            (c) =>
              `<div><b>${esc(c.code?.coding?.[0]?.code)}</b> ${esc(c.code?.text || c.code?.coding?.[0]?.display)}${
                c.note?.length ? `<div style="margin-left:12px">${c.note.map((n) => nl(n.text)).join('<br/>')}</div>` : ''
              }</div>`
          )
          .join('')
      : '<div><i>Không có</i></div>'
  }
<div class="sec">V. Chỉ định cận lâm sàng / dịch vụ</div>${table(
    ['Thời điểm', 'Dịch vụ', 'SL', 'Trạng thái'],
    orders.map((o) => row([vnDateTime(o.authoredOn), o.code?.text, o.quantityQuantity?.value ?? '', o.status === 'completed' ? 'Đã thực hiện' : 'Chưa thực hiện'])).join('')
  )}
<div class="sec">VI. Kết quả xét nghiệm</div>${table(
    ['Thời điểm', 'Chỉ số', 'Kết quả', 'Tham chiếu'],
    labs.map((o) => row([vnDateTime(o.effectiveDateTime), o.code?.text, qty(o), o.referenceRange?.[0]?.text || ''])).join('')
  )}${labReports
    .filter((r) => r.conclusion)
    .map((r) => `<div>Kết luận XN (${esc(vnDateTime(r.effectiveDateTime))}): ${nl(r.conclusion)}</div>`)
    .join('')}
<div class="sec">VII. Chẩn đoán hình ảnh - thăm dò chức năng</div>${
    rads.length
      ? rads
          .map(
            (r) =>
              `<div style="margin-top:4px"><b>${esc(r.code?.text)}</b> (${esc(vnDateTime(r.effectiveDateTime))}${
                r.resultsInterpreter?.[0]?.display ? ` · ${esc(r.resultsInterpreter[0].display)}` : ''
              })${r.presentedForm?.[0]?.data ? `<div>Mô tả: ${nl(decodeB64(r.presentedForm[0].data))}</div>` : ''}${r.conclusion ? `<div>Kết luận: <b>${nl(r.conclusion)}</b></div>` : ''}</div>`
          )
          .join('')
      : '<div><i>Không có</i></div>'
  }
<div class="sec">VIII. Thuốc điều trị</div>${table(
    ['Thuốc', 'Số lượng', 'Cách dùng', 'Số ngày'],
    meds
      .map((m) =>
        row([
          m.medicationCodeableConcept?.text,
          m.dispenseRequest?.quantity?.value != null ? `${m.dispenseRequest.quantity.value} ${m.dispenseRequest.quantity.unit || ''}` : '',
          m.dosageInstruction?.[0]?.text || '',
          m.dispenseRequest?.expectedSupplyDuration?.value ?? '',
        ])
      )
      .join('')
  )}
<div class="sign">Bác sĩ điều trị: <b>${esc(doctorOf(d))}</b><br/><i>(Tài liệu được ký số — thông tin chữ ký lưu kèm hồ sơ)</i></div>
</body></html>`;
}

export async function sha256Hex(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
const utf8B64 = (t: string): string => {
  const bytes = new TextEncoder().encode(t);
  let bin = '';
  for (let i = 0; i < bytes.length; i += 0x8000) bin += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  return btoa(bin);
};
export const htmlOfDoc = (doc?: DocumentReference): string => decodeB64(doc?.content?.[0]?.attachment?.data);

export type SignedEmr = { doc: DocumentReference; provenance?: Provenance; jws?: string };

/** Bản bệnh án đã ký còn hiệu lực (current) của lượt khám. */
export async function loadSignedEmr(medplum: MedplumClient, encounterId: string): Promise<SignedEmr | undefined> {
  const doc = await medplum.searchOne('DocumentReference', {
    encounter: `Encounter/${encounterId}`,
    status: 'current',
    identifier: `${EMR_DOC_SYSTEM}|`,
    _sort: '-date',
  });
  if (!doc?.id) return undefined;
  const provenance = await medplum.searchOne('Provenance', { target: `DocumentReference/${doc.id}` });
  const data = provenance?.signature?.[0]?.data;
  return { doc, provenance: provenance || undefined, jws: data ? atob(data) : undefined };
}

/** Các lượt khám đã có bệnh án ký (để hiện trạng thái danh sách). */
export async function signedEncounterIds(medplum: MedplumClient, encounterIds: string[]): Promise<Set<string>> {
  const out = new Set<string>();
  for (let i = 0; i < encounterIds.length; i += 40) {
    const part = encounterIds.slice(i, i + 40);
    const docs = await medplum.searchResources('DocumentReference', {
      encounter: part.map((id) => `Encounter/${id}`).join(','),
      status: 'current',
      _count: 200,
      _elements: 'context,identifier',
    });
    for (const d of docs) {
      if (!d.identifier?.some((x) => x.system === EMR_DOC_SYSTEM)) continue;
      for (const e of d.context?.encounter || []) out.add(String(e.reference || '').replace('Encounter/', ''));
    }
  }
  return out;
}

/** Lưu bản đã ký: DocumentReference (HTML nguyên bản) + Provenance (chữ ký); bản trước → superseded. */
export async function saveSignedEmr(
  medplum: MedplumClient,
  site: ActiveSite,
  d: EmrData,
  html: string,
  sig: { jws: string; signedAt: string; signer: string; certSubject?: string }
): Promise<SignedEmr> {
  const prev = d.encounter.id ? await loadSignedEmr(medplum, d.encounter.id) : undefined;
  const doc = await medplum.createResource<DocumentReference>({
    resourceType: 'DocumentReference',
    identifier: [{ system: EMR_DOC_SYSTEM, value: `${d.encounter.id}-${Date.parse(sig.signedAt)}` }],
    status: 'current',
    docStatus: 'final',
    type: { coding: [LOINC_SUMMARY], text: 'Bệnh án ngoại trú' },
    category: [{ text: 'Hồ sơ bệnh án điện tử' }],
    subject: d.encounter.subject,
    date: sig.signedAt,
    author: [{ display: sig.signer }],
    authenticator: { display: sig.certSubject || sig.signer },
    description: 'Bệnh án ngoại trú — đã ký số',
    relatesTo: prev?.doc.id ? [{ code: 'replaces', target: { reference: `DocumentReference/${prev.doc.id}` } }] : undefined,
    context: { encounter: [{ reference: `Encounter/${d.encounter.id}` }] },
    content: [{ attachment: { contentType: 'text/html; charset=utf-8', language: 'vi', title: 'Bệnh án ngoại trú', creation: sig.signedAt, data: utf8B64(html) } }],
    meta: siteMeta(site),
  });
  const provenance = await medplum.createResource<Provenance>({
    resourceType: 'Provenance',
    target: [{ reference: `DocumentReference/${doc.id}` }],
    recorded: sig.signedAt,
    activity: { text: 'Ký số bệnh án' },
    agent: [{ type: { text: 'Người ký' }, who: { display: sig.signer } }],
    signature: [
      {
        type: [{ system: 'urn:iso-astm:E1762-95:2013', code: '1.2.840.10065.1.12.1.1', display: "Author's Signature" }],
        when: sig.signedAt,
        who: { display: sig.signer },
        sigFormat: 'application/jose',
        data: btoa(sig.jws),
      },
    ],
    meta: siteMeta(site),
  });
  if (prev?.doc.id) {
    await medplum.updateResource({ ...prev.doc, status: 'superseded' }).catch(() => undefined);
  }
  return { doc, provenance, jws: sig.jws };
}
