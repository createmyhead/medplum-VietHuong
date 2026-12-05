/**
 * His_MenuHIS / His_GioiHanPhong_Module — danh mục module HIS + mặc định theo vai trò.
 * Quyền module lưu trên PractitionerRole.extension (MODULE_PERMISSIONS_URL).
 */
import type { Extension, PractitionerRole } from '@medplum/fhirtypes';
import type { StaffRoleCode } from './roles';

export const MODULE_PERMISSIONS_URL =
  'https://viethuong.vn/fhir/StructureDefinition/module-permissions';

export type ModuleCode =
  | 'home'
  | 'tiep-don'
  | 'hang-doi'
  | 'kham'
  | 'cls'
  | 'cls-connect'
  | 'xn'
  | 'pt-tt'
  | 'tiem-chung'
  | 'ksk'
  | 'yhct-vltl'
  | 'tien-ich'
  | 'duoc'
  | 'duoc-kho'
  | 'duoc-ban-le'
  | 'thu-ngan'
  | 'giam-dinh'
  | 'giam-dinh-bao-cao'
  | 'bao-cao'
  | 'lien-thong'
  | 'mo-rong'
  | 'lich-hen'
  | 'cskh'
  | 'portal'
  | 'phan-quyen'
  | 'doi-mat-khau'
  | 'thong-tin-pk'
  | 'cau-hinh'
  | 'winsoft-db'
  | 'dm-khoa-phong'
  | 'dm-chung'
  | 'hsba'
  | 'tk-kham'
  | 'parity';

export type HisModule = {
  code: ModuleCode;
  label: string;
  /** WinSoft form / menu gần đúng */
  winsoft?: string;
  path?: string;
  group: string;
};

/** Catalog module ≈ menu His_MenuHIS (map sang route HIS hiện có). */
export const HIS_MODULES: HisModule[] = [
  { code: 'home', label: 'Trang chủ', path: '/', group: 'Chung', winsoft: 'His_MenuHIS' },
  {
    code: 'tiep-don',
    label: 'Tiếp đón',
    path: '/tiep-don',
    group: 'KCB',
    winsoft: 'His_TiepDonBHYT',
  },
  {
    code: 'hang-doi',
    label: 'Hàng đợi khám',
    path: '/hang-doi',
    group: 'KCB',
    winsoft: 'His_CapSTT',
  },
  { code: 'kham', label: 'Khám bệnh', path: '/kham', group: 'KCB', winsoft: 'KB_KhamBenh' },
  { code: 'cls', label: 'CLS / LIS-CĐHA', path: '/cls', group: 'CLS', winsoft: 'Lab_* / CDHA_*' },
  {
    code: 'cls-connect',
    label: 'Connect máy',
    path: '/cls/connect',
    group: 'CLS',
    winsoft: 'Lab_MapMachine',
  },
  { code: 'xn', label: 'Xét nghiệm', path: '/xn', group: 'CLS', winsoft: 'XN_LayMauTraKQ' },
  { code: 'pt-tt', label: 'PT - TT', path: '/pt-tt', group: 'KCB', winsoft: 'PT_ThuThuat' },
  {
    code: 'tiem-chung',
    label: 'Tiêm chủng',
    path: '/tiem-chung',
    group: 'KCB',
    winsoft: 'TC_TiemChung',
  },
  { code: 'ksk', label: 'Khám sức khỏe (hợp đồng)', path: '/ksk', group: 'KCB', winsoft: 'KSK_HopDong' },
  {
    code: 'yhct-vltl',
    label: 'YHCT - VLTL',
    path: '/yhct-vltl',
    group: 'KCB',
    winsoft: 'YHCT_VLTL',
  },
  {
    code: 'tien-ich',
    label: 'Tiện ích',
    path: '/tien-ich',
    group: 'Quản trị',
    winsoft: 'His_TienIch',
  },
  { code: 'duoc', label: 'Cấp thuốc', path: '/duoc', group: 'Dược', winsoft: 'Duoc_CapThuoc' },
  { code: 'duoc-kho', label: 'Kho dược', path: '/duoc/kho', group: 'Dược', winsoft: 'Duoc_Kho' },
  {
    code: 'duoc-ban-le',
    label: 'Bán lẻ',
    path: '/duoc/ban-le',
    group: 'Dược',
    winsoft: 'Duoc_BanLe',
  },
  {
    code: 'thu-ngan',
    label: 'Thu ngân',
    path: '/thu-ngan',
    group: 'Viện phí',
    winsoft: 'VP_ThuTien',
  },
  {
    code: 'giam-dinh',
    label: 'Giám định BHYT',
    path: '/giam-dinh',
    group: 'BHYT',
    winsoft: 'BHYT_GiamDinh',
  },
  {
    code: 'giam-dinh-bao-cao',
    label: 'Báo cáo BHYT',
    path: '/giam-dinh/bao-cao',
    group: 'BHYT',
    winsoft: 'BHYT_BaoCao',
  },
  { code: 'bao-cao', label: 'Báo cáo', path: '/bao-cao', group: 'Báo cáo', winsoft: 'BC_*' },
  {
    code: 'parity',
    label: 'Parity còn lại',
    path: '/parity',
    group: 'Quản trị',
    winsoft: 'Lớp1 hub',
  },
  {
    code: 'lien-thong',
    label: 'Liên thông QG',
    path: '/lien-thong',
    group: 'Liên thông',
    winsoft: 'LT_*',
  },
  { code: 'mo-rong', label: 'Mở rộng', path: '/mo-rong', group: 'Khác', winsoft: '—' },
  { code: 'lich-hen', label: 'Lịch hẹn', path: '/lich-hen', group: 'Khác', winsoft: 'His_LichHen' },
  { code: 'cskh', label: 'CSKH', path: '/cskh', group: 'Khác', winsoft: 'CSKH' },
  { code: 'portal', label: 'Portal BN', path: '/portal', group: 'Khác', winsoft: '—' },
  {
    code: 'phan-quyen',
    label: 'Phân quyền',
    path: '/phan-quyen',
    group: 'Quản trị',
    winsoft: 'His_PhanQuyen',
  },
  {
    code: 'doi-mat-khau',
    label: 'Đổi mật khẩu',
    group: 'Quản trị',
    winsoft: 'ChangePass',
  },
  {
    code: 'thong-tin-pk',
    label: 'Thông tin PK',
    path: '/cau-hinh/thong-tin-pk',
    group: 'Quản trị',
    winsoft: 'His_ThongTinPK',
  },
  {
    code: 'cau-hinh',
    label: 'Cấu hình hệ thống',
    path: '/cau-hinh/he-thong',
    group: 'Quản trị',
    winsoft: 'His_Config',
  },
  {
    code: 'winsoft-db',
    label: 'DB WinSoft',
    path: '/cau-hinh/winsoft-db',
    group: 'Quản trị',
    winsoft: 'legacy-gateway L0',
  },
  {
    code: 'dm-chung',
    label: 'DM dùng chung',
    path: '/danh-muc',
    group: 'Danh mục',
    winsoft: 'His_DanToc / ICD10',
  },
  {
    code: 'dm-khoa-phong',
    label: 'DM Khoa phòng',
    path: '/danh-muc/khoa-phong',
    group: 'Danh mục',
    winsoft: 'His_DMKhoaphong',
  },
  {
    code: 'hsba',
    label: 'Tra cứu HSBA',
    path: '/hsba',
    group: 'KCB',
    winsoft: 'His_HSBA_TraCuu',
  },
  {
    code: 'tk-kham',
    label: 'TK lượt khám',
    path: '/bao-cao/luot-kham',
    group: 'Báo cáo',
    winsoft: 'BaoCao_TKeLuotKhamBenh',
  },
];

const ALL_CODES = HIS_MODULES.map((m) => m.code);

const ADMIN_MODULES: ModuleCode[] = ALL_CODES;

/** Mặc định module khi gán vai trò (có thể chỉnh tay trên từng user). */
export const DEFAULT_MODULES_BY_ROLE: Record<StaffRoleCode, ModuleCode[]> = {
  'tiep-don': [
    'home',
    'tiep-don',
    'hang-doi',
    'hsba',
    'lich-hen',
    'cskh',
    'bao-cao',
    'tk-kham',
    'portal',
    'doi-mat-khau',
  ],
  'bac-si': [
    'home',
    'tiep-don',
    'hang-doi',
    'kham',
    'cls',
    'xn',
    'pt-tt',
    'tiem-chung',
    'ksk',
    'yhct-vltl',
    'thu-ngan',
    'duoc',
    'hsba',
    'giam-dinh',
    'bao-cao',
    'tien-ich',
    'lich-hen',
    'lien-thong',
    'mo-rong',
    'portal',
    'doi-mat-khau',
  ],
  'ktv-xn': ['home', 'cls', 'cls-connect', 'xn', 'portal', 'doi-mat-khau'],
  'ktv-cdha': ['home', 'cls', 'cls-connect', 'xn', 'portal', 'doi-mat-khau'],
  duoc: [
    'home',
    'duoc',
    'duoc-kho',
    'duoc-ban-le',
    'bao-cao',
    'lien-thong',
    'mo-rong',
    'portal',
    'doi-mat-khau',
  ],
  'thu-ngan': ['home', 'thu-ngan', 'bao-cao', 'tk-kham', 'portal', 'doi-mat-khau'],
  'giam-dinh-bhyt': [
    'home',
    'giam-dinh',
    'giam-dinh-bao-cao',
    'bao-cao',
    'portal',
    'doi-mat-khau',
  ],
  'quan-tri-coso': ADMIN_MODULES,
  'quan-tri-he-thong': ADMIN_MODULES,
  unknown: ['home', 'portal', 'doi-mat-khau'],
};

export function defaultModulesForRole(role: string | undefined): ModuleCode[] {
  if (!role) return DEFAULT_MODULES_BY_ROLE.unknown;
  return DEFAULT_MODULES_BY_ROLE[role as StaffRoleCode] || DEFAULT_MODULES_BY_ROLE.unknown;
}

export function moduleCodesFromRole(pr: PractitionerRole | undefined): ModuleCode[] | undefined {
  if (!pr?.extension?.length) return undefined;
  const codes: ModuleCode[] = [];
  for (const ext of pr.extension) {
    if (ext.url !== MODULE_PERMISSIONS_URL) continue;
    if (ext.valueCode) {
      codes.push(ext.valueCode as ModuleCode);
      continue;
    }
    for (const nested of ext.extension || []) {
      if (nested.url === 'module' && nested.valueCode) {
        codes.push(nested.valueCode as ModuleCode);
      }
    }
  }
  return codes.length ? [...new Set(codes)] : undefined;
}

export function buildModuleExtensions(codes: string[]): Extension[] {
  return codes.map((code) => ({
    url: MODULE_PERMISSIONS_URL,
    valueCode: code,
  }));
}

export function withModuleExtensions(
  existing: Extension[] | undefined,
  codes: string[]
): Extension[] {
  const kept = (existing || []).filter((e) => e.url !== MODULE_PERMISSIONS_URL);
  return [...kept, ...buildModuleExtensions(codes)];
}

export function resolveModules(
  roleCode: string | undefined,
  stored: ModuleCode[] | undefined
): ModuleCode[] {
  if (stored && stored.length) return stored;
  return defaultModulesForRole(roleCode);
}

export function pathToModuleCode(pathname: string): ModuleCode | undefined {
  if (pathname === '/' || pathname === '') return 'home';
  const sorted = [...HIS_MODULES]
    .filter((m) => m.path && m.path !== '/')
    .sort((a, b) => (b.path!.length || 0) - (a.path!.length || 0));
  for (const m of sorted) {
    if (pathname === m.path || pathname.startsWith(`${m.path}/`)) return m.code;
  }
  // /kham/:id
  if (pathname.startsWith('/kham')) return 'kham';
  if (pathname.startsWith('/xn')) return 'xn';
  if (pathname.startsWith('/pt-tt')) return 'pt-tt';
  if (pathname.startsWith('/tiem-chung')) return 'tiem-chung';
  if (pathname.startsWith('/yhct-vltl')) return 'yhct-vltl';
  if (pathname.startsWith('/tien-ich')) return 'tien-ich';
  if (pathname.startsWith('/vien-phi')) return 'thu-ngan';
  if (pathname.startsWith('/cls/sieu-am') || pathname.startsWith('/cls/noi-soi') || pathname.startsWith('/cls/x-quang') || pathname.startsWith('/cls/dien-tim') || pathname.startsWith('/cls/mat-do-xuong') || pathname.startsWith('/cls/danh-muc')) {
    return 'cls';
  }
  return undefined;
}

export function canAccessModule(
  modules: ModuleCode[] | undefined,
  role: StaffRoleCode,
  code: ModuleCode | undefined
): boolean {
  if (!code) return true;
  if (role === 'quan-tri-he-thong') return true;
  const list = modules?.length ? modules : defaultModulesForRole(role);
  return list.includes(code);
}

export function moduleGroups(): { group: string; modules: HisModule[] }[] {
  const map = new Map<string, HisModule[]>();
  for (const m of HIS_MODULES) {
    const list = map.get(m.group) || [];
    list.push(m);
    map.set(m.group, list);
  }
  return [...map.entries()].map(([group, modules]) => ({ group, modules }));
}
