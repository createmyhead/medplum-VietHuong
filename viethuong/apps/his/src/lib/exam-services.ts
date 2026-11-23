/** Danh mục dịch vụ khám (stub WinSoft — sau thay ActivityDefinition / ChargeItemDefinition). */

export const EXAM_SERVICE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/dich-vu-kham';

export type ExamService = {
  code: string;
  label: string;
  /** Giá tham khảo VND (stub) */
  price?: number;
};

export const EXAM_SERVICES: ExamService[] = [
  { code: 'cong-kham', label: 'Công khám đa khoa', price: 50000 },
  { code: 'kham-noi', label: 'Khám nội', price: 70000 },
  { code: 'kham-ngoai', label: 'Khám ngoại', price: 70000 },
  { code: 'kham-nhi', label: 'Khám nhi', price: 70000 },
  { code: 'kham-san', label: 'Khám sản', price: 80000 },
  { code: 'kham-tmh', label: 'Khám TMH', price: 80000 },
  { code: 'kham-mat', label: 'Khám mắt', price: 80000 },
  { code: 'kham-rhm', label: 'Khám RHM', price: 80000 },
];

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
