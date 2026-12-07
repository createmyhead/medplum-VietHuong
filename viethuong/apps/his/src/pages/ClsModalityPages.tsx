/**
 * Đợt 9c (lib/cls-modality):
 *   ClsModalityPage   /cls/doc-kq/:mod — đọc trả kết quả theo loại máy (CT, đo mật độ xương, siêu âm, X-quang, nội soi, điện tim, MRI):
 *                     danh sách chờ / đã trả KQ, lịch sử thực hiện của BN, chuyển phòng thực hiện; mở phiếu kết quả /cls/cdha/:id
 *   SttKetLuanPage    /kham/stt-ket-luan — cấp STT quay lại phòng bác sĩ kết luận (theo trạng thái CLS của lượt khám)
 */
import { Alert, Group, Modal, Select, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { formatHumanName } from '@medplum/core';
import type { DiagnosticReport, Encounter, Location, Patient, ServiceRequest, Task } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { openPrintHtml, renderSttHtml } from '@viethuong/print-templates';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { byIds, fetchAll } from '../lib/bc-medplum';
import { capSttKl, chuyenPhongKham, chuyenPhongSr, MODALITY, modalityOf, STT_KL_CODE, sttKlOf, trangThaiCls, type ModKey } from '../lib/cls-modality';
import { loadSiteLocations } from '../lib/locations';
import { DOI_TUONG_SYSTEM, STT_CODE_SYSTEM } from '../lib/site';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 24, fontSize: 12, border: '1px solid #a5acb5' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const hm = (s?: string): string => (s ? new Date(s).toLocaleString('vi-VN', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) : '');
const pName = (p?: Patient, fb = ''): string => (p?.name?.[0] ? formatHumanName(p.name[0]) : fb);
const pGender = (p?: Patient): string => (p?.gender === 'male' ? 'Nam' : p?.gender === 'female' ? 'Nữ' : '');
const doiTuong = (e?: Encounter): string => e?.type?.find((t) => t.coding?.some((c) => c.system === DOI_TUONG_SYSTEM))?.text || '';
type Row = Record<string, unknown> & { _key: string };

export function ChuyenPhongModal(props: { opened: boolean; onClose: () => void; title: string; hienTai?: string; onChon: (l: Location) => Promise<void> }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [locs, setLocs] = useState<Location[]>([]);
  const [chon, setChon] = useState<string | null>(null);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (props.opened && site) loadSiteLocations(medplum, site).then(setLocs).catch((e: Error) => setErr(e.message));
    setChon(null);
    setErr('');
  }, [medplum, props.opened, site]);
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={props.title} size="sm">
      <Text size="xs" mb={4}>Phòng đang thực hiện: <b>{props.hienTai || '(chưa gán)'}</b></Text>
      <Select size="xs" label="Phòng chuyển đến" data={locs.map((l) => ({ value: l.id as string, label: l.name || l.id || '' }))} value={chon} onChange={setChon} searchable />
      {err && <Alert color="red" p={6} mt={6}><Text size="xs">{err}</Text></Alert>}
      <Group mt={8} justify="flex-end">
        <button type="button" style={BTN} onClick={props.onClose}>Thoát</button>
        <button
          type="button"
          style={{ ...BTN, fontWeight: 600 }}
          disabled={!chon}
          onClick={async () => {
            const l = locs.find((x) => x.id === chon);
            if (!l) return;
            try {
              await props.onChon(l);
              props.onClose();
            } catch (e) {
              setErr((e as Error).message);
            }
          }}
        >
          Đồng ý
        </button>
      </Group>
    </Modal>
  );
}

export function ClsModalityPage(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const mod = (useParams().mod || 'ct') as ModKey;
  const def = MODALITY.find((m) => m.key === mod);
  const [from, setFrom] = useState(today());
  const [to, setTo] = useState(today());
  const [tt, setTt] = useState<'cho' | 'xong' | 'all'>('cho');
  const [rows, setRows] = useState<Row[]>([]);
  const [cur, setCur] = useState<Row>();
  const [lichSu, setLichSu] = useState<Row[]>([]);
  const [chuyen, setChuyen] = useState<Row>();
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    if (!site?.organizationId) return;
    setBusy(true);
    try {
      const comp = `Organization/${site.organizationId}`;
      const srs = (await fetchAll<ServiceRequest>(medplum, 'ServiceRequest', { _compartment: comp, authored: [`ge${from}T00:00:00+07:00`, `le${to}T23:59:59+07:00`], _sort: 'authored' }, 5000)).filter(
        (s) => s.category?.[0]?.text === 'cdha' && s.status !== 'revoked' && s.status !== 'entered-in-error' && modalityOf(s) === mod
      );
      const [pts, encs, reps] = await Promise.all([
        byIds<Patient>(medplum, 'Patient', srs.map((s) => s.subject?.reference)),
        byIds<Encounter>(medplum, 'Encounter', srs.map((s) => s.encounter?.reference)),
        srs.length ? fetchAll<DiagnosticReport>(medplum, 'DiagnosticReport', { _compartment: comp, 'based-on': srs.map((s) => `ServiceRequest/${s.id}`).join(',') }, 5000) : Promise.resolve([]),
      ]);
      const rep = new Map<string, DiagnosticReport>();
      for (const r of reps) for (const b of r.basedOn || []) if (b.reference) rep.set(b.reference, r);
      setRows(
        srs.map((s, i) => {
          const p = pts.get(s.subject?.reference || '');
          const e = encs.get(s.encounter?.reference || '');
          const r = rep.get(`ServiceRequest/${s.id}`);
          const xong = s.status === 'completed' || r?.status === 'final' || r?.status === 'amended';
          return {
            _key: s.id as string,
            stt: i + 1,
            ngay: hm(s.authoredOn),
            ma_bn: p?.identifier?.[0]?.value || p?.id?.slice(0, 8).toUpperCase() || '',
            patientRef: s.subject?.reference || '',
            ho_ten: pName(p, s.subject?.display || ''),
            nam_sinh: p?.birthDate?.slice(0, 4) || '',
            gioi: pGender(p),
            doi_tuong: doiTuong(e),
            dich_vu: s.code?.text || s.code?.coding?.[0]?.display || '',
            phong_cd: e?.location?.[0]?.location?.display || '',
            phong_th: s.locationReference?.[0]?.display || '',
            bs_cd: s.requester?.display || e?.participant?.[0]?.individual?.display || '',
            cd_so_bo: s.reasonCode?.map((c) => c.text).filter(Boolean).join('; ') || e?.reasonCode?.map((c) => c.text).filter(Boolean).join('; ') || '',
            bs_kq: r?.resultsInterpreter?.[0]?.display || r?.performer?.[0]?.display || '',
            ket_luan: r?.conclusion || '',
            ngay_kq: hm(r?.issued),
            trang_thai: xong ? 'Đã trả KQ' : r ? 'Đang đọc' : 'Chờ thực hiện',
            _xong: xong,
          };
        })
      );
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }, [from, medplum, mod, site?.organizationId, to]);
  useEffect(() => {
    void load();
    setCur(undefined);
  }, [load]);
  useEffect(() => {
    if (!cur || !site?.organizationId) return setLichSu([]);
    fetchAll<ServiceRequest>(medplum, 'ServiceRequest', { _compartment: `Organization/${site.organizationId}`, subject: String(cur.patientRef), _sort: '-authored' }, 500)
      .then((l) => setLichSu(l.filter((s) => s.category?.[0]?.text === 'cdha').map((s) => ({ _key: s.id as string, ngay: hm(s.authoredOn), dich_vu: s.code?.text || '', loai: MODALITY.find((m) => m.key === modalityOf(s))?.label || 'Khác', tt: s.status === 'completed' ? 'Đã trả KQ' : s.status }))))
      .catch(() => setLichSu([]));
  }, [cur, medplum, site?.organizationId]);
  const view = useMemo(() => rows.filter((r) => tt === 'all' || (tt === 'xong' ? r._xong : !r._xong)), [rows, tt]);

  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title={`Đọc trả kết quả — ${def?.label || mod}`}
        right={
          <Group gap={4}>
            <Select size="xs" data={MODALITY.map((m) => ({ value: m.key, label: m.label }))} value={mod} onChange={(v) => v && navigate(`/cls/doc-kq/${v}`)} w={170} allowDeselect={false} />
            <span style={{ fontSize: 12 }}>Ngày</span>
            <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
            <span style={{ fontSize: 12 }}>~</span>
            <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
            {(['cho', 'xong', 'all'] as const).map((k) => (
              <label key={k} style={{ fontSize: 12 }}>
                <input type="radio" checked={tt === k} onChange={() => setTt(k)} /> {k === 'cho' ? 'Chờ thực hiện' : k === 'xong' ? 'Đã trả KQ' : 'Tất cả'}
              </label>
            ))}
            <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>{busy ? 'Đang tải…' : 'Tải lại'}</button>
          </Group>
        }
      >
        <Text size="xs" mb={4}>{view.length} chỉ định · bấm đúp dòng để mở phiếu đọc kết quả (mô tả, kết luận, máy thực hiện, hình ảnh, in)</Text>
        <WsGrid
          height="calc(100dvh - 330px)"
          rows={view}
          rowKey={(r) => String(r._key)}
          selectedKey={cur?._key}
          onRowClick={(r) => setCur(r as Row)}
          onRowDoubleClick={(r) => navigate(`/cls/cdha/${r._key}`)}
          emptyText="Không có chỉ định"
          columns={[
            { field: 'stt', caption: 'STT', width: 40, align: 'right' },
            { field: 'ngay', caption: 'Ngày CĐ', width: 90 },
            { field: 'ma_bn', caption: 'Mã BN', width: 80 },
            { field: 'ho_ten', caption: 'Họ tên', width: 160 },
            { field: 'nam_sinh', caption: 'NS', width: 45 },
            { field: 'gioi', caption: 'Giới', width: 40 },
            { field: 'doi_tuong', caption: 'Đối tượng', width: 80 },
            { field: 'dich_vu', caption: 'Dịch vụ kỹ thuật', width: 200 },
            { field: 'phong_cd', caption: 'P.Chỉ định', width: 100 },
            { field: 'phong_th', caption: 'P.Thực hiện', width: 100 },
            { field: 'bs_cd', caption: 'BS CĐ', width: 120 },
            { field: 'cd_so_bo', caption: 'CĐ sơ bộ', width: 150 },
            { field: 'bs_kq', caption: 'BS trả KQ', width: 120 },
            { field: 'ket_luan', caption: 'Kết luận', width: 200 },
            { field: 'ngay_kq', caption: 'Ngày KQ', width: 90 },
            { field: 'trang_thai', caption: 'Trạng thái', width: 90 },
            {
              field: '_a',
              caption: '',
              width: 110,
              render: (r) => (
                <Group gap={6}>
                  <a href="#" onClick={(e) => { e.preventDefault(); navigate(`/cls/cdha/${r._key}`); }}>Đọc KQ</a>
                  {!r._xong && <a href="#" onClick={(e) => { e.preventDefault(); setChuyen(r as Row); }}>Chuyển phòng</a>}
                </Group>
              ),
            },
          ]}
        />
      </WsGroup>
      <WsGroup title={`Lịch sử thực hiện CĐHA${cur ? ` — ${cur.ho_ten}` : ''}`}>
        <WsGrid height={150} rows={lichSu} rowKey={(r) => String(r._key)} onRowDoubleClick={(r) => navigate(`/cls/cdha/${r._key}`)} emptyText={cur ? 'Chưa có' : 'Chọn người bệnh'}
          columns={[{ field: 'ngay', caption: 'Ngày', width: 100 }, { field: 'loai', caption: 'Loại', width: 140 }, { field: 'dich_vu', caption: 'Dịch vụ', width: 300 }, { field: 'tt', caption: 'Trạng thái', width: 100 }]} />
      </WsGroup>
      <ChuyenPhongModal
        opened={!!chuyen}
        onClose={() => setChuyen(undefined)}
        title="Chuyển phòng thực hiện / đọc trả kết quả"
        hienTai={String(chuyen?.phong_th || '')}
        onChon={async (l) => {
          await chuyenPhongSr(medplum, String(chuyen?._key), l);
          showNotification({ color: 'teal', message: `Đã chuyển sang ${l.name}` });
          await load();
        }}
      />
    </div>
  );
}

export function SttKetLuanPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [ngay, setNgay] = useState(today());
  const [loc, setLoc] = useState<'all' | 'du-kq' | 'khong-cd' | 'da-cap'>('du-kq');
  const [rows, setRows] = useState<Row[]>([]);
  const [cur, setCur] = useState<Row>();
  const [cls, setCls] = useState<Row[]>([]);
  const [chuyen, setChuyen] = useState<Row>();
  const [busy, setBusy] = useState(false);
  const [data, setData] = useState<{ encs: Map<string, Encounter>; srs: ServiceRequest[]; reps: DiagnosticReport[] }>();

  const load = useCallback(async () => {
    if (!site?.organizationId) return;
    setBusy(true);
    try {
      const comp = `Organization/${site.organizationId}`;
      const encList = (await fetchAll<Encounter>(medplum, 'Encounter', { _compartment: comp, date: [`ge${ngay}`, `le${ngay}T23:59:59`], _sort: 'date' }, 2000)).filter((e) => e.status !== 'entered-in-error' && e.status !== 'cancelled');
      const refs = encList.map((e) => `Encounter/${e.id}`);
      const chunks: string[][] = [];
      for (let i = 0; i < refs.length; i += 50) chunks.push(refs.slice(i, i + 50));
      const [srs, tasks, pts] = await Promise.all([
        Promise.all(chunks.map((c) => fetchAll<ServiceRequest>(medplum, 'ServiceRequest', { _compartment: comp, encounter: c.join(',') }))).then((x) => x.flat()),
        Promise.all(chunks.map((c) => fetchAll<Task>(medplum, 'Task', { _compartment: comp, encounter: c.join(','), code: `${STT_CODE_SYSTEM}|${STT_KL_CODE}` }))).then((x) => x.flat()),
        byIds<Patient>(medplum, 'Patient', encList.map((e) => e.subject?.reference)),
      ]);
      const reps = srs.length
        ? (await Promise.all(Array.from({ length: Math.ceil(srs.length / 50) }, (_, i) => fetchAll<DiagnosticReport>(medplum, 'DiagnosticReport', { _compartment: comp, 'based-on': srs.slice(i * 50, i * 50 + 50).map((s) => `ServiceRequest/${s.id}`).join(',') })))).flat()
        : [];
      setData({ encs: new Map(encList.map((e) => [`Encounter/${e.id}`, e])), srs, reps });
      setRows(
        encList.map((e, i) => {
          const ref = `Encounter/${e.id}`;
          const p = pts.get(e.subject?.reference || '');
          const st = trangThaiCls(srs.filter((s) => s.encounter?.reference === ref), reps);
          return {
            _key: e.id as string,
            stt_kham: i + 1,
            ho_ten: pName(p, e.subject?.display || ''),
            gioi: pGender(p),
            nam_sinh: p?.birthDate?.slice(0, 4) || '',
            doi_tuong: doiTuong(e),
            bs_kham: e.participant?.[0]?.individual?.display || '',
            phong: e.location?.find((l) => l.status === 'active')?.location?.display || e.location?.[0]?.location?.display || '',
            cls: st.tt === 'khong-cd' ? 'Không CĐ CLS' : `${st.xong}/${st.tong}${st.tt === 'du-kq' ? ' — đủ KQ' : ''}`,
            _tt: st.tt,
            stt_kl: sttKlOf(tasks, ref) || '',
            trang_thai: e.status === 'finished' ? 'Đã kết thúc' : 'Đang khám',
          };
        })
      );
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  }, [medplum, ngay, site?.organizationId]);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (!cur || !data) return setCls([]);
    const ref = `Encounter/${cur._key}`;
    const done = new Map<string, DiagnosticReport>();
    for (const r of data.reps) for (const b of r.basedOn || []) if (b.reference) done.set(b.reference, r);
    setCls(
      data.srs
        .filter((s) => s.encounter?.reference === ref && ['xn', 'cdha', 'thu-thuat'].includes(s.category?.[0]?.text || ''))
        .map((s) => ({ _key: s.id as string, dich_vu: s.code?.text || '', nhom: s.category?.[0]?.text || '', phong: s.locationReference?.[0]?.display || '', tt: s.status === 'completed' || done.get(`ServiceRequest/${s.id}`)?.status === 'final' ? 'Có KQ' : 'Chờ KQ' }))
    );
  }, [cur, data]);
  const view = rows.filter((r) => loc === 'all' || (loc === 'da-cap' ? r.stt_kl : r._tt === loc && !r.stt_kl));
  const cap = async (r: Row): Promise<void> => {
    const e = data?.encs.get(`Encounter/${r._key}`);
    if (!site || !e) return;
    if (r._tt === 'cho-kq' && !window.confirm('Lượt khám còn CLS chưa có kết quả. Vẫn cấp STT kết luận?')) return;
    try {
      const stt = await capSttKl(medplum, site, e, String(r.phong));
      showNotification({ color: 'teal', message: `STT kết luận ${stt}` });
      openPrintHtml(renderSttHtml({ cskcbName: site.organizationRef.display || '', stt, patientName: String(r.ho_ten), room: String(r.phong), kind: 'KẾT LUẬN' }));
      await load();
    } catch (er) {
      showNotification({ color: 'red', message: (er as Error).message });
    }
  };
  return (
    <div style={{ padding: 8 }}>
      <WsGroup
        title="Cấp STT đọc kết quả / kết luận khám"
        right={
          <Group gap={4}>
            <span style={{ fontSize: 12 }}>Ngày :</span>
            <input type="date" style={INP} value={ngay} onChange={(e) => setNgay(e.target.value)} />
            {([['du-kq', 'Đã có KQ CLS'], ['khong-cd', 'Không CĐ CLS'], ['da-cap', 'Đã cấp STT'], ['all', 'Tất cả']] as const).map(([k, l]) => (
              <label key={k} style={{ fontSize: 12 }}><input type="radio" checked={loc === k} onChange={() => setLoc(k)} /> {l}</label>
            ))}
            <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>Tìm</button>
          </Group>
        }
      >
        <WsGrid height="calc(100dvh - 330px)" rows={view} rowKey={(r) => String(r._key)} selectedKey={cur?._key} onRowClick={(r) => setCur(r as Row)} emptyText="Không có lượt khám"
          columns={[
            { field: 'stt_kham', caption: 'STT', width: 40, align: 'right' },
            { field: 'ho_ten', caption: 'Họ và tên', width: 170 },
            { field: 'gioi', caption: 'G.Tính', width: 45 },
            { field: 'nam_sinh', caption: 'N.Sinh', width: 50 },
            { field: 'doi_tuong', caption: 'Đối tượng', width: 80 },
            { field: 'bs_kham', caption: 'BS Khám', width: 130 },
            { field: 'phong', caption: 'Khoa/Phòng', width: 120 },
            { field: 'cls', caption: 'CLS', width: 110 },
            { field: 'stt_kl', caption: 'STT K.Luận', width: 70, align: 'center', render: (r) => <b>{String(r.stt_kl || '')}</b> },
            { field: 'trang_thai', caption: 'T.Trạng', width: 80 },
            {
              field: '_a',
              caption: '',
              width: 140,
              render: (r) => (
                <Group gap={6}>
                  {!r.stt_kl && r.trang_thai !== 'Đã kết thúc' && <a href="#" onClick={(e) => { e.preventDefault(); void cap(r as Row); }}>Cấp STT KL</a>}
                  {r.trang_thai !== 'Đã kết thúc' && <a href="#" onClick={(e) => { e.preventDefault(); setChuyen(r as Row); }}>Chuyển phòng</a>}
                </Group>
              ),
            },
          ]} />
      </WsGroup>
      <WsGroup title="Chi tiết các cận lâm sàng">
        <WsGrid height={150} rows={cls} rowKey={(r) => String(r._key)} emptyText={cur ? 'Không chỉ định CLS' : 'Chọn lượt khám'}
          columns={[{ field: 'dich_vu', caption: 'Tên dịch vụ', width: 300 }, { field: 'nhom', caption: 'Nhóm', width: 80 }, { field: 'phong', caption: 'Phòng Th.Hiện', width: 150 }, { field: 'tt', caption: 'T.Trạng', width: 80 }]} />
      </WsGroup>
      <ChuyenPhongModal
        opened={!!chuyen}
        onClose={() => setChuyen(undefined)}
        title="Chuyển đổi phòng khám, đọc trả kết quả"
        hienTai={String(chuyen?.phong || '')}
        onChon={async (l) => {
          await chuyenPhongKham(medplum, String(chuyen?._key), l);
          showNotification({ color: 'teal', message: `Đã chuyển sang ${l.name}` });
          await load();
        }}
      />
    </div>
  );
}
