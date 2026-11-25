/**
 * Bot staff-admin — His_PhanQuyen / His_GioiHanPhong_Module / His_MenuHIS (WinSoft §3.2).
 * Runs with project-admin membership. Validates caller is QT cơ sở (same org) or QT hệ thống.
 */
import type { BotEvent, MedplumClient } from '@medplum/core';
import type {
  AccessPolicy,
  Extension,
  PractitionerRole,
  ProjectMembership,
  Reference,
} from '@medplum/fhirtypes';

const MA_CSKCB = 'https://viethuong.vn/fhir/sid/ma-cskcb';
const ROLE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/staff-role';
const BOT_ID_SYSTEM = 'https://viethuong.vn/fhir/sid/bot';
const MODULE_PERMISSIONS_URL =
  'https://viethuong.vn/fhir/StructureDefinition/module-permissions';

const STAFF_ROLES = [
  'tiep-don',
  'bac-si',
  'ktv-xn',
  'ktv-cdha',
  'duoc',
  'thu-ngan',
  'giam-dinh-bhyt',
  'quan-tri-coso',
] as const;

export type StaffRoleCode = (typeof STAFF_ROLES)[number];

/** Default His_MenuHIS modules by role (mirror apps/his/src/lib/modules.ts). */
const DEFAULT_MODULES: Record<string, string[]> = {
  'tiep-don': ['home', 'tiep-don', 'hang-doi', 'lich-hen', 'cskh', 'bao-cao', 'portal', 'doi-mat-khau'],
  'bac-si': [
    'home',
    'hang-doi',
    'kham',
    'cls',
    'lich-hen',
    'lien-thong',
    'mo-rong',
    'portal',
    'doi-mat-khau',
  ],
  'ktv-xn': ['home', 'cls', 'cls-connect', 'portal', 'doi-mat-khau'],
  'ktv-cdha': ['home', 'cls', 'cls-connect', 'portal', 'doi-mat-khau'],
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
  'thu-ngan': ['home', 'thu-ngan', 'bao-cao', 'portal', 'doi-mat-khau'],
  'giam-dinh-bhyt': ['home', 'giam-dinh', 'giam-dinh-bao-cao', 'bao-cao', 'portal', 'doi-mat-khau'],
  'quan-tri-coso': [
    'home',
    'tiep-don',
    'hang-doi',
    'kham',
    'cls',
    'cls-connect',
    'duoc',
    'duoc-kho',
    'duoc-ban-le',
    'thu-ngan',
    'giam-dinh',
    'giam-dinh-bao-cao',
    'bao-cao',
    'lien-thong',
    'mo-rong',
    'lich-hen',
    'cskh',
    'portal',
    'phan-quyen',
    'doi-mat-khau',
    'thong-tin-pk',
    'cau-hinh',
    'winsoft-db',
    'dm-khoa-phong',
  ],
};

export type StaffAdminInput = {
  action: 'list' | 'invite' | 'setRole' | 'setRooms' | 'setModules' | 'setPassword' | 'deactivate';
  organizationId: string;
  cskcbCode?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  password?: string;
  roleCode?: string;
  membershipId?: string;
  locationIds?: string[];
  moduleCodes?: string[];
  active?: boolean;
};

type CallerCtx = {
  isSystemAdmin: boolean;
  organizationIds: string[];
  profileRef?: string;
};

function orgFromMembership(mem: ProjectMembership | undefined): string[] {
  const ids: string[] = [];
  for (const a of mem?.access || []) {
    for (const p of a.parameter || []) {
      if (p.name === 'organization' && p.valueReference?.reference) {
        ids.push(p.valueReference.reference.replace(/^Organization\//, ''));
      }
    }
  }
  return ids;
}

function roleFromPolicyName(name?: string): string | undefined {
  if (!name) return undefined;
  const m = /^VH ([^\s—]+) —/.exec(name);
  return m?.[1];
}

function moduleCodesFromRole(pr: PractitionerRole | undefined): string[] {
  if (!pr?.extension?.length) return [];
  const codes: string[] = [];
  for (const ext of pr.extension) {
    if (ext.url !== MODULE_PERMISSIONS_URL) continue;
    if (ext.valueCode) codes.push(ext.valueCode);
  }
  return [...new Set(codes)];
}

function buildModuleExtensions(codes: string[]): Extension[] {
  return codes.map((code) => ({ url: MODULE_PERMISSIONS_URL, valueCode: code }));
}

function withModuleExtensions(existing: Extension[] | undefined, codes: string[]): Extension[] {
  const kept = (existing || []).filter((e) => e.url !== MODULE_PERMISSIONS_URL);
  return [...kept, ...buildModuleExtensions(codes)];
}

function defaultModulesForRole(roleCode?: string): string[] {
  if (!roleCode) return ['home', 'portal', 'doi-mat-khau'];
  return DEFAULT_MODULES[roleCode] || ['home', 'portal', 'doi-mat-khau'];
}

async function loadCaller(medplum: MedplumClient, event: BotEvent): Promise<CallerCtx> {
  const requester = event.requester as Reference | undefined;
  if (!requester?.reference) {
    return { isSystemAdmin: true, organizationIds: [] };
  }

  const memberships = await medplum.searchResources('ProjectMembership', {
    profile: requester.reference,
    _count: 20,
  });
  const mem = memberships[0];
  if (mem?.admin) {
    return { isSystemAdmin: true, organizationIds: [], profileRef: requester.reference };
  }

  const orgIds = orgFromMembership(mem);
  let isSystemAdmin = false;
  for (const a of mem?.access || []) {
    const polId = a.policy?.reference?.split('/')[1];
    if (!polId) continue;
    try {
      const pol = await medplum.readResource('AccessPolicy', polId);
      if (
        roleFromPolicyName(pol.name) === 'quan-tri-he-thong' ||
        (pol.name || '').includes('quan-tri-he-thong')
      ) {
        isSystemAdmin = true;
      }
    } catch {
      /* ignore */
    }
  }

  return {
    isSystemAdmin,
    organizationIds: orgIds,
    profileRef: requester.reference,
  };
}

function assertCanManageOrg(caller: CallerCtx, organizationId: string): void {
  if (caller.isSystemAdmin) return;
  if (!caller.organizationIds.includes(organizationId)) {
    throw new Error('QT cơ sở chỉ quản được user thuộc cơ sở của mình');
  }
}

async function policyByRole(medplum: MedplumClient, roleCode: string): Promise<AccessPolicy> {
  const policies = await medplum.searchResources('AccessPolicy', { name: 'VH', _count: 50 });
  const hit = policies.find((p) => roleFromPolicyName(p.name) === roleCode);
  if (!hit?.id) throw new Error(`Không tìm thấy AccessPolicy cho vai trò ${roleCode}`);
  return hit;
}

async function membershipRole(
  medplum: MedplumClient,
  mem: ProjectMembership
): Promise<string | undefined> {
  for (const a of mem.access || []) {
    const id = a.policy?.reference?.split('/')[1];
    if (!id) continue;
    try {
      const pol = await medplum.readResource('AccessPolicy', id);
      const role = roleFromPolicyName(pol.name);
      if (role) return role;
    } catch {
      /* ignore */
    }
  }
  if (mem.admin) return 'quan-tri-he-thong';
  return undefined;
}

function membershipOrgId(mem: ProjectMembership): string | undefined {
  return orgFromMembership(mem)[0];
}

async function findStaffRole(
  medplum: MedplumClient,
  practitionerRef: string,
  organizationId: string
): Promise<PractitionerRole | undefined> {
  const roles = await medplum.searchResources('PractitionerRole', {
    practitioner: practitionerRef,
    organization: `Organization/${organizationId}`,
    _count: 5,
  });
  return roles[0];
}

async function upsertStaffRole(
  medplum: MedplumClient,
  opts: {
    organizationId: string;
    cskcbCode?: string;
    membershipId?: string;
    profileRef?: string;
    locationIds?: string[];
    moduleCodes?: string[];
    /** Keep existing locations / modules when undefined */
    patchLocations?: boolean;
    patchModules?: boolean;
  }
): Promise<{ practitionerRoleId?: string; locationIds: string[]; moduleCodes: string[] }> {
  let profileRef = opts.profileRef;
  if (!profileRef && opts.membershipId) {
    const mem = await medplum.readResource('ProjectMembership', opts.membershipId);
    profileRef = mem.profile?.reference;
  }
  if (!profileRef?.startsWith('Practitioner/')) {
    throw new Error('Membership thiếu Practitioner profile');
  }
  const practitionerId = profileRef.split('/')[1];

  let cskcb = opts.cskcbCode;
  if (!cskcb) {
    const org = await medplum.readResource('Organization', opts.organizationId);
    cskcb =
      org.identifier?.find((i) => i.system === MA_CSKCB)?.value || opts.organizationId.slice(0, 8);
  }

  const roleId = `${cskcb}-staff-${practitionerId.slice(0, 8)}`;
  const existing =
    (await medplum.searchOne('PractitionerRole', {
      identifier: `${MA_CSKCB}|${roleId}`,
    })) || (await findStaffRole(medplum, profileRef, opts.organizationId));

  let locationIds = opts.locationIds;
  if (!opts.patchLocations) {
    locationIds =
      locationIds ??
      ((existing?.location || [])
        .map((l) => l.reference?.replace(/^Location\//, ''))
        .filter(Boolean) as string[]);
  } else {
    locationIds = locationIds || [];
  }

  for (const lid of locationIds) {
    const loc = await medplum.readResource('Location', lid);
    const managing = loc.managingOrganization?.reference?.replace(/^Organization\//, '');
    if (managing !== opts.organizationId) {
      throw new Error(`Location ${lid} không thuộc cơ sở`);
    }
  }

  let moduleCodes = opts.moduleCodes;
  if (!opts.patchModules) {
    moduleCodes = moduleCodes ?? moduleCodesFromRole(existing);
  } else {
    moduleCodes = moduleCodes || [];
  }

  const body: PractitionerRole = {
    resourceType: 'PractitionerRole',
    id: existing?.id,
    active: true,
    identifier: [{ system: MA_CSKCB, value: roleId }],
    practitioner: { reference: profileRef },
    organization: { reference: `Organization/${opts.organizationId}` },
    location: locationIds.map((id) => ({ reference: `Location/${id}` })),
    code: [
      {
        coding: [{ system: ROLE_SYSTEM, code: 'staff', display: 'Nhân viên' }],
      },
    ],
    extension: withModuleExtensions(existing?.extension, moduleCodes),
  };

  const saved = existing?.id
    ? await medplum.updateResource(body)
    : await medplum.createResource(body);

  return {
    practitionerRoleId: saved.id,
    locationIds,
    moduleCodes,
  };
}

async function listStaff(medplum: MedplumClient, organizationId: string) {
  const all = await medplum.searchResources('ProjectMembership', { _count: 200 });
  const rows = [];
  for (const mem of all) {
    if (mem.admin) continue;
    const orgId = membershipOrgId(mem);
    if (orgId !== organizationId) continue;
    const role = await membershipRole(medplum, mem);
    let email = '';
    let display = mem.profile?.display || mem.profile?.reference || '';
    if (mem.profile?.reference?.startsWith('Practitioner/')) {
      try {
        const prac = await medplum.readResource(
          'Practitioner',
          mem.profile.reference.split('/')[1]
        );
        display =
          prac.name?.[0]?.text ||
          [prac.name?.[0]?.given?.join(' '), prac.name?.[0]?.family].filter(Boolean).join(' ') ||
          display;
        email = prac.telecom?.find((t) => t.system === 'email')?.value || '';
      } catch {
        /* ignore */
      }
    }
    let locationIds: string[] = [];
    let moduleCodes: string[] = [];
    if (mem.profile?.reference?.startsWith('Practitioner/')) {
      const pr = await findStaffRole(medplum, mem.profile.reference, organizationId);
      locationIds = (pr?.location || [])
        .map((l) => l.reference?.replace(/^Location\//, ''))
        .filter(Boolean) as string[];
      moduleCodes = moduleCodesFromRole(pr);
      if (!moduleCodes.length) moduleCodes = defaultModulesForRole(role);
    }
    rows.push({
      membershipId: mem.id,
      active: mem.active !== false,
      roleCode: role,
      profile: mem.profile,
      display,
      email,
      locationIds,
      moduleCodes,
    });
  }
  return { rows };
}

async function inviteStaff(
  medplum: MedplumClient,
  caller: CallerCtx,
  input: StaffAdminInput
) {
  const organizationId = input.organizationId;
  assertCanManageOrg(caller, organizationId);
  const roleCode = input.roleCode as StaffRoleCode;
  if (!roleCode || !STAFF_ROLES.includes(roleCode)) {
    throw new Error('Vai trò không hợp lệ');
  }
  if (roleCode === 'quan-tri-coso' && !caller.isSystemAdmin) {
    throw new Error('Chỉ QT hệ thống mới gán được Quản trị cơ sở');
  }
  if (!input.email?.trim() || !input.firstName?.trim()) {
    throw new Error('Cần email và họ tên');
  }

  const policy = await policyByRole(medplum, roleCode);
  const projectId = medplum.getProject()?.id;
  if (!projectId) throw new Error('Không xác định Project');

  const org = await medplum.readResource('Organization', organizationId);
  const membership = await medplum.invite(projectId, {
    resourceType: 'Practitioner',
    firstName: input.firstName.trim(),
    lastName: (input.lastName || '').trim() || '.',
    email: input.email.trim(),
    password: input.password || 'VietHuong123!',
    sendEmail: false,
    scope: 'project',
    upsert: true,
    membership: {
      admin: false,
      access: [
        {
          policy: { reference: `AccessPolicy/${policy.id}` },
          parameter: [
            {
              name: 'organization',
              valueReference: {
                reference: `Organization/${organizationId}`,
                display: org.name,
              },
            },
          ],
        },
      ],
    },
  });

  if ('resourceType' in membership && membership.resourceType === 'OperationOutcome') {
    throw new Error(JSON.stringify(membership));
  }

  const mem = membership as ProjectMembership;
  const moduleCodes = input.moduleCodes?.length
    ? input.moduleCodes
    : defaultModulesForRole(roleCode);
  if (mem.profile?.reference) {
    await upsertStaffRole(medplum, {
      organizationId,
      cskcbCode: input.cskcbCode,
      membershipId: mem.id,
      profileRef: mem.profile.reference,
      locationIds: input.locationIds || [],
      moduleCodes,
      patchLocations: true,
      patchModules: true,
    });
  }

  return { membershipId: mem.id, profile: mem.profile, moduleCodes };
}

async function setRole(medplum: MedplumClient, caller: CallerCtx, input: StaffAdminInput) {
  if (!input.membershipId) throw new Error('Thiếu membershipId');
  const mem = await medplum.readResource('ProjectMembership', input.membershipId);
  const orgId = membershipOrgId(mem);
  if (!orgId) throw new Error('Membership không gắn cơ sở');
  assertCanManageOrg(caller, orgId);
  if (orgId !== input.organizationId) {
    throw new Error('Membership không thuộc cơ sở đang chọn');
  }

  const roleCode = input.roleCode as StaffRoleCode;
  if (!roleCode || !STAFF_ROLES.includes(roleCode)) throw new Error('Vai trò không hợp lệ');
  if (roleCode === 'quan-tri-coso' && !caller.isSystemAdmin) {
    throw new Error('Chỉ QT hệ thống mới gán được Quản trị cơ sở');
  }
  if (mem.admin) throw new Error('Không sửa tài khoản QT hệ thống (admin) qua màn này');

  const policy = await policyByRole(medplum, roleCode);
  const org = await medplum.readResource('Organization', orgId);
  const updated = await medplum.updateResource<ProjectMembership>({
    ...mem,
    admin: false,
    access: [
      {
        policy: { reference: `AccessPolicy/${policy.id}` },
        parameter: [
          {
            name: 'organization',
            valueReference: {
              reference: `Organization/${orgId}`,
              display: org.name,
            },
          },
        ],
      },
    ],
  });

  // Apply role default modules unless caller sent an explicit matrix
  const moduleCodes = input.moduleCodes?.length
    ? input.moduleCodes
    : defaultModulesForRole(roleCode);
  await upsertStaffRole(medplum, {
    organizationId: orgId,
    cskcbCode: input.cskcbCode,
    membershipId: updated.id,
    moduleCodes,
    patchModules: true,
  });

  return { membershipId: updated.id, roleCode, moduleCodes };
}

async function setPassword(medplum: MedplumClient, caller: CallerCtx, input: StaffAdminInput) {
  if (!input.membershipId || !input.password?.trim()) {
    throw new Error('Thiếu membershipId / password');
  }
  const mem = await medplum.readResource('ProjectMembership', input.membershipId);
  const orgId = membershipOrgId(mem);
  if (!orgId) throw new Error('Membership không gắn cơ sở');
  assertCanManageOrg(caller, orgId);
  if (orgId !== input.organizationId) throw new Error('Sai cơ sở');
  if (mem.admin) throw new Error('Không đổi MK QT hệ thống qua màn này');
  if (!mem.profile?.reference?.startsWith('Practitioner/')) {
    throw new Error('Thiếu Practitioner');
  }

  const prac = await medplum.readResource('Practitioner', mem.profile.reference.split('/')[1]);
  const email = prac.telecom?.find((t) => t.system === 'email')?.value;
  if (!email) throw new Error('Practitioner không có email — không đặt lại mật khẩu');

  const given = prac.name?.[0]?.given?.[0] || 'User';
  const family = prac.name?.[0]?.family || '.';
  const projectId = medplum.getProject()?.id;
  if (!projectId) throw new Error('Không xác định Project');

  const role = await membershipRole(medplum, mem);
  const policy = role ? await policyByRole(medplum, role) : undefined;
  const org = await medplum.readResource('Organization', orgId);

  await medplum.invite(projectId, {
    resourceType: 'Practitioner',
    firstName: given,
    lastName: family,
    email,
    password: input.password.trim(),
    sendEmail: false,
    scope: 'project',
    upsert: true,
    membership: {
      admin: false,
      access: policy?.id
        ? [
            {
              policy: { reference: `AccessPolicy/${policy.id}` },
              parameter: [
                {
                  name: 'organization',
                  valueReference: {
                    reference: `Organization/${orgId}`,
                    display: org.name,
                  },
                },
              ],
            },
          ]
        : mem.access,
    },
  });

  return { membershipId: mem.id, email, reset: true };
}

export async function handler(medplum: MedplumClient, event: BotEvent): Promise<unknown> {
  const input = (event.input || {}) as StaffAdminInput;
  if (!input.action) throw new Error('Thiếu action');
  if (!input.organizationId) throw new Error('Thiếu organizationId');

  const caller = await loadCaller(medplum, event);
  assertCanManageOrg(caller, input.organizationId);

  switch (input.action) {
    case 'list':
      return listStaff(medplum, input.organizationId);
    case 'invite':
      return inviteStaff(medplum, caller, input);
    case 'setRole':
      return setRole(medplum, caller, input);
    case 'setRooms': {
      const mem = input.membershipId
        ? await medplum.readResource('ProjectMembership', input.membershipId)
        : undefined;
      if (mem) {
        const orgId = membershipOrgId(mem);
        if (orgId !== input.organizationId) throw new Error('Sai cơ sở');
        if (mem.admin) throw new Error('Không gắn phòng cho QT hệ thống');
      }
      return upsertStaffRole(medplum, {
        organizationId: input.organizationId,
        cskcbCode: input.cskcbCode,
        membershipId: input.membershipId,
        locationIds: input.locationIds || [],
        patchLocations: true,
      });
    }
    case 'setModules': {
      if (!input.membershipId) throw new Error('Thiếu membershipId');
      const mem = await medplum.readResource('ProjectMembership', input.membershipId);
      const orgId = membershipOrgId(mem);
      if (orgId !== input.organizationId) throw new Error('Sai cơ sở');
      if (mem.admin) throw new Error('Không gán module QT hệ thống');
      return upsertStaffRole(medplum, {
        organizationId: input.organizationId,
        cskcbCode: input.cskcbCode,
        membershipId: input.membershipId,
        moduleCodes: input.moduleCodes || [],
        patchModules: true,
      });
    }
    case 'setPassword':
      return setPassword(medplum, caller, input);
    case 'deactivate': {
      if (!input.membershipId) throw new Error('Thiếu membershipId');
      const mem = await medplum.readResource('ProjectMembership', input.membershipId);
      const orgId = membershipOrgId(mem);
      if (!orgId) throw new Error('Membership không gắn cơ sở');
      assertCanManageOrg(caller, orgId);
      if (orgId !== input.organizationId) throw new Error('Sai cơ sở');
      if (mem.admin) throw new Error('Không tắt QT hệ thống qua màn này');
      const updated = await medplum.updateResource<ProjectMembership>({
        ...mem,
        active: input.active === true,
      });
      return { membershipId: updated.id, active: updated.active !== false };
    }
    default:
      throw new Error(`Action không hỗ trợ: ${input.action}`);
  }
}

export { BOT_ID_SYSTEM, STAFF_ROLES, MODULE_PERMISSIONS_URL, DEFAULT_MODULES };
