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
};

export const NAV_ITEMS: NavItem[] = [
  { label: 'Trang chủ', path: '/', roles: '*' },
  { label: 'Tiếp đón', path: '/tiep-don', roles: ['tiep-don', 'quan-tri-coso', 'quan-tri-he-thong'] },
  {
    label: 'Hàng đợi khám',
    path: '/hang-doi',
    roles: ['tiep-don', 'bac-si', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'CLS / LIS-CĐHA',
    path: '/cls',
    roles: ['ktv-xn', 'ktv-cdha', 'bac-si', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'Connect máy',
    path: '/cls/connect',
    roles: ['ktv-xn', 'ktv-cdha', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'Cấp thuốc',
    path: '/duoc',
    roles: ['duoc', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'Kho dược',
    path: '/duoc/kho',
    roles: ['duoc', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'Bán lẻ',
    path: '/duoc/ban-le',
    roles: ['duoc', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'Thu ngân',
    path: '/thu-ngan',
    roles: ['thu-ngan', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'Giám định BHYT',
    path: '/giam-dinh',
    roles: ['giam-dinh-bhyt', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'Báo cáo BHYT',
    path: '/giam-dinh/bao-cao',
    roles: ['giam-dinh-bhyt', 'quan-tri-coso', 'quan-tri-he-thong'],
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
  },
  {
    label: 'Liên thông QG',
    path: '/lien-thong',
    roles: ['duoc', 'bac-si', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'Mở rộng',
    path: '/mo-rong',
    roles: ['bac-si', 'duoc', 'tiep-don', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'Lịch hẹn',
    path: '/lich-hen',
    roles: ['tiep-don', 'bac-si', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'CSKH',
    path: '/cskh',
    roles: ['tiep-don', 'quan-tri-coso', 'quan-tri-he-thong'],
  },
  {
    label: 'Portal BN',
    path: '/portal',
    roles: '*',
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

export function canSeeNav(role: StaffRoleCode, item: NavItem): boolean {
  if (item.roles === '*') return true;
  if (role === 'quan-tri-he-thong' || role === 'quan-tri-coso') return true;
  return item.roles.includes(role);
}
