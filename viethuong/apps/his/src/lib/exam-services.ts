/** Danh mục dịch vụ khám — đồng bộ PRICE_CATALOG (category kham). */

import { PRICE_CATALOG, type PriceItem } from './price-catalog';

export const EXAM_SERVICE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/dich-vu-kham';

export type ExamService = {
  code: string;
  label: string;
  price?: number;
};

export const EXAM_SERVICES: ExamService[] = PRICE_CATALOG.filter((p) => p.category === 'kham').map(
  (p: PriceItem) => ({
    code: p.code,
    label: p.label,
    price: p.priceVnd,
  })
);

export function examServiceByCode(code: string | null | undefined): ExamService | undefined {
  if (!code) return undefined;
  return EXAM_SERVICES.find((s) => s.code === code);
}

export function examServiceSelectData(): { value: string; label: string }[] {
  return EXAM_SERVICES.map((s) => ({
    value: s.code,
    label: s.price != null ? `${s.label} (${s.price.toLocaleString('vi-VN')}đ)` : s.label,
  }));
}
