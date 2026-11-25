/**
 * Create/deploy Bot staff-admin with project-admin membership.
 *
 *   node scripts/seed-staff-admin-bot.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { MedplumClient } from '@medplum/core';

const BASE_URL = process.env.MEDPLUM_BASE_URL || 'http://localhost:8103/';
const BOT_SYSTEM = 'https://viethuong.vn/fhir/sid/bot';
const BOT_VALUE = 'staff-admin';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const deployPath = path.join(__dirname, '../bots/staff-admin/staff-admin.deploy.js');

async function login(medplum) {
  const email = process.env.MEDPLUM_EMAIL || 'admin@example.com';
  const password = process.env.MEDPLUM_PASSWORD || 'medplum_admin';
  const result = await medplum.startLogin({ email, password });
  if (!result.code) throw new Error(`Login incomplete: ${JSON.stringify(result)}`);
  await medplum.processCode(result.code);
}

async function main() {
  const code = fs.readFileSync(deployPath, 'utf8');
  const medplum = new MedplumClient({ baseUrl: BASE_URL });
  await login(medplum);

  let bot = await medplum.searchOne('Bot', { identifier: `${BOT_SYSTEM}|${BOT_VALUE}` });
  if (bot?.id) {
    bot = await medplum.updateResource({
      ...bot,
      name: 'VH staff-admin',
      description:
        'His_PhanQuyen / GioiHanPhong_Module / MenuHIS — invite/setRole/setRooms/setModules/setPassword/deactivate',
      runtimeVersion: 'vmcontext',
      code,
    });
    console.log('Updated Bot', bot.id);
  } else {
    bot = await medplum.createResource({
      resourceType: 'Bot',
      name: 'VH staff-admin',
      description:
        'His_PhanQuyen / GioiHanPhong_Module / MenuHIS — invite/setRole/setRooms/setModules/setPassword/deactivate',
      identifier: [{ system: BOT_SYSTEM, value: BOT_VALUE }],
      runtimeVersion: 'vmcontext',
      code,
    });
    console.log('Created Bot', bot.id);
  }

  try {
    await medplum.post(medplum.fhirUrl('Bot', bot.id, '$deploy'), {
      filename: 'staff-admin.deploy.js',
      code,
    });
    console.log('Deployed Bot code');
  } catch (err) {
    console.warn('Deploy warning (code still on Bot resource):', err.message || err);
  }

  // Ensure Bot ProjectMembership is project admin (needed for invite)
  const memberships = await medplum.searchResources('ProjectMembership', {
    profile: `Bot/${bot.id}`,
    _count: 5,
  });
  for (const mem of memberships) {
    if (!mem.admin) {
      await medplum.updateResource({ ...mem, admin: true });
      console.log('Set Bot membership admin=true', mem.id);
    } else {
      console.log('Bot membership already admin', mem.id);
    }
  }
  if (!memberships.length) {
    console.warn(
      'No ProjectMembership for Bot yet — open Medplum app, ensure Bot is in project, then re-run.'
    );
  }

  console.log('\nIdentifier:', `${BOT_SYSTEM}|${BOT_VALUE}`);
  console.log('Done.');
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
