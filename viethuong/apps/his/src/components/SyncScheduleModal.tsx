import {
  Alert,
  Button,
  Checkbox,
  Group,
  Modal,
  NumberInput,
  PasswordInput,
  Radio,
  SegmentedControl,
  Stack,
  Switch,
  Text,
  TextInput,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useEffect, useState } from 'react';
import { syncSchedule, type SyncServer } from '../lib/sync-api';

const WEEKDAYS: { v: number; l: string }[] = [
  { v: 1, l: 'T2' },
  { v: 2, l: 'T3' },
  { v: 3, l: 'T4' },
  { v: 4, l: 'T5' },
  { v: 5, l: 'T6' },
  { v: 6, l: 'T7' },
  { v: 7, l: 'CN' },
];

/** Đặt lịch tự sync cho 1 bản sao (giờ Việt Nam). */
export function SyncScheduleModal(props: {
  server: SyncServer | null;
  onClose: () => void;
  onSaved: () => void;
}): React.JSX.Element {
  const s = props.server;
  const [enabled, setEnabled] = useState(true);
  const [kind, setKind] = useState<'daily' | 'weekly'>('daily');
  const [time, setTime] = useState('23:00');
  const [weekdays, setWeekdays] = useState<number[]>([7]);
  const [rangeKind, setRangeKind] = useState<'lastDays' | 'all'>('lastDays');
  const [days, setDays] = useState<number | string>(2);
  const [mode, setMode] = useState<'merge' | 'replace'>('merge');
  const [tables, setTables] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const sc = s?.schedule;
    setEnabled(sc ? sc.enabled : true);
    setKind(sc?.kind ?? 'daily');
    setTime(sc?.time ?? '23:00');
    setWeekdays(sc?.weekdays?.length ? sc.weekdays : [7]);
    setRangeKind(sc?.range?.kind === 'all' ? 'all' : 'lastDays');
    setDays(sc?.range && sc.range.kind === 'lastDays' ? sc.range.days : 2);
    setMode(sc?.mode ?? 'merge');
    setTables(sc?.tables ?? '');
    setPassword('');
  }, [s]);

  const needsPassword = !!s && !s.hasStoredPassword && !s.hasSiteSavedPassword;

  const save = async (): Promise<void> => {
    if (!s) return;
    setBusy(true);
    try {
      await syncSchedule(s.id, {
        enabled,
        kind,
        time,
        weekdays: kind === 'weekly' ? weekdays : [],
        range: rangeKind === 'all' ? { kind: 'all' } : { kind: 'lastDays', days: Number(days) || 2 },
        mode: rangeKind === 'all' ? 'replace' : mode,
        dbs: s.lastSync?.dbs,
        tables: tables.trim() || undefined,
        password: password || undefined,
      });
      showNotification({ color: 'teal', message: enabled ? 'Đã lưu lịch sync' : 'Đã tắt lịch sync' });
      props.onSaved();
      props.onClose();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal opened={!!s} onClose={props.onClose} title={`Lịch tự sync — ${s?.label ?? ''}`} size="lg">
      <Stack gap="sm">
        <Switch label="Bật lịch tự sync" checked={enabled} onChange={(e) => setEnabled(e.currentTarget.checked)} />
        <Group align="flex-end">
          <SegmentedControl
            value={kind}
            onChange={(v) => setKind(v as 'daily' | 'weekly')}
            data={[
              { value: 'daily', label: 'Hằng ngày' },
              { value: 'weekly', label: 'Theo thứ' },
            ]}
            disabled={!enabled}
          />
          <TextInput type="time" label="Giờ chạy (giờ VN)" value={time} onChange={(e) => setTime(e.currentTarget.value)} disabled={!enabled} w={140} />
        </Group>
        {kind === 'weekly' ? (
          <Group gap="xs">
            {WEEKDAYS.map((d) => (
              <Checkbox
                key={d.v}
                label={d.l}
                checked={weekdays.includes(d.v)}
                disabled={!enabled}
                onChange={(e) => setWeekdays((w) => (e.currentTarget.checked ? [...w, d.v] : w.filter((x) => x !== d.v)))}
              />
            ))}
          </Group>
        ) : null}
        <Radio.Group label="Dữ liệu mỗi lần chạy" value={rangeKind} onChange={(v) => setRangeKind(v as 'lastDays' | 'all')}>
          <Stack gap={4} mt={4}>
            <Group gap="xs" align="center">
              <Radio value="lastDays" label="Các lượt tiếp nhận trong" disabled={!enabled} />
              <NumberInput value={days} onChange={setDays} min={1} max={3650} w={80} size="xs" disabled={!enabled || rangeKind !== 'lastDays'} />
              <Text size="sm">ngày gần nhất</Text>
            </Group>
            <Radio value="all" label="Toàn bộ (chép lại cả bản sao — lâu)" disabled={!enabled} />
          </Stack>
        </Radio.Group>
        {rangeKind === 'lastDays' ? (
          <Radio.Group label="Cách ghi" value={mode} onChange={(v) => setMode(v as 'merge' | 'replace')}>
            <Stack gap={4} mt={4}>
              <Radio value="merge" label="Bổ sung vào bản sao hiện có (khuyên dùng — giữ dữ liệu cũ, cập nhật phần trong khoảng)" disabled={!enabled} />
              <Radio value="replace" label="Thay thế bản sao (chỉ còn dữ liệu trong khoảng)" disabled={!enabled} />
            </Stack>
          </Radio.Group>
        ) : null}
        <TextInput
          label="Chỉ chép bảng khớp (regex, tùy chọn)"
          value={tables}
          onChange={(e) => setTables(e.currentTarget.value)}
          disabled={!enabled}
        />
        {s?.hasSiteSavedPassword ? (
          <Text size="xs" c="dimmed">
            Dùng mật khẩu đã lưu của cơ sở {s.cskcbCode} (cau-hinh-winsoft).
          </Text>
        ) : null}
        <PasswordInput
          label={needsPassword ? 'Mật khẩu SQL server nguồn (bắt buộc để chạy theo lịch)' : 'Đổi mật khẩu đã lưu (để trống = giữ nguyên)'}
          description="Lưu mã hóa trên máy dev này, chỉ dịch vụ sync đọc được."
          value={password}
          onChange={(e) => setPassword(e.currentTarget.value)}
          disabled={!enabled}
        />
        <Alert color="gray" p="xs">
          Lịch chạy khi máy dev đang bật và Docker đang chạy. Nếu máy tắt đúng giờ hẹn, lượt đó chạy bù khi máy bật lại trong vòng 6 giờ.
        </Alert>
        <Group justify="flex-end">
          <Button variant="default" onClick={props.onClose}>
            Đóng
          </Button>
          <Button loading={busy} onClick={() => void save()}>
            Lưu lịch
          </Button>
        </Group>
      </Stack>
    </Modal>
  );
}
