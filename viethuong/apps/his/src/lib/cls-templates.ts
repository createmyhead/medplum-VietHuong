/** His_MauMoTa / Lab_ThongSoXN — mẫu mô tả CĐHA & ống máu (lớp 1). */

/** WinSoft Lab_BoXetNghiem / BoXN / LabPatternAttach */
export const LAB_BO_XN: {
  code: string;
  label: string;
  analytes: { code: string; display: string; unit: string; refLow?: number; refHigh?: number }[];
  vtth?: { code: string; name: string; qty: number }[];
}[] = [
  {
    code: 'HUYET-HOC',
    label: 'Bộ huyết học cơ bản',
    analytes: [
      { code: 'WBC', display: 'Bạch cầu (WBC)', unit: '10^9/L', refLow: 4, refHigh: 10 },
      { code: 'RBC', display: 'Hồng cầu (RBC)', unit: '10^12/L', refLow: 3.8, refHigh: 5.5 },
      { code: 'HGB', display: 'Huyết sắc tố (HGB)', unit: 'g/L', refLow: 120, refHigh: 160 },
    ],
    vtth: [
      { code: 'ONG-EDTA', name: 'Ống EDTA', qty: 1 },
      { code: 'KIM-LAY-MAU', name: 'Kim lấy máu', qty: 1 },
    ],
  },
  {
    code: 'SINH-HOA',
    label: 'Bộ sinh hóa cơ bản',
    analytes: [
      { code: 'GLU', display: 'Glucose', unit: 'mmol/L', refLow: 3.9, refHigh: 6.4 },
      { code: 'URE', display: 'Ure', unit: 'mmol/L', refLow: 2.5, refHigh: 7.5 },
      { code: 'CREA', display: 'Creatinine', unit: 'µmol/L', refLow: 44, refHigh: 104 },
    ],
    vtth: [
      { code: 'ONG-SERUM', name: 'Ống serum', qty: 1 },
      { code: 'HOA-CHAT-GLU', name: 'Hóa chất glucose', qty: 1 },
    ],
  },
];

export const ONG_MAU_OPTIONS = [
  { value: 'edta', label: 'Ống EDTA (tím) — huyết học' },
  { value: 'serum', label: 'Ống serum (đỏ/vàng) — sinh hóa' },
  { value: 'citrate', label: 'Ống citrate (xanh dương) — đông máu' },
  { value: 'urine', label: 'Lọ nước tiểu' },
  { value: 'other', label: 'Khác' },
] as const;

export const MAU_MOTA_CDHA: { modality: string; label: string; text: string }[] = [
  {
    modality: 'us',
    label: 'Siêu âm bụng (Pacs_SieuAmGeneral)',
    text: 'Siêu âm ổ bụng: gan kích thước bình thường, nhu mô đều, không ổ khu trú. Túi mật không sỏi. Tụy, lách bình thường. Hai thận kích thước bình thường, không ứ nước.',
  },
  {
    modality: 'xr',
    label: 'X-quang phổi (Pacs_XQuang)',
    text: 'X-quang ngực thẳng: tim kích thước bình thường. Phổi hai bên sáng đều, không thấy tổn thương thâm nhiễm khu trú. Xương sườn bình thường.',
  },
  {
    modality: 'ecg',
    label: 'Điện tim (Pacs_DienTim_TDCN)',
    text: 'Điện tim 12 chuyển đạo: nhịp xoang, tần số … lần/phút. Trục bình thường. Không ST-T bất thường rõ.',
  },
  {
    modality: 'endo',
    label: 'Nội soi (Pacs_NoiSoiGeneral)',
    text: 'Nội soi: niêm mạc … màu sắc bình thường. Không loét / khối u. Kết luận: …',
  },
  {
    modality: 'mri',
    label: 'MRI (Pacs_MRI)',
    text: 'MRI: … Không thấy tổn thương khu trú bất thường trên các chuỗi xung khảo sát.',
  },
];
