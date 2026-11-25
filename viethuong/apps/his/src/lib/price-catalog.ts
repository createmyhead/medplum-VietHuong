/** Danh mục giá DV KCB (thay ChargeItemDefinition khi có seed FHIR). */

export const CATALOG_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/dich-vu-gia';
export const MED_STOCK_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/thuoc-kho';

export type PriceItem = {
  code: string;
  label: string;
  category: 'kham' | 'xn' | 'cdha' | 'thuoc' | 'khac';
  priceVnd: number;
};

export const PRICE_CATALOG: PriceItem[] = [
  { code: 'cong-kham', label: 'Công khám đa khoa', category: 'kham', priceVnd: 50000 },
  { code: 'kham-noi', label: 'Khám nội', category: 'kham', priceVnd: 70000 },
  { code: 'kham-ngoai', label: 'Khám ngoại', category: 'kham', priceVnd: 70000 },
  { code: 'kham-nhi', label: 'Khám nhi', category: 'kham', priceVnd: 70000 },
  { code: 'kham-san', label: 'Khám sản', category: 'kham', priceVnd: 80000 },
  { code: 'kham-tmh', label: 'Khám TMH', category: 'kham', priceVnd: 80000 },
  { code: 'kham-mat', label: 'Khám mắt', category: 'kham', priceVnd: 80000 },
  { code: 'kham-rhm', label: 'Khám RHM', category: 'kham', priceVnd: 80000 },
  { code: 'XN-HUYET-HOC', label: 'Công thức máu', category: 'xn', priceVnd: 150000 },
  { code: 'XN-SINH-HOA', label: 'Sinh hóa máu', category: 'xn', priceVnd: 180000 },
  { code: 'XN-NUOC-TIEU', label: 'Tổng phân tích nước tiểu', category: 'xn', priceVnd: 80000 },
  { code: 'SA-BUNG', label: 'Siêu âm bụng', category: 'cdha', priceVnd: 250000 },
  { code: 'XQ-PHOI', label: 'X-quang phổi', category: 'cdha', priceVnd: 120000 },
  { code: 'ECG', label: 'Điện tim', category: 'cdha', priceVnd: 100000 },
  { code: 'PARACETAMOL-500MG-FAKE', label: 'Paracetamol 500mg', category: 'thuoc', priceVnd: 1200 },
  { code: 'AMOXICILLIN-500MG', label: 'Amoxicillin 500mg', category: 'thuoc', priceVnd: 2500 },
  { code: 'OMEPRAZOLE-20MG', label: 'Omeprazole 20mg', category: 'thuoc', priceVnd: 1800 },
  { code: 'ORS-GOI', label: 'Oresol gói', category: 'thuoc', priceVnd: 3000 },
];

export function priceByCode(code: string | undefined): number | undefined {
  if (!code) return undefined;
  return PRICE_CATALOG.find((p) => p.code === code || p.label === code)?.priceVnd;
}

export function priceByLabel(label: string | undefined): number | undefined {
  if (!label) return undefined;
  const hit = PRICE_CATALOG.find(
    (p) => p.label.toLowerCase() === label.toLowerCase() || label.includes(p.label)
  );
  return hit?.priceVnd;
}

export function priceSelectData(category?: PriceItem['category']): { value: string; label: string }[] {
  return PRICE_CATALOG.filter((p) => !category || p.category === category).map((p) => ({
    value: p.code,
    label: `${p.label} — ${p.priceVnd.toLocaleString('vi-VN')}đ`,
  }));
}

export function medCatalogSelectData(): { value: string; label: string }[] {
  return priceSelectData('thuoc');
}

export function clsCatalogSelectData(category: 'xn' | 'cdha'): { value: string; label: string }[] {
  return priceSelectData(category);
}

export function catalogItem(code: string | undefined): PriceItem | undefined {
  if (!code) return undefined;
  return PRICE_CATALOG.find((p) => p.code === code);
}
