// staff-admin.ts
var MA_CSKCB = "https://viethuong.vn/fhir/sid/ma-cskcb";
var ROLE_SYSTEM = "https://viethuong.vn/fhir/CodeSystem/staff-role";
var BOT_ID_SYSTEM = "https://viethuong.vn/fhir/sid/bot";
var MODULE_PERMISSIONS_URL = "https://viethuong.vn/fhir/StructureDefinition/module-permissions";
var STAFF_ROLES = [
  "tiep-don",
  "bac-si",
  "ktv-xn",
  "ktv-cdha",
  "duoc",
  "thu-ngan",
  "giam-dinh-bhyt",
  "quan-tri-coso"
];
var DEFAULT_MODULES = {
  "tiep-don": ["home", "tiep-don", "hang-doi", "lich-hen", "cskh", "bao-cao", "portal", "doi-mat-khau"],
  "bac-si": [
    "home",
    "hang-doi",
    "kham",
    "cls",
    "lich-hen",
    "lien-thong",
    "mo-rong",
    "portal",
    "doi-mat-khau"
  ],
  "ktv-xn": ["home", "cls", "cls-connect", "portal", "doi-mat-khau"],
  "ktv-cdha": ["home", "cls", "cls-connect", "portal", "doi-mat-khau"],
  duoc: [
    "home",
    "duoc",
    "duoc-kho",
    "duoc-ban-le",
    "bao-cao",
    "lien-thong",
    "mo-rong",
    "portal",
    "doi-mat-khau"
  ],
  "thu-ngan": ["home", "thu-ngan", "bao-cao", "portal", "doi-mat-khau"],
  "giam-dinh-bhyt": ["home", "giam-dinh", "giam-dinh-bao-cao", "bao-cao", "portal", "doi-mat-khau"],
  "quan-tri-coso": [
    "home",
    "tiep-don",
    "hang-doi",
    "kham",
    "cls",
    "cls-connect",
    "duoc",
    "duoc-kho",
    "duoc-ban-le",
    "thu-ngan",
    "giam-dinh",
    "giam-dinh-bao-cao",
    "bao-cao",
    "lien-thong",
    "mo-rong",
    "lich-hen",
    "cskh",
    "portal",
    "phan-quyen",
    "doi-mat-khau",
    "thong-tin-pk",
    "cau-hinh",
    "dm-khoa-phong"
  ]
};
function orgFromMembership(mem) {
  const ids = [];
  for (const a of mem?.access || []) {
    for (const p of a.parameter || []) {
      if (p.name === "organization" && p.valueReference?.reference) {
        ids.push(p.valueReference.reference.replace(/^Organization\//, ""));
      }
    }
  }
  return ids;
}
function roleFromPolicyName(name) {
  if (!name) return void 0;
  const m = /^VH ([^\s—]+) —/.exec(name);
  return m?.[1];
}
function moduleCodesFromRole(pr) {
  if (!pr?.extension?.length) return [];
  const codes = [];
  for (const ext of pr.extension) {
    if (ext.url !== MODULE_PERMISSIONS_URL) continue;
    if (ext.valueCode) codes.push(ext.valueCode);
  }
  return [...new Set(codes)];
}
function buildModuleExtensions(codes) {
  return codes.map((code) => ({ url: MODULE_PERMISSIONS_URL, valueCode: code }));
}
function withModuleExtensions(existing, codes) {
  const kept = (existing || []).filter((e) => e.url !== MODULE_PERMISSIONS_URL);
  return [...kept, ...buildModuleExtensions(codes)];
}
function defaultModulesForRole(roleCode) {
  if (!roleCode) return ["home", "portal", "doi-mat-khau"];
  return DEFAULT_MODULES[roleCode] || ["home", "portal", "doi-mat-khau"];
}
async function loadCaller(medplum, event) {
  const requester = event.requester;
  if (!requester?.reference) {
    return { isSystemAdmin: true, organizationIds: [] };
  }
  const memberships = await medplum.searchResources("ProjectMembership", {
    profile: requester.reference,
    _count: 20
  });
  const mem = memberships[0];
  if (mem?.admin) {
    return { isSystemAdmin: true, organizationIds: [], profileRef: requester.reference };
  }
  const orgIds = orgFromMembership(mem);
  let isSystemAdmin = false;
  for (const a of mem?.access || []) {
    const polId = a.policy?.reference?.split("/")[1];
    if (!polId) continue;
    try {
      const pol = await medplum.readResource("AccessPolicy", polId);
      if (roleFromPolicyName(pol.name) === "quan-tri-he-thong" || (pol.name || "").includes("quan-tri-he-thong")) {
        isSystemAdmin = true;
      }
    } catch {
    }
  }
  return {
    isSystemAdmin,
    organizationIds: orgIds,
    profileRef: requester.reference
  };
}
function assertCanManageOrg(caller, organizationId) {
  if (caller.isSystemAdmin) return;
  if (!caller.organizationIds.includes(organizationId)) {
    throw new Error("QT c\u01A1 s\u1EDF ch\u1EC9 qu\u1EA3n \u0111\u01B0\u1EE3c user thu\u1ED9c c\u01A1 s\u1EDF c\u1EE7a m\xECnh");
  }
}
async function policyByRole(medplum, roleCode) {
  const policies = await medplum.searchResources("AccessPolicy", { name: "VH", _count: 50 });
  const hit = policies.find((p) => roleFromPolicyName(p.name) === roleCode);
  if (!hit?.id) throw new Error(`Kh\xF4ng t\xECm th\u1EA5y AccessPolicy cho vai tr\xF2 ${roleCode}`);
  return hit;
}
async function membershipRole(medplum, mem) {
  for (const a of mem.access || []) {
    const id = a.policy?.reference?.split("/")[1];
    if (!id) continue;
    try {
      const pol = await medplum.readResource("AccessPolicy", id);
      const role = roleFromPolicyName(pol.name);
      if (role) return role;
    } catch {
    }
  }
  if (mem.admin) return "quan-tri-he-thong";
  return void 0;
}
function membershipOrgId(mem) {
  return orgFromMembership(mem)[0];
}
async function findStaffRole(medplum, practitionerRef, organizationId) {
  const roles = await medplum.searchResources("PractitionerRole", {
    practitioner: practitionerRef,
    organization: `Organization/${organizationId}`,
    _count: 5
  });
  return roles[0];
}
async function upsertStaffRole(medplum, opts) {
  let profileRef = opts.profileRef;
  if (!profileRef && opts.membershipId) {
    const mem = await medplum.readResource("ProjectMembership", opts.membershipId);
    profileRef = mem.profile?.reference;
  }
  if (!profileRef?.startsWith("Practitioner/")) {
    throw new Error("Membership thi\u1EBFu Practitioner profile");
  }
  const practitionerId = profileRef.split("/")[1];
  let cskcb = opts.cskcbCode;
  if (!cskcb) {
    const org = await medplum.readResource("Organization", opts.organizationId);
    cskcb = org.identifier?.find((i) => i.system === MA_CSKCB)?.value || opts.organizationId.slice(0, 8);
  }
  const roleId = `${cskcb}-staff-${practitionerId.slice(0, 8)}`;
  const existing = await medplum.searchOne("PractitionerRole", {
    identifier: `${MA_CSKCB}|${roleId}`
  }) || await findStaffRole(medplum, profileRef, opts.organizationId);
  let locationIds = opts.locationIds;
  if (!opts.patchLocations) {
    locationIds = locationIds ?? (existing?.location || []).map((l) => l.reference?.replace(/^Location\//, "")).filter(Boolean);
  } else {
    locationIds = locationIds || [];
  }
  for (const lid of locationIds) {
    const loc = await medplum.readResource("Location", lid);
    const managing = loc.managingOrganization?.reference?.replace(/^Organization\//, "");
    if (managing !== opts.organizationId) {
      throw new Error(`Location ${lid} kh\xF4ng thu\u1ED9c c\u01A1 s\u1EDF`);
    }
  }
  let moduleCodes = opts.moduleCodes;
  if (!opts.patchModules) {
    moduleCodes = moduleCodes ?? moduleCodesFromRole(existing);
  } else {
    moduleCodes = moduleCodes || [];
  }
  const body = {
    resourceType: "PractitionerRole",
    id: existing?.id,
    active: true,
    identifier: [{ system: MA_CSKCB, value: roleId }],
    practitioner: { reference: profileRef },
    organization: { reference: `Organization/${opts.organizationId}` },
    location: locationIds.map((id) => ({ reference: `Location/${id}` })),
    code: [
      {
        coding: [{ system: ROLE_SYSTEM, code: "staff", display: "Nh\xE2n vi\xEAn" }]
      }
    ],
    extension: withModuleExtensions(existing?.extension, moduleCodes)
  };
  const saved = existing?.id ? await medplum.updateResource(body) : await medplum.createResource(body);
  return {
    practitionerRoleId: saved.id,
    locationIds,
    moduleCodes
  };
}
async function listStaff(medplum, organizationId) {
  const all = await medplum.searchResources("ProjectMembership", { _count: 200 });
  const rows = [];
  for (const mem of all) {
    if (mem.admin) continue;
    const orgId = membershipOrgId(mem);
    if (orgId !== organizationId) continue;
    const role = await membershipRole(medplum, mem);
    let email = "";
    let display = mem.profile?.display || mem.profile?.reference || "";
    if (mem.profile?.reference?.startsWith("Practitioner/")) {
      try {
        const prac = await medplum.readResource(
          "Practitioner",
          mem.profile.reference.split("/")[1]
        );
        display = prac.name?.[0]?.text || [prac.name?.[0]?.given?.join(" "), prac.name?.[0]?.family].filter(Boolean).join(" ") || display;
        email = prac.telecom?.find((t) => t.system === "email")?.value || "";
      } catch {
      }
    }
    let locationIds = [];
    let moduleCodes = [];
    if (mem.profile?.reference?.startsWith("Practitioner/")) {
      const pr = await findStaffRole(medplum, mem.profile.reference, organizationId);
      locationIds = (pr?.location || []).map((l) => l.reference?.replace(/^Location\//, "")).filter(Boolean);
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
      moduleCodes
    });
  }
  return { rows };
}
async function inviteStaff(medplum, caller, input) {
  const organizationId = input.organizationId;
  assertCanManageOrg(caller, organizationId);
  const roleCode = input.roleCode;
  if (!roleCode || !STAFF_ROLES.includes(roleCode)) {
    throw new Error("Vai tr\xF2 kh\xF4ng h\u1EE3p l\u1EC7");
  }
  if (roleCode === "quan-tri-coso" && !caller.isSystemAdmin) {
    throw new Error("Ch\u1EC9 QT h\u1EC7 th\u1ED1ng m\u1EDBi g\xE1n \u0111\u01B0\u1EE3c Qu\u1EA3n tr\u1ECB c\u01A1 s\u1EDF");
  }
  if (!input.email?.trim() || !input.firstName?.trim()) {
    throw new Error("C\u1EA7n email v\xE0 h\u1ECD t\xEAn");
  }
  const policy = await policyByRole(medplum, roleCode);
  const projectId = medplum.getProject()?.id;
  if (!projectId) throw new Error("Kh\xF4ng x\xE1c \u0111\u1ECBnh Project");
  const org = await medplum.readResource("Organization", organizationId);
  const membership = await medplum.invite(projectId, {
    resourceType: "Practitioner",
    firstName: input.firstName.trim(),
    lastName: (input.lastName || "").trim() || ".",
    email: input.email.trim(),
    password: input.password || "VietHuong123!",
    sendEmail: false,
    scope: "project",
    upsert: true,
    membership: {
      admin: false,
      access: [
        {
          policy: { reference: `AccessPolicy/${policy.id}` },
          parameter: [
            {
              name: "organization",
              valueReference: {
                reference: `Organization/${organizationId}`,
                display: org.name
              }
            }
          ]
        }
      ]
    }
  });
  if ("resourceType" in membership && membership.resourceType === "OperationOutcome") {
    throw new Error(JSON.stringify(membership));
  }
  const mem = membership;
  const moduleCodes = input.moduleCodes?.length ? input.moduleCodes : defaultModulesForRole(roleCode);
  if (mem.profile?.reference) {
    await upsertStaffRole(medplum, {
      organizationId,
      cskcbCode: input.cskcbCode,
      membershipId: mem.id,
      profileRef: mem.profile.reference,
      locationIds: input.locationIds || [],
      moduleCodes,
      patchLocations: true,
      patchModules: true
    });
  }
  return { membershipId: mem.id, profile: mem.profile, moduleCodes };
}
async function setRole(medplum, caller, input) {
  if (!input.membershipId) throw new Error("Thi\u1EBFu membershipId");
  const mem = await medplum.readResource("ProjectMembership", input.membershipId);
  const orgId = membershipOrgId(mem);
  if (!orgId) throw new Error("Membership kh\xF4ng g\u1EAFn c\u01A1 s\u1EDF");
  assertCanManageOrg(caller, orgId);
  if (orgId !== input.organizationId) {
    throw new Error("Membership kh\xF4ng thu\u1ED9c c\u01A1 s\u1EDF \u0111ang ch\u1ECDn");
  }
  const roleCode = input.roleCode;
  if (!roleCode || !STAFF_ROLES.includes(roleCode)) throw new Error("Vai tr\xF2 kh\xF4ng h\u1EE3p l\u1EC7");
  if (roleCode === "quan-tri-coso" && !caller.isSystemAdmin) {
    throw new Error("Ch\u1EC9 QT h\u1EC7 th\u1ED1ng m\u1EDBi g\xE1n \u0111\u01B0\u1EE3c Qu\u1EA3n tr\u1ECB c\u01A1 s\u1EDF");
  }
  if (mem.admin) throw new Error("Kh\xF4ng s\u1EEDa t\xE0i kho\u1EA3n QT h\u1EC7 th\u1ED1ng (admin) qua m\xE0n n\xE0y");
  const policy = await policyByRole(medplum, roleCode);
  const org = await medplum.readResource("Organization", orgId);
  const updated = await medplum.updateResource({
    ...mem,
    admin: false,
    access: [
      {
        policy: { reference: `AccessPolicy/${policy.id}` },
        parameter: [
          {
            name: "organization",
            valueReference: {
              reference: `Organization/${orgId}`,
              display: org.name
            }
          }
        ]
      }
    ]
  });
  const moduleCodes = input.moduleCodes?.length ? input.moduleCodes : defaultModulesForRole(roleCode);
  await upsertStaffRole(medplum, {
    organizationId: orgId,
    cskcbCode: input.cskcbCode,
    membershipId: updated.id,
    moduleCodes,
    patchModules: true
  });
  return { membershipId: updated.id, roleCode, moduleCodes };
}
async function setPassword(medplum, caller, input) {
  if (!input.membershipId || !input.password?.trim()) {
    throw new Error("Thi\u1EBFu membershipId / password");
  }
  const mem = await medplum.readResource("ProjectMembership", input.membershipId);
  const orgId = membershipOrgId(mem);
  if (!orgId) throw new Error("Membership kh\xF4ng g\u1EAFn c\u01A1 s\u1EDF");
  assertCanManageOrg(caller, orgId);
  if (orgId !== input.organizationId) throw new Error("Sai c\u01A1 s\u1EDF");
  if (mem.admin) throw new Error("Kh\xF4ng \u0111\u1ED5i MK QT h\u1EC7 th\u1ED1ng qua m\xE0n n\xE0y");
  if (!mem.profile?.reference?.startsWith("Practitioner/")) {
    throw new Error("Thi\u1EBFu Practitioner");
  }
  const prac = await medplum.readResource("Practitioner", mem.profile.reference.split("/")[1]);
  const email = prac.telecom?.find((t) => t.system === "email")?.value;
  if (!email) throw new Error("Practitioner kh\xF4ng c\xF3 email \u2014 kh\xF4ng \u0111\u1EB7t l\u1EA1i m\u1EADt kh\u1EA9u");
  const given = prac.name?.[0]?.given?.[0] || "User";
  const family = prac.name?.[0]?.family || ".";
  const projectId = medplum.getProject()?.id;
  if (!projectId) throw new Error("Kh\xF4ng x\xE1c \u0111\u1ECBnh Project");
  const role = await membershipRole(medplum, mem);
  const policy = role ? await policyByRole(medplum, role) : void 0;
  const org = await medplum.readResource("Organization", orgId);
  await medplum.invite(projectId, {
    resourceType: "Practitioner",
    firstName: given,
    lastName: family,
    email,
    password: input.password.trim(),
    sendEmail: false,
    scope: "project",
    upsert: true,
    membership: {
      admin: false,
      access: policy?.id ? [
        {
          policy: { reference: `AccessPolicy/${policy.id}` },
          parameter: [
            {
              name: "organization",
              valueReference: {
                reference: `Organization/${orgId}`,
                display: org.name
              }
            }
          ]
        }
      ] : mem.access
    }
  });
  return { membershipId: mem.id, email, reset: true };
}
async function handler(medplum, event) {
  const input = event.input || {};
  if (!input.action) throw new Error("Thi\u1EBFu action");
  if (!input.organizationId) throw new Error("Thi\u1EBFu organizationId");
  const caller = await loadCaller(medplum, event);
  assertCanManageOrg(caller, input.organizationId);
  switch (input.action) {
    case "list":
      return listStaff(medplum, input.organizationId);
    case "invite":
      return inviteStaff(medplum, caller, input);
    case "setRole":
      return setRole(medplum, caller, input);
    case "setRooms": {
      const mem = input.membershipId ? await medplum.readResource("ProjectMembership", input.membershipId) : void 0;
      if (mem) {
        const orgId = membershipOrgId(mem);
        if (orgId !== input.organizationId) throw new Error("Sai c\u01A1 s\u1EDF");
        if (mem.admin) throw new Error("Kh\xF4ng g\u1EAFn ph\xF2ng cho QT h\u1EC7 th\u1ED1ng");
      }
      return upsertStaffRole(medplum, {
        organizationId: input.organizationId,
        cskcbCode: input.cskcbCode,
        membershipId: input.membershipId,
        locationIds: input.locationIds || [],
        patchLocations: true
      });
    }
    case "setModules": {
      if (!input.membershipId) throw new Error("Thi\u1EBFu membershipId");
      const mem = await medplum.readResource("ProjectMembership", input.membershipId);
      const orgId = membershipOrgId(mem);
      if (orgId !== input.organizationId) throw new Error("Sai c\u01A1 s\u1EDF");
      if (mem.admin) throw new Error("Kh\xF4ng g\xE1n module QT h\u1EC7 th\u1ED1ng");
      return upsertStaffRole(medplum, {
        organizationId: input.organizationId,
        cskcbCode: input.cskcbCode,
        membershipId: input.membershipId,
        moduleCodes: input.moduleCodes || [],
        patchModules: true
      });
    }
    case "setPassword":
      return setPassword(medplum, caller, input);
    case "deactivate": {
      if (!input.membershipId) throw new Error("Thi\u1EBFu membershipId");
      const mem = await medplum.readResource("ProjectMembership", input.membershipId);
      const orgId = membershipOrgId(mem);
      if (!orgId) throw new Error("Membership kh\xF4ng g\u1EAFn c\u01A1 s\u1EDF");
      assertCanManageOrg(caller, orgId);
      if (orgId !== input.organizationId) throw new Error("Sai c\u01A1 s\u1EDF");
      if (mem.admin) throw new Error("Kh\xF4ng t\u1EAFt QT h\u1EC7 th\u1ED1ng qua m\xE0n n\xE0y");
      const updated = await medplum.updateResource({
        ...mem,
        active: input.active === true
      });
      return { membershipId: updated.id, active: updated.active !== false };
    }
    default:
      throw new Error(`Action kh\xF4ng h\u1ED7 tr\u1EE3: ${input.action}`);
  }
}
export {
  BOT_ID_SYSTEM,
  DEFAULT_MODULES,
  MODULE_PERMISSIONS_URL,
  STAFF_ROLES,
  handler
};
