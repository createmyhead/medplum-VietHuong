/**
 * Đợt 9b — tủ trực (lib/tu-truc, core /tt/*):
 *   Xuất cho BN   frmKB_XuatThuocTuTruc_BN, frmHIS_KeToaThuocTuTruc_PK / _VTTH_CLS, frmLab_XuatVTTH_HoaChat, frmChonKho_Phong
 *   Cơ số         frmCoSoTuTruc — cơ số, tồn, cần bù (in phiếu đề nghị bù tủ)
 *   Bảng kê       frmDuoc_BangKeThuocTuTruc
 */
import { Alert, Checkbox, Group, NumberInput, Select, Tabs, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { formatHumanName } from '@medplum/core';
import type { Encounter, Patient, Reference } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { downloadCsv, toCsv } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { byIds, fetchAll } from '../lib/bc-medplum';
import { listStock, type StockRow } from '../lib/core-api';
import { NGUON_TT, ttBangKe, ttCoSo, ttDs, ttHuy, ttSaveCoSo, ttXuat, type CoSoRow, type TtLoai, type TtNguon, type TtPhieu } from '../lib/tu-truc';
import { PrintPreviewEditModal } from './HeThongPages';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 24, fontSize: 12, border: '1px solid #a5acb5' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const money = (v: number): string => Math.round(v).toLocaleString('vi-VN');
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const dmy = (s: string): string => s.slice(0, 10).split('-').reverse().join('/');
const KHO_TU = [
  { value: 'tutruc', label: 'Tủ trực (chung)' },
  { value: 'tutruc-kham', label: 'Tủ trực phòng khám' },
  { value: 'tutruc-cls', label: 'Tủ trực CLS' },
  { value: 'tutruc-xn', label: 'Tủ hóa chất XN' },
];
const LOAI: { value: TtLoai; label: string }[] = [
  { value: 'thuoc', label: 'Thuốc' },
  { value: 'vtth', label: 'VTYT tiêu hao' },
  { value: 'hoa-chat', label: 'Hóa chất' },
];
type Luot = { _key: string; patientRef: string; hoTen: string; namSinh: string; gio: string };
type Dong = { _key: string; ma: string; ten: string; ton: number; sl: number; loai: TtLoai };

function phieuHtml(site: string, p: { so_phieu: string; kho: string; patient_display: string | null; lines: { ten: string; dvt: string | null; sl: number; tien: number; allocs: { lot: string }[] }[]; tong: number; created_at?: string }): string {
  const tr = p.lines.map((l, i) => `<tr><td>${i + 1}</td><td>${esc(l.ten)}</td><td>${esc(l.dvt || '')}</td><td>${esc(l.allocs.map((a) => a.lot).join(', '))}</td><td class="r">${l.sl}</td><td class="r">${money(l.tien)}</td></tr>`).join('');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A5;margin:8mm}body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px}.r{text-align:right}h3{text-align:center;margin:4px}</style></head><body><b>${esc(site)}</b><h3>PHIẾU XUẤT TỦ TRỰC</h3><div>Số phiếu: <b>${esc(p.so_phieu)}</b> · Tủ: ${esc(p.kho)} · Ngày: ${dmy(p.created_at || today())}</div><div>Người bệnh: <b>${esc(p.patient_display || '')}</b></div><table><tr><th>STT</th><th>Tên thuốc / vật tư</th><th>ĐVT</th><th>Lô</th><th>SL</th><th>Thành tiền</th></tr>${tr}<tr><th colspan="5" class="r">Tổng cộng</th><th class="r">${money(p.tong)}</th></tr></table><table style="border:none;margin-top:12px"><tr>${['NGƯỜI NHẬN', 'NGƯỜI XUẤT'].map((x) => `<td style="border:none;text-align:center"><b>${x}</b><br/><i>(Ký, ghi rõ họ tên)</i></td>`).join('')}</tr></table></body></html>`;
}

function XuatTab(props: { onPrint: (t: string, h: string) => void }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [sp] = useSearchParams();
  const [ngay, setNgay] = useState(today());
  const [kho, setKho] = useState(sp.get('kho') || 'tutruc');
  const [nguon, setNguon] = useState<TtNguon>((sp.get('nguon') as TtNguon) || 'kham');
  const [luot, setLuot] = useState<Luot[]>([]);
  const [cur, setCur] = useState<Luot>();
  const [ton, setTon] = useState<StockRow[]>([]);
  const [chonMa, setChonMa] = useState<string | null>(null);
  const [sl, setSl] = useState<number | string>(1);
  const [loai, setLoai] = useState<TtLoai>('thuoc');
  const [dong, setDong] = useState<Dong[]>([]);
  const [tinhTien, setTinhTien] = useState(true);
  const [phieu, setPhieu] = useState<TtPhieu[]>([]);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const loadLuot = useCallback(async () => {
    if (!site?.organizationId) return;
    try {
      const encs = await fetchAll<Encounter>(medplum, 'Encounter', { _compartment: `Organization/${site.organizationId}`, date: [`ge${ngay}`, `le${ngay}T23:59:59`], _sort: '-date' }, 2000);
      const pts = await byIds<Patient>(medplum, 'Patient', encs.map((e) => e.subject?.reference));
      setLuot(
        encs
          .filter((e) => e.status !== 'entered-in-error' && e.status !== 'cancelled' && e.subject?.reference?.startsWith('Patient/'))
          .map((e) => {
            const p = pts.get(e.subject?.reference || '');
            return { _key: e.id as string, patientRef: e.subject?.reference || '', hoTen: p?.name?.[0] ? formatHumanName(p.name[0]) : e.subject?.display || '', namSinh: p?.birthDate?.slice(0, 4) || '', gio: e.period?.start?.slice(11, 16) || '' };
          })
      );
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [medplum, ngay, site?.organizationId]);
  useEffect(() => {
    void loadLuot();
  }, [loadLuot]);
  const loadTon = useCallback(async () => {
    if (code) setTon(await listStock(code, kho).catch(() => []));
  }, [code, kho]);
  useEffect(() => {
    void loadTon();
    setDong([]);
  }, [loadTon]);
  const loadPhieu = useCallback(async () => {
    if (code && cur) setPhieu((await ttDs(code, { encounterRef: `Encounter/${cur._key}` }).catch(() => ({ rows: [] }))).rows);
    else setPhieu([]);
  }, [code, cur]);
  useEffect(() => {
    void loadPhieu();
  }, [loadPhieu]);

  const hang = useMemo(() => {
    const m = new Map<string, { value: string; label: string; ten: string; ton: number }>();
    for (const r of ton) {
      const o = m.get(r.medication_code) || { value: r.medication_code, label: '', ten: r.medication_name || r.medication_code, ton: 0 };
      o.ton += Number(r.qty_on_hand);
      o.label = `${o.value} · ${o.ten} — tồn ${o.ton}`;
      m.set(r.medication_code, o);
    }
    return [...m.values()].filter((x) => x.ton > 0);
  }, [ton]);
  const them = (): void => {
    const h = hang.find((x) => x.value === chonMa);
    const n = Number(sl);
    if (!h || !(n > 0)) return;
    const da = dong.find((d) => d.ma === h.value);
    if ((da?.sl || 0) + n > h.ton) return void showNotification({ color: 'red', message: `Tủ chỉ còn ${h.ton}` });
    setDong(da ? dong.map((d) => (d.ma === h.value ? { ...d, sl: d.sl + n } : d)) : [...dong, { _key: h.value, ma: h.value, ten: h.ten, ton: h.ton, sl: n, loai }]);
    setChonMa(null);
    setSl(1);
  };
  const xuat = async (): Promise<void> => {
    if (!site || !cur || !dong.length) return;
    setBusy(true);
    setErr('');
    try {
      const r = await ttXuat(medplum, site, { kho, nguon, encounterId: cur._key, patient: { reference: cur.patientRef, display: cur.hoTen } as Reference<Patient>, lines: dong.map((d) => ({ ma: d.ma, ten: d.ten, sl: d.sl, loai: d.loai })), tinhTien });
      showNotification({ color: 'teal', message: `Phiếu ${r.phieu.so_phieu}: ${money(r.phieu.tong)}₫${r.charges ? ` · ${r.charges} dòng chờ thu` : ''}` });
      props.onPrint('Phiếu xuất tủ trực', phieuHtml(site.organizationRef.display || '', { ...r.phieu, kho, patient_display: cur.hoTen }));
      setDong([]);
      await Promise.all([loadTon(), loadPhieu()]);
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Group gap={6} mb={6} align="flex-end">
        <input type="date" style={INP} value={ngay} onChange={(e) => setNgay(e.target.value)} />
        <Select size="xs" data={KHO_TU} value={kho} onChange={(v) => setKho(v || 'tutruc')} w={190} allowDeselect={false} />
        <Select size="xs" data={NGUON_TT} value={nguon} onChange={(v) => setNguon((v as TtNguon) || 'kham')} w={140} allowDeselect={false} />
        <button type="button" style={BTN} onClick={() => void loadLuot()}>Tải lại</button>
      </Group>
      {err && <Alert color="red" p={6} mb={6} withCloseButton onClose={() => setErr('')}><Text size="xs">{err}</Text></Alert>}
      <Group align="flex-start" wrap="nowrap" gap={8}>
        <div style={{ width: 330 }}>
          <WsGrid height="calc(100dvh - 230px)" rows={luot as unknown as Record<string, unknown>[]} rowKey={(r) => String(r._key)} selectedKey={cur?._key} onRowClick={(r) => setCur(r as unknown as Luot)} emptyText="Không có lượt khám"
            columns={[{ field: 'gio', caption: 'Giờ', width: 45 }, { field: 'hoTen', caption: 'Họ tên', width: 170 }, { field: 'namSinh', caption: 'NS', width: 45 }]} />
        </div>
        <div style={{ flex: 1 }}>
          <WsGroup title={`Xuất tủ trực${cur ? ` — ${cur.hoTen}` : ''}`}>
            <Group gap={6} align="flex-end">
              <Select size="xs" label="Thuốc / vật tư trong tủ" data={hang} value={chonMa} onChange={setChonMa} searchable w={360} nothingFoundMessage="Tủ trống" />
              <NumberInput size="xs" label="SL" value={sl} onChange={setSl} min={0.01} w={80} />
              <Select size="xs" label="Loại" data={LOAI} value={loai} onChange={(v) => setLoai((v as TtLoai) || 'thuoc')} w={130} allowDeselect={false} />
              <button type="button" style={BTN} disabled={!chonMa} onClick={them}>Thêm</button>
            </Group>
            <WsGrid height={180} rows={dong as unknown as Record<string, unknown>[]} rowKey={(r) => String(r._key)} emptyText="Chưa chọn thuốc / vật tư"
              columns={[
                { field: 'ma', caption: 'Mã', width: 90 },
                { field: 'ten', caption: 'Tên', width: 240 },
                { field: 'loai', caption: 'Loại', width: 80, render: (r) => LOAI.find((l) => l.value === r.loai)?.label || '' },
                { field: 'sl', caption: 'SL', width: 50, align: 'right' },
                { field: 'ton', caption: 'Tồn', width: 50, align: 'right' },
                { field: '_x', caption: '', width: 40, render: (r) => <a href="#" onClick={(e) => { e.preventDefault(); setDong(dong.filter((d) => d.ma !== r.ma)); }}>Xóa</a> },
              ]} />
            <Group gap={8} mt={4}>
              <Checkbox size="xs" label="Tính tiền cho người bệnh (chờ thu ở thu ngân)" checked={tinhTien} onChange={(e) => setTinhTien(e.currentTarget.checked)} />
              <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy || !cur || !dong.length} onClick={() => void xuat()}>Xuất tủ trực</button>
            </Group>
          </WsGroup>
          <WsGroup title="Phiếu xuất tủ trực của lượt khám">
            <WsGrid height={170} rows={phieu as unknown as Record<string, unknown>[]} rowKey={(r) => String(r.id)} emptyText={cur ? 'Chưa có phiếu' : 'Chọn người bệnh'}
              columns={[
                { field: 'so_phieu', caption: 'Số phiếu', width: 100 },
                { field: 'created_at', caption: 'Giờ', width: 110, render: (r) => new Date(String(r.created_at)).toLocaleString('vi-VN') },
                { field: 'kho', caption: 'Tủ', width: 90 },
                { field: 'hang', caption: 'Thuốc / vật tư', width: 260, render: (r) => (r as unknown as TtPhieu).lines.map((l) => `${l.ten} ×${l.sl}`).join('; ') },
                { field: 'tong', caption: 'Tiền', width: 80, align: 'right', render: (r) => money(Number(r.tong)) },
                { field: 'status', caption: 'TT', width: 70, render: (r) => (r.status === 'huy' ? `Hủy: ${r.ly_do_huy || ''}` : '') },
                {
                  field: '_a',
                  caption: '',
                  width: 90,
                  render: (r) => {
                    const p = r as unknown as TtPhieu;
                    return (
                      <Group gap={6}>
                        <a href="#" onClick={(e) => { e.preventDefault(); props.onPrint('Phiếu xuất tủ trực', phieuHtml(site?.organizationRef.display || '', p)); }}>In</a>
                        {p.status === 'xuat' && (
                          <a href="#" style={{ color: '#c92a2a' }} onClick={async (e) => {
                            e.preventDefault();
                            const ly = window.prompt(`Lý do hủy phiếu ${p.so_phieu}`);
                            if (!ly?.trim() || !site) return;
                            try {
                              await ttHuy(medplum, site, p, ly.trim());
                              await Promise.all([loadTon(), loadPhieu()]);
                            } catch (er) {
                              setErr((er as Error).message);
                            }
                          }}>Hủy</a>
                        )}
                      </Group>
                    );
                  },
                },
              ]} />
          </WsGroup>
        </div>
      </Group>
    </>
  );
}

function CoSoTab(props: { onPrint: (t: string, h: string) => void }): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [kho, setKho] = useState('tutruc');
  const [rows, setRows] = useState<CoSoRow[]>([]);
  const [sua, setSua] = useState<Record<string, number>>({});
  const load = useCallback(async () => {
    if (!code) return;
    try {
      setRows((await ttCoSo(code, kho)).rows);
      setSua({});
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  }, [code, kho]);
  useEffect(() => {
    void load();
  }, [load]);
  const luu = async (): Promise<void> => {
    const out = rows.map((r) => ({ ma: r.ma, ten: r.ten, dvt: r.dvt, co_so: sua[r.ma] ?? r.co_so })).filter((r) => r.co_so > 0);
    try {
      await ttSaveCoSo(code, kho, out);
      showNotification({ color: 'teal', message: `Đã lưu cơ số ${out.length} mặt hàng` });
      await load();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  const inBu = (): void => {
    const bu = rows.filter((r) => r.can_bu > 0);
    const tr = bu.map((r, i) => `<tr><td>${i + 1}</td><td>${esc(r.ma)}</td><td>${esc(r.ten)}</td><td>${esc(r.dvt || '')}</td><td class="r">${r.co_so}</td><td class="r">${r.ton}</td><td class="r"><b>${r.can_bu}</b></td></tr>`).join('');
    props.onPrint(
      'Phiếu đề nghị bù tủ trực',
      `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4;margin:10mm}body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px}.r{text-align:right}h3{text-align:center}</style></head><body><b>${esc(site?.organizationRef.display || '')}</b><h3>PHIẾU ĐỀ NGHỊ BÙ CƠ SỐ TỦ TRỰC</h3><div>Tủ: ${esc(KHO_TU.find((k) => k.value === kho)?.label || kho)} · Ngày ${dmy(today())}</div><table><tr><th>STT</th><th>Mã</th><th>Tên</th><th>ĐVT</th><th>Cơ số</th><th>Tồn</th><th>Cần bù</th></tr>${tr}</table><p>Lập phiếu chuyển kho (Dược › Xuất chuyển kho) từ kho chẵn / lẻ sang tủ theo số cần bù.</p></body></html>`
    );
  };
  return (
    <>
      <Group gap={6} mb={6}>
        <Select size="xs" data={KHO_TU} value={kho} onChange={(v) => setKho(v || 'tutruc')} w={190} allowDeselect={false} />
        <button type="button" style={BTN} onClick={() => void load()}>Tải lại</button>
        <button type="button" style={BTN} onClick={() => void luu()}>Lưu cơ số</button>
        <button type="button" style={BTN} disabled={!rows.some((r) => r.can_bu > 0)} onClick={inBu}>In đề nghị bù</button>
        <Text size="xs" c="dimmed">Nhập cơ số = 0 để bỏ khỏi danh sách cơ số. Mặt hàng có tồn trong tủ nhưng chưa khai báo hiện chữ nghiêng.</Text>
      </Group>
      <WsGrid height="calc(100dvh - 200px)" rows={rows as unknown as Record<string, unknown>[]} rowKey={(r) => String(r.ma)} emptyText="Tủ chưa có cơ số / tồn"
        columns={[
          { field: 'ma', caption: 'Mã', width: 100, render: (r) => <span style={{ fontStyle: r.co_khai_bao ? undefined : 'italic' }}>{String(r.ma)}</span> },
          { field: 'ten', caption: 'Tên thuốc / vật tư', width: 280 },
          { field: 'dvt', caption: 'ĐVT', width: 60 },
          { field: 'co_so', caption: 'Cơ số', width: 90, align: 'right', render: (r) => <input type="number" min={0} style={{ ...INP, width: 70, textAlign: 'right' }} value={sua[String(r.ma)] ?? Number(r.co_so)} onChange={(e) => setSua({ ...sua, [String(r.ma)]: Number(e.target.value) || 0 })} /> },
          { field: 'ton', caption: 'Tồn', width: 70, align: 'right' },
          { field: 'can_bu', caption: 'Cần bù', width: 70, align: 'right', render: (r) => <b style={{ color: Number(r.can_bu) > 0 ? '#c92a2a' : undefined }}>{Number(r.can_bu)}</b> },
        ]} />
    </>
  );
}

function BangKeTab(props: { onPrint: (t: string, h: string) => void }): React.JSX.Element {
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [from, setFrom] = useState(today().slice(0, 8) + '01');
  const [to, setTo] = useState(today());
  const [kho, setKho] = useState<string | null>(null);
  const [rows, setRows] = useState<Record<string, unknown>[]>([]);
  const COLS: [string, string][] = [['ma', 'Mã'], ['ten', 'Tên thuốc / vật tư'], ['dvt', 'ĐVT'], ['so_luong', 'Số lượng'], ['thanh_tien', 'Thành tiền'], ['so_phieu', 'Số phiếu'], ['so_bn', 'Số BN']];
  const load = async (): Promise<void> => {
    try {
      setRows((await ttBangKe(code, from, to, kho || undefined)).rows.map((r) => ({ ...r, _key: r.ma })));
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  const tong = rows.reduce((a, r) => a + Number(r.thanh_tien || 0), 0);
  const print = (): void =>
    props.onPrint(
      'Bảng kê thuốc xuất tủ trực',
      `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4;margin:10mm}body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px}.r{text-align:right}h3{text-align:center;margin:4px}</style></head><body><b>${esc(site?.organizationRef.display || '')}</b><h3>BẢNG KÊ THUỐC, VẬT TƯ XUẤT TỦ TRỰC</h3><div style="text-align:center"><i>Từ ngày ${dmy(from)} đến ngày ${dmy(to)}</i></div><table><tr><th>STT</th>${COLS.map(([, c]) => `<th>${c}</th>`).join('')}</tr>${rows.map((r, i) => `<tr><td>${i + 1}</td>${COLS.map(([k]) => `<td class="${typeof r[k] === 'number' ? 'r' : ''}">${esc(typeof r[k] === 'number' ? money(r[k] as number) : String(r[k] ?? ''))}</td>`).join('')}</tr>`).join('')}<tr><th colspan="5" class="r">Tổng cộng</th><th class="r">${money(tong)}</th><th colspan="2"></th></tr></table></body></html>`
    );
  return (
    <>
      <Group gap={6} mb={6}>
        <span style={{ fontSize: 12 }}>Từ ngày</span>
        <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
        <span style={{ fontSize: 12 }}>Đến ngày</span>
        <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
        <Select size="xs" placeholder="Tất cả tủ" data={KHO_TU} value={kho} onChange={setKho} clearable w={190} />
        <button type="button" style={BTN} onClick={() => void load()}>Lấy dữ liệu</button>
        <button type="button" style={BTN} disabled={!rows.length} onClick={print}>In</button>
        <button type="button" style={BTN} disabled={!rows.length} onClick={() => downloadCsv(`bang-ke-tu-truc_${from}_${to}.csv`, toCsv(COLS.map(([, c]) => c), rows.map((r) => COLS.map(([k]) => String(r[k] ?? '')))))}>Excel</button>
        <Text size="xs">Tổng {money(tong)}₫</Text>
      </Group>
      <WsGrid height="calc(100dvh - 200px)" rows={rows} rowKey={(r) => String(r._key)} emptyText="Bấm Lấy dữ liệu"
        columns={COLS.map(([k, c]) => ({ field: k, caption: c, width: k === 'ten' ? 280 : 90, align: ['so_luong', 'thanh_tien', 'so_phieu', 'so_bn'].includes(k) ? ('right' as const) : undefined, render: k === 'thanh_tien' ? (r: Record<string, unknown>) => money(Number(r[k])) : undefined }))} />
    </>
  );
}

export function TuTrucPage(): React.JSX.Element {
  const [preview, setPreview] = useState<{ title: string; html: string }>();
  const onPrint = (title: string, html: string): void => setPreview({ title, html });
  return (
    <div style={{ padding: 8 }}>
      <Tabs defaultValue="xuat" keepMounted={false}>
        <Tabs.List>
          <Tabs.Tab value="xuat">Xuất tủ trực cho người bệnh</Tabs.Tab>
          <Tabs.Tab value="co-so">Cơ số tủ trực</Tabs.Tab>
          <Tabs.Tab value="bang-ke">Bảng kê xuất tủ trực</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="xuat" pt={6}><XuatTab onPrint={onPrint} /></Tabs.Panel>
        <Tabs.Panel value="co-so" pt={6}><CoSoTab onPrint={onPrint} /></Tabs.Panel>
        <Tabs.Panel value="bang-ke" pt={6}><BangKeTab onPrint={onPrint} /></Tabs.Panel>
      </Tabs>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title={preview?.title || ''} html={preview?.html || ''} fileName={preview?.title} />
    </div>
  );
}
