/**
 * Đợt 9j:
 *   GiftCodePage           /uu-dai/gift-code            DS nhận GiftCode (Card) + xác nhận cấp phát (frmHis_DSUuDai_NhanGiftCode, frmHis_ViewXacNhan_NhanGiftCode)
 *   KskThongKeDvPage       /ksk/bao-cao/thong-ke-dv     Thống kê chỉ định DV KSK — sổ KSK (frmKBSo_KSK_ThongKe_DVKSK)
 *   ChuyenDoiDoiTuongPage  /vien-phi/chuyen-doi-doi-tuong  Chuyển đổi đối tượng DVKT - thuốc, VTYT (frmChuyenDoiDoiTuong_DVKT_Thuoc)
 */
import { Group, Modal, Tabs, Text, Textarea } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { ChargeItem, Claim, Encounter } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { downloadCsv, toCsv } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { fetchAll } from '../lib/bc-medplum';
import { bv01Log } from '../lib/bhyt-bv01';
import { claimsByMaLk, claimStatusOf, isBhytEncounter, maLkFromEncounter } from '../lib/bhyt-claim';
import { applyChargeEdit } from '../lib/bhyt-edit';
import { listContracts } from '../lib/ksk-hd';
import {
  docGiftCsv,
  dongChuyenDoi,
  GIFT_CSV_COLS,
  giftDs,
  giftHuyPhat,
  giftPhat,
  giftSave,
  giftXoa,
  kiemTraChuyenDoi,
  kskThongKeDv,
  type DoiTuongDong,
  type GiftIn,
  type GiftRow,
  type KskTk,
} from '../lib/uu-dai-9j';
import { PrintPreviewEditModal } from './HeThongPages';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 24, fontSize: 12, border: '1px solid #a5acb5', padding: '0 4px' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const firstOfMonth = (): string => `${today().slice(0, 8)}01`;
const dmy = (s?: string | null): string => (s ? s.slice(0, 10).split('-').reverse().join('/') : '');
const vn = (iso?: string | null): string => (iso ? new Date(iso).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const esc = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const money = (v: number | string | null | undefined): string => Math.round(Number(v) || 0).toLocaleString('vi-VN');
const err = (e: unknown): void => {
  showNotification({ color: 'red', message: (e as Error).message });
};
const ok = (m: string): void => {
  showNotification({ color: 'teal', message: m });
};

// ============================== GiftCode ==============================
const GIFT_EMPTY: GiftIn = { hoTen: '', soLuong: 1 };

export function GiftCodePage(): React.JSX.Element {
  const { site } = useActiveSite();
  const c = site?.cskcbCode || '';
  const [dot, setDot] = useState('');
  const [dots, setDots] = useState<{ dot: string; n: number; da_phat: number }[]>([]);
  const [tab, setTab] = useState<string | null>('ds');
  const [q, setQ] = useState('');
  const [rows, setRows] = useState<GiftRow[]>([]);
  const [form, setForm] = useState<GiftIn>();
  const [huy, setHuy] = useState<GiftRow>();
  const [lyDo, setLyDo] = useState('');
  const [preview, setPreview] = useState<string>();
  const [busy, setBusy] = useState(false);
  const load = useCallback(async () => {
    if (!c) return;
    try {
      const r = await giftDs(c, { dot: dot || undefined, daPhat: tab === 'xac-nhan' ? '0' : undefined, q: q.trim() || undefined });
      setRows(r.rows);
      setDots(r.dots);
    } catch (e) {
      err(e);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [c, dot, tab]);
  useEffect(() => {
    void load();
  }, [load]);
  const act = async (f: () => Promise<unknown>, m: string): Promise<void> => {
    setBusy(true);
    try {
      await f();
      ok(m);
      await load();
    } catch (e) {
      err(e);
    } finally {
      setBusy(false);
    }
  };
  const importCsv = async (file: File): Promise<void> => {
    const r = docGiftCsv(await file.text(), dot);
    if (!r.rows.length) return void showNotification({ color: 'red', message: r.loi.join('; ') || 'Tệp không có dữ liệu' });
    await act(() => giftSave(c, r.rows), `Đã nhập ${r.rows.length} khách hàng${r.loi.length ? ` · bỏ qua ${r.loi.length} dòng` : ''}`);
  };
  const xacNhan = tab === 'xac-nhan';
  const view = rows.map((r, i) => ({
    _key: r.id,
    stt: i + 1,
    dot: r.dot,
    ma_bn: r.ma_bn || '',
    ten: r.ho_ten,
    ns: dmy(r.ngay_sinh),
    cmnd: r.cmnd || '',
    the: r.the_bhyt || '',
    dc: r.dia_chi || '',
    sl: r.so_luong,
    da: r.da_phat ? '✓' : '',
    ngay: vn(r.ngay_phat),
    user: r.user_phat || '',
    code: r.ma_code || '',
    gc: r.ghi_chu || '',
  }));
  const COLS: [keyof (typeof view)[number], string, number][] = [
    ['dot', 'Đợt', 60],
    ['ma_bn', 'Mã BN', 80],
    ['ten', 'Họ tên', 160],
    ['ns', 'Ngày sinh', 80],
    ['cmnd', 'CMND', 100],
    ['the', 'Số thẻ BHYT', 120],
    ['dc', 'Địa chỉ', 180],
    ['sl', 'SL GiftCode', 70],
    ['da', 'Đã phát', 55],
    ['ngay', 'Ngày Phát', 110],
    ['user', 'User Phát', 110],
    ['code', 'Mã code', 90],
  ];
  const sel = (id: string): GiftRow | undefined => rows.find((r) => r.id === id);
  return (
    <div style={{ padding: 8 }}>
      <Tabs value={tab} onChange={setTab}>
        <Tabs.List>
          <Tabs.Tab value="ds">Khai báo danh sách nhận GiftCode (Card)</Tabs.Tab>
          <Tabs.Tab value="xac-nhan">Bệnh nhân chưa nhận GiftCode — cấp phát</Tabs.Tab>
        </Tabs.List>
      </Tabs>
      <WsGroup
        style={{ marginTop: 6 }}
        title={xacNhan ? 'Bệnh nhân chưa nhận GiftCode' : 'Danh sách khách hàng nhận GiftCode'}
        right={
          <Group gap={4}>
            <span style={{ fontSize: 12 }}>Đợt:</span>
            <input list="gift-dots" style={{ ...INP, width: 90 }} value={dot} onChange={(e) => setDot(e.target.value)} placeholder="(tất cả)" />
            <datalist id="gift-dots">{dots.map((d) => <option key={d.dot} value={d.dot}>{`${d.n} KH · đã phát ${d.da_phat}`}</option>)}</datalist>
            <input style={{ ...INP, width: 170 }} placeholder="Tên / mã BN / CMND / thẻ / SĐT" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void load()} />
            <button type="button" style={BTN} onClick={() => void load()}>Xem</button>
            {!xacNhan && (
              <>
                <button type="button" style={BTN} onClick={() => setForm({ ...GIFT_EMPTY, dot })}>Thêm mới khách hàng nhận GiftCode</button>
                <label style={{ ...BTN, display: 'inline-flex', alignItems: 'center' }}>
                  Import Excel (CSV)
                  <input type="file" accept=".csv,text/csv" style={{ display: 'none' }} onChange={(e) => { const f = e.target.files?.[0]; e.target.value = ''; if (f) void importCsv(f); }} />
                </label>
                <button type="button" style={BTN} onClick={() => downloadCsv('Mau_NhanGiftCode.csv', toCsv(GIFT_CSV_COLS.map((x) => x[1]), [['BN0001', 'Nguyễn Văn A', '01/01/1980', '079080000001', 'DN4797912345678', 'TP.HCM', '0901234567', '1', '']]))}>Tải mẫu</button>
              </>
            )}
            <button
              type="button"
              style={BTN}
              onClick={() =>
                setPreview(
                  `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4 landscape;margin:8mm}body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px}h3{text-align:center}</style></head><body><b>${esc(site?.organizationRef.display)}</b><h3>DANH SÁCH KHÁCH HÀNG NHẬN GIFTCODE${dot ? ` — ĐỢT ${esc(dot)}` : ''}</h3><table><tr><th>STT</th>${COLS.map((x) => `<th>${x[1]}</th>`).join('')}<th>Ký nhận</th></tr>${view.map((r) => `<tr><td>${r.stt}</td>${COLS.map((x) => `<td>${esc(r[x[0]])}</td>`).join('')}<td style="width:80px"></td></tr>`).join('')}</table></body></html>`
                )
              }
            >
              In Grid
            </button>
          </Group>
        }
      >
        <WsGrid
          height="calc(100dvh - 250px)"
          rows={view}
          rowKey={(r) => String(r._key)}
          onRowDoubleClick={(r) => {
            const g = sel(String(r._key));
            if (g && !g.da_phat && !xacNhan) setForm({ id: g.id, dot: g.dot, maBn: g.ma_bn || '', hoTen: g.ho_ten, ngaySinh: g.ngay_sinh || '', cmnd: g.cmnd || '', theBhyt: g.the_bhyt || '', diaChi: g.dia_chi || '', sdt: g.sdt || '', soLuong: g.so_luong, ghiChu: g.ghi_chu || '' });
          }}
          columns={[
            { field: 'stt', caption: 'STT', width: 40, align: 'right' },
            ...COLS.map(([field, caption, width]) => ({ field: String(field), caption, width })),
            {
              field: 'x',
              caption: xacNhan ? 'Cấp phát' : 'Thao tác',
              width: 150,
              render: (r) => {
                const g = sel(String(r._key));
                if (!g) return null;
                if (!g.da_phat)
                  return (
                    <Group gap={2}>
                      <button type="button" style={{ ...BTN, height: 20 }} disabled={busy} onClick={() => { const code = window.prompt(`Mã GiftCode phát cho ${g.ho_ten} (để trống nếu thẻ không mã)`) ?? null; if (code !== null) void act(() => giftPhat(c, g.id, code.trim() || undefined), `Đã phát GiftCode cho ${g.ho_ten}`); }}>Cấp phát</button>
                      {!xacNhan && <button type="button" style={{ ...BTN, height: 20 }} disabled={busy} onClick={() => window.confirm(`Xóa ${g.ho_ten} khỏi danh sách?`) && void act(() => giftXoa(c, g.id), 'Đã xóa')}>Xóa</button>}
                    </Group>
                  );
                return <button type="button" style={{ ...BTN, height: 20 }} onClick={() => { setLyDo(''); setHuy(g); }}>Hủy phát</button>;
              },
            },
          ]}
        />
        <Text size="xs" mt={4}>{rows.length} khách hàng · đã phát {rows.filter((r) => r.da_phat).length} · tổng thẻ {rows.reduce((a, r) => a + r.so_luong, 0)}</Text>
      </WsGroup>
      <Modal opened={!!form} onClose={() => setForm(undefined)} title={form?.id ? 'Sửa khách hàng nhận GiftCode' : 'Thêm mới khách hàng nhận GiftCode'} size="lg">
        {form && (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 6 }}>
              {([['dot', 'Đợt'], ['maBn', 'Mã BN'], ['hoTen', 'Họ và tên'], ['ngaySinh', 'Ngày sinh'], ['cmnd', 'CMND / CCCD'], ['theBhyt', 'Số thẻ BHYT'], ['sdt', 'Điện thoại'], ['soLuong', 'SL GiftCode'], ['diaChi', 'Địa chỉ'], ['ghiChu', 'Ghi chú']] as [keyof GiftIn, string][]).map(([k, label]) => (
                <label key={k} style={{ fontSize: 12 }}>
                  {label}
                  <input type={k === 'ngaySinh' ? 'date' : k === 'soLuong' ? 'number' : 'text'} style={{ ...INP, width: '100%', boxSizing: 'border-box' }} value={String(form[k] ?? '')} onChange={(e) => setForm((f) => ({ ...(f as GiftIn), [k]: k === 'soLuong' ? Number(e.target.value) : e.target.value }))} />
                </label>
              ))}
            </div>
            <Group justify="flex-end" mt={8}>
              <button type="button" style={BTN} onClick={() => setForm(undefined)}>Bỏ qua</button>
              <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy} onClick={() => void act(async () => { await giftSave(c, [form]); setForm(undefined); }, 'Đã lưu')}>Lưu</button>
            </Group>
          </>
        )}
      </Modal>
      <Modal opened={!!huy} onClose={() => setHuy(undefined)} title={`Hủy phát GiftCode — ${huy?.ho_ten || ''}`}>
        <Textarea label="Lý do" value={lyDo} onChange={(e) => setLyDo(e.currentTarget.value)} autosize minRows={2} />
        <Group justify="flex-end" mt={8}>
          <button type="button" style={BTN} disabled={busy || !lyDo.trim()} onClick={() => huy && void act(async () => { await giftHuyPhat(c, huy.id, lyDo.trim()); setHuy(undefined); }, 'Đã hủy phát')}>Xác nhận</button>
        </Group>
      </Modal>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title="DS nhận GiftCode" html={preview || ''} fileName="DS_NhanGiftCode" />
    </div>
  );
}

// ============================== Thống kê DV KSK ==============================
export function KskThongKeDvPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const c = site?.cskcbCode || '';
  const [from, setFrom] = useState(firstOfMonth());
  const [to, setTo] = useState(today());
  const [hd, setHd] = useState('');
  const [nguon, setNguon] = useState<'' | 'goi' | 'them'>('');
  const [hds, setHds] = useState<{ id: string; label: string }[]>([]);
  const [tk, setTk] = useState<KskTk>();
  const [preview, setPreview] = useState<string>();
  useEffect(() => {
    if (!c) return;
    listContracts(c, {})
      .then((r) => setHds(r.map((x) => ({ id: String(x.id), label: `${x.contract_code} — ${x.company_name}` }))))
      .catch(() => setHds([]));
  }, [c]);
  const load = async (): Promise<void> => {
    try {
      setTk(await kskThongKeDv(c, from, to, { contractId: hd || undefined, nguon: nguon || undefined }));
    } catch (e) {
      err(e);
    }
  };
  const rows = (tk?.rows || []).map((r, i) => ({ _key: r.ma, stt: i + 1, nhom: r.nhom || '', ma: r.ma, ten: r.ten, so_cd: r.so_cd, da_th: r.da_th, chua: r.so_cd - r.da_th, them: r.cd_them, tien: money(r.thanh_tien), cty: money(r.cty_tra), bn: money(r.bn_tra) }));
  const COLS: [keyof (typeof rows)[number], string, number, ('right' | undefined)?][] = [
    ['nhom', 'Nhóm', 90],
    ['ma', 'Mã DV', 90],
    ['ten', 'Tên dịch vụ', 220],
    ['so_cd', 'Số chỉ định', 75, 'right'],
    ['da_th', 'Đã thực hiện', 80, 'right'],
    ['chua', 'Chưa thực hiện', 85, 'right'],
    ['them', 'CĐ thêm', 60, 'right'],
    ['tien', 'Thành tiền', 95, 'right'],
    ['cty', 'Cty trả', 95, 'right'],
    ['bn', 'NV trả', 90, 'right'],
  ];
  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title="BC | Thống kê chỉ định dịch vụ KSK (Sổ KSK)"
        right={
          <Group gap={4}>
            <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span style={{ fontSize: 12 }}>~</span>
            <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
            <select style={{ ...INP, maxWidth: 260 }} value={hd} onChange={(e) => setHd(e.target.value)}>
              <option value="">— Tất cả hợp đồng —</option>
              {hds.map((h) => <option key={h.id} value={h.id}>{h.label}</option>)}
            </select>
            <select style={INP} value={nguon} onChange={(e) => setNguon(e.target.value as typeof nguon)}>
              <option value="">Gói + chỉ định thêm</option>
              <option value="goi">Theo gói</option>
              <option value="them">Chỉ định thêm</option>
            </select>
            <button type="button" style={BTN} onClick={() => void load()}>Xem</button>
            <button type="button" style={BTN} disabled={!tk} onClick={() => tk && setPreview(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4 landscape;margin:8mm}body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px}.r{text-align:right}h3{text-align:center}</style></head><body><b>${esc(site?.organizationRef.display)}</b><h3>THỐNG KÊ CHỈ ĐỊNH DỊCH VỤ KHÁM SỨC KHỎE</h3><div style="text-align:center"><i>Từ ngày ${dmy(from)} đến ngày ${dmy(to)} · ${tk.so_nv} người khám</i></div><table><tr><th>STT</th>${COLS.map((x) => `<th>${x[1]}</th>`).join('')}</tr>${rows.map((r) => `<tr><td>${r.stt}</td>${COLS.map((x) => `<td${x[3] ? ' class="r"' : ''}>${esc(r[x[0]])}</td>`).join('')}</tr>`).join('')}<tr><td></td><td colspan="3"><b>Tổng</b></td><td class="r"><b>${tk.tong.so_cd}</b></td><td class="r"><b>${tk.tong.da_th}</b></td><td class="r"><b>${tk.tong.so_cd - tk.tong.da_th}</b></td><td></td><td class="r"><b>${money(tk.tong.thanh_tien)}</b></td><td class="r"><b>${money(tk.tong.cty_tra)}</b></td><td class="r"><b>${money(tk.tong.bn_tra)}</b></td></tr></table></body></html>`)}>In</button>
            <button type="button" style={BTN} disabled={!tk} onClick={() => downloadCsv(`ThongKe_DV_KSK_${from}_${to}.csv`, toCsv(['STT', ...COLS.map((x) => x[1])], rows.map((r) => [r.stt, ...COLS.map((x) => String(r[x[0]]))])))}>Xuất Excel</button>
          </Group>
        }
      >
        <WsGrid height="calc(100dvh - 230px)" rows={rows} rowKey={(r) => String(r._key)} groupBy={['nhom']} emptyText="Chọn kỳ rồi bấm Xem" columns={[{ field: 'stt', caption: 'STT', width: 40, align: 'right' }, ...COLS.filter((x) => x[0] !== 'nhom').map(([field, caption, width, align]) => ({ field: String(field), caption, width, align }))]} />
        {tk && <Text size="xs" mt={4}>{tk.so_nv} người khám · {tk.tong.so_cd} chỉ định · đã thực hiện {tk.tong.da_th} · thành tiền {money(tk.tong.thanh_tien)}đ (Cty {money(tk.tong.cty_tra)} · NV {money(tk.tong.bn_tra)})</Text>}
      </WsGroup>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title="Thống kê DV KSK" html={preview || ''} fileName="ThongKe_DV_KSK" />
    </div>
  );
}

// ============================== Chuyển đổi đối tượng ==============================
export function ChuyenDoiDoiTuongPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [q, setQ] = useState('');
  const [encs, setEncs] = useState<Encounter[]>([]);
  const [enc, setEnc] = useState<Encounter>();
  const [charges, setCharges] = useState<ChargeItem[]>([]);
  const [claim, setClaim] = useState<Claim>();
  const [chon, setChon] = useState<string[]>([]);
  const [moi, setMoi] = useState<DoiTuongDong>('dv');
  const [lyDo, setLyDo] = useState('');
  const [tab, setTab] = useState<'dvkt' | 'thuoc'>('dvkt');
  const [busy, setBusy] = useState(false);
  const loadEncs = async (): Promise<void> => {
    if (!site?.organizationId) return;
    try {
      const list = await fetchAll<Encounter>(medplum, 'Encounter', { _compartment: `Organization/${site.organizationId}`, date: [`ge${from}`, `le${to}T23:59:59`].join(','), _sort: '-date' }, 2000);
      const kw = q.trim().toLowerCase();
      setEncs(list.filter((e) => !kw || (e.subject?.display || '').toLowerCase().includes(kw) || (e.subject?.reference || '').toLowerCase().includes(kw) || maLkFromEncounter(e).toLowerCase().includes(kw)));
    } catch (e) {
      err(e);
    }
  };
  const open = async (e: Encounter): Promise<void> => {
    if (!site) return;
    try {
      setEnc(e);
      setChon([]);
      const [ch, claims] = await Promise.all([fetchAll<ChargeItem>(medplum, 'ChargeItem', { context: `Encounter/${e.id}` }, 2000), claimsByMaLk(medplum, site)]);
      setCharges(ch.filter((x) => x.status !== 'entered-in-error'));
      setClaim(claims.get(maLkFromEncounter(e)));
    } catch (x) {
      err(x);
    }
  };
  const encBhyt = isBhytEncounter(enc);
  const stt = claim ? claimStatusOf(claim) : 'chua-luu';
  const daChot = stt === 'ready' || stt === 'submitted';
  const rows = useMemo(() => charges.map((c) => ({ c, d: dongChuyenDoi(c, encBhyt) })), [charges, encBhyt]);
  const ktra = kiemTraChuyenDoi(rows.map((x) => x.d), chon, moi, { encBhyt, hoSoDaChot: daChot });
  const capNhat = async (): Promise<void> => {
    if (!enc || !site?.cskcbCode) return;
    if (!ktra.doi.length) return void showNotification({ color: 'yellow', message: ktra.chan[0] || 'Không có dòng cần đổi' });
    setBusy(true);
    try {
      const nk = [];
      for (const d of ktra.doi) {
        const c = charges.find((x) => x.id === d.id) as ChargeItem;
        await medplum.updateResource(applyChargeEdit(c, { nonBhyt: moi === 'dv' }));
        nk.push({ maLk: maLkFromEncounter(enc), encounterRef: `Encounter/${enc.id}`, patient: enc.subject?.display, loai: 'sua-cp' as const, trangThaiHs: stt, doiTuong: `ChargeItem/${d.id}`, noiDung: `Chuyển đối tượng ${d.ten}: ${d.doiTuong === 'bhyt' ? 'BHYT' : 'Dịch vụ'} → ${moi === 'bhyt' ? 'BHYT' : 'Dịch vụ'}`, truoc: { doiTuong: d.doiTuong }, sau: { doiTuong: moi }, lyDo: lyDo.trim() || undefined });
      }
      await bv01Log(site.cskcbCode, nk).catch(() => undefined);
      ok(`Đã chuyển ${ktra.doi.length} dòng${ktra.chan.length ? ` · bỏ qua ${ktra.chan.length}` : ''}`);
      await open(enc);
    } catch (e) {
      err(e);
    } finally {
      setBusy(false);
    }
  };
  const list = rows.filter((x) => x.d.loai === tab);
  return (
    <div style={{ padding: 8, display: 'grid', gridTemplateColumns: '340px 1fr', gap: 8 }}>
      <WsGroup
        title="Lượt khám"
        right={
          <Group gap={2}>
            <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
          </Group>
        }
      >
        <Group gap={4} mb={4}>
          <input style={{ ...INP, flex: 1 }} placeholder="Họ tên / mã BN / MA_LK" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void loadEncs()} />
          <button type="button" style={BTN} onClick={() => void loadEncs()}>Tìm</button>
        </Group>
        <WsGrid
          height="calc(100dvh - 190px)"
          rows={encs.map((e) => ({ _key: e.id as string, ten: e.subject?.display || '', ngay: vn(e.period?.start), dt: isBhytEncounter(e) ? 'BHYT' : 'Dịch vụ' }))}
          rowKey={(r) => String(r._key)}
          selectedKey={enc?.id}
          onRowClick={(r) => { const e = encs.find((x) => x.id === r._key); if (e) void open(e); }}
          columns={[
            { field: 'ten', caption: 'Họ tên', width: 140 },
            { field: 'ngay', caption: 'Ngày vào KB', width: 110 },
            { field: 'dt', caption: 'Đối tượng', width: 65 },
          ]}
        />
      </WsGroup>
      <WsGroup title="Chuyển đổi đối tượng các DVKT - Thuốc, VTTH">
        {!enc ? (
          <Text size="xs">Chọn lượt khám. Đổi từng dòng giữa BHYT và Dịch vụ (BN tự trả); dòng đã thu tiền hoặc hồ sơ đã lưu / gửi BV01 không đổi được. Mỗi lần đổi ghi nhật ký kiểm duyệt BV01.</Text>
        ) : (
          <>
            <Text size="xs" mb={4}>
              <b>{enc.subject?.display}</b> · Đối tượng BN: <b>{encBhyt ? 'BHYT' : 'Dịch vụ'}</b> · MA_LK {maLkFromEncounter(enc)} · Hồ sơ BHYT: {claim ? ({ draft: 'Nháp', 'validation-error': 'Lỗi', ready: 'Đã lưu BV01', submitted: 'Đã gửi', rejected: 'Từ chối' } as Record<string, string>)[stt] || stt : 'Chưa lưu'}
            </Text>
            <Tabs value={tab} onChange={(v) => setTab((v as 'dvkt' | 'thuoc') || 'dvkt')}>
              <Tabs.List>
                <Tabs.Tab value="dvkt">Dịch vụ ({rows.filter((x) => x.d.loai === 'dvkt').length})</Tabs.Tab>
                <Tabs.Tab value="thuoc">Thuốc ({rows.filter((x) => x.d.loai === 'thuoc').length})</Tabs.Tab>
              </Tabs.List>
            </Tabs>
            <WsGrid
              height="calc(100dvh - 330px)"
              rows={list.map(({ d }) => ({ _key: d.id, chon: '', ten: d.ten, sl: d.sl, tien: money(d.tien), bh: d.giaBhyt != null ? money(d.giaBhyt) : '', dt: d.doiTuong === 'bhyt' ? 'BHYT' : 'Dịch vụ', moi: chon.includes(d.id) && d.doiTuong !== moi ? (moi === 'bhyt' ? 'BHYT' : 'Dịch vụ') : '', tt: d.daThu ? 'Đã thu' : 'Chưa thu' }))}
              rowKey={(r) => String(r._key)}
              columns={[
                { field: 'chon', caption: 'Chọn', width: 45, render: (r) => <input type="checkbox" checked={chon.includes(String(r._key))} onChange={(e) => setChon((s) => (e.target.checked ? [...s, String(r._key)] : s.filter((x) => x !== r._key)))} /> },
                { field: 'ten', caption: tab === 'thuoc' ? 'Tên thuốc' : 'Dịch vụ', width: 240 },
                { field: 'sl', caption: 'SL', width: 50, align: 'right' },
                { field: 'tien', caption: 'Thành tiền', width: 90, align: 'right' },
                { field: 'bh', caption: 'Giá BHYT', width: 80, align: 'right' },
                { field: 'dt', caption: 'Đối tượng', width: 70 },
                { field: 'moi', caption: 'Đối tượng mới', width: 90 },
                { field: 'tt', caption: 'Thanh toán', width: 70 },
              ]}
            />
            <Group gap={6} mt={6}>
              <button type="button" style={BTN} onClick={() => setChon(list.map((x) => x.d.id))}>Chọn tất cả</button>
              <span style={{ fontSize: 12 }}>Đối tượng mới:</span>
              <select style={INP} value={moi} onChange={(e) => setMoi(e.target.value as DoiTuongDong)}>
                <option value="dv">Dịch vụ (BN tự trả)</option>
                <option value="bhyt">BHYT</option>
              </select>
              <input style={{ ...INP, width: 220 }} placeholder="Lý do" value={lyDo} onChange={(e) => setLyDo(e.target.value)} />
              <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy || daChot} onClick={() => void capNhat()}>Cập nhật</button>
              {ktra.chan.length > 0 && <Text size="xs" c="red">{ktra.chan.slice(0, 2).join(' · ')}{ktra.chan.length > 2 ? ` (+${ktra.chan.length - 2})` : ''}</Text>}
            </Group>
          </>
        )}
      </WsGroup>
    </div>
  );
}
