import { Alert, Badge, Box, Code, Group, Modal, ScrollArea, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useEffect, useMemo, useState } from 'react';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { kskLtList, kskLtPush, kskLtStatus, type KskLtRow, type KskLtStatus } from '../lib/legacy-api';

/**
 * Tiện ích › Liên thông KSK (BYT): dữ liệu khám sức khỏe định kỳ (WinSoft, chỉ đọc) → Trục dữ liệu sức khỏe Bộ Y tế
 * theo QĐ 1551/QĐ-BYT sửa đổi bởi QĐ 2062/QĐ-BYT — tạo lập Sổ sức khỏe điện tử trên VNeID.
 * Mặc định chạy thử: dựng + ký bản tin để xem; chỉ gửi thật khi gateway bật và người dùng xác nhận.
 */
type Row = {
  id: string;
  chon: React.ReactNode;
  hoTen: string;
  ngaySinh: string;
  ngayKham: string;
  nhom: string;
  pl: string;
  cls: number;
  bs: string;
  tt: React.ReactNode;
};
const pad = (n: number): string => String(n).padStart(2, '0');
const iso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const d12 = (v: string): string => (v.length >= 8 ? `${v.slice(6, 8)}/${v.slice(4, 6)}/${v.slice(0, 4)}` : v);
const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const NHOM: Record<string, string> = { A: '< 6 tuổi', B: '6 – < 18', C: '≥ 18' };
const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V'];

type PushResult = Awaited<ReturnType<typeof kskLtPush>>;

export function KskLienThongPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [from, setFrom] = useState(iso(new Date(Date.now() - 6 * 86400000)));
  const [to, setTo] = useState(iso(new Date()));
  const [rows, setRows] = useState<KskLtRow[]>();
  const [warnings, setWarnings] = useState<string[]>([]);
  const [status, setStatus] = useState<KskLtStatus>();
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string>();
  const [result, setResult] = useState<PushResult>();
  const [filter, setFilter] = useState<'all' | 'ready' | 'missing' | 'sent'>('all');

  useEffect(() => {
    if (!code) return;
    kskLtStatus(code)
      .then(setStatus)
      .catch(() => setStatus(undefined));
  }, [code]);

  const load = async (): Promise<void> => {
    if (!code) return;
    setBusy('Đang đọc dữ liệu KSK...');
    try {
      const r = await kskLtList(code, from, to);
      if (!r.ok) throw new Error(r.error);
      setRows(r.rows || []);
      setWarnings(r.warnings || []);
      setSel(new Set());
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  const ready = (r: KskLtRow): boolean => !r.missing.length && r.sent?.status !== 'completed';
  const shown = useMemo(
    () =>
      (rows || []).filter((r) =>
        filter === 'ready' ? ready(r) : filter === 'missing' ? r.missing.length > 0 : filter === 'sent' ? r.sent?.status === 'completed' : true
      ),
    [rows, filter]
  );

  const push = async (confirm: boolean): Promise<void> => {
    const ids = [...sel];
    if (!ids.length) return;
    if (
      confirm &&
      !window.confirm(
        `GỬI THẬT ${ids.length} hồ sơ KSK lên Trục dữ liệu sức khỏe Bộ Y tế${status?.sandbox ? ' (môi trường SANDBOX)' : ' (PRODUCTION)'}?\nDữ liệu sẽ được dùng để tạo Sổ sức khỏe điện tử trên VNeID.`
      )
    )
      return;
    setBusy(confirm ? 'Đang gửi...' : 'Đang dựng bản tin...');
    try {
      const r = await kskLtPush(code, from, to, ids, confirm);
      setResult(r);
      if (!r.dryRun) await load();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(undefined);
    }
  };

  const toggle = (id: string, on: boolean): void =>
    setSel((s) => {
      const n = new Set(s);
      if (on) n.add(id);
      else n.delete(id);
      return n;
    });

  const cols: WsColumn<Row>[] = [
    { field: 'chon', caption: '', width: 28, align: 'center' },
    { field: 'hoTen', caption: 'Họ tên', width: 170 },
    { field: 'ngaySinh', caption: 'Ngày sinh', width: 82 },
    { field: 'ngayKham', caption: 'Ngày khám', width: 82 },
    { field: 'nhom', caption: 'Nhóm tuổi', width: 70 },
    { field: 'pl', caption: 'Phân loại', width: 64, align: 'center' },
    { field: 'cls', caption: 'Số CLS', width: 54, align: 'right' },
    { field: 'bs', caption: 'BS kết luận', width: 130 },
    { field: 'tt', caption: 'Trạng thái', width: 330 },
  ];
  const gridRows: Row[] = shown.map((r) => ({
    id: r.receiveId,
    chon: <input type="checkbox" disabled={!!r.missing.length} checked={sel.has(r.receiveId)} onChange={(e) => toggle(r.receiveId, e.target.checked)} />,
    hoTen: r.hoTen,
    ngaySinh: d12(r.ngaySinh),
    ngayKham: d12(r.ngayKham),
    nhom: NHOM[r.nhom] || r.nhom,
    pl: r.phanLoai ? `Loại ${ROMAN[r.phanLoai] || r.phanLoai}` : '',
    cls: r.soCls,
    bs: r.bacSi,
    tt: r.missing.length ? (
      <span style={{ color: '#c2410c' }}>Thiếu: {r.missing.join(', ')}</span>
    ) : r.sent ? (
      <span style={{ color: r.sent.status === 'completed' ? '#047857' : '#b91c1c' }}>
        {r.sent.status === 'completed' ? '✔ Đã gửi' : '✖ Gửi lỗi'} {r.sent.at ? new Date(r.sent.at).toLocaleString('vi-VN') : ''} {r.sent.note || ''}
      </span>
    ) : (
      <span>Sẵn sàng</span>
    ),
  }));
  const readyIds = shown.filter(ready).map((r) => r.receiveId);
  const counts = {
    all: rows?.length || 0,
    ready: (rows || []).filter(ready).length,
    missing: (rows || []).filter((r) => r.missing.length).length,
    sent: (rows || []).filter((r) => r.sent?.status === 'completed').length,
  };

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', gap: 4, minWidth: 1100, height: 'calc(100dvh - var(--app-shell-header-offset, 0px) - 40px)', minHeight: 520 }}>
      <WsGroup title="Liên thông dữ liệu khám sức khỏe — Trục dữ liệu sức khỏe Bộ Y tế (QĐ 1551, 2062)" bodyStyle={{ padding: 6, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <Group gap={8}>
          <Text size="xs">Từ</Text>
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          <Text size="xs">đến</Text>
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          <button type="button" style={BTN} onClick={() => void load()} disabled={!!busy}>
            Xem
          </button>
          {(['all', 'ready', 'missing', 'sent'] as const).map((k) => (
            <label key={k} style={{ fontSize: 12 }}>
              <input type="radio" checked={filter === k} onChange={() => setFilter(k)} /> {{ all: 'Tất cả', ready: 'Sẵn sàng', missing: 'Thiếu dữ liệu', sent: 'Đã gửi' }[k]} ({counts[k]})
            </label>
          ))}
          {busy ? (
            <Text size="xs" c="dimmed">
              {busy}
            </Text>
          ) : null}
        </Group>
        {status ? (
          <Group gap={6}>
            <Badge size="sm" variant="light" color={status.sandbox ? 'yellow' : 'red'}>
              {status.sandbox ? 'SANDBOX' : 'PRODUCTION'} · {status.base}
            </Badge>
            <Badge size="sm" variant="light" color={status.enabled ? 'teal' : 'gray'}>
              {status.enabled ? 'Đã bật gửi thật' : 'Chỉ chạy thử (chưa bật gửi)'}
            </Badge>
            <Badge size="sm" variant="light" color={status.senderId ? 'teal' : 'orange'}>
              Mã CSKCB 13 số: {status.senderId || 'chưa cấu hình'}
            </Badge>
            <Badge size="sm" variant="light" color={status.rsaKey.configured ? 'teal' : 'orange'}>
              Khóa RSA Trục BYT: {status.rsaKey.configured ? 'có' : status.rsaKey.error || 'chưa có'}
            </Badge>
            <Badge size="sm" variant="light" color={status.caKey ? 'teal' : 'orange'}>
              Chứng thư số cơ sở: {status.caKey ? 'có' : 'chưa có'}
            </Badge>
            <Badge size="sm" variant="light" color={status.account ? 'teal' : 'orange'}>
              Tài khoản: {status.account || 'chưa có'}
            </Badge>
          </Group>
        ) : null}
        {warnings.length ? (
          <Alert p={6} color="orange">
            <Text size="xs">Một số bảng WinSoft không đọc được (trường tương ứng sẽ trống): {warnings.join(' · ')}</Text>
          </Alert>
        ) : null}
      </WsGroup>
      <Box style={{ flex: 1, minHeight: 0 }}>
        <WsGrid columns={cols} rows={gridRows} height="100%" rowKey={(r) => r.id} emptyText={busy || (rows ? 'Không có lượt KSK đã kết luận trong khoảng ngày' : 'Chọn khoảng ngày rồi bấm Xem')} />
      </Box>
      <Group gap={6}>
        <button type="button" style={BTN} onClick={() => setSel(new Set(readyIds))} disabled={!readyIds.length}>
          Chọn tất cả hồ sơ sẵn sàng ({readyIds.length})
        </button>
        <button type="button" style={BTN} onClick={() => setSel(new Set())}>
          Bỏ chọn
        </button>
        <button type="button" style={BTN} onClick={() => void push(false)} disabled={!sel.size || !!busy}>
          Dựng & ký thử ({sel.size})
        </button>
        <button type="button" style={{ ...BTN, fontWeight: 600 }} onClick={() => void push(true)} disabled={!sel.size || !!busy || !status?.enabled}>
          Gửi lên Trục BYT ({sel.size})
        </button>
        <Text size="xs" c="dimmed">
          Đọc WinSoft chỉ SELECT · Nhóm dưới 6 tuổi chưa hỗ trợ (mẫu KSK trẻ em)
        </Text>
      </Group>

      <Modal opened={!!result} onClose={() => setResult(undefined)} title={result?.dryRun ? 'Bản tin chạy thử (chưa gửi)' : 'Kết quả gửi'} size="xl">
        {result ? (
          <Box>
            {result.message ? (
              <Text size="sm" mb={6}>
                {result.message}
              </Text>
            ) : null}
            {result.error || result.errors?.length ? (
              <Alert color="orange" p={6} mb={6}>
                <Text size="xs">{[result.error, ...(result.errors || [])].filter(Boolean).join(' · ')}</Text>
              </Alert>
            ) : null}
            {result.results ? (
              <Box mb={6}>
                {result.results.map((x) => (
                  <Text key={x.receiveId} size="xs" c={x.ok ? 'teal.8' : 'red'}>
                    {x.receiveId}: {x.ok ? 'OK' : 'LỖI'} {x.resCode || ''} {x.resMsg || ''} {x.txnId ? `· ${x.txnId}` : ''} {x.error || ''}
                  </Text>
                ))}
              </Box>
            ) : null}
            {result.preview ? (
              <Text size="xs" mb={6}>
                {result.url} · {result.preview.length} bản tin · chữ ký tự kiểm tra: {result.preview.every((p) => p.selfCheck) ? 'hợp lệ' : 'chưa ký / lỗi'}
              </Text>
            ) : null}
            {result.sample ? (
              <ScrollArea h={420}>
                <Code block style={{ fontSize: 11 }}>
                  {JSON.stringify(result.sample, null, 2)}
                </Code>
              </ScrollArea>
            ) : null}
          </Box>
        ) : null}
      </Modal>
    </Box>
  );
}
