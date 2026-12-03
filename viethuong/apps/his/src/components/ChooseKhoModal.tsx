import { Alert, Button, Group, Modal, Select, Text } from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { duocKhoChon } from '../lib/legacy-api';
import { saveWorkStation, type WorkStation } from '../lib/work-station';

/**
 * WinSoft frmChonKho — "Chọn Kho BHYT." (khung "Kho xuất thuốc", ô Kho, nút Đồng ý / Thoát).
 * Danh sách: kho theo nhóm (2 = kho BHYT duyệt/cấp toa, 4 = nhà thuốc) ∩ quyền kho của nhân viên.
 * Chỉ 1 kho → tự chọn, không hỏi (như WinSoft).
 */
export function ChooseKhoModal(props: {
  opened: boolean;
  group: string;
  moduleKey: string;
  initial: WorkStation | null;
  onConfirm: (ws: WorkStation) => void;
  onCancel: () => void;
}): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [kho, setKho] = useState<{ code: string; name: string }[]>();
  const [value, setValue] = useState<string | null>(props.initial?.locationId || null);
  const [error, setError] = useState<string>();

  const confirm = (c: string, list: { code: string; name: string }[]): void => {
    const k = list.find((x) => x.code === c);
    if (!k) return;
    const ws: WorkStation = {
      locationId: k.code,
      locationName: k.name,
      performerId: 'kho',
      performerName: '',
      kind: 'pharmacy',
      moduleKey: props.moduleKey,
      cskcbCode: code,
      chosenAt: new Date().toISOString(),
    };
    saveWorkStation(ws);
    props.onConfirm(ws);
  };

  useEffect(() => {
    if (!props.opened || !code) return;
    setError(undefined);
    duocKhoChon(code, props.group)
      .then((r) => {
        if (!r.ok) throw new Error(r.error);
        const list = r.kho || [];
        setKho(list);
        if (list.length === 1 && !props.initial) confirm(list[0].code, list);
        else if (!value && list[0]) setValue(list[0].code);
      })
      .catch((e: Error) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.opened, code, props.group]);

  return (
    <Modal opened={props.opened} onClose={props.onCancel} title="Chọn Kho BHYT." centered size="sm">
      <Text size="sm" fw={600} mb={6}>
        Kho xuất thuốc
      </Text>
      {error ? (
        <Alert color="red" p={6} mb={6}>
          <Text size="xs">{error}</Text>
        </Alert>
      ) : null}
      {kho && !kho.length ? (
        <Alert color="orange" p={6} mb={6}>
          <Text size="xs">Tài khoản chưa được phân quyền kho nào thuộc nhóm này (WinSoft › Nhân viên › Quyền kho).</Text>
        </Alert>
      ) : null}
      <Select
        label="Kho:"
        data={(kho || []).map((k) => ({ value: k.code, label: k.name }))}
        value={value}
        onChange={setValue}
        placeholder={kho ? '' : 'Đang tải...'}
        searchable
      />
      <Group justify="flex-end" mt="md">
        <Button variant="light" color="red" onClick={props.onCancel}>
          Thoát
        </Button>
        <Button
          color="teal"
          onClick={() => {
            if (!value) {
              setError('Chọn kho xuất bán hoặc duyệt đơn thuốc khoa phòng!');
              return;
            }
            confirm(value, kho || []);
          }}
        >
          Đồng ý
        </Button>
      </Group>
    </Modal>
  );
}
