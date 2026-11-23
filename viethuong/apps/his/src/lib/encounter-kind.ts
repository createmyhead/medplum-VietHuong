import type { Encounter, Task } from '@medplum/fhirtypes';
import {
  KSK_BIEU_MAU_SYSTEM,
  KSK_HINH_THUC_SYSTEM,
  KSK_TYPE_SYSTEM,
  labelBieuMau,
  labelHinhThuc,
} from './ksk';
import { STT_CODE_SYSTEM } from './site';

export function isKskEncounter(enc?: Encounter): boolean {
  if (!enc) return false;
  if (enc.meta?.tag?.some((t) => t.system === KSK_TYPE_SYSTEM && t.code === 'KSK')) {
    return true;
  }
  return !!enc.type?.some((t) => t.coding?.some((c) => c.system === KSK_TYPE_SYSTEM && c.code === 'KSK'));
}

export function isKskTask(task?: Task): boolean {
  if (!task) return false;
  if (task.meta?.tag?.some((t) => t.code === 'KSK')) return true;
  return (task.description || '').includes('· KSK');
}

export function taskKind(task: Task): 'KSK' | 'KCB' {
  return isKskTask(task) ? 'KSK' : 'KCB';
}

export function kskBieuMauFromEncounter(enc?: Encounter): string | undefined {
  return (
    enc?.meta?.tag?.find((t) => t.system === KSK_BIEU_MAU_SYSTEM)?.code ||
    enc?.type?.find((t) => t.coding?.some((c) => c.system === KSK_BIEU_MAU_SYSTEM))?.coding?.find(
      (c) => c.system === KSK_BIEU_MAU_SYSTEM
    )?.code
  );
}

export function kskHinhThucFromEncounter(enc?: Encounter): string | undefined {
  return (
    enc?.meta?.tag?.find((t) => t.system === KSK_HINH_THUC_SYSTEM)?.code ||
    enc?.type?.find((t) => t.coding?.some((c) => c.system === KSK_HINH_THUC_SYSTEM))?.coding?.find(
      (c) => c.system === KSK_HINH_THUC_SYSTEM
    )?.code
  );
}

export function kskSummary(enc?: Encounter): string {
  if (!isKskEncounter(enc)) return 'KCB';
  const ht = kskHinhThucFromEncounter(enc);
  const bm = kskBieuMauFromEncounter(enc);
  const parts = ['KSK'];
  if (ht) parts.push(labelHinhThuc(ht));
  if (bm) parts.push(labelBieuMau(bm));
  return parts.join(' · ');
}

export { STT_CODE_SYSTEM };
