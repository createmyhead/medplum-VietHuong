import { Divider, Group, Textarea, TextInput } from '@mantine/core';
import React from 'react';
import type { VitalsInput } from '../lib/vitals';

export type VitalsFormValues = {
  chiefComplaint: string;
  pulse: string;
  temp: string;
  sys: string;
  dia: string;
  rr: string;
  height: string;
  weight: string;
  spo2: string;
};

export const emptyVitalsForm = (): VitalsFormValues => ({
  chiefComplaint: '',
  pulse: '',
  temp: '',
  sys: '',
  dia: '',
  rr: '',
  height: '',
  weight: '',
  spo2: '',
});

function num(s: string): number | undefined {
  const v = Number(String(s).replace(',', '.'));
  return s.trim() && Number.isFinite(v) ? v : undefined;
}

/** Parse form strings → VitalsInput (bỏ trống). */
export function vitalsFromForm(v: VitalsFormValues): VitalsInput {
  return {
    pulse: num(v.pulse),
    temperature: num(v.temp),
    systolic: num(v.sys),
    diastolic: num(v.dia),
    respiratoryRate: num(v.rr),
    heightCm: num(v.height),
    weightKg: num(v.weight),
    spo2: num(v.spo2),
  };
}

export function hasAnyVital(v: VitalsFormValues): boolean {
  return !!(
    v.pulse.trim() ||
    v.temp.trim() ||
    v.sys.trim() ||
    v.dia.trim() ||
    v.rr.trim() ||
    v.height.trim() ||
    v.weight.trim() ||
    v.spo2.trim()
  );
}

type Props = {
  value: VitalsFormValues;
  onChange: (next: VitalsFormValues) => void;
  /** Ẩn ô lý do (KSK đã có lý do riêng). */
  hideChiefComplaint?: boolean;
  chiefComplaintLabel?: string;
};

/** Lý do/triệu chứng + sinh hiệu — dùng ở tiếp đón và phòng khám. */
export function VitalsFields({
  value,
  onChange,
  hideChiefComplaint,
  chiefComplaintLabel = 'Lý do / triệu chứng',
}: Props): React.JSX.Element {
  const set = (patch: Partial<VitalsFormValues>): void => onChange({ ...value, ...patch });

  return (
    <>
      {!hideChiefComplaint && (
        <Textarea
          label={chiefComplaintLabel}
          minRows={2}
          value={value.chiefComplaint}
          onChange={(e) => set({ chiefComplaint: e.currentTarget.value })}
        />
      )}

      <Divider label="Sinh hiệu" labelPosition="left" />
      <Group grow>
        <TextInput
          label="Mạch"
          value={value.pulse}
          onChange={(e) => set({ pulse: e.currentTarget.value })}
        />
        <TextInput
          label="Nhiệt (°C)"
          value={value.temp}
          onChange={(e) => set({ temp: e.currentTarget.value })}
        />
        <TextInput
          label="HA tâm thu"
          value={value.sys}
          onChange={(e) => set({ sys: e.currentTarget.value })}
        />
        <TextInput
          label="HA tâm trương"
          value={value.dia}
          onChange={(e) => set({ dia: e.currentTarget.value })}
        />
      </Group>
      <Group grow>
        <TextInput
          label="Nhịp thở"
          value={value.rr}
          onChange={(e) => set({ rr: e.currentTarget.value })}
        />
        <TextInput
          label="Chiều cao (cm)"
          value={value.height}
          onChange={(e) => set({ height: e.currentTarget.value })}
        />
        <TextInput
          label="Cân nặng (kg)"
          value={value.weight}
          onChange={(e) => set({ weight: e.currentTarget.value })}
        />
        <TextInput
          label="SpO2 (%)"
          value={value.spo2}
          onChange={(e) => set({ spo2: e.currentTarget.value })}
        />
      </Group>
    </>
  );
}
