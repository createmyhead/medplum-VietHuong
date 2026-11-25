import { Alert, Button, Group, Select, Stack, Table, Text, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Patient } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useState } from 'react';
import { CCCD_SYSTEM } from '../lib/site';

export type PatientIntakeValues = {
  selectedId?: string;
  fullName: string;
  cccd: string;
  birthDate: string;
  gender: string | null;
  phone: string;
  /** Địa chỉ (QR CCCD / His_CapNhatThongTinBN) */
  address?: string;
};

function patientLabel(p: Patient): string {
  return (
    p.name?.[0]?.text ||
    [p.name?.[0]?.given?.join(' '), p.name?.[0]?.family].filter(Boolean).join(' ') ||
    p.id ||
    ''
  );
}

export function PatientIntakeFields(props: {
  value: PatientIntakeValues;
  onChange: (next: PatientIntakeValues) => void;
}): React.JSX.Element {
  const medplum = useMedplum();
  const { value, onChange } = props;
  const [searchQ, setSearchQ] = useState('');
  const [hits, setHits] = useState<Patient[]>([]);
  const [searching, setSearching] = useState(false);

  const patch = (partial: Partial<PatientIntakeValues>): void => {
    onChange({ ...value, ...partial });
  };

  const applyPatient = (p: Patient): void => {
    onChange({
      selectedId: p.id,
      fullName: patientLabel(p),
      birthDate: p.birthDate || '',
      gender: p.gender || 'unknown',
      phone: p.telecom?.find((t) => t.system === 'phone')?.value || '',
      cccd: p.identifier?.find((id) => id.system === CCCD_SYSTEM)?.value || '',
      address: p.address?.[0]?.text || p.address?.[0]?.line?.join(', ') || '',
    });
    setHits([]);
  };

  const clearSelected = (): void => {
    onChange({
      selectedId: undefined,
      fullName: '',
      cccd: '',
      birthDate: '',
      gender: 'unknown',
      phone: '',
      address: '',
    });
  };

  const onSearch = async (): Promise<void> => {
    const q = searchQ.trim();
    if (!q) {
      showNotification({ color: 'orange', message: 'Nhập tên, CCCD hoặc SĐT để tìm (F2)' });
      return;
    }
    setSearching(true);
    try {
      let list: Patient[] = [];
      if (/^\d{9,12}$/.test(q)) {
        const byId = await medplum.searchResources('Patient', {
          identifier: `${CCCD_SYSTEM}|${q}`,
          _count: 10,
        });
        const byPhone = await medplum.searchResources('Patient', { telecom: q, _count: 10 });
        const map = new Map<string, Patient>();
        for (const p of [...byId, ...byPhone]) {
          if (p.id) map.set(p.id, p);
        }
        list = [...map.values()];
      } else {
        list = await medplum.searchResources('Patient', { name: q, _count: 15 });
      }
      setHits(list);
      if (list.length === 1) applyPatient(list[0]);
      else if (list.length === 0) {
        showNotification({ color: 'gray', message: 'Không thấy BN — có thể tạo mới bên dưới' });
      }
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setSearching(false);
    }
  };

  return (
    <Stack gap="sm">
      <Group align="flex-end" grow>
        <TextInput
          label="Tìm bệnh nhân (F2)"
          placeholder="Họ tên / CCCD / SĐT"
          value={searchQ}
          onChange={(e) => setSearchQ(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === 'F2') {
              e.preventDefault();
              void onSearch();
            }
          }}
        />
        <Button loading={searching} onClick={() => void onSearch()} style={{ flex: '0 0 auto' }}>
          Tìm
        </Button>
        {value.selectedId && (
          <Button variant="default" onClick={clearSelected} style={{ flex: '0 0 auto' }}>
            BN mới
          </Button>
        )}
      </Group>

      {hits.length > 1 && (
        <Table striped highlightOnHover>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Họ tên</Table.Th>
              <Table.Th>NS</Table.Th>
              <Table.Th>CCCD</Table.Th>
              <Table.Th />
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {hits.map((p) => (
              <Table.Tr key={p.id}>
                <Table.Td>{patientLabel(p)}</Table.Td>
                <Table.Td>{p.birthDate || '—'}</Table.Td>
                <Table.Td>
                  {p.identifier?.find((id) => id.system === CCCD_SYSTEM)?.value || '—'}
                </Table.Td>
                <Table.Td>
                  <Button size="xs" variant="light" onClick={() => applyPatient(p)}>
                    Chọn
                  </Button>
                </Table.Td>
              </Table.Tr>
            ))}
          </Table.Tbody>
        </Table>
      )}

      {value.selectedId && (
        <Alert color="blue" title="Đang dùng hồ sơ có sẵn">
          Patient/{value.selectedId}
        </Alert>
      )}

      <TextInput
        label="Họ và tên"
        required
        value={value.fullName}
        onChange={(e) => patch({ fullName: e.currentTarget.value })}
        onKeyDown={(e) => {
          if (e.key === 'F2') {
            e.preventDefault();
            void onSearch();
          }
        }}
      />
      <Group grow>
        <TextInput
          label="CCCD"
          value={value.cccd}
          onChange={(e) => patch({ cccd: e.currentTarget.value })}
        />
        <TextInput
          label="Ngày sinh"
          type="date"
          value={value.birthDate}
          onChange={(e) => patch({ birthDate: e.currentTarget.value })}
        />
      </Group>
      <Group grow>
        <Select
          label="Giới tính"
          data={[
            { value: 'male', label: 'Nam' },
            { value: 'female', label: 'Nữ' },
            { value: 'other', label: 'Khác' },
            { value: 'unknown', label: 'Chưa rõ' },
          ]}
          value={value.gender}
          onChange={(g) => patch({ gender: g })}
        />
        <TextInput
          label="SĐT"
          value={value.phone}
          onChange={(e) => patch({ phone: e.currentTarget.value })}
        />
      </Group>
      <TextInput
        label="Địa chỉ"
        description="His_CapNhatThongTinBN · tự điền từ QR CCCD"
        value={value.address || ''}
        onChange={(e) => patch({ address: e.currentTarget.value })}
      />
    </Stack>
  );
}
