import type { MedplumClient } from '@medplum/core';
import type { AccessPolicy, Extension, PractitionerRole, ProjectMembership, Reference } from '@medplum/fhirtypes';
import {
  MODULE_PERMISSIONS_URL,
  defaultModulesForRole,
  moduleCodesFromRole,
  withModuleExtensions,
  type ModuleCode,
} from './modules';
import type { ActiveSite } from './site';
import type { StaffRoleCode } from './roles';

export const STAFF_ADMIN_BOT_SYSTEM = 'https://viethuong.vn/fhir/sid/bot';
export const STAFF_ADMIN_BOT_VALUE = 'staff-admin';

export const ASSIGNABLE_ROLES: { value: StaffRoleCode; label: string; systemOnly?: boolean }[] = [
  { value: 'tiep-don', label: 'Tiếp đón' },
  { value: 'bac-si', label: 'Bác sĩ khám' },
  { value: 'ktv-xn', label: 'KTV xét nghiệm' },
  { value: 'ktv-cdha', label: 'KTV CĐHA' },
  { value: 'duoc', label: 'Dược' },
  { value: 'thu-ngan', label: 'Thu ngân' },
  { value: 'giam-dinh-bhyt', label: 'Giám định BHYT' },
  { value: 'quan-tri-coso', label: 'Quản trị cơ sở', systemOnly: true },
];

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

export type StaffRow = {
  membershipId?: string;
  active: boolean;
  roleCode?: string;
  profile?: Reference;
  display: string;
  email: string;
  locationIds: string[];
  moduleCodes: string[];
};

function roleFromPolicyName(name?: string): string | undefined {
  if (!name) return undefined;
  const m = /^VH ([^\s—]+) —/.exec(name);
  return m?.[1];
}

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

async function policyByRole(medplum: MedplumClient, roleCode: string): Promise<AccessPolicy> {
  const policies = await medplum.searchResources('AccessPolicy', { name: 'VH', _count: 50 });
  const hit = policies.find((p) => roleFromPolicyName(p.name) === roleCode);
  if (!hit?.id) throw new Error(`Không tìm thấy AccessPolicy cho vai trò ${roleCode}`);
  return hit;
}

const MA = 'https://viethuong.vn/fhir/sid/ma-cskcb';
const ROLE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/staff-role';

async function upsertStaffRole(
  medplum: MedplumClient,
  opts: {
    organizationId: string;
    cskcbCode?: string;
    membershipId?: string;
    locationIds?: string[];
    moduleCodes?: string[];
    patchLocations?: boolean;
    patchModules?: boolean;
  }
): Promise<{ practitionerRoleId?: string; locationIds: string[]; moduleCodes: string[] }> {
  const mem = opts.membershipId
    ? await medplum.readResource('ProjectMembership', opts.membershipId)
    : undefined;
  const profileRef = mem?.profile?.reference;
  if (!profileRef?.startsWith('Practitioner/')) throw new Error('Thiếu Practitioner');
  const practitionerId = profileRef.split('/')[1];

  let cskcb = opts.cskcbCode;
  if (!cskcb) {
    const org = await medplum.readResource('Organization', opts.organizationId);
    cskcb = org.identifier?.find((i) => i.system === MA)?.value || opts.organizationId.slice(0, 8);
  }
  const roleId = `${cskcb}-staff-${practitionerId.slice(0, 8)}`;
  let existing = await medplum.searchOne('PractitionerRole', {
    identifier: `${MA}|${roleId}`,
  });
  if (!existing) {
    const roles = await medplum.searchResources('PractitionerRole', {
      practitioner: profileRef,
      organization: `Organization/${opts.organizationId}`,
      _count: 5,
    });
    existing = roles[0];
  }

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

  let moduleCodes = opts.moduleCodes;
  if (!opts.patchModules) {
    moduleCodes = moduleCodes ?? moduleCodesFromRole(existing) ?? [];
  } else {
    moduleCodes = moduleCodes || [];
  }

  const body: PractitionerRole = {
    resourceType: 'PractitionerRole',
    id: existing?.id,
    active: true,
    identifier: [{ system: MA, value: roleId }],
    practitioner: { reference: profileRef },
    organization: { reference: `Organization/${opts.organizationId}` },
    location: locationIds.map((id) => ({ reference: `Location/${id}` })),
    code: [
      {
        coding: [{ system: ROLE_SYSTEM, code: 'staff', display: 'Nhân viên' }],
      },
    ],
    extension: withModuleExtensions(existing?.extension as Extension[] | undefined, moduleCodes),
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

/** Local path for project-admin (QT hệ thống) when Bot chưa deploy. */
async function runLocalAdmin(
  medplum: MedplumClient,
  input: StaffAdminInput
): Promise<unknown> {
  const organizationId = input.organizationId;

  if (input.action === 'list') {
    const all = await medplum.searchResources('ProjectMembership', { _count: 200 });
    const rows: StaffRow[] = [];
    for (const mem of all) {
      if (mem.admin) continue;
      const orgId = orgFromMembership(mem)[0];
      if (orgId !== organizationId) continue;
      let roleCode: string | undefined;
      for (const a of mem.access || []) {
        const id = a.policy?.reference?.split('/')[1];
        if (!id) continue;
        try {
          const pol = await medplum.readResource('AccessPolicy', id);
          roleCode = roleFromPolicyName(pol.name) || roleCode;
        } catch {
          /* ignore */
        }
      }
      let email = '';
      let display = mem.profile?.display || mem.profile?.reference || '';
      let locationIds: string[] = [];
      let moduleCodes: string[] = [];
      if (mem.profile?.reference?.startsWith('Practitioner/')) {
        const pid = mem.profile.reference.split('/')[1];
        try {
          const prac = await medplum.readResource('Practitioner', pid);
          display =
            prac.name?.[0]?.text ||
            [prac.name?.[0]?.given?.join(' '), prac.name?.[0]?.family].filter(Boolean).join(' ') ||
            display;
          email = prac.telecom?.find((t) => t.system === 'email')?.value || '';
        } catch {
          /* ignore */
        }
        const roles = await medplum.searchResources('PractitionerRole', {
          practitioner: `Practitioner/${pid}`,
          organization: `Organization/${organizationId}`,
          _count: 5,
        });
        locationIds = (roles[0]?.location || [])
          .map((l) => l.reference?.replace(/^Location\//, ''))
          .filter(Boolean) as string[];
        moduleCodes = moduleCodesFromRole(roles[0]) || [];
        if (!moduleCodes.length) moduleCodes = defaultModulesForRole(roleCode);
      }
      rows.push({
        membershipId: mem.id,
        active: mem.active !== false,
        roleCode,
        profile: mem.profile,
        display,
        email,
        locationIds,
        moduleCodes,
      });
    }
    return { rows };
  }

  if (input.action === 'invite') {
    const roleCode = input.roleCode;
    if (!roleCode) throw new Error('Thiếu roleCode');
    const policy = await policyByRole(medplum, roleCode);
    const projectId = medplum.getProject()?.id;
    if (!projectId) throw new Error('Không xác định Project');
    const org = await medplum.readResource('Organization', organizationId);
    const membership = await medplum.invite(projectId, {
      resourceType: 'Practitioner',
      firstName: (input.firstName || '').trim(),
      lastName: (input.lastName || '').trim() || '.',
      email: (input.email || '').trim(),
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
    await upsertStaffRole(medplum, {
      organizationId,
      cskcbCode: input.cskcbCode,
      membershipId: mem.id,
      locationIds: input.locationIds || [],
      moduleCodes,
      patchLocations: true,
      patchModules: true,
    });
    return { membershipId: mem.id, profile: mem.profile, moduleCodes };
  }

  if (input.action === 'setRole') {
    if (!input.membershipId || !input.roleCode) throw new Error('Thiếu membershipId/roleCode');
    const mem = await medplum.readResource('ProjectMembership', input.membershipId);
    if (mem.admin) throw new Error('Không sửa QT hệ thống');
    const orgId = orgFromMembership(mem)[0];
    if (orgId !== organizationId) throw new Error('Sai cơ sở');
    const policy = await policyByRole(medplum, input.roleCode);
    const org = await medplum.readResource('Organization', organizationId);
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
                reference: `Organization/${organizationId}`,
                display: org.name,
              },
            },
          ],
        },
      ],
    });
    const moduleCodes = input.moduleCodes?.length
      ? input.moduleCodes
      : defaultModulesForRole(input.roleCode);
    await upsertStaffRole(medplum, {
      organizationId,
      cskcbCode: input.cskcbCode,
      membershipId: updated.id,
      moduleCodes,
      patchModules: true,
    });
    return { membershipId: updated.id, roleCode: input.roleCode, moduleCodes };
  }

  if (input.action === 'setRooms') {
    if (!input.membershipId) throw new Error('Thiếu membershipId');
    return upsertStaffRole(medplum, {
      organizationId,
      cskcbCode: input.cskcbCode,
      membershipId: input.membershipId,
      locationIds: input.locationIds || [],
      patchLocations: true,
    });
  }

  if (input.action === 'setModules') {
    if (!input.membershipId) throw new Error('Thiếu membershipId');
    return upsertStaffRole(medplum, {
      organizationId,
      cskcbCode: input.cskcbCode,
      membershipId: input.membershipId,
      moduleCodes: input.moduleCodes || [],
      patchModules: true,
    });
  }

  if (input.action === 'setPassword') {
    if (!input.membershipId || !input.password?.trim()) {
      throw new Error('Thiếu membershipId / password');
    }
    const mem = await medplum.readResource('ProjectMembership', input.membershipId);
    if (mem.admin) throw new Error('Không đổi MK QT hệ thống');
    if (!mem.profile?.reference?.startsWith('Practitioner/')) throw new Error('Thiếu Practitioner');
    const prac = await medplum.readResource('Practitioner', mem.profile.reference.split('/')[1]);
    const email = prac.telecom?.find((t) => t.system === 'email')?.value;
    if (!email) throw new Error('Không có email');
    const projectId = medplum.getProject()?.id;
    if (!projectId) throw new Error('Không xác định Project');
    const orgId = orgFromMembership(mem)[0] || organizationId;
    let roleCode: string | undefined;
    for (const a of mem.access || []) {
      const id = a.policy?.reference?.split('/')[1];
      if (!id) continue;
      try {
        const pol = await medplum.readResource('AccessPolicy', id);
        roleCode = roleFromPolicyName(pol.name) || roleCode;
      } catch {
        /* ignore */
      }
    }
    const policy = roleCode ? await policyByRole(medplum, roleCode) : undefined;
    const org = await medplum.readResource('Organization', orgId);
    await medplum.invite(projectId, {
      resourceType: 'Practitioner',
      firstName: prac.name?.[0]?.given?.[0] || 'User',
      lastName: prac.name?.[0]?.family || '.',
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

  if (input.action === 'deactivate') {
    if (!input.membershipId) throw new Error('Thiếu membershipId');
    const mem = await medplum.readResource('ProjectMembership', input.membershipId);
    if (mem.admin) throw new Error('Không tắt QT hệ thống');
    const updated = await medplum.updateResource<ProjectMembership>({
      ...mem,
      active: input.active === true,
    });
    return { membershipId: updated.id, active: updated.active !== false };
  }

  throw new Error(`Action không hỗ trợ: ${input.action}`);
}

/**
 * Prefer Bot (QT cơ sở + QT hệ thống). Fallback local khi caller là project-admin và Bot lỗi.
 */
export async function executeStaffAdmin(
  medplum: MedplumClient,
  site: ActiveSite,
  input: Omit<StaffAdminInput, 'organizationId' | 'cskcbCode'> & {
    organizationId?: string;
  },
  opts?: { isProjectAdmin?: boolean }
): Promise<unknown> {
  const organizationId = input.organizationId || site.organizationId;
  if (!organizationId) throw new Error('Chưa chọn cơ sở');

  const payload: StaffAdminInput = {
    ...input,
    organizationId,
    cskcbCode: site.cskcbCode,
  };

  try {
    return await medplum.executeBot(
      { system: STAFF_ADMIN_BOT_SYSTEM, value: STAFF_ADMIN_BOT_VALUE },
      payload
    );
  } catch (err) {
    if (opts?.isProjectAdmin) {
      return runLocalAdmin(medplum, payload);
    }
    const msg = (err as Error).message || String(err);
    throw new Error(
      `Bot staff-admin lỗi: ${msg}. Chạy npm run seed:staff-admin (hoặc đăng nhập QT hệ thống).`
    );
  }
}

export async function listStaffForSite(
  medplum: MedplumClient,
  site: ActiveSite,
  isProjectAdmin?: boolean
): Promise<StaffRow[]> {
  const result = (await executeStaffAdmin(
    medplum,
    site,
    { action: 'list' },
    { isProjectAdmin }
  )) as { rows?: StaffRow[] };
  return (result.rows || []).map((r) => ({
    ...r,
    moduleCodes: r.moduleCodes || [],
    locationIds: r.locationIds || [],
  }));
}

export { MODULE_PERMISSIONS_URL };
export type { ModuleCode };
