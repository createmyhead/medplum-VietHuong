/**
 * Đợt 9k:
 *   GiayChuyenTuyenPage  /giay-to/chuyen-tuyen   Chuyển viện + in giấy chuyển tuyến (frmHis_ChuyenVien, frmKB_InGiayChuyenTuyen)
 *   GiayNghiBhxhPage     /giay-to/nghi-bhxh      Giấy nghỉ việc hưởng BHXH (frm_KB_InGiayNghiHuongBHXH, _ChiTiet, frmKB_ToaGhiThongTinNghiBHXH)
 *   TheoDoiSinhTonPage   /kham/sinh-ton          Theo dõi sinh tồn + biểu đồ sinh hiệu + in phiếu (frmHis_TheoDoiSinhTon)
 *   ChiTietDieuTriPage   /tien-ich/chi-tiet-dieu-tri  Chi tiết DV / thuốc đợt điều trị, cập nhật BS / ngày y lệnh (frmKB_ChiTietDieuTriBN)
 * Giấy lưu CSDL core (/gcn), giới hạn theo cơ sở; gửi cổng BHXH / giám định chạy thử (stub) trừ khi bật BHXH_CONG_ENABLED.
 */
import { Group, Modal, Text, Textarea } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { ChargeItem, Condition, Encounter, MedicationRequest, Observation, Patient, ServiceRequest } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { downloadCsv, toCsv } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { fetchAll } from '../lib/bc-medplum';
import { bv01Log } from '../lib/bhyt-bv01';
import { claimsByMaLk, claimStatusOf, maLkFromEncounter } from '../lib/bhyt-claim';
import { listSiteDoctors } from '../lib/practitioners';
import { BHYT_CARD_SYSTEM } from '../lib/bhyt';
import { dmList, type DmRow } from '../lib/dm-chung';
import {
  bangSinhTon,
  canhBaoSinhTon,
  denNgayTu,
  dongDichVu,
  isoToLocal,
  kiemTraSuaDv,
  localToIso,
  gcnDs,
  gcnGui,
  gcnHuy,
  gcnIn,
  gcnSave,
  htmlGiayChuyenTuyen,
  htmlGiayNghiBhxh,
  htmlPhieuSinhTon,
  kiemTraGiayClient,
  LOINC_VONG_NGUC,
  soNgayNghi,
  svgBieuDoSinhHieu,
  type DonVi,
  type GiayData,
  type GiayRow,
  type LoaiGiay,
  type SinhTonRow,
} from '../lib/giay-9k';
import { issueChuyenTuyen, issueNghiBhxh } from '../lib/lien-thong';
import { CCCD_SYSTEM } from '../lib/site';
import { siteMeta } from '../lib/site-meta';
import { saveVitals } from '../lib/vitals';
import { PrintPreviewEditModal } from './HeThongPages';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 24, fontSize: 12, border: '1px solid #a5acb5', padding: '0 4px' };
const LBL: React.CSSProperties = { fontSize: 12, width: 150, flex: 'none' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const nowLocal = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 16);
const vn = (iso?: string | null): string => (iso ? new Date(iso).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '');
const dmy = (s?: string | null): string => (s ? s.slice(0, 10).split('-').reverse().join('/') : '');
const escH = (s: unknown): string => String(s ?? '').replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const err = (e: unknown): void => {
  showNotification({ color: 'red', message: (e as Error).message });
};
const ok = (m: string): void => {
  showNotification({ color: 'teal', message: m });
};

function useDonVi(): DonVi {
  const { site } = useActiveSite();
  return { tenBv: site?.site?.name || site?.organizationRef.display || 'CSKCB', maBv: site?.cskcbCode || '', soYTe: 'SỞ Y TẾ ĐỒNG NAI' };
}

/** Danh sách lượt khám theo ngày (dùng chung các màn 9k). */
function EncounterPicker(props: { selected?: string; onPick: (e: Encounter) => void; height?: string }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [q, setQ] = useState('');
  const [encs, setEncs] = useState<Encounter[]>([]);
  const load = useCallback(async (): Promise<void> => {
    if (!site?.organizationId) return;
    try {
      const list = await fetchAll<Encounter>(medplum, 'Encounter', { _compartment: `Organization/${site.organizationId}`, date: [`ge${from}`, `le${to}T23:59:59`].join(','), _sort: '-date' }, 2000);
      const kw = q.trim().toLowerCase();
      setEncs(list.filter((e) => !kw || (e.subject?.display || '').toLowerCase().includes(kw) || (e.subject?.reference || '').toLowerCase().includes(kw)));
    } catch (e) {
      err(e);
    }
  }, [medplum, site?.organizationId, from, to, q]);
  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site?.organizationId]);
  return (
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
        <input style={{ ...INP, flex: 1 }} placeholder="Họ tên / mã BN" value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && void load()} />
        <button type="button" style={BTN} onClick={() => void load()}>Tìm</button>
      </Group>
      <WsGrid
        height={props.height || 'calc(100dvh - 190px)'}
        rows={encs.map((e) => ({ _key: e.id as string, ten: e.subject?.display || '', ngay: vn(e.period?.start), tt: e.status }))}
        rowKey={(r) => String(r._key)}
        selectedKey={props.selected}
        onRowClick={(r) => {
          const e = encs.find((x) => x.id === r._key);
          if (e) props.onPick(e);
        }}
        columns={[
          { field: 'ten', caption: 'Họ tên', width: 150 },
          { field: 'ngay', caption: 'Ngày vào KB', width: 110 },
          { field: 'tt', caption: 'TT', width: 60 },
        ]}
        emptyText="Không có lượt khám"
      />
    </WsGroup>
  );
}

async function thongTinBn(medplum: ReturnType<typeof useMedplum>, e: Encounter): Promise<{ patient?: Patient; data: GiayData }> {
  const ref = e.subject?.reference;
  const patient = ref ? await medplum.readReference<Patient>({ reference: ref }).catch(() => undefined) : undefined;
  const cond = await medplum.searchResources('Condition', { encounter: `Encounter/${e.id}`, _count: 5 }).catch(() => [] as Condition[]);
  const c0 = cond[0];
  const icd = c0?.code?.coding?.[0]?.code;
  const the = patient?.identifier?.find((i) => i.system === BHYT_CARD_SYSTEM);
  const data: GiayData = {
    ngaySinh: patient?.birthDate,
    gioiTinh: patient?.gender === 'male' ? 'Nam' : patient?.gender === 'female' ? 'Nữ' : undefined,
    diaChi: patient?.address?.[0]?.text,
    theBhyt: the?.value,
    hanThe: the?.period?.end ? dmy(the.period.end) : undefined,
    cccd: patient?.identifier?.find((i) => i.system === CCCD_SYSTEM)?.value,
    chanDoan: c0?.code?.text || c0?.code?.coding?.[0]?.display || e.reasonCode?.[0]?.text,
    icd,
    bacSi: e.participant?.[0]?.individual?.display,
    tuNgay: e.period?.start?.slice(0, 10),
  };
  return { patient, data };
}

const F = (props: { label: string; children: React.ReactNode }): React.JSX.Element => (
  <Group gap={4} wrap="nowrap" mb={3}>
    <span style={LBL}>{props.label}</span>
    {props.children}
  </Group>
);

// ============================== Giấy chuyển tuyến / nghỉ BHXH ==============================
function GiayPage(props: { loai: LoaiGiay }): React.JSX.Element {
  const { loai } = props;
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const dv = useDonVi();
  const c = site?.cskcbCode || '';
  const ct = loai === 'chuyen-tuyen';
  const [params] = useSearchParams();
  const [enc, setEnc] = useState<Encounter>();
  const [patient, setPatient] = useState<Patient>();
  const [cur, setCur] = useState<GiayRow>();
  const [data, setData] = useState<GiayData>({});
  const [ds, setDs] = useState<GiayRow[]>([]);
  const [from, setFrom] = useState(today().slice(0, 8) + '01');
  const [to, setTo] = useState(today());
  const [kemHuy, setKemHuy] = useState(false);
  const [bv, setBv] = useState<DmRow[]>([]);
  const [preview, setPreview] = useState<string>();
  const [huyMo, setHuyMo] = useState(false);
  const [lyDoHuy, setLyDoHuy] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k: string, v: string | number | undefined): void => setData((d) => ({ ...d, [k]: v }));

  const loadDs = useCallback(async (): Promise<void> => {
    if (!c) return;
    try {
      setDs((await gcnDs(c, loai, from, to, undefined, kemHuy)).rows);
    } catch (e) {
      err(e);
    }
  }, [c, loai, from, to, kemHuy]);
  useEffect(() => {
    void loadDs();
  }, [loadDs]);
  useEffect(() => {
    if (ct && c) dmList(c, 'bhyt-kcbbd').then((r) => setBv(r.rows)).catch(() => undefined);
  }, [ct, c]);

  const pick = async (e: Encounter): Promise<void> => {
    try {
      setEnc(e);
      setCur(undefined);
      const t = await thongTinBn(medplum, e);
      setPatient(t.patient);
      const old = c ? (await gcnDs(c, loai, '2000-01-01', today(), `Encounter/${e.id}`)).rows[0] : undefined;
      if (old) {
        setCur(old);
        setData(old.data);
      } else setData(ct ? { ...t.data, lyDo: 'du-dieu-kien', ngayGio: nowLocal(), phuongTien: 'Xe cứu thương' } : { ...t.data, tuNgay: today(), denNgay: denNgayTu(today(), 3), ppDieuTri: 'Điều trị ngoại trú' });
    } catch (x) {
      err(x);
    }
  };
  useEffect(() => {
    const id = params.get('encounter');
    if (id && !enc) medplum.readResource('Encounter', id).then((e) => void pick(e)).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const openRow = (g: GiayRow): void => {
    setCur(g);
    setData(g.data);
    setEnc({ resourceType: 'Encounter', id: g.encounter_ref.split('/')[1], status: 'finished', class: { code: 'AMB' }, subject: { reference: g.patient_ref || undefined, display: g.ho_ten } });
  };

  const luu = async (): Promise<GiayRow | undefined> => {
    if (!enc?.id || !c) return undefined;
    const loi = kiemTraGiayClient(loai, data);
    if (loi.length) {
      showNotification({ color: 'yellow', message: loi.join(' · ') });
      return undefined;
    }
    setBusy(true);
    try {
      const tenNoiDen = ct ? bv.find((b) => b.ma === data.noiDen)?.ten : undefined;
      const g = await gcnSave(c, { loai, id: cur?.id, encounterRef: `Encounter/${enc.id}`, patientRef: enc.subject?.reference, hoTen: enc.subject?.display || patient?.name?.[0]?.text || '', data: { ...data, tenNoiDen: tenNoiDen || data.tenNoiDen } });
      setCur(g);
      setData(g.data);
      ok(`Đã lưu giấy số ${g.so}`);
      void loadDs();
      return g;
    } catch (e) {
      err(e);
      return undefined;
    } finally {
      setBusy(false);
    }
  };
  const inGiay = async (lien?: 1 | 2): Promise<void> => {
    const g = cur && cur.status !== 'huy' ? cur : await luu();
    if (!g || !c) return;
    try {
      const r = await gcnIn(c, g.id);
      setCur(r);
      setPreview(ct ? htmlGiayChuyenTuyen(r, dv) : htmlGiayNghiBhxh(r, dv, lien || 'ca-hai'));
      void loadDs();
    } catch (e) {
      err(e);
    }
  };
  const huy = async (): Promise<void> => {
    if (!cur || !c) return;
    try {
      await gcnHuy(c, cur.id, lyDoHuy);
      ok('Đã hủy giấy');
      setHuyMo(false);
      setLyDoHuy('');
      setCur(undefined);
      void loadDs();
    } catch (e) {
      err(e);
    }
  };
  const guiCong = async (): Promise<void> => {
    if (!cur || !site || !enc) return;
    try {
      const r = ct
        ? await issueChuyenTuyen(medplum, site, { encounter: enc, patient, maNoiDen: String(data.noiDen || ''), lyDo: data.lyDo === 'theo-yeu-cau' ? 'Theo yêu cầu người bệnh' : 'Đủ điều kiện chuyển tuyến' })
        : await issueNghiBhxh(medplum, site, { encounter: enc, patient, soNgay: cur.so_ngay || 0, tuNgay: cur.tu_ngay || '', denNgay: cur.den_ngay || '', chanDoan: String(data.chanDoan || '') });
      const kq = r.ok ? `${r.remoteId || 'ok'} (chạy thử)` : `lỗi: ${(r as { error?: string }).error || ''}`;
      await gcnGui(c, cur.id, kq);
      setCur({ ...cur, gui_cong: kq });
      showNotification({ color: r.ok ? 'teal' : 'red', message: `Gửi cổng ${ct ? 'giám định' : 'BHXH'}: ${kq}` });
    } catch (e) {
      err(e);
    }
  };

  const soNgay = soNgayNghi(String(data.tuNgay || ''), String(data.denNgay || ''));
  const txt = (k: string, label: string, w: number | string = '100%'): React.JSX.Element => (
    <F label={label}>
      <input style={{ ...INP, width: w }} value={String(data[k] ?? '')} onChange={(e) => set(k, e.target.value)} />
    </F>
  );
  const area = (k: string, label: string): React.JSX.Element => (
    <F label={label}>
      <textarea style={{ ...INP, height: 40, width: '100%', fontFamily: 'inherit' }} value={String(data[k] ?? '')} onChange={(e) => set(k, e.target.value)} />
    </F>
  );
  const csv = (): void =>
    downloadCsv(
      ct ? 'DS_ChuyenTuyen' : 'DS_NghiBHXH',
      toCsv(
        ['Số', 'Ngày', 'Họ tên', ct ? 'Nơi đến' : 'Từ ngày', ct ? 'Lý do' : 'Đến ngày', ct ? 'Chẩn đoán' : 'Số ngày', 'Lần in', 'Trạng thái'],
        ds.map((g) => [g.so, dmy(g.ngay), g.ho_ten, ct ? `${g.data.noiDen || ''} ${g.data.tenNoiDen || ''}` : dmy(g.tu_ngay), ct ? (g.data.lyDo === 'theo-yeu-cau' ? 'Theo yêu cầu' : 'Đủ điều kiện') : dmy(g.den_ngay), ct ? String(g.data.chanDoan || '') : String(g.so_ngay), String(g.lan_in), g.status === 'huy' ? `Hủy: ${g.ly_do_huy}` : 'Hiệu lực'])
      )
    );

  return (
    <div style={{ padding: 8, display: 'grid', gridTemplateColumns: '330px 1fr', gap: 8 }}>
      <EncounterPicker selected={enc?.id} onPick={(e) => void pick(e)} />
      <div>
        <WsGroup
          title={ct ? 'Chuyển viện — giấy chuyển cơ sở KCB BHYT' : 'Giấy chứng nhận nghỉ việc hưởng BHXH'}
          right={
            <Group gap={4}>
              <button type="button" style={BTN} disabled={!enc || busy} onClick={() => void luu()}>Lưu (F2)</button>
              {ct ? (
                <button type="button" style={BTN} disabled={!enc} onClick={() => void inGiay()}>In giấy chuyển tuyến</button>
              ) : (
                <>
                  <button type="button" style={BTN} disabled={!enc} onClick={() => void inGiay(1)}>In Liên 1</button>
                  <button type="button" style={BTN} disabled={!enc} onClick={() => void inGiay(2)}>In Liên 2</button>
                  <button type="button" style={BTN} disabled={!enc} onClick={() => void inGiay()}>In 2 liên</button>
                </>
              )}
              <button type="button" style={BTN} disabled={!cur || cur.status === 'huy'} onClick={() => void guiCong()}>Gửi cổng</button>
              <button type="button" style={BTN} disabled={!cur || cur.status === 'huy'} onClick={() => setHuyMo(true)}>Hủy giấy</button>
            </Group>
          }
        >
          {!enc ? (
            <Text size="xs">Chọn lượt khám bên trái. {ct ? 'Mỗi lượt khám một giấy chuyển tuyến hiệu lực; số chuyển tuyến tự cấp theo cơ sở / năm.' : 'Số ngày nghỉ tính tự động (ngoại trú ≤ 30 ngày / lần); không trùng khoảng nghỉ của cùng người bệnh; trẻ < 7 tuổi ghi họ tên cha hoặc mẹ.'}</Text>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
              <div>
                <F label="Họ tên">
                  <b style={{ fontSize: 12 }}>{enc.subject?.display}</b>
                  <span style={{ fontSize: 12 }}>{data.ngaySinh ? ` · ${dmy(String(data.ngaySinh))}` : ''}{data.gioiTinh ? ` · ${data.gioiTinh}` : ''}</span>
                </F>
                <F label={ct ? 'Số chuyển tuyến' : 'Số / Serial'}>
                  <span style={{ fontSize: 12, fontWeight: 600 }}>{cur?.so || '(tự cấp khi lưu)'}</span>
                  {!ct && <input style={{ ...INP, width: 110 }} placeholder="Serial" value={String(data.serial ?? '')} onChange={(e) => set('serial', e.target.value)} />}
                  {cur && <span style={{ fontSize: 11, color: '#555' }}>đã in {cur.lan_in} lần{cur.in_luc ? ` · lần cuối ${vn(cur.in_luc)}` : ''}{cur.gui_cong ? ` · cổng: ${cur.gui_cong}` : ''}</span>}
                </F>
                {txt('theBhyt', 'Số thẻ BHYT', 160)}
                {ct ? (
                  <>
                    {txt('soLuuTru', 'Số lưu trữ', 160)}
                    <F label="Nơi chuyển đến (mã BV)">
                      <input style={{ ...INP, width: 70 }} list="ds-bv-kcbbd" value={String(data.noiDen ?? '')} onChange={(e) => set('noiDen', e.target.value.trim())} />
                      <span style={{ fontSize: 12 }}>{bv.find((b) => b.ma === data.noiDen)?.ten || data.tenNoiDen || ''}</span>
                      <datalist id="ds-bv-kcbbd">{bv.map((b) => <option key={b.ma} value={b.ma}>{b.ten}</option>)}</datalist>
                    </F>
                    <F label="Hình thức">
                      <select style={INP} value={String(data.hinhThuc ?? 'tuyen-tren')} onChange={(e) => set('hinhThuc', e.target.value)}>
                        <option value="tuyen-tren">Chuyển lên tuyến trên</option>
                        <option value="tuyen-duoi">Chuyển về tuyến dưới</option>
                        <option value="cung-tuyen">Cùng tuyến</option>
                      </select>
                    </F>
                    <F label="Lý do chuyển">
                      <select style={INP} value={String(data.lyDo ?? '')} onChange={(e) => set('lyDo', e.target.value)}>
                        <option value="du-dieu-kien">1. Đủ điều kiện chuyển tuyến</option>
                        <option value="theo-yeu-cau">2. Theo yêu cầu người bệnh / người đại diện</option>
                      </select>
                    </F>
                    <F label="Ngày giờ chuyển">
                      <input type="datetime-local" style={INP} value={String(data.ngayGio ?? '')} onChange={(e) => set('ngayGio', e.target.value)} />
                    </F>
                    {txt('phuongTien', 'Phương tiện vận chuyển')}
                    {txt('hoTong', 'Người hộ tống')}
                    {txt('bacSi', 'BS điều trị')}
                    {txt('chucDanh', 'Chức danh / trình độ')}
                    {txt('thuTruong', 'Thủ trưởng')}
                  </>
                ) : (
                  <>
                    {txt('soBhxh', 'Số sổ BHXH', 120)}
                    <F label="Nghỉ từ ngày">
                      <input type="date" style={INP} value={String(data.tuNgay ?? '')} onChange={(e) => set('tuNgay', e.target.value)} />
                      <span style={{ fontSize: 12 }}>đến</span>
                      <input type="date" style={INP} value={String(data.denNgay ?? '')} onChange={(e) => set('denNgay', e.target.value)} />
                    </F>
                    <F label="Số ngày nghỉ">
                      <input type="number" min={1} max={30} style={{ ...INP, width: 60 }} value={soNgay || ''} onChange={(e) => set('denNgay', denNgayTu(String(data.tuNgay || ''), Number(e.target.value)))} />
                      <span style={{ fontSize: 11, color: soNgay > 30 ? 'red' : '#555' }}>ngày (ngoại trú tối đa 30)</span>
                    </F>
                    <F label="CCCD / ngày cấp / nơi cấp">
                      <input style={{ ...INP, width: 110 }} value={String(data.cccd ?? '')} onChange={(e) => set('cccd', e.target.value)} />
                      <input type="date" style={INP} value={String(data.ngayCap ?? '')} onChange={(e) => set('ngayCap', e.target.value)} />
                      <input style={{ ...INP, width: 90 }} value={String(data.noiCap ?? '')} onChange={(e) => set('noiCap', e.target.value)} />
                    </F>
                    {txt('tenCha', 'Họ tên cha (trẻ < 7 tuổi)')}
                    {txt('tenMe', 'Họ tên mẹ (trẻ < 7 tuổi)')}
                    {txt('maDonVi', 'Mã đơn vị', 120)}
                    {txt('donVi', 'Tên đơn vị / công ty')}
                    {txt('daiDien', 'Đại diện đơn vị')}
                    {txt('bacSi', 'Bác sĩ')}
                    {txt('thuTruong', 'Thủ trưởng')}
                  </>
                )}
              </div>
              <div>
                <F label="Chẩn đoán / ICD10">
                  <input style={{ ...INP, width: 70 }} placeholder="ICD10" value={String(data.icd ?? '')} onChange={(e) => set('icd', e.target.value.toUpperCase())} />
                  <input style={{ ...INP, flex: 1 }} value={String(data.chanDoan ?? '')} onChange={(e) => set('chanDoan', e.target.value)} />
                </F>
                {ct ? (
                  <>
                    {area('dauHieuLs', 'Dấu hiệu lâm sàng')}
                    {area('ketQuaCls', 'Kết quả XN / CLS')}
                    {area('ppDaDung', 'PP, thủ thuật, kỹ thuật, thuốc đã dùng')}
                    {area('tinhTrang', 'Tình trạng lúc chuyển')}
                    {area('huongDieuTri', 'Hướng điều trị')}
                  </>
                ) : (
                  <>
                    {area('ppDieuTri', 'Phương pháp điều trị')}
                    {area('ghiChu', 'Ghi chú')}
                  </>
                )}
              </div>
            </div>
          )}
        </WsGroup>
        <WsGroup
          title={ct ? 'Danh sách giấy chuyển tuyến' : 'Danh sách giấy nghỉ BHXH (các lần in trước)'}
          right={
            <Group gap={4}>
              <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
              <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
              <label style={{ fontSize: 12 }}>
                <input type="checkbox" checked={kemHuy} onChange={(e) => setKemHuy(e.target.checked)} /> Kèm đã hủy
              </label>
              <button type="button" style={BTN} onClick={() => void loadDs()}>Xem</button>
              <button type="button" style={BTN} onClick={csv}>Excel</button>
            </Group>
          }
        >
          <WsGrid
            height={260}
            rows={ds.map((g) => ({ _key: g.id, so: g.so, ngay: dmy(g.ngay), ten: g.ho_ten, a: ct ? `${g.data.noiDen || ''} ${g.data.tenNoiDen || ''}` : `${dmy(g.tu_ngay)} → ${dmy(g.den_ngay)}`, b: ct ? String(g.data.chanDoan || '') : `${g.so_ngay} ngày`, lan: g.lan_in, tt: g.status === 'huy' ? `Hủy: ${g.ly_do_huy}` : 'Hiệu lực', nd: g.created_by || '' }))}
            rowKey={(r) => String(r._key)}
            selectedKey={cur?.id}
            onRowDoubleClick={(r) => {
              const g = ds.find((x) => x.id === r._key);
              if (g) openRow(g);
            }}
            columns={[
              { field: 'so', caption: 'Số', width: 110 },
              { field: 'ngay', caption: 'Ngày', width: 80 },
              { field: 'ten', caption: 'Họ tên', width: 160 },
              { field: 'a', caption: ct ? 'Nơi chuyển đến' : 'Nghỉ từ → đến', width: 190 },
              { field: 'b', caption: ct ? 'Chẩn đoán' : 'Số ngày', width: 160 },
              { field: 'lan', caption: 'Lần in', width: 50, align: 'right' },
              { field: 'tt', caption: 'Trạng thái', width: 120 },
              { field: 'nd', caption: 'Người tạo', width: 90 },
            ]}
            emptyText="Chưa có giấy trong kỳ"
          />
        </WsGroup>
      </div>
      <Modal opened={huyMo} onClose={() => setHuyMo(false)} title={`Hủy giấy ${cur?.so || ''}`} size="sm">
        <Textarea label="Lý do hủy" value={lyDoHuy} onChange={(e) => setLyDoHuy(e.currentTarget.value)} autosize minRows={2} />
        <Group justify="flex-end" mt="sm">
          <button type="button" style={BTN} onClick={() => void huy()}>Xác nhận hủy</button>
        </Group>
      </Modal>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title={ct ? 'Giấy chuyển tuyến' : 'Giấy nghỉ việc hưởng BHXH'} html={preview || ''} fileName={ct ? 'GiayChuyenTuyen' : 'GiayNghiHuongBHXH'} />
    </div>
  );
}

export function GiayChuyenTuyenPage(): React.JSX.Element {
  return <GiayPage loai="chuyen-tuyen" />;
}
export function GiayNghiBhxhPage(): React.JSX.Element {
  return <GiayPage loai="nghi-bhxh" />;
}

// ============================== Theo dõi sinh tồn ==============================
type VitalForm = { mach: string; nhietDo: string; tamThu: string; tamTruong: string; nhipTho: string; cao: string; nang: string; vongNguc: string; spo2: string };
const VF0: VitalForm = { mach: '', nhietDo: '', tamThu: '', tamTruong: '', nhipTho: '', cao: '', nang: '', vongNguc: '', spo2: '' };

export function TheoDoiSinhTonPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const dv = useDonVi();
  const [enc, setEnc] = useState<Encounter>();
  const [obs, setObs] = useState<Observation[]>([]);
  const [f, setF] = useState<VitalForm>(VF0);
  const [preview, setPreview] = useState<string>();
  const [busy, setBusy] = useState(false);
  const rows = useMemo(() => bangSinhTon(obs), [obs]);
  const [params] = useSearchParams();
  const load = async (e: Encounter): Promise<void> => {
    setEnc(e);
    try {
      setObs(await fetchAll<Observation>(medplum, 'Observation', { encounter: `Encounter/${e.id}`, category: 'vital-signs', _sort: '-date' }, 1000));
    } catch (x) {
      err(x);
    }
  };
  useEffect(() => {
    const id = params.get('encounter');
    if (id && !enc) medplum.readResource('Encounter', id).then((e) => void load(e)).catch(() => undefined);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);
  const num = (s: string): number | undefined => (s.trim() === '' ? undefined : Number(s.replace(',', '.')));
  const luu = async (): Promise<void> => {
    if (!enc?.id || !site || !enc.subject?.reference) return;
    const v = { pulse: num(f.mach), temperature: num(f.nhietDo), systolic: num(f.tamThu), diastolic: num(f.tamTruong), respiratoryRate: num(f.nhipTho), heightCm: num(f.cao), weightKg: num(f.nang), spo2: num(f.spo2) };
    const vong = num(f.vongNguc);
    if (Object.values(v).every((x) => x == null) && vong == null) return void showNotification({ color: 'yellow', message: 'Nhập ít nhất một chỉ số' });
    if ([...Object.values(v), vong].some((x) => x != null && (Number.isNaN(x) || x < 0))) return void showNotification({ color: 'yellow', message: 'Chỉ số không hợp lệ' });
    if ((v.systolic == null) !== (v.diastolic == null)) return void showNotification({ color: 'yellow', message: 'Huyết áp: nhập cả tâm thu và tâm trương' });
    if (v.temperature != null && (v.temperature < 30 || v.temperature > 45)) return void showNotification({ color: 'yellow', message: 'Nhiệt độ ngoài khoảng 30–45 °C' });
    setBusy(true);
    try {
      await saveVitals(medplum, { site, patient: { reference: enc.subject.reference, display: enc.subject.display }, encounter: { reference: `Encounter/${enc.id}` }, vitals: v });
      if (vong != null) {
        await medplum.createResource<Observation>({
          resourceType: 'Observation',
          status: 'final',
          category: [{ coding: [{ system: 'http://terminology.hl7.org/CodeSystem/observation-category', code: 'vital-signs' }] }],
          code: { coding: [{ system: 'http://loinc.org', code: LOINC_VONG_NGUC, display: 'Chest Circumference' }], text: 'Vòng ngực' },
          subject: { reference: enc.subject.reference },
          encounter: { reference: `Encounter/${enc.id}` },
          effectiveDateTime: new Date().toISOString(),
          valueQuantity: { value: vong, unit: 'cm', system: 'http://unitsofmeasure.org', code: 'cm' },
          meta: siteMeta(site),
        });
      }
      ok('Đã lưu sinh hiệu');
      setF(VF0);
      await load(enc);
    } catch (e) {
      err(e);
    } finally {
      setBusy(false);
    }
  };
  const inp = (k: keyof VitalForm, label: string, w = 55): React.JSX.Element => (
    <label style={{ fontSize: 12, display: 'flex', flexDirection: 'column' }}>
      {label}
      <input style={{ ...INP, width: w }} value={f[k]} onChange={(e) => setF((s) => ({ ...s, [k]: e.target.value }))} onKeyDown={(e) => e.key === 'Enter' && void luu()} />
    </label>
  );
  const grid = rows.map((r: SinhTonRow) => ({ _key: r.key, tg: vn(r.thoiGian), mach: r.mach ?? '', nd: r.nhietDo ?? '', ha: r.huyetAp ?? '', nt: r.nhipTho ?? '', cao: r.cao ?? '', nang: r.nang ?? '', vn: r.vongNguc ?? '', spo2: r.spo2 ?? '', bmi: r.bmi ?? '', cb: canhBaoSinhTon(r).join(', '), yt: r.nguoiDo || '' }));
  return (
    <div style={{ padding: 8, display: 'grid', gridTemplateColumns: '330px 1fr', gap: 8 }}>
      <EncounterPicker selected={enc?.id} onPick={(e) => void load(e)} />
      <div>
        <WsGroup
          title={`Theo dõi sinh tồn${enc ? ` — ${enc.subject?.display || ''}` : ''}`}
          right={
            <Group gap={4}>
              <button type="button" style={BTN} disabled={!enc || busy} onClick={() => void luu()}>Lưu</button>
              <button type="button" style={BTN} disabled={!rows.length} onClick={() => setPreview(htmlPhieuSinhTon(enc?.subject?.display || '', enc?.period?.start ? `· vào khám ${vn(enc.period.start)}` : '', rows, dv))}>In phiếu</button>
            </Group>
          }
        >
          {!enc ? (
            <Text size="xs">Chọn lượt khám để nhập / xem sinh hiệu (Observation vital-signs, dùng chung với màn Khám bệnh).</Text>
          ) : (
            <Group gap={8} align="flex-end">
              {inp('mach', 'Mạch (l/p)')}
              {inp('nhietDo', 'N.Độ (°C)')}
              {inp('tamThu', 'HA tâm thu')}
              {inp('tamTruong', 'HA tâm trương')}
              {inp('nhipTho', 'N.Thở (l/p)')}
              {inp('cao', 'Cao (cm)')}
              {inp('nang', 'Nặng (kg)')}
              {inp('vongNguc', 'Vòng ngực (cm)')}
              {inp('spo2', 'SpO2 (%)')}
            </Group>
          )}
        </WsGroup>
        <WsGroup title="Bảng theo dõi">
          <WsGrid
            height={220}
            rows={grid}
            rowKey={(r) => String(r._key)}
            columns={[
              { field: 'tg', caption: 'Ngày', width: 120 },
              { field: 'mach', caption: 'Mạch', width: 50, align: 'right' },
              { field: 'nd', caption: 'N.Độ', width: 50, align: 'right' },
              { field: 'ha', caption: 'H.Áp', width: 70, align: 'center' },
              { field: 'nt', caption: 'N.Thở', width: 50, align: 'right' },
              { field: 'cao', caption: 'Cao', width: 50, align: 'right' },
              { field: 'nang', caption: 'Nặng', width: 50, align: 'right' },
              { field: 'vn', caption: 'Vòng ngực', width: 70, align: 'right' },
              { field: 'spo2', caption: 'SpO2', width: 50, align: 'right' },
              { field: 'bmi', caption: 'BMI', width: 50, align: 'right' },
              { field: 'cb', caption: 'Ngoài ngưỡng', width: 120 },
              { field: 'yt', caption: 'Y tá / ĐD', width: 110 },
            ]}
            emptyText="Chưa có sinh hiệu"
          />
        </WsGroup>
        <WsGroup title="Biểu đồ sinh hiệu">
          {/* SVG do hàm thuần tạo từ số liệu (đã escape), không chứa dữ liệu người dùng dạng văn bản */}
          <div style={{ overflowX: 'auto' }} dangerouslySetInnerHTML={{ __html: rows.length ? svgBieuDoSinhHieu(rows) : '<span style="font-size:12px">Chưa có số liệu</span>' }} />
        </WsGroup>
      </div>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title="Phiếu theo dõi chức năng sống" html={preview || ''} fileName="PhieuTheoDoiSinhTon" />
    </div>
  );
}

// ============================== Chi tiết điều trị BN (frmKB_ChiTietDieuTriBN) ==============================
export function ChiTietDieuTriPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const dv = useDonVi();
  const [enc, setEnc] = useState<Encounter>();
  const [srs, setSrs] = useState<ServiceRequest[]>([]);
  const [charges, setCharges] = useState<ChargeItem[]>([]);
  const [mrs, setMrs] = useState<MedicationRequest[]>([]);
  const [claimStt, setClaimStt] = useState('chua-luu');
  const [tab, setTab] = useState<'dv' | 'thuoc'>('dv');
  const [bs, setBs] = useState<{ id: string; label: string }[]>([]);
  const [sua, setSua] = useState<{ sr: ServiceRequest; bsCd: string; ngayCd: string; bsTh: string; ngayTh: string; lyDo: string }>();
  const [preview, setPreview] = useState<string>();
  useEffect(() => {
    if (site) listSiteDoctors(medplum, site).then((r) => setBs(r.map((x) => ({ id: x.id, label: x.label })))).catch(() => undefined);
  }, [medplum, site]);
  const open = async (e: Encounter): Promise<void> => {
    if (!site) return;
    setEnc(e);
    try {
      const ref = `Encounter/${e.id}`;
      const [a, b, m, claims] = await Promise.all([
        fetchAll<ServiceRequest>(medplum, 'ServiceRequest', { encounter: ref }, 2000),
        fetchAll<ChargeItem>(medplum, 'ChargeItem', { context: ref }, 2000),
        fetchAll<MedicationRequest>(medplum, 'MedicationRequest', { encounter: ref }, 2000),
        claimsByMaLk(medplum, site),
      ]);
      setSrs(a.filter((x) => x.category?.[0]?.text !== 'referral'));
      setCharges(b);
      setMrs(m);
      const cl = claims.get(maLkFromEncounter(e));
      setClaimStt(cl ? claimStatusOf(cl) : 'chua-luu');
    } catch (x) {
      err(x);
    }
  };
  const chOf = (id?: string): ChargeItem | undefined => charges.find((c) => c.supportingInformation?.some((s) => s.reference === `ServiceRequest/${id}`) || c.extension?.some((x) => x.valueReference?.reference === `ServiceRequest/${id}`));
  const dong = useMemo(() => srs.map((s) => ({ s, d: dongDichVu(s, chOf(s.id)) })), [srs, charges]); // eslint-disable-line react-hooks/exhaustive-deps
  const daChot = claimStt === 'ready' || claimStt === 'submitted';
  const moSua = (s: ServiceRequest): void => {
    if (daChot) return void showNotification({ color: 'yellow', message: 'Hồ sơ BHYT đã lưu / gửi BV01 — mở khóa hồ sơ trước khi sửa' });
    setSua({ sr: s, bsCd: s.requester?.reference || '', ngayCd: isoToLocal(s.authoredOn), bsTh: s.performer?.[0]?.reference || '', ngayTh: isoToLocal(s.occurrenceDateTime), lyDo: '' });
  };
  const luuSua = async (): Promise<void> => {
    if (!sua || !enc || !site?.cskcbCode) return;
    const o = { ngayCd: localToIso(sua.ngayCd), ngayTh: localToIso(sua.ngayTh) };
    const loi = kiemTraSuaDv(o, enc.period?.start, new Date().toISOString());
    if (loi) return void showNotification({ color: 'yellow', message: loi });
    const ref = (id: string): { reference: string; display?: string } | undefined => (id ? { reference: id, display: bs.find((b) => `Practitioner/${b.id}` === id)?.label || (id === sua.sr.requester?.reference ? sua.sr.requester?.display : sua.sr.performer?.[0]?.display) } : undefined);
    const truoc = { bsCd: sua.sr.requester?.display, ngayCd: sua.sr.authoredOn, bsTh: sua.sr.performer?.[0]?.display, ngayTh: sua.sr.occurrenceDateTime };
    const moi: ServiceRequest = { ...sua.sr, requester: ref(sua.bsCd) as ServiceRequest['requester'], authoredOn: o.ngayCd, performer: sua.bsTh ? [ref(sua.bsTh) as NonNullable<ServiceRequest['performer']>[number]] : undefined, occurrenceDateTime: o.ngayTh };
    try {
      await medplum.updateResource(moi);
      await bv01Log(site.cskcbCode, [{ maLk: maLkFromEncounter(enc), encounterRef: `Encounter/${enc.id}`, patient: enc.subject?.display, loai: 'sua-cp', trangThaiHs: claimStt, doiTuong: `ServiceRequest/${sua.sr.id}`, noiDung: `Cập nhật BS / ngày y lệnh, thực hiện: ${dongDichVu(sua.sr).ten}`, truoc, sau: { bsCd: moi.requester?.display, ngayCd: moi.authoredOn, bsTh: moi.performer?.[0]?.display, ngayTh: moi.occurrenceDateTime }, lyDo: sua.lyDo.trim() || undefined }]).catch(() => undefined);
      ok('Đã cập nhật');
      setSua(undefined);
      await open(enc);
    } catch (e) {
      err(e);
    }
  };
  const inCd = (): void => {
    const tr = dong.map(({ d }, i) => `<tr><td>${i + 1}</td><td style="text-align:left">${escH(d.ten)}</td><td>${d.sl}</td><td style="text-align:right">${Math.round(d.donGia).toLocaleString('vi-VN')}</td><td>${escH(d.bsCd)}</td><td>${vn(d.ngayCd)}</td><td>${escH(d.bsTh)}</td><td>${vn(d.ngayTh)}</td></tr>`).join('');
    setPreview(`<html><head><meta charset="utf-8"/><style>body{font-family:'Times New Roman';font-size:12pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:2px 4px;text-align:center}</style></head><body><b>${escH(dv.tenBv)}</b><h3 style="text-align:center">CHI TIẾT DỊCH VỤ ĐỢT ĐIỀU TRỊ</h3><p>Họ tên: <b>${escH(enc?.subject?.display || '')}</b> · vào khám ${vn(enc?.period?.start)}</p><table><tr><th>STT</th><th>Tên dịch vụ</th><th>SL</th><th>Đơn giá</th><th>BS chỉ định</th><th>Ngày y lệnh</th><th>BS thực hiện</th><th>Ngày TH / KQ</th></tr>${tr}</table><p style="text-align:right;margin-top:8px"><i>Ngày in ${new Date().toLocaleDateString('vi-VN')}</i></p></body></html>`);
  };
  const inToa = (): void => {
    const tr = mrs.map((m, i) => `<tr><td>${i + 1}</td><td style="text-align:left">${escH(m.medicationCodeableConcept?.text || m.medicationCodeableConcept?.coding?.[0]?.display || '')}</td><td>${m.dispenseRequest?.quantity?.value ?? ''} ${escH(m.dispenseRequest?.quantity?.unit || '')}</td><td style="text-align:left">${escH(m.dosageInstruction?.[0]?.text || '')}</td><td>${escH(m.requester?.display || '')}</td></tr>`).join('');
    setPreview(`<html><head><meta charset="utf-8"/><style>body{font-family:'Times New Roman';font-size:12pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:2px 4px;text-align:center}</style></head><body><b>${escH(dv.tenBv)}</b><h3 style="text-align:center">TOA THUỐC - VẬT TƯ Y TẾ</h3><p>Họ tên: <b>${escH(enc?.subject?.display || '')}</b> · ${vn(enc?.period?.start)}</p><table><tr><th>STT</th><th>Tên thuốc / VTYT</th><th>SL</th><th>Cách dùng</th><th>Bác sĩ</th></tr>${tr}</table></body></html>`);
  };
  return (
    <div style={{ padding: 8, display: 'grid', gridTemplateColumns: '330px 1fr', gap: 8 }}>
      <EncounterPicker selected={enc?.id} onPick={(e) => void open(e)} />
      <WsGroup
        title={`Chi tiết dịch vụ, thuốc… đợt điều trị${enc ? ` — ${enc.subject?.display || ''}` : ''}`}
        right={
          <Group gap={4}>
            <button type="button" style={{ ...BTN, fontWeight: tab === 'dv' ? 700 : 400 }} onClick={() => setTab('dv')}>Dịch vụ</button>
            <button type="button" style={{ ...BTN, fontWeight: tab === 'thuoc' ? 700 : 400 }} onClick={() => setTab('thuoc')}>Thuốc - Vật tư y tế</button>
            <button type="button" style={BTN} disabled={!enc} onClick={tab === 'dv' ? inCd : inToa}>{tab === 'dv' ? 'In CĐ' : 'In Toa'}</button>
          </Group>
        }
      >
        {enc && <Text size="xs" mb={4} c={daChot ? 'red' : undefined}>Hồ sơ BHYT: {claimStt}{daChot ? ' — đã chốt, không sửa được' : ''}. Bấm đúp dòng dịch vụ để cập nhật BS chỉ định / ngày y lệnh / BS thực hiện / ngày TH-KQ (ghi nhật ký kiểm duyệt BV01).</Text>}
        {tab === 'dv' ? (
          <WsGrid
            height="calc(100dvh - 200px)"
            rows={dong.map(({ d }) => ({ _key: d.id, ten: d.ten, sl: d.sl, gia: Math.round(d.donGia).toLocaleString('vi-VN'), tt: d.trangThai, thu: d.daThu, bsCd: d.bsCd, ngayCd: vn(d.ngayCd), bsTh: d.bsTh, ngayTh: vn(d.ngayTh) }))}
            rowKey={(r) => String(r._key)}
            onRowDoubleClick={(r) => {
              const s = srs.find((x) => x.id === r._key);
              if (s) moSua(s);
            }}
            columns={[
              { field: 'ten', caption: 'Tên dịch vụ', width: 220 },
              { field: 'sl', caption: 'SL', width: 40, align: 'right' },
              { field: 'gia', caption: 'Đơn giá', width: 80, align: 'right' },
              { field: 'tt', caption: 'Tình trạng', width: 100 },
              { field: 'thu', caption: 'Đã thu', width: 50, align: 'center' },
              { field: 'bsCd', caption: 'BS. Ch.Định', width: 140 },
              { field: 'ngayCd', caption: 'Ngày y lệnh', width: 110 },
              { field: 'bsTh', caption: 'BS.Th.Hiện', width: 140 },
              { field: 'ngayTh', caption: 'Ngày TH / KQ', width: 110 },
            ]}
            emptyText={enc ? 'Không có dịch vụ' : 'Chọn lượt khám'}
          />
        ) : (
          <WsGrid
            height="calc(100dvh - 200px)"
            rows={mrs.map((m) => ({ _key: m.id as string, ten: m.medicationCodeableConcept?.text || m.medicationCodeableConcept?.coding?.[0]?.display || '', sl: m.dispenseRequest?.quantity?.value ?? '', dvt: m.dispenseRequest?.quantity?.unit || '', cach: m.dosageInstruction?.[0]?.text || '', bs: m.requester?.display || '', ngay: vn(m.authoredOn), tt: m.status }))}
            rowKey={(r) => String(r._key)}
            columns={[
              { field: 'ten', caption: 'Tên thuốc / VTYT', width: 240 },
              { field: 'sl', caption: 'SL', width: 50, align: 'right' },
              { field: 'dvt', caption: 'ĐVT', width: 60 },
              { field: 'cach', caption: 'Cách dùng', width: 220 },
              { field: 'bs', caption: 'Bác sĩ', width: 140 },
              { field: 'ngay', caption: 'Ngày kê', width: 110 },
              { field: 'tt', caption: 'TT', width: 70 },
            ]}
            emptyText={enc ? 'Không có thuốc' : 'Chọn lượt khám'}
          />
        )}
      </WsGroup>
      <Modal opened={!!sua} onClose={() => setSua(undefined)} title={`Cập nhật: ${sua ? dongDichVu(sua.sr).ten : ''}`} size="md">
        {sua && (
          <div>
            <F label="BS chỉ định (Upd BS CĐ)">
              <select style={{ ...INP, flex: 1 }} value={sua.bsCd} onChange={(e) => setSua({ ...sua, bsCd: e.target.value })}>
                <option value="">—</option>
                {sua.sr.requester?.reference && !bs.some((b) => `Practitioner/${b.id}` === sua.sr.requester?.reference) && <option value={sua.sr.requester.reference}>{sua.sr.requester.display}</option>}
                {bs.map((b) => <option key={b.id} value={`Practitioner/${b.id}`}>{b.label}</option>)}
              </select>
            </F>
            <F label="Ngày y lệnh (Upd Ngay_YL)">
              <input type="datetime-local" style={INP} value={sua.ngayCd} onChange={(e) => setSua({ ...sua, ngayCd: e.target.value })} />
            </F>
            <F label="BS thực hiện / KQ">
              <select style={{ ...INP, flex: 1 }} value={sua.bsTh} onChange={(e) => setSua({ ...sua, bsTh: e.target.value })}>
                <option value="">—</option>
                {sua.sr.performer?.[0]?.reference && !bs.some((b) => `Practitioner/${b.id}` === sua.sr.performer?.[0]?.reference) && <option value={sua.sr.performer[0].reference}>{sua.sr.performer[0].display}</option>}
                {bs.map((b) => <option key={b.id} value={`Practitioner/${b.id}`}>{b.label}</option>)}
              </select>
            </F>
            <F label="Ngày TH / KQ (Upd Ngay_TH_YL)">
              <input type="datetime-local" style={INP} value={sua.ngayTh} onChange={(e) => setSua({ ...sua, ngayTh: e.target.value })} />
            </F>
            <F label="Lý do">
              <input style={{ ...INP, flex: 1 }} value={sua.lyDo} onChange={(e) => setSua({ ...sua, lyDo: e.target.value })} />
            </F>
            <Group justify="flex-end" mt="sm">
              <button type="button" style={BTN} onClick={() => void luuSua()}>Lưu</button>
            </Group>
          </div>
        )}
      </Modal>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title={tab === 'dv' ? 'In chỉ định' : 'In toa'} html={preview || ''} fileName={tab === 'dv' ? 'ChiTietDV' : 'ToaThuoc'} />
    </div>
  );
}
