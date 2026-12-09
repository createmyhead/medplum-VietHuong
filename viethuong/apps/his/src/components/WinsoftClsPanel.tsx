/**
 * CLS | Trả kết quả CĐHA / TDCN trên DB WinSoft — như e.Medical frmPacs_SieuAmGeneral / XQuang / DienTim_TDCN / NoiSoiGeneral:
 * trái: DS chờ / đã trả theo phòng + ngày (pro_WaitingServiceForDate); phải: thông tin BN, mẫu mô tả, BS / KTV / máy,
 * NGAY_TH_YLENH – NGAY_KQ, nội dung + kết luận (soạn thảo có đậm/nghiêng/gạch chân; lưu RTF như WinSoft), đề nghị;
 * nút Lưu (F2) / Hủy KQ / In. Cảnh báo BHYT (thời gian thực hiện, trùng giờ) hỏi xác nhận như form.
 */
import { Alert, Badge, Button, Group, Paper, ScrollArea, SegmentedControl, Select, SimpleGrid, Stack, Table, Text, Textarea, TextInput, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { useWinsoftMenu } from '../hooks/useWinsoftMenu';
import { wsClsDm, wsClsGet, wsClsHuy, wsClsQueue, wsClsSave, wsClsTemplate, type WsClsDm, type WsClsPhieu, type WsClsRow } from '../lib/legacy-api';

export const CLS_MENU_ID: Record<string, number> = { 'X-Quang': 3, 'Điện Tim - TDCN': 4, 'Siêu âm': 5, 'Nội soi': 6, MRI: 10, 'CT Scanner': 11, 'Đo mật độ xương': 14 };

const vnNow = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 16);
const today = (): string => vnNow().slice(0, 10);
const esc = (t: unknown): string => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const fmtDt = (d: string): string => (d ? `${d.slice(8, 10)}/${d.slice(5, 7)} ${d.slice(11, 16)}` : '');

/** Ô soạn thảo đơn giản (contentEditable) — giá trị HTML; đặt lại nội dung khi `resetKey` đổi. */
function RichBox({ html, resetKey, onChange, minHeight, disabled }: { html: string; resetKey: string; onChange: (h: string) => void; minHeight: number; disabled?: boolean }): React.JSX.Element {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.innerHTML = html;
    // chỉ nạp lại khi đổi phiếu / mẫu
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resetKey]);
  const cmd = (c: string): void => {
    ref.current?.focus();
    document.execCommand(c);
    onChange(ref.current?.innerHTML || '');
  };
  return (
    <Paper withBorder p={4}>
      <Group gap={4} mb={4}>
        <Button size="compact-xs" variant="default" fw={700} disabled={disabled} onMouseDown={(e) => (e.preventDefault(), cmd('bold'))}>
          B
        </Button>
        <Button size="compact-xs" variant="default" fs="italic" disabled={disabled} onMouseDown={(e) => (e.preventDefault(), cmd('italic'))}>
          I
        </Button>
        <Button size="compact-xs" variant="default" td="underline" disabled={disabled} onMouseDown={(e) => (e.preventDefault(), cmd('underline'))}>
          U
        </Button>
      </Group>
      <div
        ref={ref}
        contentEditable={!disabled}
        suppressContentEditableWarning
        onInput={() => onChange(ref.current?.innerHTML || '')}
        style={{ minHeight, maxHeight: minHeight * 2.2, overflow: 'auto', outline: 'none', fontFamily: 'Times New Roman, serif', fontSize: 15, lineHeight: 1.45, padding: 4, whiteSpace: 'pre-wrap', opacity: disabled ? 0.75 : 1 }}
      />
    </Paper>
  );
}

type Form = { contents: string; conclusion: string; proposal: string; doctor: string | null; doctorOrder: string | null; ktv1: string | null; ktv2: string | null; machineId: string | null; diagnosis: string; startDate: string; postingDate: string };

export function WinsoftClsPanel({ menuId, title }: { menuId: number; title: string }): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode;
  const roomKey = `his.ws.cls.room.${menuId}`;
  const machineKey = `his.ws.cls.machine.${menuId}`;
  const [dm, setDm] = useState<WsClsDm | null>(null);
  const [room, setRoom] = useState<string | null>(localStorage.getItem(roomKey));
  const [status, setStatus] = useState<'0' | '1'>('0');
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [rows, setRows] = useState<WsClsRow[]>([]);
  const [filter, setFilter] = useState('');
  const [sel, setSel] = useState<WsClsPhieu | null>(null);
  const [form, setForm] = useState<Form | null>(null);
  const [resetKey, setResetKey] = useState('0');
  const [editing, setEditing] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();

  useEffect(() => {
    if (!code) return;
    wsClsDm(code, menuId)
      .then((d) => {
        setDm(d);
        if (d && (!room || !d.rooms.some((r) => r.code === room))) setRoom(d.rooms.find((r) => r.code === d.me?.department)?.code || d.rooms[0]?.code || null);
      })
      .catch((e: Error) => setError(e.message));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, menuId]);
  const load = useCallback(() => {
    if (!code || !room) return;
    wsClsQueue(code, { menuId, departmentCode: room, from, to, status: status === '1' ? 1 : 0 })
      .then(setRows)
      .catch((e: Error) => setError(e.message));
  }, [code, menuId, room, from, to, status]);
  useEffect(() => {
    load();
    const t = setInterval(load, 20000);
    return () => clearInterval(t);
  }, [load]);
  useEffect(() => {
    if (room) localStorage.setItem(roomKey, room);
  }, [room, roomKey]);

  const open = async (id: string): Promise<void> => {
    if (!code || !dm) return;
    setError(undefined);
    try {
      const p = await wsClsGet(code, id);
      if (!p) return;
      setSel(p);
      const r = p.result;
      const myDoc = dm.doctors.some((d) => d.code === dm.me?.code) ? dm.me?.code || null : null;
      const savedMachine = localStorage.getItem(machineKey);
      setForm({
        contents: r?.contents || '',
        conclusion: r?.conclusion || '',
        proposal: r?.proposal || '',
        doctor: r?.doctor || myDoc,
        doctorOrder: r?.doctorOrder || p.doctorOrder || null,
        ktv1: r?.ktv1 || null,
        ktv2: r?.ktv2 || null,
        machineId: r?.machineId ? String(r.machineId) : dm.machines.some((m) => String(m.id) === savedMachine) ? savedMachine : dm.machines[0] ? String(dm.machines[0].id) : null,
        diagnosis: r?.diagnosis ?? p.diagnosis,
        startDate: r?.startDate || vnNow(),
        postingDate: r?.postingDate || vnNow(),
      });
      setEditing(!r);
      setResetKey(`${id}-${Date.now()}`);
    } catch (e) {
      setError((e as Error).message);
    }
  };

  const applyTemplate = async (tcode: string | null): Promise<void> => {
    if (!code || !tcode || !form) return;
    const t = await wsClsTemplate(code, tcode);
    if (!t) return;
    setForm({ ...form, contents: t.contents, conclusion: t.conclusion, proposal: t.proposal || form.proposal });
    setResetKey(`${sel?.suggestedId}-${tcode}-${Date.now()}`);
  };

  const save = async (confirm = false): Promise<void> => {
    if (!code || !sel || !form || !editing) return;
    setBusy(true);
    setError(undefined);
    try {
      const r = await wsClsSave(code, {
        suggestedId: sel.suggestedId,
        menuId,
        contents: form.contents,
        conclusion: form.conclusion,
        proposal: form.proposal,
        doctor: form.doctor || '',
        doctorOrder: form.doctorOrder || '',
        ktv1: form.ktv1 || '',
        ktv2: form.ktv2 || '',
        machineId: Number(form.machineId) || 0,
        diagnosis: form.diagnosis,
        startDate: form.startDate,
        postingDate: form.postingDate,
        confirm,
      });
      if (r.needConfirm) {
        if (window.confirm(`${(r.warnings || []).join('\n')}\n\n=> Bạn có tiếp tục lưu?`)) await save(true);
        return;
      }
      if (form.machineId) localStorage.setItem(machineKey, form.machineId);
      showNotification({ color: 'green', message: r.updated ? 'Đã cập nhật kết quả' : 'Đã lưu kết quả cận lâm sàng' });
      await open(sel.suggestedId);
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const huy = async (): Promise<void> => {
    if (!code || !sel?.result) return;
    if (!window.confirm('Bạn có chắc chắn muốn huỷ kết quả đọc trả này?')) return;
    setBusy(true);
    setError(undefined);
    try {
      const r = await wsClsHuy(code, sel.suggestedId);
      showNotification({ color: 'green', message: r.message || 'Đã hủy kết quả' });
      setSel(null);
      setForm(null);
      load();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  const print = (): void => {
    if (!sel || !form) return;
    const w = window.open('', '_blank', 'width=820,height=1000');
    if (!w) return;
    const doc = dm?.doctors.find((d) => d.code === form.doctor)?.name || '';
    w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(sel.serviceName)}</title><style>body{font-family:'Times New Roman',serif;font-size:15px;margin:24px 36px}h2{text-align:center;margin:8px 0 16px}td{padding:2px 8px 2px 0}.sig{margin-top:32px;text-align:right}</style></head><body>
      <div>${esc(site?.organizationRef?.display || '')}</div><h2>PHIẾU KẾT QUẢ ${title.toUpperCase()}</h2>
      <table><tr><td>Họ tên: <b>${esc(sel.patientName)}</b></td><td>Năm sinh: ${esc(sel.birthYear)}</td><td>Giới: ${esc(sel.gender)}</td></tr>
      <tr><td colspan="3">Địa chỉ: ${esc(sel.address)}</td></tr><tr><td colspan="3">Chẩn đoán: ${esc(form.diagnosis)}</td></tr><tr><td colspan="3">Dịch vụ: <b>${esc(sel.serviceName)}</b></td></tr></table>
      <h3>MÔ TẢ</h3>${form.contents}<h3>KẾT LUẬN</h3>${form.conclusion}${form.proposal ? `<p><i>Đề nghị: ${esc(form.proposal)}</i></p>` : ''}
      <div class="sig">Ngày ${form.postingDate.slice(8, 10)} tháng ${form.postingDate.slice(5, 7)} năm ${form.postingDate.slice(0, 4)}<br><b>BÁC SĨ</b><br><br><br>${esc(doc)}</div></body></html>`);
    w.document.close();
    w.focus();
    w.print();
  };
  useEffect(() => {
    const k = (e: KeyboardEvent): void => {
      if (e.key === 'F2') {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });

  const shown = rows.filter((r) => !filter || `${r.patientCode} ${r.patientName} ${r.serviceName}`.toLowerCase().includes(filter.toLowerCase()));
  const set = (k: keyof Form, v: string | null): void => setForm((f) => (f ? { ...f, [k]: v ?? '' } : f));
  const opt = (xs: { code: string; name: string }[]) => xs.map((x) => ({ value: x.code, label: x.name }));

  return (
    <Stack gap="xs" p="xs">
      <Group justify="space-between">
        <Title order={4}>CLS | {title}</Title>
        <Group gap="xs">
          <Select size="xs" w={240} placeholder="Phòng thực hiện" data={opt(dm?.rooms || [])} value={room} onChange={setRoom} />
          <TextInput size="xs" type="date" value={from} onChange={(e) => setFrom(e.currentTarget.value)} />
          <TextInput size="xs" type="date" value={to} onChange={(e) => setTo(e.currentTarget.value)} />
          <Button size="xs" variant="light" onClick={load}>
            Tải lại
          </Button>
        </Group>
      </Group>
      {error && (
        <Alert color="red" withCloseButton onClose={() => setError(undefined)}>
          {error}
        </Alert>
      )}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(300px, 30%) 1fr', gap: 8 }}>
        <Paper withBorder p={6}>
          <SegmentedControl size="xs" fullWidth value={status} onChange={(v) => setStatus(v as '0' | '1')} data={[{ value: '0', label: `Chờ thực hiện` }, { value: '1', label: 'Đã trả kết quả' }]} />
          <TextInput size="xs" mt={6} placeholder="Tìm mã / tên BN / dịch vụ" value={filter} onChange={(e) => setFilter(e.currentTarget.value)} />
          <Text size="xs" c="dimmed" mt={4}>
            {shown.length} chỉ định
          </Text>
          <ScrollArea h="calc(100vh - 260px)">
            <Table highlightOnHover fz="xs">
              <Table.Tbody>
                {shown.map((r) => (
                  <Table.Tr key={r.suggestedId} style={{ cursor: 'pointer', background: sel?.suggestedId === r.suggestedId ? 'var(--mantine-color-blue-light)' : undefined }} onClick={() => void open(r.suggestedId)}>
                    <Table.Td>
                      <Text size="xs" fw={600}>
                        {r.stt ? `${r.stt}. ` : ''}
                        {r.patientName}
                      </Text>
                      <Text size="xs" c="dimmed">
                        {r.patientCode} · {r.birthYear} · {r.gender} · {r.objectName}
                      </Text>
                      <Text size="xs">{r.serviceName}</Text>
                      {status === '1' && r.conclusion && (
                        <Text size="xs" c="teal" lineClamp={1}>
                          {r.conclusion}
                        </Text>
                      )}
                    </Table.Td>
                    <Table.Td w={70} ta="right">
                      <Text size="xs">{fmtDt(status === '1' ? r.doneAt : r.orderedAt)}</Text>
                    </Table.Td>
                  </Table.Tr>
                ))}
              </Table.Tbody>
            </Table>
          </ScrollArea>
        </Paper>
        <Paper withBorder p={8}>
          {!sel || !form ? (
            <Text c="dimmed" size="sm">
              Chọn bệnh nhân bên trái để nhập / xem kết quả.
            </Text>
          ) : (
            <Stack gap={6}>
              <Group justify="space-between">
                <div>
                  <Text fw={700}>
                    {sel.patientName} <Text span size="sm" c="dimmed">({sel.patientCode} · {sel.birthYear} · {sel.gender})</Text>
                  </Text>
                  <Text size="sm">
                    {sel.serviceName} · <Badge size="xs" color={sel.objectCode === 1 ? 'teal' : 'gray'}>{sel.objectName}</Badge> · chỉ định {fmtDt(sel.orderedAt)}
                  </Text>
                </div>
                <Group gap={6}>
                  {sel.result && !editing && (
                    <Button size="xs" variant="default" onClick={() => setEditing(true)}>
                      Sửa
                    </Button>
                  )}
                  <Button size="xs" color="green" loading={busy} disabled={!editing} onClick={() => void save()}>
                    Lưu (F2)
                  </Button>
                  <Button size="xs" variant="default" disabled={!sel.result} onClick={print}>
                    In
                  </Button>
                  <Button size="xs" color="red" variant="light" loading={busy} disabled={!sel.result} onClick={() => void huy()}>
                    Hủy KQ
                  </Button>
                </Group>
              </Group>
              {sel.result && sel.result.images > 0 && (
                <Text size="xs" c="dimmed">
                  Kết quả có {sel.result.images} ảnh chụp trên WinSoft (giữ nguyên khi sửa).
                </Text>
              )}
              <SimpleGrid cols={{ base: 2, lg: 4 }} spacing={6}>
                <Select size="xs" label="Mẫu mô tả" searchable clearable disabled={!editing} data={(dm?.templates || []).filter((t) => !t.serviceCode || t.serviceCode === sel.serviceCode).map((t) => ({ value: t.code, label: `${t.name}${t.apply !== 'Chung' ? ` (${t.apply})` : ''}` }))} value={null} onChange={(v) => void applyTemplate(v)} />
                <Select size="xs" label="BS thực hiện" searchable disabled={!editing} data={opt(dm?.doctors || [])} value={form.doctor} onChange={(v) => set('doctor', v)} />
                <Select size="xs" label="BS chỉ định" searchable clearable disabled={!editing} data={opt(dm?.doctors || [])} value={form.doctorOrder} onChange={(v) => set('doctorOrder', v)} />
                <Select size="xs" label="Máy" disabled={!editing} data={(dm?.machines || []).map((m) => ({ value: String(m.id), label: m.name }))} value={form.machineId} onChange={(v) => set('machineId', v)} />
                <Select size="xs" label="KTV / ĐD 1" searchable clearable disabled={!editing} data={opt(dm?.ktv || [])} value={form.ktv1} onChange={(v) => set('ktv1', v)} />
                <Select size="xs" label="KTV / ĐD 2" searchable clearable disabled={!editing} data={opt(dm?.ktv || [])} value={form.ktv2} onChange={(v) => set('ktv2', v)} />
                <TextInput size="xs" label="Bắt đầu (NGAY_TH_YLENH)" type="datetime-local" disabled={!editing} value={form.startDate} onChange={(e) => set('startDate', e.currentTarget.value)} />
                <TextInput size="xs" label="Trả KQ (NGAY_KQ)" type="datetime-local" disabled={!editing} value={form.postingDate} onChange={(e) => set('postingDate', e.currentTarget.value)} />
              </SimpleGrid>
              <TextInput size="xs" label="Chẩn đoán" disabled={!editing} value={form.diagnosis} onChange={(e) => set('diagnosis', e.currentTarget.value)} />
              <Text size="xs" fw={600}>
                Mô tả
              </Text>
              <RichBox html={form.contents} resetKey={resetKey} onChange={(h) => set('contents', h)} minHeight={220} disabled={!editing} />
              <Text size="xs" fw={600}>
                Kết luận
              </Text>
              <RichBox html={form.conclusion} resetKey={resetKey} onChange={(h) => set('conclusion', h)} minHeight={60} disabled={!editing} />
              <Textarea size="xs" label="Đề nghị" autosize minRows={1} disabled={!editing} value={form.proposal} onChange={(e) => set('proposal', e.currentTarget.value)} />
              {sel.history.length > 0 && (
                <Paper withBorder p={6}>
                  <Text size="xs" fw={600} mb={4}>
                    Kết quả trước
                  </Text>
                  {sel.history.map((h) => (
                    <Text key={h.suggestedId} size="xs">
                      {fmtDt(h.date)} · {h.service} · {h.doctor}: <i>{h.conclusion}</i>
                    </Text>
                  ))}
                </Paper>
              )}
            </Stack>
          )}
        </Paper>
      </div>
    </Stack>
  );
}

/** Tài khoản WinSoft → màn trả KQ ghi DB WinSoft; còn lại → màn HIS cũ. */
export function ClsSwitch({ kind, fallback }: { kind: string; fallback: React.ReactNode }): React.JSX.Element {
  const ws = useWinsoftMenu();
  const menuId = CLS_MENU_ID[kind];
  return ws.allowed && menuId ? <WinsoftClsPanel menuId={menuId} title={kind} /> : <>{fallback}</>;
}
