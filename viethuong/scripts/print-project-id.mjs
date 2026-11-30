/**
 * In ra ID project Medplum của tài khoản admin (dùng cho bootstrap).
 * Chỉ in đúng 1 dòng: PROJECT_ID=<uuid>
 */
import { MedplumClient } from '@medplum/core';

const BASE_URL = process.env.MEDPLUM_BASE_URL || 'http://localhost:8103/';
const email = process.env.MEDPLUM_EMAIL || 'admin@example.com';
const password = process.env.MEDPLUM_PASSWORD || 'medplum_admin';

const medplum = new MedplumClient({ baseUrl: BASE_URL });
const result = await medplum.startLogin({ email, password });
if (!result.code) {
  console.error('Đăng nhập admin không hoàn tất:', JSON.stringify(result).slice(0, 300));
  process.exit(1);
}
await medplum.processCode(result.code);
const id = medplum.getProject()?.id;
if (!id) {
  console.error('Tài khoản admin không có project');
  process.exit(1);
}
console.log(`PROJECT_ID=${id}`);
