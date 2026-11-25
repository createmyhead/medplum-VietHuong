/**
 * Invite demo staff accounts (one per role) with AccessPolicy + organization.
 *
 * Default password for all: VietHuong123!
 */
import { MedplumClient } from '@medplum/core';

const BASE_URL = process.env.MEDPLUM_BASE_URL || 'http://localhost:8103/';
const MA_CSKCB_SYSTEM = 'https://viethuong.vn/fhir/sid/ma-cskcb';
const ROLE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/staff-role';
const PASSWORD = process.env.DEMO_PASSWORD || 'VietHuong123!';

/** @type {{ email: string, firstName: string, lastName: string, roleCode: string, siteCode: string|null, admin?: boolean }[]} */
const USERS = [
  { email: 'tiepdon.tanphu@viethuong.local', firstName: 'Lan', lastName: 'Tiếp Đón', roleCode: 'tiep-don', siteCode: '75440' },
  { email: 'bacsi.tanphu@viethuong.local', firstName: 'Minh', lastName: 'Bác Sĩ', roleCode: 'bac-si', siteCode: '75440' },
  { email: 'bacsi.dinhquan@viethuong.local', firstName: 'Hùng', lastName: 'Bác Sĩ DQ', roleCode: 'bac-si', siteCode: '75298' },
  /** Tên ngắn WinSoft-style → login `minhtan` tại cơ sở Định Quán */
  { email: 'minhtan@viethuong.local', firstName: 'Minh', lastName: 'Tân', roleCode: 'bac-si', siteCode: '75298' },
  { email: 'ktv.xn@viethuong.local', firstName: 'Hoa', lastName: 'KTV XN', roleCode: 'ktv-xn', siteCode: '75440' },
  { email: 'ktv.cdha@viethuong.local', firstName: 'Tuấn', lastName: 'KTV CĐHA', roleCode: 'ktv-cdha', siteCode: '75440' },
  { email: 'duoc.tanphu@viethuong.local', firstName: 'Mai', lastName: 'Dược', roleCode: 'duoc', siteCode: '75440' },
  { email: 'thungan.tanphu@viethuong.local', firstName: 'An', lastName: 'Thu Ngân', roleCode: 'thu-ngan', siteCode: '75440' },
  { email: 'giamdinh@viethuong.local', firstName: 'Bình', lastName: 'Giám Định', roleCode: 'giam-dinh-bhyt', siteCode: '75440' },
  { email: 'quantri.tanphu@viethuong.local', firstName: 'Cường', lastName: 'QT Cơ Sở', roleCode: 'quan-tri-coso', siteCode: '75440' },
  { email: 'quantri.hethong@viethuong.local', firstName: 'Dũng', lastName: 'QT Hệ Thống', roleCode: 'quan-tri-he-thong', siteCode: null, admin: true },
];

async function login(medplum) {
  const email = process.env.MEDPLUM_EMAIL || 'admin@example.com';
  const password = process.env.MEDPLUM_PASSWORD || 'medplum_admin';
  const result = await medplum.startLogin({ email, password });
  if (!result.code) throw new Error(`Login incomplete: ${JSON.stringify(result)}`);
  await medplum.processCode(result.code);
}

async function main() {
  const medplum = new MedplumClient({ baseUrl: BASE_URL });
  await login(medplum);

  const projectId = medplum.getProject()?.id;
  if (!projectId) throw new Error('No active project on admin session');

  const policies = await medplum.searchResources('AccessPolicy', { name: 'VH', _count: 50 });
  const policyByRole = {};
  for (const p of policies) {
    const m = /^VH ([^\s—]+) —/.exec(p.name || '');
    if (m) policyByRole[m[1]] = p;
  }

  const orgs = await medplum.searchResources('Organization', {
    identifier: `${MA_CSKCB_SYSTEM}|`,
    _count: 20,
  });
  const orgByCode = {};
  for (const o of orgs) {
    const code = o.identifier?.find((id) => id.system === MA_CSKCB_SYSTEM)?.value;
    if (code) orgByCode[code] = o;
  }

  console.log('Project:', projectId);
  console.log('Policies:', Object.keys(policyByRole).join(', ') || '(none — run npm run seed:orgs first)');
  console.log('Orgs:', Object.keys(orgByCode).join(', '));
  console.log('');

  const rows = [];
  for (const u of USERS) {
    const policy = policyByRole[u.roleCode];
    if (!policy) {
      console.error(`Missing AccessPolicy for role ${u.roleCode}`);
      continue;
    }

    /** @type {import('@medplum/fhirtypes').ProjectMembershipAccess[]} */
    const access = [];
    if (u.siteCode) {
      const org = orgByCode[u.siteCode];
      if (!org) {
        console.error(`Missing Organization ${u.siteCode}`);
        continue;
      }
      access.push({
        policy: { reference: `AccessPolicy/${policy.id}` },
        parameter: [
          {
            name: 'organization',
            valueReference: { reference: `Organization/${org.id}`, display: org.name },
          },
        ],
      });
    } else {
      access.push({ policy: { reference: `AccessPolicy/${policy.id}` } });
    }

    const membership = await medplum.invite(projectId, {
      resourceType: 'Practitioner',
      firstName: u.firstName,
      lastName: u.lastName,
      email: u.email,
      password: PASSWORD,
      sendEmail: false,
      scope: 'project',
      upsert: true,
      membership: {
        admin: !!u.admin,
        access,
      },
    });

    const practitionerRef = membership.profile;
    const practitionerId = practitionerRef?.reference?.split('/')[1];

    // PractitionerRole: bác sĩ gắn phòng khám (WinSoft chọn BS tại tiếp đón)
    if (u.roleCode === 'bac-si' && u.siteCode && practitionerId) {
      const org = orgByCode[u.siteCode];
      const clinic = await medplum.searchOne('Location', {
        identifier: `${MA_CSKCB_SYSTEM}|${u.siteCode}-clinic-1`,
      });
      const roleId = `${u.siteCode}-role-bac-si-${practitionerId.slice(0, 8)}`;
      const existing = await medplum.searchOne('PractitionerRole', {
        identifier: `${MA_CSKCB_SYSTEM}|${roleId}`,
      });
      const roleBody = {
        resourceType: 'PractitionerRole',
        active: true,
        practitioner: {
          reference: `Practitioner/${practitionerId}`,
          display: `${u.firstName} ${u.lastName}`,
        },
        organization: { reference: `Organization/${org.id}`, display: org.name },
        code: [
          {
            coding: [{ system: ROLE_SYSTEM, code: 'bac-si', display: 'Bác sĩ khám' }],
            text: 'Bác sĩ khám',
          },
        ],
        location: clinic?.id
          ? [{ reference: `Location/${clinic.id}`, display: clinic.name }]
          : undefined,
        identifier: [{ system: MA_CSKCB_SYSTEM, value: roleId }],
      };
      if (existing?.id) {
        await medplum.updateResource({ ...existing, ...roleBody, id: existing.id });
      } else {
        await medplum.createResource(roleBody);
      }
      console.log(`  + PractitionerRole bac-si @ ${clinic?.name || u.siteCode}`);
    }

    rows.push({
      email: u.email,
      password: PASSWORD,
      role: u.roleCode,
      site: u.siteCode || 'ALL',
      membership: membership.id,
    });
    console.log(`OK ${u.email} → ${u.roleCode} @ ${u.siteCode || 'ALL'} (ProjectMembership/${membership.id})`);
  }

  console.log('\n=== Demo accounts (password for all: ' + PASSWORD + ') ===\n');
  console.table(rows.map(({ email, password, role, site }) => ({ email, password, role, site })));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
