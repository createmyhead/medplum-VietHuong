/**
 * Đợt 9f (lib/lien-thong-ds): /lien-thong/qg/:kenh — danh sách liên thông theo kỳ, trạng thái gửi, gửi chọn / gửi tất cả chưa gửi
 *   don-thuoc       Đơn thuốc QG — LT đơn thuốc phòng khám (frmDonThuocQG_LTDonThuocPK)
 *   don-thuoc-bs    Đơn thuốc QG — LT đơn thuốc kê đơn, lọc theo bác sĩ kê (frmDonThuocQG_LTDonThuocPK_KeDon)
 *   dqg-don-thuoc   Dược QG — phiếu cấp phát theo đơn khám bệnh (frmDuocQG_LTDuocQG_DonThuocPK)
 *   dqg-nhap        Dược QG — phiếu nhập nhà thuốc GPP (frmDuocQG_LTDuocQG_PhieuNhap)
 *   dqg-xuat        Dược QG — phiếu xuất nhà thuốc GPP (frmDuocQG_LTDuocQG_PhieuXuat)
 *   dqg-ban-le      Dược QG — hóa đơn bán lẻ nhà thuốc (frmDuocQG_LTDuocQG_ToaThuocBanLe)
 */
import { Alert, Group, Modal, Select, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { formatHumanName } from '@medplum/core';
import type { MedicationRequest, Patient } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { downloadCsv, toCsv } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { byIds, fetchAll } from '../lib/bc-medplum';
import { gomDonTheoLuot, guiDonThuocQg, guiPhieuDuocQg, ltPhieu, ltTrangThai, TT_LABEL, type KetQuaGui, type LoaiPhieuQg, type LtPhieu, type SyncInfo, type TrangThaiLt } from '../lib/lien-thong-ds';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 24, fontSize: 12, border: '1px solid #a5acb5' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const hm = (s?: string | null): string => (s ? new Date(s).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const money = (v: number): string => Math.round(v).toLocaleString('vi-VN');
const pName = (p?: Patient, fb = ''): string => (p?.name?.[0] ? formatHumanName(p.name[0]) : fb);

type Kenh = 'don-thuoc' | 'don-thuoc-bs' | 'dqg-don-thuoc' | 'dqg-nhap' | 'dqg-xuat' | 'dqg-ban-le';
const KENH: { key: Kenh; label: string; winsoft: string; loai?: LoaiPhieuQg }[] = [
  { key: 'don-thuoc', label: 'Đơn thuốc QG — LT đơn thuốc phòng khám', winsoft: 'DonThuocQG_LTDonThuocPK' },
  { key: 'don-thuoc-bs', label: 'Đơn thuốc QG — LT đơn thuốc kê đơn (theo bác sĩ)', winsoft: 'DonThuocQG_LTDonThuocPK_KeDon' },
  { key: 'dqg-don-thuoc', label: 'Dược QG — LT đơn thuốc khám bệnh', winsoft: 'DuocQG_LTDuocQG_DonThuocPK', loai: 'don-thuoc' },
  { key: 'dqg-nhap', label: 'Dược QG — LT phiếu nhập nhà thuốc GPP', winsoft: 'DuocQG_LTDuocQG_PhieuNhap', loai: 'nhap' },
  { key: 'dqg-xuat', label: 'Dược QG — LT phiếu xuất nhà thuốc GPP', winsoft: 'DuocQG_LTDuocQG_PhieuXuat', loai: 'xuat' },
  { key: 'dqg-ban-le', label: 'Dược QG — LT hóa đơn bán lẻ nhà thuốc', winsoft: 'DuocQG_LTDuocQG_ToaThuocBanLe', loai: 'ban-le' },
];
const LOAI_PHIEU: Record<string, string> = { NHAP_NCC: 'Nhập NCC', HOAN_TRA_NCC: 'Trả NCC', XUAT_HUY: 'Xuất hủy', XUAT_HAO_PHI: 'Hao phí', XUAT_NOI_BO: 'Nội bộ', BAN_LE: 'Bán lẻ', CAP_PHAT_TOA: 'Cấp theo toa' };
type Row = Record<string, unknown> & { _key: string; _tt: TrangThaiLt; _sync: SyncInfo; _doc?: LtPhieu };

export function LienThongQgPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const kenh = (useParams().kenh || 'don-thuoc') as Kenh;
  const def = KENH.find((k) => k.key === kenh) || KENH[0];
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [tt, setTt] = useState<TrangThaiLt | ''>('');
  const [bs, setBs] = useState<string | null>(null);
  const [rows, setRows] = useState<Row[]>([]);
  const [chon, setChon] = useState<Set<string>>(new Set());
  const [cur, setCur] = useState<Row>();
  const [busy, setBusy] = useState(false);
  const [kq, setKq] = useState<KetQuaGui>();

  const load = useCallback(async () => {
    if (!site?.cskcbCode || !site.organizationId) return;
    setBusy(true);
    setChon(new Set());
    setCur(undefined);
    try {
      if (def.loai) {
        const r = await ltPhieu(site.cskcbCode, def.loai, from, to);
        setRows(
          r.rows.map((d, i) => ({
            _key: d.so_phieu,
            _tt: d.trang_thai,
            _sync: d.sync,
            _doc: d,
            stt: i + 1,
            so_phieu: d.so_phieu,
            loai: LOAI_PHIEU[d.loai_phieu] || d.loai_phieu,
            ngay: d.ngay.split('-').reverse().join('/'),
            kho: d.kho,
            ncc: d.ncc || d.ly_do || '',
            so_hd: d.so_hd || '',
            so_dong: d.so_dong,
            tong: d.tong,
          }))
        );
      } else {
        const meds = await fetchAll<MedicationRequest>(medplum, 'MedicationRequest', { _compartment: `Organization/${site.organizationId}`, authoredon: [`ge${from}T00:00:00+07:00`, `le${to}T23:59:59+07:00`] }, 5000);
        const dons = gomDonTheoLuot(meds);
        const [pts, st] = await Promise.all([
          byIds<Patient>(medplum, 'Patient', dons.map((d) => d.patient)),
          dons.length ? ltTrangThai(site.cskcbCode, 'don-thuoc-qg', dons.map((d) => d.encounter.replace(/^Encounter\//, ''))) : Promise.resolve({ rows: [] }),
        ]);
        const sm = new Map(st.rows.map((s) => [s.ref_id, s]));
        setRows(
          dons.map((d, i) => {
            const p = pts.get(d.patient);
            const s = sm.get(d.encounter.replace(/^Encounter\//, ''));
            return {
              _key: d.encounter,
              _tt: s?.trang_thai || 'chua-gui',
              _sync: s?.sync || null,
              stt: i + 1,
              ngay: hm(d.ngay),
              ma_bn: p?.identifier?.[0]?.value || p?.id?.slice(0, 8).toUpperCase() || '',
              ho_ten: pName(p, d.patientDisplay),
              nam_sinh: p?.birthDate?.slice(0, 4) || '',
              bac_si: d.bacSi,
              so_thuoc: d.soThuoc,
              thuoc: d.thuoc.join('; '),
              ma_don_qg: s?.sync?.remote_id || d.maDonQg || '',
            };
          })
        );
      }
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }, [def.loai, from, medplum, site?.cskcbCode, site?.organizationId, to]);
  useEffect(() => {
    void load();
  }, [load]);

  const bacSiList = useMemo(() => [...new Set(rows.map((r) => String(r.bac_si || '')).filter(Boolean))].sort(), [rows]);
  const view = useMemo(() => rows.filter((r) => (!tt || r._tt === tt) && (kenh !== 'don-thuoc-bs' || !bs || r.bac_si === bs)), [bs, kenh, rows, tt]);
  const dem = useMemo(() => ({ chua: view.filter((r) => r._tt === 'chua-gui').length, da: view.filter((r) => r._tt === 'da-gui').length, loi: view.filter((r) => r._tt === 'loi').length }), [view]);

  const gui = async (keys: string[]): Promise<void> => {
    if (!site || !keys.length) return;
    setBusy(true);
    try {
      const r = def.loai
        ? await guiPhieuDuocQg(site, def.loai, rows.filter((x) => keys.includes(x._key)).map((x) => x._doc as LtPhieu))
        : await guiDonThuocQg(medplum, site, keys);
      setKq(r);
      await load();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const cols = def.loai
    ? [
        { field: 'stt', caption: 'STT', width: 40, align: 'right' as const },
        { field: 'so_phieu', caption: 'Số phiếu', width: 120 },
        { field: 'loai', caption: 'Loại', width: 90 },
        { field: 'ngay', caption: 'Ngày', width: 80 },
        { field: 'kho', caption: 'Kho', width: 60 },
        { field: 'ncc', caption: def.loai === 'nhap' ? 'Nhà cung cấp' : 'Lý do / ghi chú', width: 160 },
        { field: 'so_hd', caption: 'Số HĐ', width: 80 },
        { field: 'so_dong', caption: 'Số dòng', width: 55, align: 'right' as const },
        { field: 'tong', caption: 'Tổng tiền', width: 90, align: 'right' as const, render: (r: Row) => money(Number(r.tong)) },
      ]
    : [
        { field: 'stt', caption: 'STT', width: 40, align: 'right' as const },
        { field: 'ngay', caption: 'Ngày kê', width: 120 },
        { field: 'ma_bn', caption: 'Mã BN', width: 80 },
        { field: 'ho_ten', caption: 'Họ tên', width: 160 },
        { field: 'nam_sinh', caption: 'NS', width: 45 },
        { field: 'bac_si', caption: 'Bác sĩ kê', width: 140 },
        { field: 'so_thuoc', caption: 'Số thuốc', width: 55, align: 'right' as const },
        { field: 'thuoc', caption: 'Thuốc', width: 260 },
        { field: 'ma_don_qg', caption: 'Mã đơn QG', width: 150 },
      ];

  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title={def.label}
        right={
          <Group gap={4}>
            <Select size="xs" w={300} data={KENH.map((k) => ({ value: k.key, label: k.label }))} value={kenh} onChange={(v) => v && navigate(`/lien-thong/qg/${v}`)} allowDeselect={false} />
            <span style={{ fontSize: 12 }}>Từ</span>
            <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span style={{ fontSize: 12 }}>đến</span>
            <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
            {kenh === 'don-thuoc-bs' && <Select size="xs" w={170} placeholder="Bác sĩ kê đơn" data={bacSiList} value={bs} onChange={setBs} clearable searchable />}
            <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>{busy ? 'Đang tải…' : 'Tải lại'}</button>
          </Group>
        }
      >
        <Alert color="yellow" p={4} mb={4}>
          <Text size="xs">Đang ở chế độ chạy thử: gửi được kiểm tra dữ liệu, ghi hàng đợi và cấp mã giả — chưa gửi lên cổng quốc gia thật cho tới khi khai báo tài khoản liên thông.</Text>
        </Alert>
        <Group gap={8} mb={4}>
          {([['', `Tất cả (${rows.length})`], ['chua-gui', `Chưa gửi (${dem.chua})`], ['da-gui', `Đã gửi (${dem.da})`], ['loi', `Lỗi (${dem.loi})`]] as const).map(([k, l]) => (
            <label key={k} style={{ fontSize: 12 }}>
              <input type="radio" checked={tt === k} onChange={() => setTt(k)} /> {l}
            </label>
          ))}
          <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy || !chon.size} onClick={() => void gui([...chon])}>Gửi đã chọn ({chon.size})</button>
          <button type="button" style={BTN} disabled={busy || !view.some((r) => r._tt !== 'da-gui')} onClick={() => void gui(view.filter((r) => r._tt !== 'da-gui').map((r) => r._key))}>Gửi tất cả chưa gửi / lỗi</button>
          <button
            type="button"
            style={BTN}
            onClick={() =>
              downloadCsv(
                `${def.winsoft}_${from}_${to}.csv`,
                toCsv(
                  [...cols.map((c) => c.caption), 'Trạng thái', 'Mã liên thông', 'Thông báo'],
                  view.map((r) => [...cols.map((c) => String(r[c.field] ?? '')), TT_LABEL[r._tt], r._sync?.remote_id || '', r._sync?.message || ''])
                )
              )
            }
          >
            Xuất Excel
          </button>
        </Group>
        <WsGrid
          height={kenh.startsWith('dqg') ? 'calc(100dvh - 470px)' : 'calc(100dvh - 300px)'}
          rows={view}
          rowKey={(r) => String(r._key)}
          selectedKey={cur?._key}
          onRowClick={(r) => setCur(r as Row)}
          emptyText="Không có chứng từ trong kỳ"
          columns={[
            {
              field: '_c',
              caption: '',
              width: 28,
              render: (r) => (
                <input type="checkbox" checked={chon.has(String(r._key))} onChange={(e) => setChon((o) => { const n = new Set(o); if (e.target.checked) n.add(String(r._key)); else n.delete(String(r._key)); return n; })} />
              ),
            },
            ...cols,
            { field: '_tt', caption: 'Trạng thái', width: 70, render: (r) => <span style={{ color: r._tt === 'da-gui' ? '#0a7' : r._tt === 'loi' ? '#c00' : '#555' }}>{TT_LABEL[r._tt as TrangThaiLt]}</span> },
            { field: '_m', caption: 'Mã / thông báo liên thông', width: 260, render: (r) => [(r._sync as SyncInfo)?.remote_id, (r._sync as SyncInfo)?.message].filter(Boolean).join(' · ') },
            { field: '_u', caption: 'Lần gửi', width: 110, render: (r) => ((r._sync as SyncInfo) ? `${hm((r._sync as SyncInfo)?.updated_at)} (${(r._sync as SyncInfo)?.attempts})` : '') },
          ]}
        />
      </WsGroup>
      {def.loai && (
        <WsGroup title={`Chi tiết${cur ? ` — ${cur.so_phieu}` : ''}`}>
          <WsGrid
            height={150}
            rows={(cur?._doc?.lines || []).map((l, i) => ({ _key: `${i}`, stt: i + 1, ...l }))}
            rowKey={(r) => String(r._key)}
            emptyText="Chọn chứng từ"
            columns={[
              { field: 'stt', caption: 'STT', width: 40, align: 'right' },
              { field: 'ma', caption: 'Mã thuốc', width: 90 },
              { field: 'ten', caption: 'Tên thuốc', width: 240 },
              { field: 'dvt', caption: 'ĐVT', width: 50 },
              { field: 'lo', caption: 'Số lô', width: 80 },
              { field: 'han_dung', caption: 'Hạn dùng', width: 85 },
              { field: 'sl', caption: 'SL', width: 60, align: 'right' },
              { field: 'don_gia', caption: 'Đơn giá', width: 80, align: 'right', render: (r) => money(Number(r.don_gia)) },
              { field: 'thanh_tien', caption: 'Thành tiền', width: 90, align: 'right', render: (r) => money(Number(r.thanh_tien)) },
            ]}
          />
        </WsGroup>
      )}
      <Modal opened={!!kq} onClose={() => setKq(undefined)} title={`Kết quả gửi: ${kq?.ok || 0} thành công, ${kq?.loi || 0} lỗi`} size="lg">
        <WsGrid
          height={300}
          rows={(kq?.chiTiet || []).map((c, i) => ({ _key: `${i}`, ma: c.ma.replace(/^Encounter\//, ''), kq: c.ok ? 'OK' : 'Lỗi', message: c.message }))}
          rowKey={(r) => String(r._key)}
          columns={[
            { field: 'ma', caption: 'Chứng từ', width: 180 },
            { field: 'kq', caption: 'KQ', width: 50 },
            { field: 'message', caption: 'Thông báo', width: 400 },
          ]}
        />
      </Modal>
    </div>
  );
}
