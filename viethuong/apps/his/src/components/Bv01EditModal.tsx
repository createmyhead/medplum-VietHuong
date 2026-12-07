import { Alert, Button, Checkbox, Group, Modal, NumberInput, ScrollArea, Select, Table, Text, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { ChargeItem } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useMemo, useState } from 'react';
import { MA_NHOM_QD130 } from '../lib/bhyt-catalog';
import { chargeEditProblems, chargeEditRow, saveChargeEdits, type ChargeEdit } from '../lib/bhyt-edit';
import { bv01Log, nhatKyTuSua } from '../lib/bhyt-bv01';
import { useActiveSite } from '../hooks/useActiveSite';

const money = (v?: number): string => (v == null ? '' : Math.round(v).toLocaleString('vi-VN'));

/**
 * F4 - Sửa (WinSoft frmConfirmReportBV01): sửa từng dòng chi phí của hồ sơ trước khi lưu BV01.
 * Chỉ sửa ô nào đổi; lưu xong màn kiểm duyệt nạp lại và tính lại BV01.
 */
export function Bv01EditModal(props: {
  opened: boolean;
  charges: ChargeItem[];
  locked?: boolean;
  /** Đợt 9h: ghi nhật ký chỉnh sửa (core /bv01) — hồ sơ đã lưu BV01 bắt buộc lý do */
  logCtx?: { maLk: string; encounterRef: string; patient?: string; trangThaiHs?: string };
  onClose: () => void;
  onSaved: () => void;
}): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [lyDo, setLyDo] = useState('');
  const canLyDo = props.logCtx?.trangThaiHs === 'ready' || props.logCtx?.trangThaiHs === 'submitted';
  const rows = useMemo(
    () => props.charges.filter((c) => c.status !== 'entered-in-error' && c.id).map(chargeEditRow),
    [props.charges]
  );
  const [edits, setEdits] = useState<Record<string, ChargeEdit>>({});
  const [busy, setBusy] = useState(false);

  const set = (id: string, patch: ChargeEdit): void => setEdits((e) => ({ ...e, [id]: { ...e[id], ...patch } }));
  const val = <K extends keyof ChargeEdit>(id: string, k: K, orig: ChargeEdit[K]): ChargeEdit[K] =>
    edits[id] && k in edits[id] ? edits[id][k] : orig;
  const changed = Object.values(edits).filter((e) => Object.keys(e).length).length;
  const problems = Object.entries(edits).flatMap(([id, e]) =>
    chargeEditProblems(e).map((p) => `${rows.find((r) => r.id === id)?.name}: ${p}`)
  );

  const save = async (): Promise<void> => {
    setBusy(true);
    try {
      const log = props.logCtx ? nhatKyTuSua({ ...props.logCtx, lyDo: lyDo.trim() || undefined }, props.charges, edits) : [];
      const n = await saveChargeEdits(medplum, props.charges, edits);
      if (log.length && site?.cskcbCode)
        await bv01Log(site.cskcbCode, log).catch((e: Error) => showNotification({ color: 'orange', message: `Đã sửa nhưng chưa ghi nhật ký: ${e.message}` }));
      setLyDo('');
      showNotification({ color: 'teal', message: `Đã sửa ${n} dòng chi phí` });
      setEdits({});
      props.onSaved();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const nhomData = MA_NHOM_QD130.map((n) => ({ value: n.code, label: `${n.code} · ${n.name}` }));

  return (
    <Modal
      opened={props.opened}
      onClose={() => {
        setEdits({});
        props.onClose();
      }}
      title="F4 - Sửa dòng chi phí BV01"
      size="95%"
    >
      {props.locked ? (
        <Alert color="orange" mb="xs" p="xs">
          Hồ sơ đã gửi giám định — không sửa được. Hủy trạng thái gửi trước khi sửa.
        </Alert>
      ) : (
        <Text size="xs" c="dimmed" mb="xs">
          Sửa trực tiếp chi phí của lượt khám (thu ngân, bảng kê và XML 130 cùng dùng). Hồ sơ đã lưu BV01 cần bấm F3 - Lưu lại
          sau khi sửa.
        </Text>
      )}
      <ScrollArea h="60vh" type="auto">
        <Table striped withTableBorder withColumnBorders fz="xs" style={{ minWidth: 1180 }} stickyHeader>
          <Table.Thead>
            <Table.Tr>
              <Table.Th>Chi phí</Table.Th>
              <Table.Th w={70}>SL</Table.Th>
              <Table.Th w={100}>Đơn giá VP</Table.Th>
              <Table.Th w={100}>Đơn giá BH</Table.Th>
              <Table.Th w={70}>TL TT %</Table.Th>
              <Table.Th w={190}>Nhóm (MA_NHOM)</Table.Th>
              <Table.Th w={130}>Mã BHYT</Table.Th>
              <Table.Th w={70}>Ngoài BH</Table.Th>
              <Table.Th w={95}>Thành tiền</Table.Th>
            </Table.Tr>
          </Table.Thead>
          <Table.Tbody>
            {rows.map((r) => {
              const sl = val(r.id, 'soLuong', r.soLuong) ?? r.soLuong;
              const dg = val(r.id, 'donGiaVp', r.donGiaVp) ?? r.donGiaVp;
              const dirty = !!edits[r.id] && Object.keys(edits[r.id]).length > 0;
              return (
                <Table.Tr key={r.id} bg={dirty ? 'yellow.0' : undefined}>
                  <Table.Td>
                    {r.name}
                    {r.tenBhyt && r.tenBhyt !== r.name ? (
                      <Text size="10px" c="dimmed">
                        BH: {r.tenBhyt}
                      </Text>
                    ) : null}
                  </Table.Td>
                  <Table.Td>
                    <NumberInput size="xs" hideControls min={0} decimalScale={3} value={sl} disabled={props.locked} onChange={(v) => set(r.id, { soLuong: Number(v) })} />
                  </Table.Td>
                  <Table.Td>
                    <NumberInput size="xs" hideControls min={0} thousandSeparator="." decimalSeparator="," value={dg} disabled={props.locked} onChange={(v) => set(r.id, { donGiaVp: Number(v) })} />
                  </Table.Td>
                  <Table.Td>
                    <NumberInput
                      size="xs"
                      hideControls
                      min={0}
                      thousandSeparator="."
                      decimalSeparator=","
                      value={val(r.id, 'priceBhyt', r.priceBhyt) ?? ''}
                      placeholder="= giá VP"
                      disabled={props.locked}
                      onChange={(v) => set(r.id, { priceBhyt: v === '' ? undefined : Number(v) })}
                    />
                  </Table.Td>
                  <Table.Td>
                    <NumberInput size="xs" hideControls min={0} max={100} value={val(r.id, 'tyLeTt', r.tyLeTt) ?? 100} disabled={props.locked} onChange={(v) => set(r.id, { tyLeTt: Number(v) })} />
                  </Table.Td>
                  <Table.Td>
                    <Select
                      size="xs"
                      data={nhomData}
                      value={val(r.id, 'maNhom', r.maNhom) ?? null}
                      searchable
                      disabled={props.locked}
                      onChange={(v) => set(r.id, { maNhom: v || '' })}
                      comboboxProps={{ withinPortal: true }}
                    />
                  </Table.Td>
                  <Table.Td>
                    <TextInput size="xs" value={val(r.id, 'maBhyt', r.maBhyt) ?? ''} disabled={props.locked} onChange={(e) => set(r.id, { maBhyt: e.currentTarget.value })} />
                  </Table.Td>
                  <Table.Td ta="center">
                    <Checkbox size="xs" checked={!!val(r.id, 'nonBhyt', r.nonBhyt)} disabled={props.locked} onChange={(e) => set(r.id, { nonBhyt: e.currentTarget.checked })} />
                  </Table.Td>
                  <Table.Td ta="right">{money(sl * dg)}</Table.Td>
                </Table.Tr>
              );
            })}
          </Table.Tbody>
        </Table>
      </ScrollArea>
      {problems.length ? (
        <Alert color="red" mt="xs" p="xs">
          {problems.join(' · ')}
        </Alert>
      ) : null}
      <Group justify="flex-end" mt="sm">
        <Text size="xs" c="dimmed" mr="auto">
          {changed ? `${changed} dòng đã sửa (tô vàng)` : 'Chưa sửa dòng nào'}
        </Text>
        {canLyDo ? <TextInput size="xs" w={280} placeholder="Lý do sửa (bắt buộc — hồ sơ đã lưu BV01)" value={lyDo} onChange={(e) => setLyDo(e.currentTarget.value)} /> : null}
        <Button variant="default" onClick={props.onClose}>
          Đóng
        </Button>
        <Button onClick={() => void save()} loading={busy} disabled={!changed || problems.length > 0 || props.locked || (canLyDo && !lyDo.trim())}>
          Lưu sửa
        </Button>
      </Group>
    </Modal>
  );
}
