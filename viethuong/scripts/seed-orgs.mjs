/**
 * Seed 4 Organizations, sample Locations, and role AccessPolicies for Việt Hương.
 *
 * Usage:
 *   MEDPLUM_BASE_URL=http://localhost:8103 \
 *   MEDPLUM_CLIENT_ID=... MEDPLUM_CLIENT_SECRET=... \
 *   node scripts/seed-orgs.mjs
 *
 * Or email/password (local super admin):
 *   MEDPLUM_EMAIL=admin@example.com MEDPLUM_PASSWORD=...
 */
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);

let MedplumClient;
try {
  ({ MedplumClient } = await import('@medplum/core'));
} catch {
  try {
    ({ MedplumClient } = require('../../packages/core/dist/cjs/index.js'));
  } catch {
    console.error('Install workspace deps first: npm install (needs @medplum/core).');
    process.exit(1);
  }
}

const BASE_URL = process.env.MEDPLUM_BASE_URL || 'http://localhost:8103/';
const MA_CSKCB_SYSTEM = 'https://viethuong.vn/fhir/sid/ma-cskcb';

const SITES = [
  { code: '75440', name: 'PKĐK Việt Hương CN Tân Phú', city: 'TP. Hồ Chí Minh' },
  { code: '75298', name: 'PKĐK Việt Hương – Định Quán', city: 'Đồng Nai' },
  { code: '75461', name: 'PKĐK Việt Hương Phú Túc', city: 'Đồng Nai' },
  { code: '75466', name: 'PKĐK Việt Hương Vĩnh Cửu', city: 'Đồng Nai' },
];

/** kind: clinic | lab | imaging | pharmacy | cashier — dùng cho lọc WinSoft */
const LOCATION_KINDS = [
  { code: 'clinic-1', name: 'Phòng khám 1', kind: 'clinic' },
  { code: 'clinic-2', name: 'Phòng khám 2', kind: 'clinic' },
  { code: 'clinic-nhi', name: 'Phòng khám Nhi', kind: 'clinic' },
  { code: 'lab', name: 'Phòng xét nghiệm', kind: 'lab' },
  { code: 'imaging', name: 'Phòng CĐHA', kind: 'imaging' },
  { code: 'pharmacy', name: 'Kho / nhà thuốc', kind: 'pharmacy' },
  { code: 'cashier', name: 'Quầy thu ngân', kind: 'cashier' },
];

const LOCATION_KIND_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/location-kind';

const DEVICE_KINDS = [
  { code: 'lab', name: 'Máy xét nghiệm huyết học (stub)' },
  { code: 'imaging', name: 'Máy siêu âm (stub)' },
];

const DEVICE_KIND_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/device-kind';

const ROLES = [
  {
    code: 'tiep-don',
    name: 'Tiếp đón',
    resources: [ 'ChargeItemDefinition', 'ChargeItem',
      'Patient',
      'Coverage',
      'CoverageEligibilityRequest',
      'CoverageEligibilityResponse',
      'Encounter',
      'Appointment',
      'Task',
      'ServiceRequest',
      'Observation',
      'Questionnaire',
      'QuestionnaireResponse',
      'DocumentReference',
      'Binary',
      'Contract',
      'Appointment',
      'Slot',
      'Communication',
      'Basic',
      'Organization',
      'Practitioner',
      'PractitionerRole',
      'Location',
    ],
  },
  {
    code: 'bac-si',
    name: 'Bác sĩ khám',
    resources: [ 'Coverage', 'CoverageEligibilityRequest', 'CoverageEligibilityResponse', 'ChargeItemDefinition', 'Claim', 'ClaimResponse', 'Invoice', 'Account',
      'Patient',
      'Encounter',
      'Condition',
      'Observation',
      'ServiceRequest',
      'MedicationRequest',
      'ChargeItem',
      'AllergyIntolerance',
      'FamilyMemberHistory',
      'ClinicalImpression',
      'Composition',
      'DocumentReference',
      'Binary',
      'AuditEvent',
      'Procedure',
      'CarePlan',
      'Contract',
      'Immunization',
      'AdverseEvent',
      'Appointment',
      'Slot',
      'Communication',
      'Basic',
      'Task',
      'Questionnaire',
      'QuestionnaireResponse',
      'DiagnosticReport',
      'Specimen',
      'Media',
      'Practitioner',
      'PractitionerRole',
      'Organization',
      'Location',
    ],
  },
  {
    code: 'ktv-xn',
    name: 'KTV xét nghiệm',
    resources: [
      'Patient',
      'Encounter',
      'ServiceRequest',
      'Specimen',
      'Observation',
      'DiagnosticReport',
      'Device',
      'Endpoint',
      'Organization',
      'Location',
    ],
  },
  {
    code: 'ktv-cdha',
    name: 'KTV CĐHA',
    resources: [
      'Patient',
      'Encounter',
      'ServiceRequest',
      'ImagingStudy',
      'DiagnosticReport',
      'Media',
      'Binary',
      'Device',
      'Endpoint',
      'Organization',
      'Location',
    ],
  },
  {
    code: 'duoc',
    name: 'Dược',
    resources: [
      'Patient',
      'Medication',
      'MedicationRequest',
      'MedicationDispense',
      'DocumentReference',
      'Binary',
      'AuditEvent',
      'AdverseEvent',
      'Immunization',
      'Organization',
      'Location',
    ],
  },
  {
    code: 'thu-ngan',
    name: 'Thu ngân',
    resources: [ 'Coverage', 'ChargeItemDefinition', 'Claim', 'MedicationRequest', 'ServiceRequest','Patient', 'Encounter', 'ChargeItem', 'Invoice', 'Account', 'Organization', 'Location'],
  },
  {
    code: 'giam-dinh-bhyt',
    name: 'Giám định BHYT',
    resources: [ 'ChargeItemDefinition', 'MedicationRequest', 'ServiceRequest', 'CoverageEligibilityResponse',
      'Patient',
      'Encounter',
      'Coverage',
      'Condition',
      'ChargeItem',
      'Observation',
      'ClinicalImpression',
      'Claim',
      'ClaimResponse',
      'DocumentReference',
      'Binary',
      'Organization',
      'Location',
    ],
  },
  {
    code: 'quan-tri-coso',
    name: 'Quản trị cơ sở',
    // Mọi tài nguyên trong %organization; ghi membership chỉ qua Bot staff-admin
    resources: ['Resource', 'Practitioner', 'PractitionerRole', 'Organization', 'Location'],
  },
];

/** Prefer _compartment matching meta.compartment (includes meta.accounts). */
function orgCriteria(resourceType) {
  return `${resourceType}?_compartment=%organization`;
}

function buildAccessPolicy(role) {
  const resource = role.resources.map((resourceType) => {
    // Shared chart: Patient readable project-wide; site-scoped types use %organization.
    if (resourceType === 'Patient') {
      return { resourceType: 'Patient' };
    }
    // Site staff only see their own Organization / Locations (Q3=A).
    if (resourceType === 'Organization') {
      return {
        resourceType: 'Organization',
        criteria: 'Organization?_id=%organization',
        // QT cơ sở sửa His_ThongTinPK; role khác chỉ đọc
        readonly: role.code !== 'quan-tri-coso',
      };
    }
    if (resourceType === 'Location') {
      return {
        resourceType: 'Location',
        criteria: 'Location?organization=%organization',
        // QT cơ sở CRUD His_DMKhoaphong
        readonly: role.code !== 'quan-tri-coso',
      };
    }
    if (resourceType === 'Device') {
      return {
        resourceType: 'Device',
        criteria: 'Device?organization=%organization',
        readonly: true,
      };
    }
    if (resourceType === 'Endpoint') {
      return {
        resourceType: 'Endpoint',
        criteria: 'Endpoint?organization=%organization',
        readonly: true,
      };
    }
    if (resourceType === 'Practitioner') {
      return { resourceType: 'Practitioner', readonly: true };
    }
    if (resourceType === 'PractitionerRole') {
      return {
        resourceType: 'PractitionerRole',
        criteria: 'PractitionerRole?organization=%organization',
        readonly: true,
      };
    }
    if (resourceType === 'Resource') {
      return {
        resourceType: 'Resource',
        criteria: orgCriteria('Resource'),
      };
    }
    // Binary thường không nằm compartment org — cho phép tạo attachment XML
    if (resourceType === 'Binary') {
      return { resourceType: 'Binary' };
    }
    if (resourceType === 'AuditEvent') {
      return { resourceType: 'AuditEvent' };
    }
    return {
      resourceType,
      criteria: orgCriteria(resourceType),
    };
  });

  // KSK công ty / khách hàng: Organization trong compartment (song song org cơ sở readonly _id)
  if (role.resources.includes('Organization') && role.code !== 'quan-tri-coso') {
    resource.push({
      resourceType: 'Organization',
      criteria: orgCriteria('Organization'),
    });
  }

  // UI helpers: terminology + own AccessPolicy (để HIS đọc tên role VH …)
  resource.push(
    { resourceType: 'StructureDefinition', readonly: true },
    { resourceType: 'ValueSet', readonly: true },
    { resourceType: 'CodeSystem', readonly: true },
    { resourceType: 'AccessPolicy', readonly: true }
  );

  // QT cơ sở / staff: execute Bot staff-admin (không ghi ProjectMembership trực tiếp)
  if (role.code === 'quan-tri-coso' || role.code === 'quan-tri-he-thong') {
    resource.push({ resourceType: 'Bot', readonly: true });
  }

  // Tránh trùng nếu role đã khai báo Practitioner / PractitionerRole
  if (!role.resources.includes('PractitionerRole')) {
    resource.push({ resourceType: 'PractitionerRole', readonly: true });
  }

  return {
    resourceType: 'AccessPolicy',
    name: `VH ${role.code} — ${role.name} (theo cơ sở)`,
    // Server stamps meta.accounts on create from membership %organization (P0-1).
    compartment: { reference: 'Organization/%organization' },
    resource,
  };
}

async function login(medplum) {
  const clientId = process.env.MEDPLUM_CLIENT_ID;
  const clientSecret = process.env.MEDPLUM_CLIENT_SECRET;
  if (clientId && clientSecret) {
    await medplum.startClientLogin(clientId, clientSecret);
    return;
  }
  const email = process.env.MEDPLUM_EMAIL || 'admin@example.com';
  const password = process.env.MEDPLUM_PASSWORD || 'medplum_admin';
  const result = await medplum.startLogin({ email, password });
  if (!result.code) {
    throw new Error(`Login incomplete: ${JSON.stringify(result)}`);
  }
  await medplum.processCode(result.code);
  console.log(`Logged in as ${email}`);
}

async function upsertByIdentifier(medplum, resourceType, system, value, body, searchBy = 'identifier') {
  let existing;
  if (searchBy === 'name') {
    existing = await medplum.searchOne(resourceType, { name: body.name });
  } else {
    existing = await medplum.searchOne(resourceType, `identifier=${system}|${value}`);
  }
  if (existing?.id) {
    return medplum.updateResource({ ...existing, ...body, id: existing.id, resourceType });
  }
  return medplum.createResource({ ...body, resourceType });
}

async function main() {
  const medplum = new MedplumClient({ baseUrl: BASE_URL });
  await login(medplum);

  console.log('Seeding Organizations…');
  const orgs = {};
  for (const site of SITES) {
    const org = await upsertByIdentifier(medplum, 'Organization', MA_CSKCB_SYSTEM, site.code, {
      active: true,
      name: site.name,
      identifier: [{ system: MA_CSKCB_SYSTEM, value: site.code }],
      type: [
        {
          coding: [
            {
              system: 'http://terminology.hl7.org/CodeSystem/organization-type',
              code: 'prov',
              display: 'Healthcare Provider',
            },
          ],
          text: 'Phòng khám đa khoa',
        },
      ],
      address: [{ city: site.city, country: 'VN', use: 'work' }],
    });
    orgs[site.code] = org;
    console.log(`  Organization ${site.code} → ${org.id}`);

    for (const kind of LOCATION_KINDS) {
      const locId = `${site.code}-${kind.code}`;
      await upsertByIdentifier(medplum, 'Location', MA_CSKCB_SYSTEM, locId, {
        status: 'active',
        name: `${kind.name} — ${site.name}`,
        identifier: [{ system: MA_CSKCB_SYSTEM, value: locId }],
        type: [
          {
            coding: [
              {
                system: LOCATION_KIND_SYSTEM,
                code: kind.kind,
                display: kind.name,
              },
            ],
            text: kind.name,
          },
        ],
        managingOrganization: { reference: `Organization/${org.id}`, display: org.name },
        partOf: undefined,
      });
    }
    console.log(`  Locations for ${site.code}: ${LOCATION_KINDS.length}`);

    for (const kind of DEVICE_KINDS) {
      const deviceId = `${site.code}-device-${kind.code}`;
      await upsertByIdentifier(medplum, 'Device', MA_CSKCB_SYSTEM, deviceId, {
        status: 'active',
        distinctIdentifier: deviceId,
        manufacturer: 'VietHuong-Demo',
        deviceName: [{ name: `${kind.name} — ${site.name}`, type: 'user-friendly-name' }],
        type: {
          coding: [{ system: DEVICE_KIND_SYSTEM, code: kind.code, display: kind.name }],
          text: kind.name,
        },
        identifier: [{ system: MA_CSKCB_SYSTEM, value: deviceId }],
        owner: { reference: `Organization/${org.id}`, display: org.name },
        meta: { accounts: [{ reference: `Organization/${org.id}`, display: org.name }] },
      });
    }
    console.log(`  Devices for ${site.code}: ${DEVICE_KINDS.length}`);
  }

  console.log('Seeding AccessPolicies…');
  for (const role of ROLES) {
    const policyBody = buildAccessPolicy(role);
    const policy = await upsertByIdentifier(medplum, 'AccessPolicy', '', role.code, policyBody, 'name');
    console.log(`  AccessPolicy ${role.code} → ${policy.id}`);
  }

  // System admin — full Project (no %organization). Explicit Organization/Location so UI chọn CSKCB luôn được.
  const sysAdminBody = {
    resourceType: 'AccessPolicy',
    name: 'VH quan-tri-he-thong — Quản trị hệ thống',
    resource: [
      { resourceType: 'Organization' },
      { resourceType: 'Location' },
      { resourceType: 'Patient' },
      { resourceType: 'Practitioner' },
      { resourceType: 'PractitionerRole' },
      { resourceType: 'Resource' },
      { resourceType: 'StructureDefinition', readonly: true },
      { resourceType: 'ValueSet', readonly: true },
      { resourceType: 'CodeSystem', readonly: true },
      { resourceType: 'AccessPolicy' },
      { resourceType: 'ProjectMembership' },
      { resourceType: 'UserConfiguration' },
      { resourceType: 'Bot' },
    ],
  };
  const sysAdmin = await upsertByIdentifier(medplum, 'AccessPolicy', '', 'quan-tri-he-thong', sysAdminBody, 'name');
  console.log(`  AccessPolicy quan-tri-he-thong → ${sysAdmin.id}`);

  console.log('\nDone. Bind ProjectMembership.access[] with policy + parameter name "organization" = Organization/{id}.');
  console.log(
    'Example: { policy: { reference: "AccessPolicy/…" }, parameter: [{ name: "organization", valueReference: { reference: "Organization/' +
      orgs['75440'].id +
      '" } }] }'
  );
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
