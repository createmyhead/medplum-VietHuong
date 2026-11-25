/**
 * Feature flags — parity README §6.3 / §6.4.
 * Hạng mục vượt WinSoft: giữ code nhưng ẩn cho đến sau parity.
 */
export type FeatureFlag =
  | 'vietqr_payos'
  | 'zalo_zns'
  | 'patient_portal_full'
  | 'metabase_dashboard'
  | 'ohif_full'
  | 'extra_drug_alerts'
  | 'ksk_tt25_2026'
  | 'offline_mode';

const DEFAULTS: Record<FeatureFlag, boolean> = {
  vietqr_payos: false,
  zalo_zns: false,
  patient_portal_full: false,
  metabase_dashboard: false,
  ohif_full: false,
  extra_drug_alerts: false,
  ksk_tt25_2026: false,
  offline_mode: false,
};

const STORAGE_KEY = 'viethuong.featureFlags';

function readOverrides(): Partial<Record<FeatureFlag, boolean>> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Partial<Record<FeatureFlag, boolean>>;
  } catch {
    return {};
  }
}

/** Bật sau parity hoặc khi QT hệ thống mở cờ (dev). */
export function isFeatureEnabled(flag: FeatureFlag): boolean {
  const overrides = readOverrides();
  if (flag in overrides) return !!overrides[flag];
  return DEFAULTS[flag];
}

export function setFeatureFlag(flag: FeatureFlag, enabled: boolean): void {
  const next = { ...readOverrides(), [flag]: enabled };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
}
