import type { Meta } from '@medplum/fhirtypes';
import type { ActiveSite } from './site';

/**
 * Meta khi tạo tài nguyên nghiệp vụ.
 *
 * Nhân viên theo cơ sở: **không** gửi `meta.accounts` từ trình duyệt —
 * `AccessPolicy.compartment` (Organization/%organization) do server gắn.
 *
 * Quản trị hệ thống (không có %organization): gắn accounts theo CSKCB đang chọn
 * (cần quyền project-admin để server chấp nhận).
 */
export function siteMeta(site: ActiveSite, extra?: Meta): Meta {
  const meta: Meta = {};
  if (extra?.tag?.length) meta.tag = extra.tag;
  if (extra?.security?.length) meta.security = extra.security;
  if (extra?.profile?.length) meta.profile = extra.profile;
  if (extra?.source) meta.source = extra.source;

  if (site.isSystemWide && site.organizationRef?.reference) {
    meta.accounts = [site.organizationRef];
  }
  return meta;
}

/** Giữ accounts đã có trên resource khi update; không ghi đè từ client. */
export function keepAccountsMeta(existing: Meta | undefined, patch?: Meta): Meta {
  return {
    ...existing,
    ...patch,
    accounts: existing?.accounts,
    tag: patch?.tag ?? existing?.tag,
    security: patch?.security ?? existing?.security,
  };
}
