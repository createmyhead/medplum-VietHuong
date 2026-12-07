/**
 * Đợt 9h (lib/bhyt-bv01):
 *   Bv01NhatKyPage     /giam-dinh/nhat-ky/:kieu
 *       da-gui      DS chỉnh sửa HSBA khi đã gửi BV01 (frmGDBH_DSChinhSuaHSBADaGuiBV01)
 *       dv-them     DS DVKT chỉ định thêm từ kiểm duyệt BV01 (frmBC_BHYT_BangKeDVThem_BV01)
 *       tach-toa    DS bệnh nhân tách toa thuốc BV01 (frmGDBH_DanhSachBenhNhanTachToaThuoc)
 *       ngay-vao-ra Nhật ký cập nhật ngày vào - ra / tháng QT (frmConfirmReportBV01_CapNhat_NgayVaoRa)
 *       tat-ca      toàn bộ nhật ký kiểm duyệt
 *   ThuocDuyetBv01Page /giam-dinh/thuoc-duyet — thuốc BHYT trên hồ sơ đã duyệt BV01 so với xuất kho, chốt số liệu (frmGDBH_CapNhat_ThuocDuyetBv01)
 */
import { Alert, Group, Select, Text, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { ChargeItem, Claim } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { downloadCsv, toCsv } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { fetchAll } from '../lib/bc-medplum';
import { bv01Log, bv01NhatKy, doiChieuThuocDuyet, LOAI_NK_LABEL, tongThuocDuyet, type LoaiNhatKy, type NhatKyRow } from '../lib/bhyt-bv01';
import { claimsByMaLk, claimStatusOf, listBhytEncountersBetween, maLkFromEncounter } from '../lib/bhyt-claim';
import { coreReq } from '../lib/core-api';
import { PrintPreviewEditModal } from './HeThongPages';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 24, fontSize: 12, border: '1px solid #a5acb5' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const firstOfMonth = (): string => `${today().slice(0, 8)}01`;
const vn = (iso?: string | null): string => (iso ? new Date(iso).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const dmy = (s: string): string => s.slice(0, 10).split('-').reverse().join('/');
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const money = (v: number): string => Math.round(v).toLocaleString('vi-VN');
const TT_HS: Record<string, string> = { draft: 'Chưa lưu', 'chua-luu': 'Chưa lưu', 'validation-error': 'Lỗi XML', ready: 'Đã lưu BV01', submitted: 'Đã gửi GĐ', rejected: 'Bị từ chối' };

type Kieu = 'da-gui' | 'dv-them' | 'tach-toa' | 'ngay-vao-ra' | 'tat-ca';
const KIEU: { key: Kieu; label: string; loai?: LoaiNhatKy; daGui?: boolean; winsoft: string }[] = [
  { key: 'da-gui', label: 'DS chỉnh sửa HSBA khi đã gửi BV01', daGui: true, winsoft: 'GDBH_DSChinhSuaHSBADaGuiBV01' },
  { key: 'dv-them', label: 'DS DVKT chỉ định thêm từ kiểm duyệt BV01', loai: 'them-dv', winsoft: 'BC_BHYT_BangKeDVThem_BV01' },
  { key: 'tach-toa', label: 'DS bệnh nhân tách toa thuốc BV01', loai: 'tach-toa', winsoft: 'GDBH_DanhSachBenhNhanTachToaThuoc' },
  { key: 'ngay-vao-ra', label: 'Nhật ký cập nhật ngày vào - ra / tháng QT', loai: 'ngay-vao-ra', winsoft: 'ConfirmReportBV01_CapNhat_NgayVaoRa' },
  { key: 'tat-ca', label: 'Toàn bộ nhật ký kiểm duyệt BV01', winsoft: 'BV01_NhatKy' },
];

export function Bv01NhatKyPage(): React.JSX.Element {
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const kieu = (useParams().kieu || 'da-gui') as Kieu;
  const def = KIEU.find((k) => k.key === kieu) || KIEU[0];
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const [maLk, setMaLk] = useState('');
  const [rows, setRows] = useState<NhatKyRow[]>([]);
  const [soHs, setSoHs] = useState(0);
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string>();
  const load = useCallback(async () => {
    if (!site?.cskcbCode) return;
    setBusy(true);
    try {
      const r = await bv01NhatKy(site.cskcbCode, from, to, { loai: def.loai, daGui: def.daGui, maLk: maLk.trim() || undefined });
      setRows(r.rows);
      setSoHs(r.so_hs);
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }, [def.daGui, def.loai, from, maLk, site?.cskcbCode, to]);
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [kieu, from, to, site?.cskcbCode]);
  const view = rows.map((r, i) => ({
    _key: String(r.id),
    stt: i + 1,
    luc: vn(r.created_at),
    ma_lk: r.ma_lk,
    ho_ten: r.patient || '',
    loai: LOAI_NK_LABEL[r.loai] || r.loai,
    tt: TT_HS[r.trang_thai_hs || ''] || r.trang_thai_hs || '',
    noi_dung: r.noi_dung,
    ly_do: r.ly_do || '',
    nguoi: r.created_by || '',
  }));
  const COLS: [keyof (typeof view)[number], string, number][] = [
    ['luc', 'Thời điểm', 120],
    ['ma_lk', 'MA_LK', 120],
    ['ho_ten', 'Họ tên', 150],
    ['loai', 'Loại', 110],
    ['tt', 'Trạng thái HS lúc sửa', 110],
    ['noi_dung', 'Nội dung', 380],
    ['ly_do', 'Lý do', 180],
    ['nguoi', 'Người sửa', 110],
  ];
  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title={def.label}
        right={
          <Group gap={4}>
            <Select size="xs" w={280} data={KIEU.map((k) => ({ value: k.key, label: k.label }))} value={kieu} onChange={(v) => v && navigate(`/giam-dinh/nhat-ky/${v}`)} allowDeselect={false} />
            <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span style={{ fontSize: 12 }}>~</span>
            <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
            <input style={{ ...INP, width: 120 }} placeholder="MA_LK" value={maLk} onChange={(e) => setMaLk(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void load()} />
            <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>{busy ? 'Đang tải…' : 'Tải lại'}</button>
            <button
              type="button"
              style={BTN}
              onClick={() =>
                setPreview(
                  `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4 landscape;margin:8mm}body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px;vertical-align:top}h3{text-align:center;margin:4px}</style></head><body><b>${esc(site?.organizationRef.display || '')}</b><h3>${esc(def.label.toUpperCase())}</h3><div style="text-align:center"><i>Từ ngày ${dmy(from)} đến ngày ${dmy(to)}</i></div><table><tr><th>STT</th>${COLS.map((c) => `<th>${c[1]}</th>`).join('')}</tr>${view.map((r) => `<tr><td>${r.stt}</td>${COLS.map((c) => `<td>${esc(String(r[c[0]] ?? ''))}</td>`).join('')}</tr>`).join('')}</table><p>Tổng: ${view.length} dòng, ${soHs} hồ sơ</p></body></html>`
                )
              }
            >
              In
            </button>
            <button type="button" style={BTN} onClick={() => downloadCsv(`${def.winsoft}_${from}_${to}.csv`, toCsv(['STT', ...COLS.map((c) => c[1])], view.map((r) => [r.stt, ...COLS.map((c) => String(r[c[0]] ?? ''))])))}>Xuất Excel</button>
          </Group>
        }
      >
        <Text size="xs" mb={4}>{view.length} dòng · {soHs} hồ sơ · ghi tự động khi sửa chi phí (F4), thêm DVKT, đổi ngày vào / ra trên màn Kiểm duyệt BV01</Text>
        <WsGrid height="calc(100dvh - 240px)" rows={view} rowKey={(r) => String(r._key)} emptyText="Không có chỉnh sửa trong kỳ" onRowDoubleClick={() => navigate('/giam-dinh')} columns={[{ field: 'stt', caption: 'STT', width: 40, align: 'right' }, ...COLS.map(([field, caption, width]) => ({ field: String(field), caption, width }))]} />
      </WsGroup>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title={def.label} html={preview || ''} fileName={def.winsoft} />
    </div>
  );
}

export function ThuocDuyetBv01Page(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const [kho, setKho] = useState('');
  const [rows, setRows] = useState<ReturnType<typeof doiChieuThuocDuyet>>([]);
  const [hs, setHs] = useState<{ maLk: string; enc: string; ten?: string; st: string }[]>([]);
  const [chiLech, setChiLech] = useState(false);
  const [lyDo, setLyDo] = useState('');
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!site?.cskcbCode || !site.organizationId) return;
    setBusy(true);
    try {
      const [encs, claims] = await Promise.all([listBhytEncountersBetween(medplum, site, from, to), claimsByMaLk(medplum, site)]);
      const duyet = encs
        .map((e) => ({ e, maLk: maLkFromEncounter(e), c: claims.get(maLkFromEncounter(e)) as Claim | undefined }))
        .filter((x) => x.c && ['ready', 'submitted'].includes(claimStatusOf(x.c)));
      setHs(duyet.map((x) => ({ maLk: x.maLk, enc: `Encounter/${x.e.id}`, ten: x.e.subject?.display, st: claimStatusOf(x.c) })));
      const refs = duyet.map((x) => `Encounter/${x.e.id}`);
      const charges: ChargeItem[] = [];
      for (let i = 0; i < refs.length; i += 40) charges.push(...(await fetchAll<ChargeItem>(medplum, 'ChargeItem', { _compartment: `Organization/${site.organizationId}`, context: refs.slice(i, i + 40).join(',') }, 5000)));
      const xuat = await coreReq<{ rows: { medication_code: string; name: string; qty: number }[] }>('GET', `/bc/xuat-thuoc?${new URLSearchParams({ cskcbCode: site.cskcbCode, from, to, loai: 'toa', ...(kho ? { kho } : {}) })}`);
      setRows(doiChieuThuocDuyet(tongThuocDuyet(charges), xuat.rows));
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }, [from, kho, medplum, site, to]);
  const view = useMemo(() => rows.filter((r) => !chiLech || r.chenh !== 0), [chiLech, rows]);
  const tong = view.reduce((a, r) => a + r.thanh_tien_bh, 0);
  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title="Cập nhật QL tồn thuốc duyệt BV01"
        right={
          <Group gap={4}>
            <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span style={{ fontSize: 12 }}>~</span>
            <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
            <input style={{ ...INP, width: 90 }} placeholder="Kho (trống = tất cả)" value={kho} onChange={(e) => setKho(e.target.value)} />
            <label style={{ fontSize: 12 }}><input type="checkbox" checked={chiLech} onChange={(e) => setChiLech(e.target.checked)} /> Chỉ dòng lệch</label>
            <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void load()}>{busy ? 'Đang tính…' : 'Tổng hợp'}</button>
            <button type="button" style={BTN} onClick={() => downloadCsv(`ThuocDuyetBV01_${from}_${to}.csv`, toCsv(['Mã', 'Tên thuốc', 'ĐVT', 'SL duyệt BV01', 'Số HS', 'SL xuất kho (toa)', 'Chênh lệch', 'Tiền BH'], view.map((r) => [r.ma, r.ten, r.dvt, r.sl_bv01, r.so_hs, r.sl_xuat, r.chenh, r.thanh_tien_bh])))}>Xuất Excel</button>
          </Group>
        }
      >
        <Text size="xs" mb={4}>{hs.length} hồ sơ đã lưu / gửi BV01 trong kỳ · {view.length} thuốc · tiền BHYT {money(tong)} · chênh lệch = xuất kho theo toa − SL trên BV01 (thuốc ngoài BHYT / tách toa không tính)</Text>
        <WsGrid
          height="calc(100dvh - 300px)"
          rows={view}
          rowKey={(r) => String(r._key)}
          emptyText="Bấm Tổng hợp"
          columns={[
            { field: 'ma', caption: 'Mã thuốc', width: 90 },
            { field: 'ten', caption: 'Tên thuốc', width: 260 },
            { field: 'dvt', caption: 'ĐVT', width: 50 },
            { field: 'sl_bv01', caption: 'SL duyệt BV01', width: 90, align: 'right' },
            { field: 'so_hs', caption: 'Số HS', width: 55, align: 'right' },
            { field: 'sl_xuat', caption: 'SL xuất kho', width: 85, align: 'right' },
            { field: 'chenh', caption: 'Chênh lệch', width: 80, align: 'right', render: (r) => <span style={{ color: Number(r.chenh) ? '#c00' : undefined, fontWeight: Number(r.chenh) ? 600 : undefined }}>{String(r.chenh)}</span> },
            { field: 'thanh_tien_bh', caption: 'Tiền BHYT', width: 100, align: 'right', render: (r) => money(Number(r.thanh_tien_bh)) },
          ]}
        />
        <Group mt={6} gap={6}>
          <TextInput size="xs" w={320} placeholder="Ghi chú / lý do chốt (bắt buộc với hồ sơ đã lưu BV01)" value={lyDo} onChange={(e) => setLyDo(e.currentTarget.value)} />
          <button
            type="button"
            style={{ ...BTN, fontWeight: 600 }}
            disabled={!hs.length || !lyDo.trim() || !site?.cskcbCode}
            onClick={async () => {
              if (!site?.cskcbCode) return;
              try {
                const ky = `${dmy(from)}–${dmy(to)}`;
                for (let i = 0; i < hs.length; i += 400)
                  await bv01Log(
                    site.cskcbCode,
                    hs.slice(i, i + 400).map((h) => ({ maLk: h.maLk, encounterRef: h.enc, patient: h.ten, loai: 'thuoc-duyet' as const, trangThaiHs: h.st, noiDung: `Chốt thuốc duyệt BV01 kỳ ${ky}`, sau: { ky: [from, to], kho: kho || null }, lyDo: lyDo.trim() }))
                  );
                showNotification({ color: 'teal', message: `Đã chốt số liệu thuốc duyệt BV01 cho ${hs.length} hồ sơ` });
              } catch (e) {
                showNotification({ color: 'red', message: (e as Error).message });
              }
            }}
          >
            Cập nhật (chốt số liệu kỳ)
          </button>
          {rows.some((r) => r.chenh) && <Alert color="orange" p={2}><Text size="xs">Có thuốc lệch giữa BV01 và xuất kho — kiểm tra toa / tách toa trước khi chốt.</Text></Alert>}
        </Group>
      </WsGroup>
    </div>
  );
}
