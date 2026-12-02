/**
 * Ghép bệnh nhân HIS mới ↔ WinSoft (cùng 1 người, cùng 1 cơ sở) — tránh 1 người 2 hồ sơ.
 *
 *  - Khi đồng bộ HSBA: tìm BN đã có trong Medplum (cùng cơ sở, còn hoạt động) theo thứ tự
 *      1) mã BN WinSoft (đồng bộ lần trước)   2) CCCD   3) mã thẻ BHYT (cùng năm sinh)
 *    → ghi vào BN đó (gộp định danh) thay vì tạo BN mới. Trùng nhiều BN → không tự ghép, báo để ghép tay.
 *  - Ghép tay các hồ sơ trùng đã có: chuyển mọi tham chiếu sang hồ sơ chính, hồ sơ phụ ngừng hoạt động
 *    (Patient.link replaced-by / replaces) — không xóa gì.
 *
 * Chỉ ghi vào Medplum của dự án; KHÔNG ghi gì về CSDL WinSoft.
 */
export const CCCD_SYSTEM = 'https://viethuong.vn/fhir/sid/cccd';
export const BHYT_CARD_SYSTEM = 'https://viethuong.vn/fhir/sid/ma-the-bhyt';
const SRC_TAG = 'https://viethuong.vn/fhir/CodeSystem/nguon-du-lieu';

const s = (v) => (v == null ? '' : String(v).trim());
const idKey = (i) => `${i.system}|${i.value}`;
const yearOf = (d) => s(d).slice(0, 4);
const normName = (n) =>
  s(n)
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/đ/gi, 'd')
    .replace(/\s+/g, ' ')
    .toUpperCase();
export const nameOf = (p) => s(p?.name?.[0]?.text) || [p?.name?.[0]?.family, ...(p?.name?.[0]?.given || [])].filter(Boolean).join(' ');

/**
 * Gộp BN đồng bộ (incoming) vào BN có sẵn (existing).
 * preferIncoming = BN do đồng bộ WinSoft tạo (WinSoft vẫn là nguồn chính) → nhân khẩu theo WinSoft;
 * ngược lại (BN tạo ở HIS mới) chỉ bổ sung chỗ còn trống. Định danh luôn hợp nhất, không mất cái nào.
 */
export function mergePatient(existing, incoming, preferIncoming) {
  const ids = [...(existing.identifier || [])];
  for (const i of incoming.identifier || []) if (!ids.some((x) => idKey(x) === idKey(i))) ids.push(i);
  const pick = (a, b) => (preferIncoming ? (b ?? a) : (a ?? b));
  const has = (v) => (Array.isArray(v) ? (v.length ? v : undefined) : v && v !== 'unknown' ? v : undefined);
  const tags = [...(existing.meta?.tag || [])];
  for (const t of incoming.meta?.tag || []) if (!tags.some((x) => x.system === t.system && x.code === t.code)) tags.push(t);
  return {
    ...existing,
    active: true,
    identifier: ids,
    name: pick(has(existing.name), has(incoming.name)),
    gender: pick(has(existing.gender), has(incoming.gender)) || 'unknown',
    birthDate: pick(has(existing.birthDate), has(incoming.birthDate)),
    telecom: pick(has(existing.telecom), has(incoming.telecom)),
    address: pick(has(existing.address), has(incoming.address)),
    managingOrganization: existing.managingOrganization || incoming.managingOrganization,
    meta: { ...existing.meta, accounts: existing.meta?.accounts?.length ? existing.meta.accounts : incoming.meta?.accounts, tag: tags.length ? tags : undefined },
  };
}

const fromWinsoft = (p) => !!p?.meta?.tag?.some((t) => t.system === SRC_TAG && t.code === 'winsoft');

/** Tìm tất cả (theo trang) — client quản trị, giới hạn trong 1 cơ sở bằng _compartment. */
async function searchAll(medplum, type, params, max = 50000) {
  const out = [];
  let bundle = await medplum.search(type, params);
  for (;;) {
    for (const e of bundle.entry || []) if (e.resource) out.push(e.resource);
    const next = bundle.link?.find((l) => l.relation === 'next')?.url;
    if (!next || out.length >= max) break;
    bundle = await medplum.get(next);
  }
  return out;
}

/**
 * pats: [{ code, cccd, card, birthDate, resource }] (resource = Patient dựng từ WinSoft)
 * → Map code → { existing: Patient, how } | { ambiguous: [ids], how }
 */
export async function resolvePatients(medplum, orgId, pats, patientSystem) {
  const out = new Map();
  if (!pats.length) return out;
  const comp = `Organization/${orgId}`;
  const active = (arr) => arr.filter((p) => p.active !== false);
  const byIdent = async (system, values) => {
    const vals = [...new Set(values.filter(Boolean))];
    if (!vals.length) return [];
    return active(
      await searchAll(medplum, 'Patient', { identifier: vals.map((v) => `${system}|${v}`).join(','), _compartment: comp, _count: '200' })
    );
  };
  const hits = (list, system, v) => list.filter((p) => p.identifier?.some((i) => i.system === system && i.value === v));
  const set = (code, list, how) => {
    if (list.length === 1) out.set(code, { existing: list[0], how });
    else if (list.length > 1) out.set(code, { ambiguous: list.map((p) => p.id), how });
  };

  const known = await byIdent(patientSystem, pats.map((p) => p.code));
  for (const p of pats) set(p.code, hits(known, patientSystem, p.code), 'winsoft');

  let rest = pats.filter((p) => !out.has(p.code));
  const byCccd = await byIdent(CCCD_SYSTEM, rest.map((p) => p.cccd));
  for (const p of rest) if (p.cccd) set(p.code, hits(byCccd, CCCD_SYSTEM, p.cccd), 'cccd');

  rest = pats.filter((p) => !out.has(p.code) && p.card);
  if (rest.length) {
    const covs = await searchAll(medplum, 'Coverage', {
      identifier: [...new Set(rest.map((p) => p.card))].map((c) => `${BHYT_CARD_SYSTEM}|${c}`).join(','),
      _compartment: comp,
      _count: '200',
    });
    const benIds = [...new Set(covs.map((c) => s(c.beneficiary?.reference).replace('Patient/', '')).filter(Boolean))];
    const bens = benIds.length ? active(await searchAll(medplum, 'Patient', { _id: benIds.join(','), _count: '200' })) : [];
    for (const p of rest) {
      const ids = new Set(
        covs.filter((c) => c.identifier?.some((i) => i.system === BHYT_CARD_SYSTEM && i.value === p.card)).map((c) => s(c.beneficiary?.reference).replace('Patient/', ''))
      );
      // Thẻ BHYT có thể bị nhập nhầm cho người khác → bắt buộc cùng năm sinh
      const list = bens.filter((b) => ids.has(b.id) && (!b.birthDate || !p.birthDate || yearOf(b.birthDate) === yearOf(p.birthDate)));
      set(p.code, list, 'bhyt');
    }
  }
  return out;
}

/** BN đồng bộ đã ghép → bản ghi cập nhật (giữ id có sẵn). */
export function linkedPatientResource(match, incoming) {
  return { ...mergePatient(match.existing, incoming, fromWinsoft(match.existing)), id: match.existing.id };
}

// ---------------------------------------------------------------- hồ sơ trùng đã có trong Medplum

/** Nhóm BN nghi trùng trong 1 cơ sở: cùng CCCD (chắc chắn) · cùng họ tên + ngày sinh (+ SĐT nếu có) (cần xem). */
export async function findDuplicates(medplum, orgId, { limit = 300 } = {}) {
  const pats = (
    await searchAll(medplum, 'Patient', {
      _compartment: `Organization/${orgId}`,
      _elements: 'identifier,name,birthDate,gender,telecom,address,active,meta',
      _sort: '_lastUpdated',
      _count: '1000',
    })
  ).filter((p) => p.active !== false);
  const groups = new Map();
  const add = (key, reason, p) => {
    if (!groups.has(key)) groups.set(key, { key, reason, ids: new Set() });
    groups.get(key).ids.add(p.id);
  };
  for (const p of pats) {
    for (const i of p.identifier || []) if (i.system === CCCD_SYSTEM && s(i.value)) add(`cccd:${s(i.value)}`, 'Cùng CCCD', p);
    const nm = normName(nameOf(p));
    if (nm && p.birthDate) {
      add(`ten:${nm}|${p.birthDate}`, 'Cùng họ tên + ngày sinh', p);
    }
  }
  const byId = new Map(pats.map((p) => [p.id, p]));
  const seen = new Set();
  const out = [];
  // CCCD trước (chắc chắn), rồi họ tên + ngày sinh; bỏ nhóm trùng lặp
  for (const g of [...groups.values()].sort((a, b) => (a.key.startsWith('cccd') ? 0 : 1) - (b.key.startsWith('cccd') ? 0 : 1))) {
    if (g.ids.size < 2) continue;
    const sig = [...g.ids].sort().join(',');
    if (seen.has(sig)) continue;
    seen.add(sig);
    out.push({ key: g.key, reason: g.reason, sure: g.key.startsWith('cccd'), patientIds: [...g.ids] });
    if (out.length >= limit) break;
  }
  const summaries = new Map();
  for (const g of out) {
    for (const id of g.patientIds) {
      if (summaries.has(id)) continue;
      const p = byId.get(id);
      const enc = await medplum.search('Encounter', { subject: `Patient/${id}`, _summary: 'count' }).catch(() => ({ total: null }));
      summaries.set(id, {
        id,
        name: nameOf(p),
        birthDate: p.birthDate || '',
        gender: p.gender || '',
        phone: s(p.telecom?.find((t) => t.system === 'phone')?.value),
        address: s(p.address?.[0]?.text),
        cccd: s(p.identifier?.find((i) => i.system === CCCD_SYSTEM)?.value),
        source: fromWinsoft(p) ? 'WinSoft' : 'HIS',
        winsoftCode: s(p.identifier?.find((i) => /\/ihis-\d+-patient$/.test(s(i.system)))?.value),
        encounters: enc.total ?? null,
        lastUpdated: p.meta?.lastUpdated || '',
      });
    }
  }
  return { scanned: pats.length, groups: out.map((g) => ({ ...g, patients: g.patientIds.map((id) => summaries.get(id)) })) };
}

/** Loại tài nguyên + tham số tìm theo BN — chuyển hết sang hồ sơ chính khi ghép. */
const REF_TYPES = [
  ['Encounter', 'subject'],
  ['Coverage', 'beneficiary'],
  ['Condition', 'subject'],
  ['Observation', 'subject'],
  ['ServiceRequest', 'subject'],
  ['DiagnosticReport', 'subject'],
  ['MedicationRequest', 'subject'],
  ['MedicationDispense', 'subject'],
  ['DocumentReference', 'subject'],
  ['Procedure', 'subject'],
  ['AllergyIntolerance', 'patient'],
  ['Immunization', 'patient'],
  ['Appointment', 'patient'],
  ['Claim', 'patient'],
  ['ClaimResponse', 'patient'],
  ['CoverageEligibilityRequest', 'patient'],
  ['CoverageEligibilityResponse', 'patient'],
  ['ChargeItem', 'subject'],
  ['Invoice', 'subject'],
  ['Account', 'subject'],
  ['QuestionnaireResponse', 'subject'],
  ['Composition', 'subject'],
  ['Task', 'patient'],
];

/** Ghép: dupIds → masterId (cùng cơ sở). Trả số tài nguyên đã chuyển theo loại. */
export async function mergePatients(medplum, orgId, masterId, dupIds, by) {
  const orgRef = `Organization/${orgId}`;
  const inOrg = (p) => p?.meta?.accounts?.some((a) => a.reference === orgRef) || p?.managingOrganization?.reference === orgRef;
  const master = await medplum.readResource('Patient', masterId);
  if (!inOrg(master)) throw new Error('Hồ sơ chính không thuộc cơ sở này');
  if (master.active === false) throw new Error('Hồ sơ chính đang ngừng hoạt động (đã bị ghép vào hồ sơ khác)');
  const moved = {};
  let merged = master;
  for (const dupId of [...new Set(dupIds)].filter((x) => x && x !== masterId)) {
    const dup = await medplum.readResource('Patient', dupId);
    if (!inOrg(dup)) throw new Error(`Hồ sơ ${dupId} không thuộc cơ sở này`);
    const from = `"Patient/${dupId}"`;
    const to = `"Patient/${masterId}"`;
    for (const [type, param] of REF_TYPES) {
      for (let guard = 0; guard < 200; guard++) {
        const list = await medplum.searchResources(type, { [param]: `Patient/${dupId}`, _count: '200' }).catch(() => []);
        if (!list.length) break;
        for (const r of list) {
          await medplum.updateResource(JSON.parse(JSON.stringify(r).split(from).join(to)));
          moved[type] = (moved[type] || 0) + 1;
        }
      }
    }
    // Hồ sơ chính: hợp nhất định danh, bổ sung chỗ trống; giữ liên kết tới hồ sơ phụ
    merged = mergePatient(merged, dup, false);
    merged.link = [...(merged.link || []).filter((l) => l.other?.reference !== `Patient/${dupId}`), { other: { reference: `Patient/${dupId}` }, type: 'replaces' }];
    // Hồ sơ phụ: ngừng hoạt động, trỏ về hồ sơ chính (không xóa)
    await medplum.updateResource({
      ...dup,
      active: false,
      link: [...(dup.link || []).filter((l) => l.type !== 'replaced-by'), { other: { reference: `Patient/${masterId}` }, type: 'replaced-by' }],
    });
  }
  const saved = await medplum.updateResource({ ...merged, id: masterId, active: true });
  console.log(`[patient-merge] ${dupIds.join(',')} → ${masterId} by=${by || '?'} moved=${JSON.stringify(moved)}`);
  return { master: saved, moved };
}
