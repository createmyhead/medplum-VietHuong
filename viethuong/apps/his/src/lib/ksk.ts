/**
 * KSK theo Luật KB/CB 2023 Điều 83 + mẫu giấy TT 25/2026/TT-BYT (Phụ lục XXIV).
 * Phiếu đầy đủ (Questionnaire) sẽ bổ sung dần; tiếp đón lưu hình thức + biểu mẫu trên Encounter.
 */

export const KSK_TYPE_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/encounter-type';
export const KSK_HINH_THUC_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/ksk-hinh-thuc';
export const KSK_BIEU_MAU_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/ksk-bieu-mau';
export const KSK_CONTRACT_SYSTEM = 'https://viethuong.vn/fhir/sid/ksk-hop-dong';

/** Điều 83 Luật khám bệnh, chữa bệnh 2023 */
export const KSK_HINH_THUC = [
  { value: 'dinh-ky', label: 'Khám sức khỏe định kỳ' },
  { value: 'phan-loai-hoc-lam', label: 'Phân loại sức khỏe để đi học / đi làm việc' },
  { value: 'hoc-sinh-sinh-vien', label: 'Khám sức khỏe học sinh, sinh viên' },
  { value: 'nghe-nghiep-dac-thu', label: 'Theo yêu cầu nghề nghiệp / công việc đặc thù' },
  { value: 'benh-nghe-nghiep', label: 'Khám phát hiện bệnh nghề nghiệp' },
  { value: 'theo-yeu-cau', label: 'Khám sức khỏe theo yêu cầu' },
  { value: 'khac', label: 'Hình thức khác' },
] as const;

export type KskHinhThuc = (typeof KSK_HINH_THUC)[number]['value'];

/** Phụ lục XXIV Thông tư 25/2026/TT-BYT (+ cổng QĐ 2062 mã 18/19/20 theo tuổi) */
export const KSK_BIEU_MAU = [
  {
    value: '01',
    label: 'Mẫu 01 — Trẻ em dưới 06 tuổi',
    bytGateCode: '18',
    ageMin: 0,
    ageMaxExclusive: 6,
  },
  {
    value: '02',
    label: 'Mẫu 02 — Từ đủ 06 tuổi đến dưới 18 tuổi',
    bytGateCode: '19',
    ageMin: 6,
    ageMaxExclusive: 18,
  },
  {
    value: '03',
    label: 'Mẫu 03 — Từ đủ 18 tuổi trở lên',
    bytGateCode: '20',
    ageMin: 18,
    ageMaxExclusive: 200,
  },
  {
    value: '04',
    label: 'Mẫu 04 — Giấy khám sức khỏe tâm thần',
    bytGateCode: undefined,
    ageMin: 0,
    ageMaxExclusive: 200,
  },
] as const;

export type KskBieuMau = (typeof KSK_BIEU_MAU)[number]['value'];

export function ageFromBirthDate(birthDate?: string, on = new Date()): number | undefined {
  if (!birthDate) return undefined;
  const d = new Date(birthDate);
  if (Number.isNaN(d.getTime())) return undefined;
  let age = on.getFullYear() - d.getFullYear();
  const m = on.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && on.getDate() < d.getDate())) age -= 1;
  return age;
}

/** Gợi ý mẫu 01/02/03 theo tuổi; không tự chọn mẫu 04 (tâm thần). */
export function suggestBieuMau(birthDate?: string): KskBieuMau {
  const age = ageFromBirthDate(birthDate);
  if (age == null) return '03';
  if (age < 6) return '01';
  if (age < 18) return '02';
  return '03';
}

export function labelHinhThuc(code: string): string {
  return KSK_HINH_THUC.find((h) => h.value === code)?.label || code;
}

export function labelBieuMau(code: string): string {
  return KSK_BIEU_MAU.find((b) => b.value === code)?.label || code;
}
