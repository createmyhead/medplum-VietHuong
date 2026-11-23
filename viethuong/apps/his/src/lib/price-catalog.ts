/** Bảng giá stub (WinSoft VP_DMGia) — sau thay ChargeItemDefinition FHIR. */

export type PriceItem = {
  code: string;
  label: string;
  category: 'kham' | 'xn' | 'cdha' | 'thuoc' | 'khac';
  priceVnd: number;
};

export const PRICE_CATALOG: PriceItem[] = [
  { code: 'cong-kham', label: 'Công khám đa khoa', category: 'kham', priceVnd: 50000 },
  { code: 'kham-noi', label: 'Khám nội', category: 'kham', priceVnd: 70000 },
  { code: 'XN-HUYET-HOC', label: 'Công thức máu', category: 'xn', priceVnd: 150000 },
  { code: 'XN-SINH-HOA', label: 'Sinh hóa máu', category: 'xn', priceVnd: 180000 },
  { code: 'SA-BUNG', label: 'Siêu âm bụng', category: 'cdha', priceVnd: 250000 },
  { code: 'XQ-PHOI', label: 'X-quang phổi', category: 'cdha', priceVnd: 120000 },
  { code: 'PARACETAMOL-500MG-FAKE', label: 'Paracetamol 500mg', category: 'thuoc', priceVnd: 1200 },
  { code: 'AMOXICILLIN-500MG', label: 'Amoxicillin 500mg', category: 'thuoc', priceVnd: 2500 },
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
