import type { AccessPolicy, ProjectMembership } from '@medplum/fhirtypes';

export type StaffRoleCode =
  | 'tiep-don'
  | 'bac-si'
  | 'ktv-xn'
  | 'ktv-cdha'
  | 'duoc'
  | 'thu-ngan'
  | 'giam-dinh-bhyt'
  | 'quan-tri-coso'
  | 'quan-tri-he-thong'
  | 'unknown';

export type NavItem = {
  label: string;
  path: string;
  roles: StaffRoleCode[] | '*';
  /** His_MenuHIS module code — ưu tiên hơn roles khi user có ma trận module */
  module?: string;
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Trang chủ', path: '/', roles: '*', module: 'home' },
  {
    label: 'Tiếp đón',
    path: '/tiep-don',
    roles: ['tiep-don', 'bac-si', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'tiep-don',
  },
  {
    label: 'Hàng đợi khám',
    path: '/hang-doi',
    roles: ['tiep-don', 'bac-si', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'hang-doi',
  },
  {
    label: 'Tra cứu HSBA',
    path: '/hsba',
    roles: ['tiep-don', 'bac-si', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'hsba',
  },
  {
    label: 'TK lượt khám',
    path: '/bao-cao/luot-kham',
    roles: ['tiep-don', 'bac-si', 'thu-ngan', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'tk-kham',
  },
  {
    label: 'CLS / LIS-CĐHA',
    path: '/cls',
    roles: ['ktv-xn', 'ktv-cdha', 'bac-si', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'cls',
  },
  {
    label: 'Connect máy',
    path: '/cls/connect',
    roles: ['ktv-xn', 'ktv-cdha', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'cls-connect',
  },
  {
    label: 'Cấp thuốc',
    path: '/duoc',
    roles: ['duoc', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'duoc',
  },
  {
    label: 'Kho dược',
    path: '/duoc/kho',
    roles: ['duoc', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'duoc-kho',
  },
  {
    label: 'Bán lẻ',
    path: '/duoc/ban-le',
    roles: ['duoc', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'duoc-ban-le',
  },
  {
    label: 'Thu ngân',
    path: '/thu-ngan',
    roles: ['thu-ngan', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'thu-ngan',
  },
  {
    label: 'Giám định BHYT',
    path: '/giam-dinh',
    roles: ['giam-dinh-bhyt', 'bac-si', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'giam-dinh',
  },
  {
    label: 'Báo cáo BHYT',
    path: '/giam-dinh/bao-cao',
    roles: ['giam-dinh-bhyt', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'giam-dinh-bao-cao',
  },
  {
    label: 'Báo cáo',
    path: '/bao-cao',
    roles: [
      'thu-ngan',
      'duoc',
      'giam-dinh-bhyt',
      'tiep-don',
      'quan-tri-coso',
      'quan-tri-he-thong',
    ],
    module: 'bao-cao',
  },
  {
    label: 'Liên thông QG',
    path: '/lien-thong',
    roles: ['duoc', 'bac-si', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'lien-thong',
  },
  {
    label: 'Mở rộng',
    path: '/mo-rong',
    roles: ['bac-si', 'duoc', 'tiep-don', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'mo-rong',
  },
  {
    label: 'Lịch hẹn',
    path: '/lich-hen',
    roles: ['tiep-don', 'bac-si', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'lich-hen',
  },
  {
    label: 'CSKH',
    path: '/cskh',
    roles: ['tiep-don', 'quan-tri-coso', 'quan-tri-he-thong'],
    module: 'cskh',
  },
  {
    label: 'Portal BN',
    path: '/portal',
    roles: '*',
    module: 'portal',
  },
  {
    label: 'Phân quyền',
    path: '/phan-quyen',
    roles: ['quan-tri-coso', 'quan-tri-he-thong'],
    module: 'phan-quyen',
  },
  {
    label: 'Đổi mật khẩu',
    path: '/doi-mat-khau',
    roles: '*',
    module: 'doi-mat-khau',
  },
  {
    label: 'Thông tin PK',
    path: '/cau-hinh/thong-tin-pk',
    roles: ['quan-tri-coso', 'quan-tri-he-thong'],
    module: 'thong-tin-pk',
  },
  {
    label: 'Cấu hình HT',
    path: '/cau-hinh/he-thong',
    roles: ['quan-tri-coso', 'quan-tri-he-thong'],
    module: 'cau-hinh',
  },
  {
    label: 'Thiết lập kết nối DB',
    path: '/cau-hinh/ket-noi-db',
    roles: ['quan-tri-coso', 'quan-tri-he-thong'],
    module: 'winsoft-db',
  },
  {
    label: 'DB WinSoft',
    path: '/cau-hinh/winsoft-db',
    roles: ['quan-tri-coso', 'quan-tri-he-thong'],
    module: 'winsoft-db',
  },
  {
    label: 'DM dùng chung',
    path: '/danh-muc',
    roles: ['quan-tri-coso', 'quan-tri-he-thong'],
    module: 'dm-chung',
  },
  {
    label: 'DM Khoa phòng',
    path: '/danh-muc/khoa-phong',
    roles: ['quan-tri-coso', 'quan-tri-he-thong'],
    module: 'dm-khoa-phong',
  },
  {
    label: 'Parity còn lại',
    path: '/parity',
    roles: ['quan-tri-coso', 'quan-tri-he-thong'],
    module: 'parity',
  },
];

export function roleFromPolicyName(name?: string): StaffRoleCode {
  if (!name) return 'unknown';
  const m = /^VH ([^\s—]+) —/.exec(name);
  if (!m) {
    if (name.includes('quan-tri-he-thong')) return 'quan-tri-he-thong';
    return 'unknown';
  }
  return m[1] as StaffRoleCode;
}

export function roleFromMembership(
  membership: ProjectMembership | undefined,
  policies: AccessPolicy[]
): StaffRoleCode {
  if (membership?.admin) return 'quan-tri-he-thong';
  const refs = [
    membership?.accessPolicy?.reference,
    ...(membership?.access || []).map((a) => a.policy?.reference),
  ].filter(Boolean) as string[];

  for (const ref of refs) {
    const id = ref.split('/')[1];
    const policy = policies.find((p) => p.id === id);
    const role = roleFromPolicyName(policy?.name);
    if (role !== 'unknown') return role;
  }
  return 'unknown';
}

/**
 * Menu His_MenuHIS: nếu có ma trận module trên PractitionerRole thì dùng module;
 * không thì fallback theo vai trò (QT hệ thống luôn thấy hết).
 */
export function canSeeNav(
  role: StaffRoleCode,
  item: NavItem,
  modules?: string[] | null
): boolean {
  if (role === 'quan-tri-he-thong') return true;
  if (modules && modules.length > 0 && item.module) {
    return modules.includes(item.module);
  }
  if (item.roles === '*') return true;
  if (role === 'quan-tri-coso') return true;
  return item.roles.includes(role);
}
