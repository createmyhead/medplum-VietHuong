/**
 * Tiện ích / hệ thống — màn như WinSoft (Hệ thống), đợt 4c. Chỉ ghi CSDL core.
 *  /he-thong/sao-luu        frmBackupDatabase — sao lưu CSDL HIS mới (JSON toàn bộ bảng core), lịch sử sao lưu (quản trị)
 *  /he-thong/ket-noi        frmHis_Config — kiểm tra kết nối core / legacy-gateway (WinSoft chỉ đọc) / Medplum / máy chủ mail
 *  /he-thong/email          frmEntryEmail — soạn & gửi mail kèm file, danh sách thư, gửi lại
 *  /he-thong/doanh-thu-app  frmApp_LienThong_ThongKeDoanhThuNgay — lấy doanh thu ngày từ sổ thu, gửi lên App
 *  /tiep-don/nhat-ky-qr     frmHis_KiemTra_QRCCCD — nhật ký quét QR CCCD / thẻ BHYT
 *  EmailModal               frmEntryEmail (mở từ màn in)
 *  PrintPreviewEditModal    frmReportEditGeneral — xem & sửa nội dung phiếu trước khi In / Xuất Excel / Gửi mail
 */
import { Alert, Box, Group, Modal, Text, Textarea, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import { openPrintHtml } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { coreHealth } from '../lib/core-api';
import {
  appDoanhThu,
  doanhThuNgay,
  EMAIL_STATUS_LABEL,
  emailGui,
  emailGuiLai,
  emailList,
  fileToBase64,
  guiDoanhThuApp,
  QR_KET_QUA_LABEL,
  qrLogList,
  saoLuu,
  saoLuuLichSu,
  textToBase64,
  type BackupLog,
  type DoanhThuNgay,
  type EmailRow,
  type QrLog,
} from '../lib/he-thong';
import { legacyHealthWinsoft } from '../lib/legacy-api';
import { downloadText } from './BhytGdPages';

const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 22, fontSize: 12, border: '1px solid #a5acb5', padding: '0 4px' };
const money = (v: unknown): string => Math.round(Number(v) || 0).toLocaleString('vi-VN');
const errMsg = (e: unknown): void => {
  showNotification({ color: 'red', message: (e as Error).message });
};
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const kb = (n: number): string => (n > 1048576 ? `${(n / 1048576).toFixed(1)} MB` : `${Math.ceil(n / 1024)} KB`);
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
function useCode(): { code: string; siteName: string; isSystemWide: boolean } {
  const { site, isSystemWide } = useActiveSite();
  return { code: site?.cskcbCode || '', siteName: site?.organizationRef.display || '', isSystemWide };
}
function DateRange(props: { from: string; to: string; setFrom: (v: string) => void; setTo: (v: string) => void }): React.JSX.Element {
  return (
    <>
      <span style={{ fontSize: 12 }}>Từ ngày</span>
      <input type="date" style={INP} value={props.from} onChange={(e) => props.setFrom(e.target.value)} />
      <span style={{ fontSize: 12 }}>Đến ngày</span>
      <input type="date" style={INP} value={props.to} onChange={(e) => props.setTo(e.target.value)} />
    </>
  );
}

// ======================= Sao lưu CSDL =======================
export function SaoLuuPage(): React.JSX.Element {
  const { code, isSystemWide } = useCode();
  const [rows, setRows] = useState<BackupLog[]>([]);
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!code || !isSystemWide) return;
    try {
      setRows((await saoLuuLichSu(code)).rows);
    } catch (e) {
      errMsg(e);
    }
  }, [code, isSystemWide]);
  useEffect(() => {
    void load();
  }, [load]);
  const run = async (): Promise<void> => {
    setBusy(true);
    try {
      const r = await saoLuu(code);
      downloadText(r.file_name, JSON.stringify(r.backup), 'application/json');
      showNotification({ color: 'teal', message: `Đã sao lưu ${r.table_count} bảng · ${r.total_rows.toLocaleString('vi-VN')} dòng · ${kb(r.bytes)}${r.saved_path ? ` · bản trên máy chủ: ${r.saved_path}` : ''}` });
      await load();
    } catch (e) {
      errMsg(e);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Box style={{ maxWidth: 900 }}>
      <WsGroup title="Sao lưu cơ sở dữ liệu">
        {!isSystemWide && (
          <Alert color="orange" mb={6} p={6}>
            Chỉ quản trị hệ thống được sao lưu CSDL.
          </Alert>
        )}
        <Text size="xs" mb={6}>
          Sao lưu toàn bộ CSDL HIS mới (core) ra file JSON, tải về máy. Dữ liệu lâm sàng trên Medplum sao lưu bằng công cụ của Medplum / PostgreSQL. Không đụng tới CSDL WinSoft.
        </Text>
        <Group gap={6} mb={6}>
          <button type="button" style={BTN} disabled={!isSystemWide || busy} onClick={() => void run()}>
            {busy ? 'Đang sao lưu…' : 'Sao lưu'}
          </button>
        </Group>
        <WsGrid
          height={420}
          rows={rows}
          rowKey={(r) => String(r.id)}
          emptyText="Chưa có lần sao lưu nào"
          columns={[
            { field: 'created_at', caption: 'Thời gian', width: 130 },
            { field: 'file_name', caption: 'Tên file', width: 260 },
            { field: 'tables', caption: 'Số bảng', width: 70, align: 'right' },
            { field: 'total_rows', caption: 'Số dòng', width: 90, align: 'right', render: (r) => r.total_rows.toLocaleString('vi-VN') },
            { field: 'bytes', caption: 'Dung lượng', width: 90, align: 'right', render: (r) => kb(r.bytes) },
            { field: 'created_by', caption: 'Người sao lưu', width: 160 },
          ]}
        />
      </WsGroup>
    </Box>
  );
}

// ======================= Kết nối =======================
type Check = { name: string; status: 'ok' | 'loi' | 'dang'; detail: string; ms?: number };
export function KetNoiPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { code } = useCode();
  const [rows, setRows] = useState<Check[]>([]);
  const run = useCallback(async () => {
    const timed = async (name: string, f: () => Promise<string>): Promise<Check> => {
      const t0 = performance.now();
      try {
        const detail = await f();
        return { name, status: 'ok', detail, ms: Math.round(performance.now() - t0) };
      } catch (e) {
        return { name, status: 'loi', detail: (e as Error).message, ms: Math.round(performance.now() - t0) };
      }
    };
    setRows([{ name: 'Đang kiểm tra…', status: 'dang', detail: '' }]);
    const out = await Promise.all([
      timed('CSDL HIS mới (core)', async () => {
        if (!(await coreHealth())) throw new Error('Không kết nối được core');
        return 'Kết nối tốt';
      }),
      timed('Medplum (FHIR)', async () => {
        const o = await medplum.searchOne('Organization', { _count: 1 });
        return `Kết nối tốt${o ? ` · ${o.name || ''}` : ''}`;
      }),
      timed('Cổng WinSoft (chỉ đọc)', async () => {
        const h = await legacyHealthWinsoft();
        if (!h.ok) throw new Error('Gateway không sẵn sàng');
        const logins = Object.entries(h.winsoftLogin || {});
        return logins.length ? logins.map(([k, v]) => `${k}: ${v ? 'có' : 'chưa'} đăng nhập`).join(' · ') : 'Kết nối tốt';
      }),
      timed('Máy chủ mail (SMTP)', async () => {
        const r = await emailList(code, today(), today());
        if (!r.smtp) throw new Error('Chưa cấu hình SMTP_URL — thư sẽ nằm trong hàng đợi');
        return 'Đã cấu hình';
      }),
    ]);
    setRows(out);
  }, [medplum, code]);
  useEffect(() => {
    void run();
  }, [run]);
  return (
    <Box style={{ maxWidth: 900 }}>
      <WsGroup title="Cấu hình kết nối" right={<button type="button" style={{ ...BTN, height: 20 }} onClick={() => void run()}>Kiểm tra lại</button>}>
        <WsGrid
          height={220}
          rows={rows}
          rowKey={(r) => r.name}
          columns={[
            { field: 'name', caption: 'Kết nối', width: 200 },
            {
              field: 'status',
              caption: 'Trạng thái',
              width: 100,
              render: (r) => <b style={{ color: r.status === 'ok' ? '#2b8a3e' : r.status === 'loi' ? '#c92a2a' : '#555' }}>{r.status === 'ok' ? 'Tốt' : r.status === 'loi' ? 'Lỗi' : '…'}</b>,
            },
            { field: 'ms', caption: 'ms', width: 60, align: 'right' },
            { field: 'detail', caption: 'Chi tiết', width: 420 },
          ]}
        />
        <Text size="xs" mt={6} c="dimmed">
          Chuỗi kết nối đặt ở biến môi trường máy chủ (docker compose): CORE_DATABASE_URL, MEDPLUM_BASE_URL, LEGACY_* (WinSoft — chỉ SELECT), SMTP_URL / SMTP_FROM.
        </Text>
      </WsGroup>
    </Box>
  );
}

// ======================= Email =======================
export function EmailModal(props: {
  opened: boolean;
  onClose: () => void;
  subject?: string;
  body?: string;
  attachment?: { fileName: string; base64: string };
  onSent?: () => void;
}): React.JSX.Element {
  const { code } = useCode();
  const [to, setTo] = useState('');
  const [cc, setCc] = useState('');
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [att, setAtt] = useState<{ fileName: string; base64: string }>();
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (!props.opened) return;
    setSubject(props.subject || '');
    setBody(props.body || '');
    setAtt(props.attachment);
  }, [props.opened, props.subject, props.body, props.attachment]);
  const send = async (): Promise<void> => {
    setBusy(true);
    try {
      const r = await emailGui(code, { to, cc, subject, body, fileName: att?.fileName, fileBase64: att?.base64 });
      if (r.status === 'da_gui') showNotification({ color: 'teal', message: 'Đã gửi mail' });
      else showNotification({ color: r.status === 'loi' ? 'red' : 'orange', message: r.error || EMAIL_STATUS_LABEL[r.status] });
      props.onSent?.();
      if (r.status !== 'loi') props.onClose();
    } catch (e) {
      errMsg(e);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal opened={props.opened} onClose={props.onClose} title="Gửi mail" size={640}>
      <TextInput size="xs" label="Người nhận (cách nhau bởi ; )" value={to} onChange={(e) => setTo(e.currentTarget.value)} />
      <TextInput size="xs" label="CC" value={cc} onChange={(e) => setCc(e.currentTarget.value)} />
      <TextInput size="xs" label="Tiêu đề" value={subject} onChange={(e) => setSubject(e.currentTarget.value)} />
      <Textarea size="xs" label="Nội dung" minRows={5} value={body} onChange={(e) => setBody(e.currentTarget.value)} />
      <Group gap={6} mt={6}>
        <label style={{ ...BTN, display: 'inline-flex', alignItems: 'center' }}>
          Chọn file
          <input
            type="file"
            style={{ display: 'none' }}
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setAtt({ fileName: f.name, base64: await fileToBase64(f) });
            }}
          />
        </label>
        <Text size="xs">{att ? `Đính kèm: ${att.fileName} (${kb((att.base64.length * 3) / 4)})` : 'Không có file đính kèm'}</Text>
        {att && (
          <button type="button" style={{ ...BTN, height: 20 }} onClick={() => setAtt(undefined)}>
            Bỏ file
          </button>
        )}
      </Group>
      <Group justify="flex-end" mt={10}>
        <button type="button" style={BTN} disabled={busy} onClick={() => void send()}>
          {busy ? 'Đang gửi…' : 'Gửi'}
        </button>
        <button type="button" style={BTN} onClick={props.onClose}>
          Đóng
        </button>
      </Group>
    </Modal>
  );
}

export function EmailPage(): React.JSX.Element {
  const { code } = useCode();
  const [from, setFrom] = useState(new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10));
  const [to, setTo] = useState(today());
  const [rows, setRows] = useState<EmailRow[]>([]);
  const [smtp, setSmtp] = useState(true);
  const [compose, setCompose] = useState(false);
  const load = useCallback(async () => {
    if (!code) return;
    try {
      const r = await emailList(code, from, to);
      setRows(r.rows);
      setSmtp(r.smtp);
    } catch (e) {
      errMsg(e);
    }
  }, [code, from, to]);
  useEffect(() => {
    void load();
  }, [load]);
  const resend = async (r: EmailRow): Promise<void> => {
    try {
      const x = await emailGuiLai(code, r.id);
      showNotification({ color: x.status === 'da_gui' ? 'teal' : 'red', message: x.status === 'da_gui' ? 'Đã gửi lại' : x.error || 'Chưa gửi được' });
      await load();
    } catch (e) {
      errMsg(e);
    }
  };
  return (
    <Box>
      <WsGroup
        title="Danh sách mail"
        right={
          <Group gap={4}>
            <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} />
            <button type="button" style={{ ...BTN, height: 22 }} onClick={() => void load()}>
              Xem
            </button>
            <button type="button" style={{ ...BTN, height: 22 }} onClick={() => setCompose(true)}>
              Soạn mail
            </button>
          </Group>
        }
      >
        {!smtp && (
          <Alert color="orange" p={6} mb={6}>
            Máy chủ chưa cấu hình SMTP_URL — thư được lưu ở trạng thái “Chờ gửi”, bấm Gửi lại sau khi cấu hình.
          </Alert>
        )}
        <WsGrid
          height="calc(100dvh - 190px)"
          rows={rows}
          rowKey={(r) => r.id}
          emptyText="Không có thư"
          columns={[
            { field: 'created_at', caption: 'Ngày tạo', width: 120 },
            { field: 'to_addr', caption: 'Người nhận', width: 220 },
            { field: 'subject', caption: 'Tiêu đề', width: 260 },
            { field: 'file_name', caption: 'File đính kèm', width: 150 },
            {
              field: 'status',
              caption: 'Trạng thái',
              width: 80,
              render: (r) => <span style={{ color: r.status === 'da_gui' ? '#2b8a3e' : r.status === 'loi' ? '#c92a2a' : '#e67700' }}>{EMAIL_STATUS_LABEL[r.status]}</span>,
            },
            { field: 'attempts', caption: 'Lần gửi', width: 55, align: 'right' },
            { field: 'error', caption: 'Lỗi', width: 220 },
            { field: 'created_by', caption: 'Người gửi', width: 140 },
            {
              field: 'x',
              caption: '',
              width: 70,
              render: (r) =>
                r.status !== 'da_gui' ? (
                  <button type="button" style={{ ...BTN, height: 18, padding: '0 4px' }} onClick={() => void resend(r)}>
                    Gửi lại
                  </button>
                ) : null,
            },
          ]}
        />
      </WsGroup>
      <EmailModal opened={compose} onClose={() => setCompose(false)} onSent={() => void load()} />
    </Box>
  );
}

// ======================= Doanh thu ngày lên App =======================
const LOAI_SO: Record<string, string> = { thu: 'Thu tiền', 'tam-ung': 'Tạm ứng', hoan: 'Hoàn tiền', 'hoan-ung': 'Hoàn ứng', chi: 'Phiếu chi' };
export function AppDoanhThuPage(): React.JSX.Element {
  const { code, siteName } = useCode();
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [rows, setRows] = useState<DoanhThuNgay[]>([]);
  const [appRows, setAppRows] = useState<DoanhThuNgay[]>([]);
  const [sel, setSel] = useState<DoanhThuNgay>();
  const load = useCallback(async () => {
    if (!code) return;
    try {
      setRows((await doanhThuNgay(code, from, to)).rows);
      setAppRows((await appDoanhThu(code, from, to)).rows);
    } catch (e) {
      errMsg(e);
    }
  }, [code, from, to]);
  useEffect(() => {
    void load();
  }, [load]);
  const send = async (): Promise<void> => {
    try {
      const r = await guiDoanhThuApp(code, from, to);
      showNotification({ color: 'teal', message: `Đã gửi ${r.so_ngay} ngày lên App · thu ${money(r.thu)} đ` });
      await load();
    } catch (e) {
      errMsg(e);
    }
  };
  const print = (): void => {
    const tr = rows
      .map((r) => `<tr><td class="c">${r.ngay.split('-').reverse().join('/')}</td><td class="r">${r.so_phieu}</td><td class="r">${r.so_luot}</td><td class="r">${money(r.thu)}</td><td class="r">${money(r.chi)}</td><td class="r">${money(r.con_lai)}</td></tr>`)
      .join('');
    const t = rows.reduce((a, r) => ({ thu: a.thu + r.thu, chi: a.chi + r.chi }), { thu: 0, chi: 0 });
    openPrintHtml(
      `<html><head><meta charset="utf-8"><style>body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px}.c{text-align:center}.r{text-align:right}h3{text-align:center}</style></head><body><b>${esc(siteName)}</b><h3>THỐNG KÊ DOANH THU NGÀY</h3><div class="c"><i>Từ ngày ${from.split('-').reverse().join('/')} đến ngày ${to.split('-').reverse().join('/')}</i></div><table><tr><th>Ngày</th><th>Số phiếu</th><th>Số lượt</th><th>Thu</th><th>Chi</th><th>Còn lại</th></tr>${tr}<tr><th>Tổng</th><th></th><th></th><th class="r">${money(t.thu)}</th><th class="r">${money(t.chi)}</th><th class="r">${money(t.thu - t.chi)}</th></tr></table></body></html>`
    );
  };
  return (
    <Box style={{ display: 'flex', gap: 6 }}>
      <WsGroup
        title="Thống kê doanh thu ngày"
        style={{ flex: 1, minWidth: 0 }}
        right={
          <Group gap={4}>
            <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} />
            <button type="button" style={{ ...BTN, height: 22 }} onClick={() => void load()}>
              Lấy số liệu
            </button>
            <button type="button" style={{ ...BTN, height: 22 }} disabled={!rows.length} onClick={() => void send()}>
              Gửi lên App
            </button>
            <button type="button" style={{ ...BTN, height: 22 }} disabled={!rows.length} onClick={print}>
              In
            </button>
          </Group>
        }
      >
        <WsGrid
          height="calc(100dvh - 160px)"
          rows={rows}
          rowKey={(r) => r.ngay}
          onRowClick={setSel}
          selectedKey={sel?.ngay}
          emptyText="Không có phiếu thu trong khoảng ngày"
          columns={[
            { field: 'ngay', caption: 'Ngày', width: 90, render: (r) => r.ngay.split('-').reverse().join('/') },
            { field: 'so_phieu', caption: 'Số phiếu', width: 70, align: 'right' },
            { field: 'so_luot', caption: 'Số lượt', width: 70, align: 'right' },
            { field: 'thu', caption: 'Tổng thu', width: 110, align: 'right', render: (r) => money(r.thu) },
            { field: 'chi', caption: 'Tổng chi', width: 110, align: 'right', render: (r) => money(r.chi) },
            { field: 'con_lai', caption: 'Còn lại', width: 110, align: 'right', render: (r) => money(r.con_lai) },
            {
              field: 'da_gui',
              caption: 'Đã gửi App',
              width: 150,
              render: (r) => (r.da_gui ? <span style={{ color: r.lech ? '#c92a2a' : '#2b8a3e' }}>{r.lech ? 'Lệch — gửi lại' : 'Đã gửi'}</span> : 'Chưa gửi'),
            },
          ]}
        />
      </WsGroup>
      <Box style={{ width: 380, flex: 'none', display: 'flex', flexDirection: 'column', gap: 6 }}>
        <WsGroup title={`Chi tiết ${sel ? sel.ngay.split('-').reverse().join('/') : ''}`}>
          <WsGrid
            height={200}
            rows={sel?.chi_tiet || []}
            rowKey={(_r, i) => String(i)}
            columns={[
              { field: 'loai', caption: 'Loại sổ', width: 110, render: (r) => LOAI_SO[r.loai] || r.loai },
              { field: 'chieu', caption: 'Thu/Chi', width: 60 },
              { field: 'so_phieu', caption: 'Phiếu', width: 50, align: 'right' },
              { field: 'tien', caption: 'Số tiền', width: 100, align: 'right', render: (r) => money(r.tien) },
            ]}
          />
        </WsGroup>
        <WsGroup title="Số liệu App đang hiển thị">
          <WsGrid
            height={260}
            rows={appRows}
            rowKey={(r) => r.ngay}
            emptyText="Chưa gửi ngày nào"
            columns={[
              { field: 'ngay', caption: 'Ngày', width: 80, render: (r) => r.ngay.split('-').reverse().join('/') },
              { field: 'thu', caption: 'Thu', width: 95, align: 'right', render: (r) => money(r.thu) },
              { field: 'con_lai', caption: 'Còn lại', width: 95, align: 'right', render: (r) => money(r.con_lai) },
              { field: 'sent_at', caption: 'Gửi lúc', width: 110 },
            ]}
          />
        </WsGroup>
      </Box>
    </Box>
  );
}

// ======================= Nhật ký QR CCCD =======================
export function QrLogPage(): React.JSX.Element {
  const { code } = useCode();
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [so, setSo] = useState('');
  const [rows, setRows] = useState<QrLog[]>([]);
  const load = useCallback(async () => {
    if (!code) return;
    try {
      setRows((await qrLogList(code, from, to, so.trim() || undefined)).rows);
    } catch (e) {
      errMsg(e);
    }
  }, [code, from, to, so]);
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [code, from, to]);
  return (
    <WsGroup
      title="Nhật ký kiểm tra QR CCCD / thẻ BHYT"
      right={
        <Group gap={4}>
          <DateRange from={from} to={to} setFrom={setFrom} setTo={setTo} />
          <input style={{ ...INP, width: 150 }} placeholder="Số CCCD / mã thẻ" value={so} onChange={(e) => setSo(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void load()} />
          <button type="button" style={{ ...BTN, height: 22 }} onClick={() => void load()}>
            Tìm
          </button>
        </Group>
      }
    >
      <WsGrid
        height="calc(100dvh - 150px)"
        rows={rows}
        rowKey={(r) => String(r.id)}
        emptyText="Không có lượt quét"
        columns={[
          { field: 'created_at', caption: 'Thời gian', width: 120 },
          { field: 'loai', caption: 'Loại', width: 55, render: (r) => (r.loai === 'cccd' ? 'CCCD' : 'BHYT') },
          { field: 'so_giay_to', caption: 'Số giấy tờ', width: 130 },
          { field: 'ho_ten', caption: 'Họ tên', width: 180 },
          { field: 'ngay_sinh', caption: 'Ngày sinh', width: 80 },
          { field: 'gioi_tinh', caption: 'Giới', width: 50 },
          { field: 'dia_chi', caption: 'Địa chỉ', width: 260 },
          { field: 'ngay_cap', caption: 'Ngày cấp', width: 80 },
          {
            field: 'ket_qua',
            caption: 'Kết quả',
            width: 75,
            render: (r) => <span style={{ color: r.ket_qua === 'hop-le' ? '#2b8a3e' : r.ket_qua === 'loi' ? '#c92a2a' : '#e67700' }}>{QR_KET_QUA_LABEL[r.ket_qua]}</span>,
          },
          { field: 'ghi_chu', caption: 'Ghi chú', width: 200 },
          { field: 'created_by', caption: 'Người quét', width: 140 },
        ]}
      />
    </WsGroup>
  );
}

// ======================= Xem & sửa phiếu trước khi in =======================
/** frmReportEditGeneral: nội dung phiếu sửa trực tiếp (như RichEdit), In / Xuất Excel / Gửi mail. */
export function PrintPreviewEditModal(props: { opened: boolean; onClose: () => void; title: string; html: string; fileName?: string }): React.JSX.Element {
  const ref = useRef<HTMLIFrameElement>(null);
  const [mail, setMail] = useState<{ fileName: string; base64: string }>();
  const base = (props.fileName || props.title || 'phieu').replace(/[\\/:*?"<>|]+/g, '_');
  const load = (): void => {
    const d = ref.current?.contentDocument;
    if (!d) return;
    d.open();
    d.write(props.html);
    d.close();
    d.designMode = 'on';
  };
  const current = (): string => {
    const d = ref.current?.contentDocument;
    return d ? `<!DOCTYPE html>${d.documentElement.outerHTML}` : props.html;
  };
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={props.title} size="90%" styles={{ body: { padding: 6 } }}>
      <Group gap={6} mb={6}>
        <button type="button" style={BTN} onClick={() => openPrintHtml(current())}>
          In
        </button>
        <button type="button" style={BTN} onClick={() => downloadText(`${base}.xls`, `﻿${current()}`, 'application/vnd.ms-excel')}>
          Xuất Excel
        </button>
        <button type="button" style={BTN} onClick={() => downloadText(`${base}.html`, current(), 'text/html')}>
          Lưu file
        </button>
        <button type="button" style={BTN} onClick={() => setMail({ fileName: `${base}.html`, base64: textToBase64(current()) })}>
          Gửi mail
        </button>
        <button type="button" style={BTN} onClick={load}>
          Khôi phục
        </button>
        <Text size="xs" c="dimmed">
          Bấm vào nội dung để sửa trực tiếp trước khi in.
        </Text>
      </Group>
      <iframe
        ref={(el) => {
          (ref as React.MutableRefObject<HTMLIFrameElement | null>).current = el;
          if (el && el.dataset.loaded !== props.html.length.toString()) {
            el.dataset.loaded = props.html.length.toString();
            setTimeout(load, 0);
          }
        }}
        title={props.title}
        style={{ width: '100%', height: '75dvh', border: '1px solid #9db4d6', background: '#fff' }} />
      <EmailModal opened={!!mail} onClose={() => setMail(undefined)} subject={props.title} attachment={mail} />
    </Modal>
  );
}
