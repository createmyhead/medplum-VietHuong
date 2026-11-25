/** WinSoft Duoc_ToaMau / DMToaMau — mẫu toa kê nhanh (Lớp1 seed). */

export type ToaMauLine = {
  medCode: string;
  medLabel: string;
  dose: string;
  qty: string;
};

export type ToaMau = {
  code: string;
  name: string;
  toaLoai: 'tay-y' | 'dong-y';
  lines: ToaMauLine[];
};

export const TOA_MAU_SEED: ToaMau[] = [
  {
    code: 'VHNT',
    name: 'Viêm họng cấp',
    toaLoai: 'tay-y',
    lines: [
      {
        medCode: 'AMOXICILLIN-500MG',
        medLabel: 'Amoxicillin 500mg',
        dose: 'Uống 1 viên × 2 lần/ngày sau ăn × 5 ngày',
        qty: '10',
      },
      {
        medCode: 'PARACETAMOL-500MG-FAKE',
        medLabel: 'Paracetamol 500mg',
        dose: 'Uống 1 viên khi sốt/đau',
        qty: '10',
      },
    ],
  },
  {
    code: 'DDY-DEMO',
    name: 'Toa đông y demo',
    toaLoai: 'dong-y',
    lines: [
      {
        medCode: 'ORS-GOI',
        medLabel: 'Oresol gói (stand-in vị thuốc)',
        dose: 'Sắc uống ngày 1 thang',
        qty: '7',
      },
    ],
  },
];
