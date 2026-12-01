/**
 * Giá DV KCB. Ưu tiên danh mục của cơ sở (ChargeItemDefinition, nhập từ WinSoft ở Danh mục BHYT);
 * PRICE_CATALOG bên dưới chỉ là dữ liệu mẫu khi cơ sở chưa có danh mục.
 */
import { activeCatalogItem, activeCatalogItems, type BhytCatalogItem } from './bhyt-catalog';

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
  const it = activeCatalogItem(code);
  if (it) return it.priceVp ?? it.priceBhyt;
  return PRICE_CATALOG.find((p) => p.code === code || p.label === code)?.priceVnd;
}

export function priceByLabel(label: string | undefined): number | undefined {
  if (!label) return undefined;
  const it = activeCatalogItems().find((x) => x.name.toLowerCase() === label.toLowerCase());
  if (it) return it.priceVp ?? it.priceBhyt;
  const hit = PRICE_CATALOG.find(
    (p) => p.label.toLowerCase() === label.toLowerCase() || label.includes(p.label)
  );
  return hit?.priceVnd;
}

const KIND_OF: Record<PriceItem['category'], BhytCatalogItem['kind'][]> = {
  kham: ['kham'],
  xn: ['dvkt'],
  cdha: ['dvkt'],
  thuoc: ['thuoc'],
  khac: ['dvkt', 'vtyt'],
};
/** MA_NHOM QĐ 130 dùng để tách XN (1) / CĐHA + TDCN (2, 3) trong danh mục cơ sở */
const NHOM_OF: Partial<Record<PriceItem['category'], string[]>> = { xn: ['1'], cdha: ['2', '3'] };

export function priceSelectData(category?: PriceItem['category']): { value: string; label: string }[] {
  const site = activeCatalogItems().filter(
    (x) =>
      x.active &&
      (!category || (KIND_OF[category].includes(x.kind) && (!NHOM_OF[category] || NHOM_OF[category]!.includes(x.maNhom || ''))))
  );
  if (site.length) {
    return site.map((x) => ({
      value: x.code,
      label: `${x.name}${x.priceVp != null ? ` — ${x.priceVp.toLocaleString('vi-VN')}đ` : ''}${x.maBhyt ? '' : ' (chưa có mã BHYT)'}`,
    }));
  }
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
  const site = activeCatalogItem(code);
  if (site) {
    const category: PriceItem['category'] =
      site.kind === 'kham' ? 'kham' : site.kind === 'thuoc' ? 'thuoc' : site.maNhom === '1' ? 'xn' : ['2', '3'].includes(site.maNhom || '') ? 'cdha' : 'khac';
    return { code: site.code, label: site.name, category, priceVnd: site.priceVp ?? site.priceBhyt ?? 0 } as PriceItem;
  }
  return PRICE_CATALOG.find((p) => p.code === code);
}
