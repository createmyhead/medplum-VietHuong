import type { MedplumClient } from '@medplum/core';
import type { Basic } from '@medplum/fhirtypes';
import { COMMON_ICD10 } from './clinical';
import type { ActiveSite } from './site';
import { siteMeta } from './site-meta';

export const CATALOG_BASIC_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/basic-type';
export const CATALOG_KIND_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/dm-chung';

export type CatalogKind =
  | 'dan-toc'
  | 'quoc-tich'
  | 'nghe-nghiep'
  | 'ly-do-vao-vien'
  | 'trieu-chung'
  | 'viet-tat'
  | 'don-vi-tinh'
  | 'tinh-thanh'
  | 'quan-huyen'
  | 'phuong-xa'
  | 'cchn'
  | 'duong-dung'
  | 'phan-loai-thuoc'
  | 'phan-nhom-thuoc'
  | 'hang-sx'
  | 'nuoc-sx'
  | 'nha-cung-cap'
  | 'cach-dung'
  | 'don-vi-thau'
  | 'goi-vp'
  | 'pttt-loai'
  | 'vltl-cuong-do'
  | 'vltl-vung'
  | 'yhct-huyet'
  | 'yhct-the-benh'
  | 'lab-loai-xn'
  | 'lab-don-vi-do'
  | 'loi-dan'
  | 'ly-do-kham'
  | 'vi-tri-nv'
  | 'tntt'
  | 'bhxh-don-vi'
  | 'ong-mau'
  | 'vung-rang'
  | 'icd10';

export const CATALOG_KIND_OPTIONS: { value: CatalogKind; label: string; winsoft: string }[] = [
  { value: 'dan-toc', label: 'Dân tộc', winsoft: 'His_DanToc' },
  { value: 'quoc-tich', label: 'Quốc tịch', winsoft: 'His_QuocTich' },
  { value: 'nghe-nghiep', label: 'Nghề nghiệp', winsoft: 'His_NgheNghiep' },
  { value: 'ly-do-vao-vien', label: 'Lý do vào viện', winsoft: 'His_DSLyDoVaoVien' },
  { value: 'trieu-chung', label: 'Triệu chứng', winsoft: 'His_TrieuChung' },
  { value: 'viet-tat', label: 'Viết tắt', winsoft: 'His_DMVietTat' },
  { value: 'don-vi-tinh', label: 'Đơn vị tính', winsoft: 'His_DonViTinh' },
  { value: 'tinh-thanh', label: 'Tỉnh / thành', winsoft: 'His_DMTinhThanh' },
  { value: 'quan-huyen', label: 'Quận / huyện', winsoft: 'His_DMQuanHuyen' },
  { value: 'phuong-xa', label: 'Phường / xã', winsoft: 'His_DMPXa' },
  { value: 'cchn', label: 'CCHN', winsoft: 'His_DanhMucCCHN' },
  { value: 'duong-dung', label: 'Đường dùng', winsoft: 'Duoc_DMDuongDung' },
  { value: 'phan-loai-thuoc', label: 'Phân loại thuốc', winsoft: 'Duoc_PhanLoaiThuoc' },
  { value: 'phan-nhom-thuoc', label: 'Phân nhóm thuốc', winsoft: 'Duoc_PhanNhomThuoc' },
  { value: 'hang-sx', label: 'Hãng SX', winsoft: 'Duoc_HangSanXuat' },
  { value: 'nuoc-sx', label: 'Nước SX', winsoft: 'Duoc_NuocSanXuat' },
  { value: 'nha-cung-cap', label: 'Nhà cung cấp', winsoft: 'Duoc_NhaCungCap' },
  { value: 'cach-dung', label: 'Cách dùng thuốc', winsoft: 'Duoc_CachDung' },
  { value: 'don-vi-thau', label: 'Đơn vị thầu', winsoft: 'Duoc_DanhMucDonViThau' },
  { value: 'goi-vp', label: 'Gói viện phí', winsoft: 'VP_DMGoi' },
  { value: 'pttt-loai', label: 'Loại PTTT', winsoft: 'PTTT_DMLoai' },
  { value: 'vltl-cuong-do', label: 'VLTL cường độ', winsoft: 'VLTL_DMCuongDo' },
  { value: 'vltl-vung', label: 'VLTL vùng ĐT', winsoft: 'VLTL_VungDieuTri_ViTri' },
  { value: 'yhct-huyet', label: 'YHCT huyệt', winsoft: 'YHCT_DMHuyet' },
  { value: 'yhct-the-benh', label: 'YHCT thể bệnh', winsoft: 'YHCT_DMTheBenh' },
  { value: 'lab-loai-xn', label: 'Loại XN', winsoft: 'XN_DM_DMLoaiXN' },
  { value: 'lab-don-vi-do', label: 'Đơn vị đo XN', winsoft: 'Lab_DMDonViDo' },
  { value: 'loi-dan', label: 'Lời dặn', winsoft: 'His_LoiDan' },
  { value: 'ly-do-kham', label: 'Lý do khám', winsoft: 'His_LyDoKham' },
  { value: 'vi-tri-nv', label: 'Vị trí / cấp bậc nhân viên', winsoft: 'His_ViTriNhanVien' },
  { value: 'tntt', label: 'Tai nạn thương tích', winsoft: 'His_DMTNTT' },
  { value: 'bhxh-don-vi', label: 'Đơn vị cấp giấy nghỉ hưởng BHXH', winsoft: 'His_DMDonVi_CapGiayNghiHuongBHXH' },
  { value: 'ong-mau', label: 'Ống chứa mẫu XN', winsoft: 'Lab_DMOngChuaMau' },
  { value: 'vung-rang', label: 'Mô tả vùng răng (mã = màu)', winsoft: 'VungRang' },
  { value: 'icd10', label: 'ICD-10 (seed)', winsoft: 'ICD10' },
];

const BUILTIN: Record<Exclude<CatalogKind, 'icd10'>, { code: string; display: string }[]> = {
  'loi-dan': [
    { code: 'LD01', display: 'Uống thuốc đúng giờ, đủ liều theo đơn' },
    { code: 'LD02', display: 'Tái khám ngay khi có dấu hiệu bất thường' },
    { code: 'LD03', display: 'Ăn uống đủ chất, uống nhiều nước, nghỉ ngơi hợp lý' },
  ],
  'ly-do-kham': [],
  'vi-tri-nv': [],
  tntt: [],
  'bhxh-don-vi': [],
  'ong-mau': [],
  'vung-rang': [],
  'cach-dung': [],
  'don-vi-thau': [],
  'dan-toc': [
    { code: '1', display: 'Kinh' },
    { code: '2', display: 'Tày' },
    { code: '3', display: 'Thái' },
    { code: '4', display: 'Hoa' },
    { code: '5', display: 'Khmer' },
    { code: '99', display: 'Khác' },
  ],
  'quoc-tich': [
    { code: 'VN', display: 'Việt Nam' },
    { code: 'CN', display: 'Trung Quốc' },
    { code: 'KH', display: 'Campuchia' },
    { code: 'LA', display: 'Lào' },
    { code: 'US', display: 'Hoa Kỳ' },
    { code: 'XX', display: 'Khác' },
  ],
  'nghe-nghiep': [
    { code: 'NV', display: 'Nhân viên văn phòng' },
    { code: 'CN', display: 'Công nhân' },
    { code: 'NN', display: 'Nông dân' },
    { code: 'HS', display: 'Học sinh / sinh viên' },
    { code: 'HN', display: 'Nội trợ' },
    { code: 'XX', display: 'Khác' },
  ],
  'ly-do-vao-vien': [
    { code: '1', display: 'Đúng tuyến' },
    { code: '2', display: 'Cấp cứu' },
    { code: '3', display: 'Trái tuyến' },
    { code: '4', display: 'Thông tuyến' },
  ],
  'trieu-chung': [
    { code: 'DAU-DAU', display: 'Đau đầu' },
    { code: 'SOT', display: 'Sốt' },
    { code: 'HO', display: 'Ho' },
    { code: 'DAU-BUNG', display: 'Đau bụng' },
    { code: 'MET', display: 'Mệt' },
  ],
  'viet-tat': [
    { code: 'HA', display: 'Huyết áp' },
    { code: 'BMI', display: 'Chỉ số khối cơ thể' },
    { code: 'CLS', display: 'Cận lâm sàng' },
    { code: 'XN', display: 'Xét nghiệm' },
  ],
  'don-vi-tinh': [
    { code: 'VIEN', display: 'Viên' },
    { code: 'ONG', display: 'Ống' },
    { code: 'CHAI', display: 'Chai' },
    { code: 'GOI', display: 'Gói' },
    { code: 'ML', display: 'ml' },
  ],
  // Seed tối thiểu — import Excel/CSV đầy đủ qua CatalogHub
  'tinh-thanh': [
    { code: '01', display: 'Hà Nội' },
    { code: '79', display: 'Hồ Chí Minh' },
    { code: '48', display: 'Đà Nẵng' },
    { code: '75', display: 'Đồng Nai' },
  ],
  'quan-huyen': [
    { code: '75-751', display: 'Đồng Nai — Định Quán' },
    { code: '75-747', display: 'Đồng Nai — Long Thành' },
    { code: '79-760', display: 'HCM — Quận 1' },
  ],
  'phuong-xa': [
    { code: '751-26173', display: 'Định Quán — TT. Định Quán' },
    { code: '751-26176', display: 'Định Quán — Phú Túc' },
  ],
  cchn: [
    { code: 'CCHN-DEMO', display: 'BS. Demo — YHDP' },
  ],
  'duong-dung': [
    { code: 'PO', display: 'Uống' },
    { code: 'IV', display: 'Tĩnh mạch' },
    { code: 'IM', display: 'Tiêm bắp' },
    { code: 'TOP', display: 'Bôi ngoài' },
  ],
  'phan-loai-thuoc': [
    { code: 'KS', display: 'Kháng sinh' },
    { code: 'GDS', display: 'Giảm đau / hạ sốt' },
    { code: 'TT', display: 'Tim mạch' },
    { code: 'DY', display: 'Đông y' },
  ],
  'phan-nhom-thuoc': [
    { code: 'A', display: 'Nhóm A (ABC)' },
    { code: 'B', display: 'Nhóm B' },
    { code: 'C', display: 'Nhóm C' },
  ],
  'hang-sx': [
    { code: 'DHG', display: 'DHG Pharma' },
    { code: 'STADA', display: 'Stada' },
    { code: 'DEMO', display: 'NSX Demo' },
  ],
  'nuoc-sx': [
    { code: 'VN', display: 'Việt Nam' },
    { code: 'IN', display: 'Ấn Độ' },
    { code: 'DE', display: 'Đức' },
  ],
  'nha-cung-cap': [
    { code: 'NCC-01', display: 'NCC Demo 01' },
    { code: 'NCC-02', display: 'NCC Demo 02' },
  ],
  'goi-vp': [
    { code: 'GOI-KHAM', display: 'Gói khám tổng quát' },
    { code: 'GOI-XN', display: 'Gói xét nghiệm cơ bản' },
  ],
  'pttt-loai': [
    { code: 'TT-NHO', display: 'Thủ thuật nhỏ' },
    { code: 'PT-LON', display: 'Phẫu thuật lớn' },
    { code: 'NOI-SOI', display: 'Nội soi can thiệp' },
  ],
  'vltl-cuong-do': [
    { code: 'NHE', display: 'Nhẹ' },
    { code: 'TB', display: 'Trung bình' },
    { code: 'MANH', display: 'Mạnh' },
  ],
  'vltl-vung': [
    { code: 'COT-SONG-CS', display: 'Cột sống cổ' },
    { code: 'VAI', display: 'Vai' },
    { code: 'GOI', display: 'Gối' },
  ],
  'yhct-huyet': [
    { code: 'LI4', display: 'Hợp Cốc (LI4)' },
    { code: 'ST36', display: 'Túc Tam Lý (ST36)' },
    { code: 'PC6', display: 'Nội Quan (PC6)' },
  ],
  'yhct-the-benh': [
    { code: 'PHONG-HAN', display: 'Phong hàn' },
    { code: 'KHI-HUYET-HU', display: 'Khí huyết hư' },
  ],
  'lab-loai-xn': [
    { code: 'HH', display: 'Huyết học' },
    { code: 'SH', display: 'Sinh hóa' },
    { code: 'VS', display: 'Vi sinh' },
    { code: 'NT', display: 'Nước tiểu' },
  ],
  'lab-don-vi-do': [
    { code: 'g/L', display: 'g/L' },
    { code: 'mmol/L', display: 'mmol/L' },
    { code: '10^9/L', display: '10^9/L' },
    { code: '%', display: '%' },
  ],
};

export type CatalogRow = {
  code: string;
  display: string;
  source: 'builtin' | 'db';
  basicId?: string;
};

export function builtinCatalog(kind: CatalogKind): CatalogRow[] {
  if (kind === 'icd10') {
    return COMMON_ICD10.map((i) => ({ code: i.code, display: i.display, source: 'builtin' as const }));
  }
  return BUILTIN[kind].map((i) => ({ ...i, source: 'builtin' as const }));
}

export async function listCatalogRows(
  medplum: MedplumClient,
  site: ActiveSite,
  kind: CatalogKind
): Promise<CatalogRow[]> {
  const builtin = builtinCatalog(kind);
  if (kind === 'icd10' || !site.organizationId) return builtin;

  const basics = await medplum.searchResources('Basic', {
    code: `${CATALOG_BASIC_SYSTEM}|dm-chung`,
    _tag: `${CATALOG_KIND_SYSTEM}|${kind}`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 1000,
  });
  const fromDb: CatalogRow[] = [];
  for (const b of basics) {
    const k = b.meta?.tag?.find((t) => t.system === CATALOG_KIND_SYSTEM)?.code;
    if (k !== kind) continue;
    const code = b.identifier?.[0]?.value || '';
    const display = b.code?.text || b.identifier?.[0]?.value || '';
    if (!code) continue;
    fromDb.push({ code, display, source: 'db', basicId: b.id });
  }
  const byCode = new Map<string, CatalogRow>();
  for (const r of builtin) byCode.set(r.code, r);
  for (const r of fromDb) byCode.set(r.code, r);
  return [...byCode.values()].sort((a, b) => a.code.localeCompare(b.code));
}

export async function upsertCatalogRow(
  medplum: MedplumClient,
  site: ActiveSite,
  opts: { kind: CatalogKind; code: string; display: string; basicId?: string }
): Promise<Basic> {
  if (opts.kind === 'icd10') throw new Error('ICD-10 seed chỉ đọc — import Excel sau');
  const code = opts.code.trim();
  const display = opts.display.trim();
  if (!code || !display) throw new Error('Nhập mã và tên');

  const body: Basic = {
    resourceType: 'Basic',
    code: {
      coding: [{ system: CATALOG_BASIC_SYSTEM, code: 'dm-chung', display: 'Danh mục dùng chung' }],
      text: display,
    },
    identifier: [{ system: `${CATALOG_KIND_SYSTEM}/${opts.kind}`, value: code }],
    meta: {
      ...siteMeta(site),
      tag: [
        ...(siteMeta(site).tag || []),
        { system: CATALOG_KIND_SYSTEM, code: opts.kind, display: opts.kind },
      ],
    },
  };

  if (opts.basicId) {
    const existing = await medplum.readResource('Basic', opts.basicId);
    return medplum.updateResource({ ...existing, ...body, id: opts.basicId });
  }
  return medplum.createResource(body);
}

/** Danh mục HIS ↔ bảng WinSoft (đọc qua legacy-gateway /legacy/duoc/dm — chỉ SELECT). */
export const WINSOFT_DUOC_DM: Partial<Record<CatalogKind, string>> = {
  'dan-toc': 'dan-toc',
  'quoc-tich': 'quoc-tich',
  'nghe-nghiep': 'nghe-nghiep',
  'ly-do-vao-vien': 'ly-do-vao-vien',
  'trieu-chung': 'trieu-chung',
  'loi-dan': 'loi-dan',
  'viet-tat': 'viet-tat',
  cchn: 'cchn',
  'tinh-thanh': 'tinh-thanh',
  'quan-huyen': 'quan-huyen',
  'phuong-xa': 'phuong-xa',
  'lab-don-vi-do': 'lab-don-vi-do',
  'vi-tri-nv': 'vi-tri-nv',
  tntt: 'tntt',
  'bhxh-don-vi': 'bhxh-don-vi',
  'ong-mau': 'ong-mau',
  'ly-do-kham': 'ly-do-kham',
  'nha-cung-cap': 'ncc',
  'hang-sx': 'hsx',
  'nuoc-sx': 'nsx',
  'don-vi-tinh': 'dvt',
  'duong-dung': 'duong-dung',
  'cach-dung': 'cach-dung',
  'phan-nhom-thuoc': 'phan-nhom',
  'phan-loai-thuoc': 'phan-loai',
  'don-vi-thau': 'don-vi-thau',
};

/** Nhập/cập nhật hàng loạt (mã trùng → cập nhật tên), một batch FHIR — không tạo bản trùng. */
export async function importCatalogRows(
  medplum: MedplumClient,
  site: ActiveSite,
  kind: CatalogKind,
  rows: { code: string; name: string }[]
): Promise<{ created: number; updated: number; same: number }> {
  if (kind === 'icd10' || !site.organizationId) throw new Error('Không nhập được danh mục này');
  const existing = await medplum.searchResources('Basic', {
    code: `${CATALOG_BASIC_SYSTEM}|dm-chung`,
    _tag: `${CATALOG_KIND_SYSTEM}|${kind}`,
    _compartment: `Organization/${site.organizationId}`,
    _count: 1000,
  });
  const byCode = new Map(existing.map((b) => [b.identifier?.[0]?.value || '', b]));
  const meta = siteMeta(site);
  const entry: { request: { method: 'POST' | 'PUT'; url: string }; resource: Basic }[] = [];
  let created = 0;
  let updated = 0;
  let same = 0;
  const seen = new Set<string>();
  for (const r of rows) {
    const code = String(r.code ?? '').trim();
    const display = String(r.name ?? '').trim();
    if (!code || !display || seen.has(code)) continue;
    seen.add(code);
    const old = byCode.get(code);
    if (old && old.code?.text === display) {
      same++;
      continue;
    }
    const body: Basic = {
      resourceType: 'Basic',
      ...(old?.id ? { id: old.id } : {}),
      code: { coding: [{ system: CATALOG_BASIC_SYSTEM, code: 'dm-chung', display: 'Danh mục dùng chung' }], text: display },
      identifier: [{ system: `${CATALOG_KIND_SYSTEM}/${kind}`, value: code }],
      meta: { ...meta, tag: [...(meta.tag || []), { system: CATALOG_KIND_SYSTEM, code: kind, display: kind }] },
    };
    if (old?.id) {
      updated++;
      entry.push({ request: { method: 'PUT', url: `Basic/${old.id}` }, resource: body });
    } else {
      created++;
      entry.push({ request: { method: 'POST', url: 'Basic' }, resource: body });
    }
  }
  for (let i = 0; i < entry.length; i += 200) {
    await medplum.executeBatch({ resourceType: 'Bundle', type: 'batch', entry: entry.slice(i, i + 200) });
  }
  return { created, updated, same };
}

/** Xóa dòng danh mục của cơ sở (dòng seed không xóa được). */
export async function deleteCatalogRow(medplum: MedplumClient, basicId: string): Promise<void> {
  await medplum.deleteResource('Basic', basicId);
}
