/**
 * Đợt 9e (lib/yhct-vltl):
 *   YhctVltlThucHienPage  /yhct-vltl/thuc-hien?loai=yhct|vltl  — frmYHCT_ThucHien, frmVLTL_ThucHien_Old
 *                         /yhct-vltl/pttt?loai=…                — frmVLTL_PTTT, frmYHCT_PTTT (thêm loại PTTT, vô cảm, ekip → sổ PTTT)
 *     danh sách chỉ định chờ / đã thực hiện; ghi buổi thực hiện (BS, KTV, máy, phòng, giờ, nội dung / diễn biến,
 *     phác đồ huyệt, thông số kỹ thuật kéo giãn …); hủy buổi (lý do); in phiếu thực hiện;
 *     xem thông số kỹ thuật các buổi trước (frmKB_VLTL_XemThongSoKyThuat); chỉ định cho các ngày tiếp theo (frmKB_ChiDinhDichVu_Truoc);
 *     thống kê theo BS / KTV / máy / dịch vụ (frmYHCT_VLTL_ThucHien_Orthers; DS chi tiết ở báo cáo yhct-vltl-ds)
 */
import { Alert, Checkbox, Group, Modal, NumberInput, Select, Tabs, Text, Textarea, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { formatHumanName } from '@medplum/core';
import type { Device, Encounter, Location, Patient, Procedure, ServiceRequest } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useSearchParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { byIds, fetchAll } from '../lib/bc-medplum';
import { listSiteDevices } from '../lib/devices';
import { loadSiteLocations } from '../lib/locations';
import { listSiteStaffByRoles } from '../lib/practitioners';
import { DOI_TUONG_SYSTEM } from '../lib/site';
import { VLTL_SYSTEM } from '../lib/vltl';
import {
  chiDinhTiepTheo,
  formatThongSo,
  huyThucHienYv,
  isYvThucHien,
  kiemTraThongSo,
  loaiYv,
  mayOf,
  ngayTiepTheo,
  performerBy,
  thongSoOf,
  thucHienYv,
  tongHopYv,
  YV_TH_TAG,
  type LoaiYv,
  type ThongSo,
} from '../lib/yhct-vltl';
import { PrintPreviewEditModal } from './HeThongPages';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 24, fontSize: 12, border: '1px solid #a5acb5' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const nowLocal = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 16);
const toIso = (local: string): string => (local ? new Date(`${local}:00+07:00`).toISOString() : '');
const hm = (s?: string): string => (s ? new Date(s).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '');
const dmy = (s: string): string => s.slice(0, 10).split('-').reverse().join('/');
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const pName = (p?: Patient, fb = ''): string => (p?.name?.[0] ? formatHumanName(p.name[0]) : fb);
const pGender = (p?: Patient): string => (p?.gender === 'male' ? 'Nam' : p?.gender === 'female' ? 'Nữ' : '');
const doiTuong = (e?: Encounter): string => e?.type?.find((t) => t.coding?.some((c) => c.system === DOI_TUONG_SYSTEM))?.text || '';
const LOAI_LABEL: Record<LoaiYv, string> = { yhct: 'YHCT', vltl: 'VLTL-PHCN' };
const LOAI_PTTT = ['Đặc biệt', 'Loại 1', 'Loại 2', 'Loại 3', 'Không xếp loại'];
const VO_CAM = ['Không vô cảm', 'Tê tại chỗ', 'Gây tê vùng', 'Tiền mê', 'Châm tê'];
const VUNG_KEO = ['Cột sống cổ', 'Cột sống thắt lưng', 'Khớp gối', 'Khớp háng', 'Khác'];
type Row = Record<string, unknown> & { _key: string; _sr: ServiceRequest; _proc?: Procedure; _p?: Patient };
type Opt = { value: string; label: string };

function chunk<T>(a: T[], n: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < a.length; i += n) out.push(a.slice(i, i + n));
  return out;
}

function phieuHtml(site: string, r: Row, p: Procedure): string {
  const ts = formatThongSo(thongSoOf(p));
  const notes = (p.note || []).map((n) => n.text || '').filter((t) => !/^Thông số:/.test(t));
  const line = (k: string, v: string): string => (v ? `<div><b>${k}:</b> ${esc(v)}</div>` : '');
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A5;margin:8mm}body{font:12px 'Times New Roman',serif}h3{text-align:center;margin:6px}div{margin:2px 0}table{width:100%;margin-top:14px}td{text-align:center}</style></head><body><b>${esc(site)}</b><h3>PHIẾU THỰC HIỆN ${p.category?.coding?.[0]?.code === 'yhct' ? 'THỦ THUẬT Y HỌC CỔ TRUYỀN' : 'VẬT LÝ TRỊ LIỆU - PHCN'}</h3>${line('Họ tên', String(r.ho_ten))}${line('Năm sinh', String(r.nam_sinh))} ${line('Giới', String(r.gioi))}${line('Đối tượng', String(r.doi_tuong))}${line('Dịch vụ', p.code?.text || '')}${line('Thời gian', `${hm(p.performedPeriod?.start)} → ${hm(p.performedPeriod?.end)}`)}${line('Chẩn đoán', p.reasonCode?.map((c) => c.text).join('; ') || '')}${line('Phòng', p.location?.display || '')}${line('Máy', mayOf(p))}${line('Thông số kỹ thuật', ts)}${notes.map((n) => `<div>${esc(n)}</div>`).join('')}${line('Kết quả / CĐ sau', p.outcome?.text || '')}${line('Tai biến', p.complication?.map((c) => c.text).join('; ') || '')}<table><tr><td><b>BÁC SĨ</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/>${esc(performerBy(p, 'BS'))}</td><td><b>KỸ THUẬT VIÊN</b><br/><i>(Ký, ghi rõ họ tên)</i><br/><br/><br/>${esc(performerBy(p, 'KTV'))}</td><td><b>NGƯỜI BỆNH</b><br/><i>(Ký, ghi rõ họ tên)</i></td></tr></table></body></html>`;
}

function ChiDinhTiepModal(props: { opened: boolean; onClose: () => void; srs: ServiceRequest[]; ten: string; onDone: (html: string) => void }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [chon, setChon] = useState<Set<string>>(new Set());
  const [soNgay, setSoNgay] = useState<number | string>(5);
  const [boCn, setBoCn] = useState(true);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    setChon(new Set(props.srs.map((s) => s.id as string)));
    setErr('');
  }, [props.srs, props.opened]);
  let ngays: string[] = [];
  try {
    ngays = ngayTiepTheo(today(), Number(soNgay), boCn);
  } catch {
    ngays = [];
  }
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={`Chỉ định cho các lần tiếp theo — ${props.ten}`} size="lg">
      <WsGrid
        height={180}
        rows={props.srs.map((s) => ({ _key: s.id as string, dv: s.code?.text || '', ngay: hm(s.authoredOn), tt: s.status === 'completed' ? 'Đã TH' : 'Chờ' }))}
        rowKey={(r) => String(r._key)}
        columns={[
          { field: '_c', caption: '', width: 30, render: (r) => <input type="checkbox" checked={chon.has(String(r._key))} onChange={(e) => setChon((o) => { const n = new Set(o); if (e.target.checked) n.add(String(r._key)); else n.delete(String(r._key)); return n; })} /> },
          { field: 'dv', caption: 'Dịch vụ kỹ thuật', width: 300 },
          { field: 'ngay', caption: 'Ngày CĐ', width: 100 },
          { field: 'tt', caption: 'TT', width: 60 },
        ]}
      />
      <Group mt={6} gap={8}>
        <NumberInput size="xs" label="Số ngày tiếp theo" min={1} max={60} value={soNgay} onChange={setSoNgay} w={130} />
        <Checkbox size="xs" mt={18} label="Bỏ Chủ nhật" checked={boCn} onChange={(e) => setBoCn(e.currentTarget.checked)} />
      </Group>
      <Text size="xs" mt={4}>Các ngày: {ngays.map(dmy).join(', ') || '—'} · {chon.size} dịch vụ × {ngays.length} ngày = {chon.size * ngays.length} chỉ định</Text>
      {err && <Alert color="red" p={6} mt={6}><Text size="xs">{err}</Text></Alert>}
      <Group mt={8} justify="flex-end">
        <button type="button" style={BTN} onClick={props.onClose}>Thoát</button>
        <button
          type="button"
          style={{ ...BTN, fontWeight: 600 }}
          disabled={busy || !chon.size || !ngays.length || !site}
          onClick={async () => {
            if (!site) return;
            setBusy(true);
            setErr('');
            try {
              const srs = props.srs.filter((s) => chon.has(s.id as string));
              const tao = await chiDinhTiepTheo(medplum, site, srs, ngays);
              showNotification({ color: 'teal', message: `Đã tạo ${tao.length} chỉ định cho ${ngays.length} ngày` });
              const tr = ngays.map((d, i) => `<tr><td>${i + 1}</td><td>${dmy(d)}</td><td>${srs.map((s) => esc(s.code?.text || '')).join('<br/>')}</td></tr>`).join('');
              props.onDone(`<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A5;margin:8mm}body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px}h3{text-align:center}</style></head><body><b>${esc(site.organizationRef.display || '')}</b><h3>PHIẾU CHỈ ĐỊNH LIỆU TRÌNH</h3><div>Người bệnh: <b>${esc(props.ten)}</b></div><table><tr><th>Lần</th><th>Ngày</th><th>Dịch vụ</th></tr>${tr}</table><p style="text-align:right;margin-top:14px"><b>BÁC SĨ CHỈ ĐỊNH</b><br/><i>(Ký, ghi rõ họ tên)</i></p></body></html>`);
              props.onClose();
            } catch (e) {
              setErr((e as Error).message);
            } finally {
              setBusy(false);
            }
          }}
        >
          {busy ? 'Đang tạo…' : 'Chỉ định & In'}
        </button>
      </Group>
    </Modal>
  );
}

export function YhctVltlThucHienPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const ptttMode = pathname.endsWith('/pttt');
  const { site } = useActiveSite();
  const [sp, setSp] = useSearchParams();
  const loai = (sp.get('loai') || '') as LoaiYv | '';
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [tt, setTt] = useState<'cho' | 'xong' | 'all'>('cho');
  const [rows, setRows] = useState<Row[]>([]);
  const [cur, setCur] = useState<Row>();
  const [lichSu, setLichSu] = useState<Procedure[]>([]);
  const [busy, setBusy] = useState(false);
  const [bs, setBs] = useState<Opt[]>([]);
  const [ktv, setKtv] = useState<Opt[]>([]);
  const [mays, setMays] = useState<Device[]>([]);
  const [locs, setLocs] = useState<Location[]>([]);
  // form
  const [fBs, setFBs] = useState<string | null>(null);
  const [fKtv, setFKtv] = useState<string | null>(null);
  const [fMay, setFMay] = useState<string | null>(null);
  const [fPhong, setFPhong] = useState<string | null>(null);
  const [bd, setBd] = useState(nowLocal());
  const [kt, setKt] = useState('');
  const [noiDung, setNoiDung] = useState('');
  const [huyet, setHuyet] = useState('');
  const [ts, setTs] = useState<ThongSo>({});
  const [cdTruoc, setCdTruoc] = useState('');
  const [cdSau, setCdSau] = useState('');
  const [taiBien, setTaiBien] = useState('');
  const [loaiPttt, setLoaiPttt] = useState<string | null>('Loại 3');
  const [voCam, setVoCam] = useState<string | null>('Không vô cảm');
  const [tuongTrinh, setTuongTrinh] = useState('');
  const [huy, setHuy] = useState<{ id: string; lyDo: string }>();
  const [xemTs, setXemTs] = useState(false);
  const [cdTiep, setCdTiep] = useState<ServiceRequest[]>();
  const [preview, setPreview] = useState<{ title: string; html: string }>();
  const [tkTheo, setTkTheo] = useState<'bs' | 'ktv' | 'may' | 'dv'>('ktv');
  const [tkProcs, setTkProcs] = useState<Procedure[]>([]);

  useEffect(() => {
    if (!site) return;
    listSiteStaffByRoles(medplum, site, ['bac-si']).then((l) => setBs(l.map((x) => ({ value: x.id, label: x.label })))).catch(() => setBs([]));
    listSiteStaffByRoles(medplum, site, ['ktv-vltl', 'ktv-yhct', 'dieu-duong', 'ktv-cdha', 'ktv-xn']).then((l) => setKtv(l.map((x) => ({ value: x.id, label: x.label })))).catch(() => setKtv([]));
    listSiteDevices(medplum, site).then(setMays).catch(() => setMays([]));
    loadSiteLocations(medplum, site).then(setLocs).catch(() => setLocs([]));
  }, [medplum, site]);

  const load = useCallback(async () => {
    if (!site?.organizationId) return;
    setBusy(true);
    try {
      const comp = `Organization/${site.organizationId}`;
      const rg = [`ge${from}T00:00:00+07:00`, `le${to}T23:59:59+07:00`];
      const [a, b] = await Promise.all([
        fetchAll<ServiceRequest>(medplum, 'ServiceRequest', { _compartment: comp, authored: rg }, 5000),
        fetchAll<ServiceRequest>(medplum, 'ServiceRequest', { _compartment: comp, occurrence: rg }, 5000).catch(() => [] as ServiceRequest[]),
      ]);
      const m = new Map<string, ServiceRequest>();
      for (const s of [...a, ...b]) m.set(s.id as string, s);
      const inRange = (s: ServiceRequest): boolean => {
        const d = (s.occurrenceDateTime || s.authoredOn || '').slice(0, 10);
        return !s.occurrenceDateTime || (d >= from && d <= to);
      };
      const srs = [...m.values()].filter((s) => s.status !== 'revoked' && s.status !== 'entered-in-error' && inRange(s) && loaiYv(s) && (!loai || loaiYv(s) === loai));
      const ids = srs.map((s) => `ServiceRequest/${s.id}`);
      const procs = (await Promise.all(chunk(ids, 40).map((c) => fetchAll<Procedure>(medplum, 'Procedure', { _compartment: comp, 'based-on': c.join(',') }, 2000)))).flat().filter((p) => p.status === 'completed' && isYvThucHien(p));
      const pm = new Map<string, Procedure>();
      for (const p of procs) for (const bo of p.basedOn || []) if (bo.reference) pm.set(bo.reference, p);
      const [pts, encs] = await Promise.all([byIds<Patient>(medplum, 'Patient', srs.map((s) => s.subject?.reference)), byIds<Encounter>(medplum, 'Encounter', srs.map((s) => s.encounter?.reference))]);
      setRows(
        srs
          .sort((x, y) => (x.occurrenceDateTime || x.authoredOn || '').localeCompare(y.occurrenceDateTime || y.authoredOn || ''))
          .map((s, i) => {
            const p = pts.get(s.subject?.reference || '');
            const e = encs.get(s.encounter?.reference || '');
            const pr = pm.get(`ServiceRequest/${s.id}`);
            return {
              _key: s.id as string,
              _sr: s,
              _proc: pr,
              _p: p,
              stt: i + 1,
              ma_bn: p?.identifier?.[0]?.value || p?.id?.slice(0, 8).toUpperCase() || '',
              ho_ten: pName(p, s.subject?.display || ''),
              nam_sinh: p?.birthDate?.slice(0, 4) || '',
              gioi: pGender(p),
              doi_tuong: doiTuong(e),
              loai: LOAI_LABEL[loaiYv(s) as LoaiYv],
              dich_vu: s.code?.text || s.code?.coding?.[0]?.display || '',
              ngay_cd: hm(s.authoredOn),
              ngay_hen: s.occurrenceDateTime ? dmy(s.occurrenceDateTime) : '',
              ngay_bd: hm(pr?.performedPeriod?.start),
              ngay_th: hm(pr?.performedPeriod?.end),
              bs_cd: s.requester?.display || e?.participant?.[0]?.individual?.display || '',
              bs_th: performerBy(pr, 'BS'),
              ktv: performerBy(pr, 'KTV'),
              may: mayOf(pr),
              phong: pr?.location?.display || s.locationReference?.[0]?.display || '',
              cd: s.reasonCode?.map((c) => c.text).filter(Boolean).join('; ') || e?.reasonCode?.map((c) => c.text).filter(Boolean).join('; ') || '',
              trang_thai: pr ? 'Đã thực hiện' : 'Chờ thực hiện',
              _xong: !!pr,
            } as Row;
          })
      );
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }, [from, loai, medplum, site?.organizationId, to]);
  useEffect(() => {
    void load();
    setCur(undefined);
  }, [load]);

  useEffect(() => {
    if (!cur || !site?.organizationId) return setLichSu([]);
    fetchAll<Procedure>(medplum, 'Procedure', { _compartment: `Organization/${site.organizationId}`, subject: cur._sr.subject?.reference || '', _tag: `${VLTL_SYSTEM}|${YV_TH_TAG}`, _sort: '-date' }, 500)
      .then(setLichSu)
      .catch(() => setLichSu([]));
    const p = cur._proc;
    setFBs(p ? p.performer?.find((x) => x.function?.text === 'BS')?.actor?.reference?.split('/')[1] || null : null);
    setFKtv(p ? p.performer?.find((x) => x.function?.text === 'KTV')?.actor?.reference?.split('/')[1] || null : null);
    setFMay(p ? mayOf(p) || null : null);
    setFPhong(p?.location?.reference?.split('/')[1] || null);
    setBd(p?.performedPeriod?.start ? new Date(Date.parse(p.performedPeriod.start) + 7 * 3600000).toISOString().slice(0, 16) : nowLocal());
    setKt(p?.performedPeriod?.end ? new Date(Date.parse(p.performedPeriod.end) + 7 * 3600000).toISOString().slice(0, 16) : '');
    setNoiDung(p?.note?.filter((n) => !/^(Lần thực hiện|Phác đồ huyệt|Thông số|Hủy)/.test(n.text || '')).map((n) => n.text).join('\n') || '');
    setHuyet(p?.note?.find((n) => /^Phác đồ huyệt/.test(n.text || ''))?.text?.replace(/^Phác đồ huyệt: /, '') || '');
    setTs(thongSoOf(p) || {});
    setCdTruoc(p?.reasonCode?.[0]?.text || String(cur.cd || ''));
    setCdSau(p?.outcome?.text || '');
    setTaiBien(p?.complication?.[0]?.text || '');
    setTuongTrinh('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cur, medplum, site?.organizationId]);

  // Buổi chưa thực hiện: gợi ý thông số kỹ thuật của buổi gần nhất
  useEffect(() => {
    if (!cur || cur._proc) return;
    const last = lichSu.find((x) => x.status === 'completed' && thongSoOf(x));
    if (last) setTs((o) => (formatThongSo(o) ? o : thongSoOf(last) || {}));
  }, [cur, lichSu]);

  const view = useMemo(() => rows.filter((r) => tt === 'all' || (tt === 'xong' ? r._xong : !r._xong)), [rows, tt]);
  const curLoai = cur ? loaiYv(cur._sr) : undefined;
  const loiTs = kiemTraThongSo(ts);
  const lbl = (l: Opt[], v: string | null): { id?: string; display: string } | undefined => (v ? { id: v, display: l.find((x) => x.value === v)?.label || v } : undefined);
  const encSrs = useMemo(() => (cur ? rows.filter((r) => r._sr.encounter?.reference === cur._sr.encounter?.reference).map((r) => r._sr) : []), [cur, rows]);

  const luu = async (): Promise<void> => {
    if (!site || !cur) return;
    try {
      const bsO = lbl(bs, fBs);
      const ktvO = lbl(ktv, fKtv);
      const ph = locs.find((l) => l.id === fPhong);
      const r = await thucHienYv(
        medplum,
        {
          site,
          sr: cur._sr,
          batDau: toIso(bd),
          ketThuc: kt ? toIso(kt) : undefined,
          bsTh: bsO,
          ktv: ktvO,
          may: fMay || undefined,
          phong: ph ? { id: ph.id, display: ph.name || '' } : undefined,
          noiDung: noiDung.trim() || undefined,
          phacDoHuyet: huyet.trim() || undefined,
          thongSo: formatThongSo(ts) ? ts : undefined,
          cdTruoc: cdTruoc.trim() || undefined,
          cdSau: cdSau.trim() || undefined,
          taiBien: taiBien.trim() || undefined,
          pttt: ptttMode
            ? {
                loai: loaiPttt || '',
                phuongPhapVoCam: voCam || undefined,
                tuongTrinh: tuongTrinh.trim() || undefined,
                ekip: [
                  ...(bsO ? [{ role: 'phau-thuat-vien' as const, display: bsO.display, practitionerId: bsO.id }] : []),
                  ...(ktvO ? [{ role: 'phu' as const, display: ktvO.display, practitionerId: ktvO.id }] : []),
                ],
              }
            : undefined,
        },
        lichSu
      );
      showNotification({ color: 'teal', message: `Đã ghi thực hiện${r.pttt ? ' + sổ PTTT' : ''}` });
      setPreview({ title: 'Phiếu thực hiện', html: phieuHtml(site.organizationRef.display || '', cur, r.proc) });
      await load();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };

  const loadTk = useCallback(async () => {
    if (!site?.organizationId) return;
    try {
      setTkProcs(await fetchAll<Procedure>(medplum, 'Procedure', { _compartment: `Organization/${site.organizationId}`, _tag: `${VLTL_SYSTEM}|${YV_TH_TAG}`, date: [`ge${from}T00:00:00+07:00`, `le${to}T23:59:59+07:00`] }, 5000));
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  }, [from, medplum, site?.organizationId, to]);
  const tk = useMemo(() => tongHopYv(tkProcs.filter((p) => !loai || p.category?.coding?.[0]?.code === loai), tkTheo), [loai, tkProcs, tkTheo]);

  const numIn = (k: keyof ThongSo, label: string, w = 110): React.JSX.Element => (
    <NumberInput size="xs" label={label} w={w} min={0} value={(ts[k] as number | undefined) ?? ''} onChange={(v) => setTs((o) => ({ ...o, [k]: v === '' ? undefined : Number(v) }))} />
  );

  return (
    <div style={{ padding: 8 }}>
      <Tabs defaultValue="th" onChange={(v) => v === 'tk' && void loadTk()}>
        <Tabs.List>
          <Tabs.Tab value="th">{ptttMode ? 'Phẫu thuật - thủ thuật' : 'Thực hiện'} {loai ? LOAI_LABEL[loai] : 'YHCT - VLTL'}</Tabs.Tab>
          <Tabs.Tab value="tk">DS / thống kê đã thực hiện</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="th" pt={4}>
          <WsGroup
            title={`${ptttMode ? 'PTTT' : 'Thực hiện'} ${loai ? LOAI_LABEL[loai] : 'YHCT - VLTL/PHCN'}`}
            right={
              <Group gap={4}>
                <Select size="xs" w={130} data={[{ value: '', label: 'Tất cả' }, { value: 'yhct', label: 'YHCT' }, { value: 'vltl', label: 'VLTL-PHCN' }]} value={loai} onChange={(v) => { const n = new URLSearchParams(sp); if (v) n.set('loai', v); else n.delete('loai'); setSp(n); }} allowDeselect={false} />
                <span style={{ fontSize: 12 }}>Ngày</span>
                <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
                <span style={{ fontSize: 12 }}>~</span>
                <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
                {(['cho', 'xong', 'all'] as const).map((k) => (
                  <label key={k} style={{ fontSize: 12 }}>
                    <input type="radio" checked={tt === k} onChange={() => setTt(k)} /> {k === 'cho' ? 'Chờ thực hiện' : k === 'xong' ? 'Đã thực hiện' : 'Tất cả'}
                  </label>
                ))}
                <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>{busy ? 'Đang tải…' : 'Tải lại'}</button>
              </Group>
            }
          >
            <WsGrid
              height={230}
              rows={view}
              rowKey={(r) => String(r._key)}
              selectedKey={cur?._key}
              onRowClick={(r) => setCur(r as Row)}
              emptyText="Không có chỉ định YHCT - VLTL"
              columns={[
                { field: 'stt', caption: 'STT', width: 40, align: 'right' },
                { field: 'ma_bn', caption: 'Mã BN', width: 80 },
                { field: 'ho_ten', caption: 'Họ tên', width: 150 },
                { field: 'nam_sinh', caption: 'NS', width: 45 },
                { field: 'gioi', caption: 'Giới', width: 40 },
                { field: 'doi_tuong', caption: 'Đối tượng', width: 70 },
                { field: 'loai', caption: 'Loại', width: 70 },
                { field: 'dich_vu', caption: 'Dịch vụ kỹ thuật', width: 200 },
                { field: 'ngay_cd', caption: 'Ngày CĐ', width: 90 },
                { field: 'ngay_hen', caption: 'Ngày hẹn TH', width: 80 },
                { field: 'ngay_bd', caption: 'Ngày BĐ TH', width: 90 },
                { field: 'ngay_th', caption: 'Ngày TH', width: 90 },
                { field: 'bs_cd', caption: 'BS CĐ', width: 110 },
                { field: 'bs_th', caption: 'BS TH', width: 110 },
                { field: 'ktv', caption: 'KTV TH', width: 110 },
                { field: 'may', caption: 'Máy TH', width: 90 },
                { field: 'phong', caption: 'Phòng TH', width: 90 },
                { field: 'trang_thai', caption: 'Trạng thái', width: 90 },
              ]}
            />
          </WsGroup>
          <WsGroup title={cur ? `Thông tin thực hiện — ${cur.ho_ten} · ${cur.dich_vu}` : 'Thông tin thực hiện (chọn chỉ định)'}>
            {!cur ? (
              <Text size="xs">Chọn một chỉ định ở danh sách trên.</Text>
            ) : (
              <>
                <Group gap={8} align="flex-end">
                  <Select size="xs" label="BS thực hiện" data={bs} value={fBs} onChange={setFBs} searchable clearable w={170} />
                  <Select size="xs" label="KTV thực hiện" data={ktv} value={fKtv} onChange={setFKtv} searchable clearable w={170} />
                  <Select size="xs" label="Máy thực hiện" data={mays.map((d) => d.deviceName?.[0]?.name || d.id || '').filter(Boolean)} value={fMay} onChange={setFMay} searchable clearable w={150} />
                  <Select size="xs" label="Phòng thực hiện" data={locs.map((l) => ({ value: l.id as string, label: l.name || '' }))} value={fPhong} onChange={setFPhong} searchable clearable w={150} />
                  <TextInput size="xs" type="datetime-local" label="Bắt đầu" value={bd} onChange={(e) => setBd(e.currentTarget.value)} w={170} />
                  <TextInput size="xs" type="datetime-local" label="Kết thúc" value={kt} onChange={(e) => setKt(e.currentTarget.value)} w={170} />
                </Group>
                <Group gap={8} align="flex-start" mt={4} grow>
                  <Textarea size="xs" label="Nội dung / diễn biến" autosize minRows={2} value={noiDung} onChange={(e) => setNoiDung(e.currentTarget.value)} />
                  {curLoai === 'yhct' && <Textarea size="xs" label="Phác đồ huyệt" autosize minRows={2} value={huyet} onChange={(e) => setHuyet(e.currentTarget.value)} />}
                </Group>
                {curLoai === 'vltl' && (
                  <Group gap={8} align="flex-end" mt={4}>
                    <Select size="xs" label="Vùng điều trị" data={VUNG_KEO} value={ts.vung || null} onChange={(v) => setTs((o) => ({ ...o, vung: v || undefined }))} clearable w={150} />
                    {numIn('trongLuong', 'Trọng lượng (kg)')}
                    {numIn('kgKeo', 'KL kéo (kg)', 90)}
                    {numIn('tgKeo', 'TG kéo (giây)', 90)}
                    {numIn('kgNghi', 'KL nghỉ (kg)', 90)}
                    {numIn('tgNghi', 'TG nghỉ (giây)', 90)}
                    {numIn('thoiGian', 'TG điều trị (phút)', 110)}
                    <TextInput size="xs" label="Vị trí" w={110} value={ts.viTri || ''} onChange={(e) => setTs((o) => ({ ...o, viTri: e.currentTarget.value || undefined }))} />
                    <Select size="xs" label="Bên" data={['Phải', 'Trái', 'Hai bên']} value={ts.ben || null} onChange={(v) => setTs((o) => ({ ...o, ben: v || undefined }))} clearable w={90} />
                    <TextInput size="xs" label="Cường độ" w={100} value={ts.cuongDo || ''} onChange={(e) => setTs((o) => ({ ...o, cuongDo: e.currentTarget.value || undefined }))} />
                    <TextInput size="xs" label="Thuốc" w={120} value={ts.thuoc || ''} onChange={(e) => setTs((o) => ({ ...o, thuoc: e.currentTarget.value || undefined }))} />
                  </Group>
                )}
                {loiTs.length > 0 && <Alert color="orange" p={4} mt={4}><Text size="xs">{loiTs.join('; ')}</Text></Alert>}
                <Group gap={8} mt={4} grow>
                  <TextInput size="xs" label="Chẩn đoán trước" value={cdTruoc} onChange={(e) => setCdTruoc(e.currentTarget.value)} />
                  <TextInput size="xs" label="Chẩn đoán sau / kết quả" value={cdSau} onChange={(e) => setCdSau(e.currentTarget.value)} />
                  <TextInput size="xs" label="Tai biến" value={taiBien} onChange={(e) => setTaiBien(e.currentTarget.value)} />
                </Group>
                {ptttMode && (
                  <Group gap={8} mt={4} align="flex-start">
                    <Select size="xs" label="Loại PTTT" data={LOAI_PTTT} value={loaiPttt} onChange={setLoaiPttt} w={130} />
                    <Select size="xs" label="Phương pháp vô cảm" data={VO_CAM} value={voCam} onChange={setVoCam} w={160} />
                    <Textarea size="xs" label="Tường trình" autosize minRows={2} value={tuongTrinh} onChange={(e) => setTuongTrinh(e.currentTarget.value)} style={{ flex: 1 }} />
                  </Group>
                )}
                <Group gap={6} mt={6}>
                  <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={!!cur._xong || loiTs.length > 0} onClick={() => void luu()}>Thực hiện (Lưu)</button>
                  <button type="button" style={BTN} disabled={!cur._proc} onClick={() => cur._proc && setHuy({ id: cur._proc.id as string, lyDo: '' })}>Hủy thực hiện</button>
                  <button type="button" style={BTN} disabled={!cur._proc} onClick={() => cur._proc && setPreview({ title: 'Phiếu thực hiện', html: phieuHtml(site?.organizationRef.display || '', cur, cur._proc) })}>In phiếu</button>
                  <button type="button" style={BTN} onClick={() => setXemTs(true)}>Xem thông số kỹ thuật</button>
                  <button type="button" style={BTN} onClick={() => setCdTiep(encSrs)}>Chỉ định lần tiếp theo</button>
                  <button type="button" style={BTN} onClick={() => navigate(ptttMode ? `/yhct-vltl/thuc-hien?${sp}` : `/yhct-vltl/pttt?${sp}`)}>{ptttMode ? 'Màn hình thực hiện' : 'Ghi PTTT'}</button>
                </Group>
              </>
            )}
          </WsGroup>
          <WsGroup title={`Lịch sử buổi thực hiện${cur ? ` — ${cur.ho_ten}` : ''}`}>
            <WsGrid
              height={140}
              rows={lichSu.map((p, i) => ({ _key: p.id as string, lan: lichSu.length - i, ngay: hm(p.performedPeriod?.start), dv: p.code?.text || '', ktv: performerBy(p, 'KTV'), bs: performerBy(p, 'BS'), ts: formatThongSo(thongSoOf(p)), tt: p.status === 'completed' ? 'Đã TH' : 'Đã hủy' }))}
              rowKey={(r) => String(r._key)}
              emptyText={cur ? 'Chưa có buổi nào' : 'Chọn người bệnh'}
              columns={[
                { field: 'lan', caption: 'Lần', width: 40, align: 'right' },
                { field: 'ngay', caption: 'Ngày', width: 100 },
                { field: 'dv', caption: 'Dịch vụ', width: 220 },
                { field: 'bs', caption: 'BS', width: 120 },
                { field: 'ktv', caption: 'KTV', width: 120 },
                { field: 'ts', caption: 'Thông số', width: 300 },
                { field: 'tt', caption: 'TT', width: 60 },
              ]}
            />
          </WsGroup>
        </Tabs.Panel>
        <Tabs.Panel value="tk" pt={4}>
          <WsGroup
            title="Thống kê đã thực hiện YHCT - VLTL"
            right={
              <Group gap={4}>
                {([['ktv', 'Theo KTV'], ['bs', 'Theo BS'], ['may', 'Theo máy'], ['dv', 'Theo dịch vụ']] as const).map(([k, l]) => (
                  <label key={k} style={{ fontSize: 12 }}>
                    <input type="radio" checked={tkTheo === k} onChange={() => setTkTheo(k)} /> {l}
                  </label>
                ))}
                <button type="button" style={BTN} onClick={() => void loadTk()}>Tải lại</button>
                <button type="button" style={BTN} onClick={() => navigate('/bao-cao/kb/yhct-vltl-ds')}>DS chi tiết…</button>
              </Group>
            }
          >
            <WsGrid
              height="calc(100dvh - 300px)"
              rows={tk}
              rowKey={(r) => String(r._key)}
              emptyText="Chưa có buổi thực hiện trong kỳ"
              columns={[
                { field: 'nhom', caption: tkTheo === 'ktv' ? 'KTV' : tkTheo === 'bs' ? 'Bác sĩ' : tkTheo === 'may' ? 'Máy' : 'Dịch vụ', width: 240 },
                { field: 'so_buoi', caption: 'Số buổi', width: 70, align: 'right' },
                { field: 'so_bn', caption: 'Số BN', width: 70, align: 'right' },
                { field: 'yhct', caption: 'YHCT', width: 60, align: 'right' },
                { field: 'vltl', caption: 'VLTL', width: 60, align: 'right' },
                { field: 'phut', caption: 'Tổng phút', width: 80, align: 'right' },
              ]}
            />
          </WsGroup>
        </Tabs.Panel>
      </Tabs>

      <Modal opened={!!huy} onClose={() => setHuy(undefined)} title="Hủy buổi thực hiện" size="sm">
        <Textarea size="xs" label="Lý do hủy" value={huy?.lyDo || ''} onChange={(e) => { const v = e.currentTarget.value; setHuy((o) => (o ? { ...o, lyDo: v } : o)); }} />
        <Group mt={8} justify="flex-end">
          <button type="button" style={BTN} onClick={() => setHuy(undefined)}>Thoát</button>
          <button
            type="button"
            style={{ ...BTN, fontWeight: 600 }}
            disabled={!huy?.lyDo.trim()}
            onClick={async () => {
              try {
                await huyThucHienYv(medplum, String(huy?.id), String(huy?.lyDo));
                showNotification({ color: 'teal', message: 'Đã hủy buổi thực hiện — chỉ định trở lại chờ thực hiện' });
                setHuy(undefined);
                await load();
              } catch (e) {
                showNotification({ color: 'red', message: (e as Error).message });
              }
            }}
          >
            Đồng ý hủy
          </button>
        </Group>
      </Modal>
      <Modal opened={xemTs} onClose={() => setXemTs(false)} title={`Thông số kỹ thuật các buổi${cur ? ` — ${cur.ho_ten}` : ''}`} size="xl">
        <WsGrid
          height={300}
          rows={lichSu.filter((p) => p.status === 'completed').map((p) => ({ _key: p.id as string, ngay: hm(p.performedPeriod?.start), dv: p.code?.text || '', ...thongSoOf(p), may: mayOf(p), ktv: performerBy(p, 'KTV') }))}
          rowKey={(r) => String(r._key)}
          emptyText="Chưa có buổi nào có thông số"
          columns={[
            { field: 'ngay', caption: 'Ngày', width: 90 },
            { field: 'dv', caption: 'Dịch vụ', width: 160 },
            { field: 'vung', caption: 'Vùng', width: 110 },
            { field: 'trongLuong', caption: 'TL cơ thể', width: 60, align: 'right' },
            { field: 'kgKeo', caption: 'KL kéo', width: 55, align: 'right' },
            { field: 'tgKeo', caption: 'TG kéo', width: 55, align: 'right' },
            { field: 'kgNghi', caption: 'KL nghỉ', width: 55, align: 'right' },
            { field: 'tgNghi', caption: 'TG nghỉ', width: 55, align: 'right' },
            { field: 'viTri', caption: 'Vị trí', width: 80 },
            { field: 'ben', caption: 'Bên', width: 55 },
            { field: 'cuongDo', caption: 'Cường độ', width: 70 },
            { field: 'thuoc', caption: 'Thuốc', width: 80 },
            { field: 'may', caption: 'Máy', width: 80 },
            { field: 'ktv', caption: 'KTV', width: 100 },
          ]}
        />
      </Modal>
      <ChiDinhTiepModal opened={!!cdTiep} onClose={() => setCdTiep(undefined)} srs={cdTiep || []} ten={String(cur?.ho_ten || '')} onDone={(html) => setPreview({ title: 'Phiếu chỉ định liệu trình', html })} />
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title={preview?.title || ''} html={preview?.html || ''} fileName={preview?.title} />
    </div>
  );
}
