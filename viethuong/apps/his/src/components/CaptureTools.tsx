/**
 * Đợt 8f (lib/capture):
 *   AnhBenhNhanModal   frmCapturePatient — chụp ảnh chân dung từ camera hoặc chọn file → Patient.photo
 *   VanBanModal        frmCaptureDocument — chụp / chọn file giấy tờ của người bệnh → DocumentReference
 *   LichSuXnModal      frmLab_DiaglogKetQuaXNHistory — lịch sử kết quả XN (chỉ số × lần làm, tô đỏ bất thường)
 */
import { Alert, Group, Modal, Select, Text, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Encounter, Patient, Practitioner, Reference } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useState } from 'react';
import { huyVanBan, LOAI_VAN_BAN, listVanBan, luuAnhBenhNhan, luuVanBan, bangLichSuXn, loadLichSuXn, xoaAnhBenhNhan, type VanBan, type XnDong, type XnLan } from '../lib/capture';
import type { ActiveSite } from '../lib/site';
import { CaptureModal, OpenFileModal, saveBlob } from './ClsImageTools';
import { WsGrid } from './winsoft-ui';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };

/** Ảnh có xác thực (Binary Medplum) → object URL. */
function useAuthImage(url?: string): string | undefined {
  const medplum = useMedplum();
  const [src, setSrc] = useState<string>();
  useEffect(() => {
    let u: string | undefined;
    let stop = false;
    setSrc(undefined);
    if (url)
      medplum
        .download(url)
        .then((b) => {
          if (stop) return;
          u = URL.createObjectURL(b);
          setSrc(u);
        })
        .catch(() => undefined);
    return () => {
      stop = true;
      if (u) URL.revokeObjectURL(u);
    };
  }, [medplum, url]);
  return src;
}

export function AnhBenhNhan(props: { url?: string; size?: number }): React.JSX.Element {
  const src = useAuthImage(props.url);
  const s = props.size ?? 110;
  return (
    <div style={{ width: s, height: s * 1.25, border: '1px solid #a5acb5', background: '#f1f3f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {src ? <img src={src} alt="Ảnh người bệnh" style={{ maxWidth: '100%', maxHeight: '100%' }} /> : <Text size="xs" c="dimmed">Chưa có ảnh</Text>}
    </div>
  );
}

export function AnhBenhNhanModal(props: { opened: boolean; onClose: () => void; patientId?: string; onSaved?: (p: Patient) => void }): React.JSX.Element {
  const medplum = useMedplum();
  const [p, setP] = useState<Patient>();
  const [cam, setCam] = useState(false);
  const [file, setFile] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (props.opened && props.patientId) medplum.readResource('Patient', props.patientId).then(setP).catch((e: Error) => setErr(e.message));
  }, [medplum, props.opened, props.patientId]);
  const luu = async (files: File[]): Promise<void> => {
    if (!props.patientId || !files[0]) return;
    try {
      const np = await luuAnhBenhNhan(medplum, props.patientId, files[0]);
      setP(np);
      props.onSaved?.(np);
      showNotification({ color: 'teal', message: 'Đã lưu ảnh người bệnh' });
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  return (
    <Modal opened={props.opened} onClose={props.onClose} title="Chụp hình bệnh nhân" size="sm">
      <Group align="flex-start">
        <AnhBenhNhan url={p?.photo?.[0]?.url} size={140} />
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <button type="button" style={BTN} disabled={!props.patientId} onClick={() => setCam(true)}>Chụp từ camera</button>
          <button type="button" style={BTN} disabled={!props.patientId} onClick={() => setFile(true)}>Chọn file ảnh</button>
          <button
            type="button"
            style={{ ...BTN, color: '#c92a2a' }}
            disabled={!p?.photo?.length}
            onClick={async () => {
              if (!props.patientId || !window.confirm('Xóa ảnh hiện tại?')) return;
              setP(await xoaAnhBenhNhan(medplum, props.patientId));
            }}
          >
            Xóa ảnh
          </button>
          <Text size="xs" c="dimmed">Lưu {p?.photo?.length || 0} ảnh (giữ tối đa 5)</Text>
        </div>
      </Group>
      {err && <Alert color="red" p={6} mt={6}><Text size="xs">{err}</Text></Alert>}
      <CaptureModal opened={cam} onClose={() => setCam(false)} onAccept={async (f) => { await luu(f.filter((x) => x.type.startsWith('image/'))); setCam(false); }} />
      <OpenFileModal opened={file} onClose={() => setFile(false)} onAccept={async (f) => { await luu(f.filter((x) => x.type.startsWith('image/'))); setFile(false); }} />
    </Modal>
  );
}

function VanBanXem(props: { v?: VanBan }): React.JSX.Element {
  const src = useAuthImage(props.v?.contentType?.startsWith('image/') ? props.v.url : undefined);
  if (!props.v) return <Text size="xs" c="dimmed">Chọn văn bản để xem</Text>;
  if (src) return <img src={src} alt={props.v.loaiTen} style={{ maxWidth: '100%', maxHeight: 380, border: '1px solid #ccc' }} />;
  return <Text size="xs">{props.v.contentType || 'File'} — bấm "Lưu về máy" để mở.</Text>;
}

export function VanBanModal(props: { opened: boolean; onClose: () => void; site?: ActiveSite; patient?: Reference<Patient>; encounter?: Encounter; author?: Reference<Practitioner> }): React.JSX.Element {
  const medplum = useMedplum();
  const [list, setList] = useState<VanBan[]>([]);
  const [cur, setCur] = useState<VanBan>();
  const [loai, setLoai] = useState<string>('cccd');
  const [moTa, setMoTa] = useState('');
  const [cam, setCam] = useState(false);
  const [file, setFile] = useState(false);
  const [err, setErr] = useState('');
  const pref = props.patient?.reference;
  const load = useCallback(async () => {
    if (!props.site || !pref) return;
    try {
      setList(await listVanBan(medplum, props.site, pref));
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [medplum, pref, props.site]);
  useEffect(() => {
    if (props.opened) {
      setErr('');
      setCur(undefined);
      void load();
    }
  }, [load, props.opened]);
  const luu = async (files: File[]): Promise<void> => {
    if (!props.site || !props.patient) return;
    try {
      const r = await luuVanBan(medplum, props.site, { patient: props.patient, encounter: props.encounter, loai, moTa, files, author: props.author });
      showNotification({ color: 'teal', message: `Đã lưu ${r.length} văn bản` });
      setMoTa('');
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={`Chụp văn bản${props.patient?.display ? ` — ${props.patient.display}` : ''}`} size="xl">
      <Group gap={6} mb={6} align="flex-end">
        <Select size="xs" label="Loại văn bản" data={LOAI_VAN_BAN} value={loai} onChange={(v) => setLoai(v || 'khac')} w={200} />
        <TextInput size="xs" label="Mô tả" value={moTa} onChange={(e) => setMoTa(e.currentTarget.value)} w={260} />
        <button type="button" style={BTN} disabled={!pref} onClick={() => setCam(true)}>Chụp</button>
        <button type="button" style={BTN} disabled={!pref} onClick={() => setFile(true)}>Chọn file</button>
      </Group>
      {err && <Alert color="red" p={6} mb={6}><Text size="xs">{err}</Text></Alert>}
      <Group align="flex-start" wrap="nowrap" gap={8}>
        <div style={{ width: 380 }}>
          <WsGrid
            height={380}
            rows={list as unknown as Record<string, unknown>[]}
            rowKey={(r) => String(r.id)}
            emptyText="Chưa có văn bản"
            onRowClick={(r) => setCur(r as unknown as VanBan)}
            columns={[
              { field: 'ngay', caption: 'Ngày', width: 110 },
              { field: 'loaiTen', caption: 'Loại', width: 140 },
              { field: 'moTa', caption: 'Mô tả', width: 130 },
            ]}
          />
        </div>
        <div style={{ flex: 1 }}>
          <VanBanXem v={cur} />
          {cur && (
            <Group gap={4} mt={6}>
              <button type="button" style={BTN} onClick={async () => cur.url && saveBlob(`${cur.loai}-${cur.id.slice(0, 6)}`, await medplum.download(cur.url))}>Lưu về máy</button>
              <button
                type="button"
                style={{ ...BTN, color: '#c92a2a' }}
                onClick={async () => {
                  if (!window.confirm('Hủy văn bản này?')) return;
                  await huyVanBan(medplum, cur.id).catch((e: Error) => setErr(e.message));
                  setCur(undefined);
                  await load();
                }}
              >
                Hủy
              </button>
            </Group>
          )}
        </div>
      </Group>
      <CaptureModal opened={cam} onClose={() => setCam(false)} onAccept={async (f) => { await luu(f); setCam(false); }} />
      <OpenFileModal opened={file} onClose={() => setFile(false)} onAccept={async (f) => { await luu(f); setFile(false); }} />
    </Modal>
  );
}

export function LichSuXnModal(props: { opened: boolean; onClose: () => void; site?: ActiveSite; patientRef?: string; title?: string }): React.JSX.Element {
  const medplum = useMedplum();
  const [data, setData] = useState<{ lan: XnLan[]; rows: XnDong[] }>();
  const [loc, setLoc] = useState('');
  const [err, setErr] = useState('');
  useEffect(() => {
    if (!props.opened || !props.patientRef) return;
    setErr('');
    setData(undefined);
    loadLichSuXn(medplum, props.site, props.patientRef)
      .then((o) => setData(bangLichSuXn(o, 12)))
      .catch((e: Error) => setErr(e.message));
  }, [medplum, props.opened, props.patientRef, props.site]);
  const rows = (data?.rows || []).filter((r) => !loc || `${r.ma} ${r.ten}`.toLowerCase().includes(loc.toLowerCase()));
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={props.title || 'Lịch sử kết quả xét nghiệm'} size="90%">
      <Group gap={6} mb={6}>
        <TextInput size="xs" placeholder="Lọc chỉ số…" value={loc} onChange={(e) => setLoc(e.currentTarget.value)} w={220} />
        <Text size="xs" c="dimmed">{data ? `${data.rows.length} chỉ số · ${data.lan.length} lần làm (tối đa 12 lần gần nhất)` : 'Đang tải…'}</Text>
      </Group>
      {err && <Alert color="red" p={6} mb={6}><Text size="xs">{err}</Text></Alert>}
      <WsGrid
        height={460}
        rows={rows as unknown as Record<string, unknown>[]}
        rowKey={(r) => String(r._key)}
        emptyText="Người bệnh chưa có kết quả xét nghiệm"
        columns={[
          { field: 'ten', caption: 'Chỉ số', width: 200 },
          { field: 'donVi', caption: 'Đơn vị', width: 70 },
          { field: 'csbt', caption: 'CSBT', width: 90 },
          ...(data?.lan || []).map((l) => ({
            field: l.key,
            caption: l.ngay,
            width: 110,
            align: 'right' as const,
            render: (r: Record<string, unknown>) => {
              const g = (r as unknown as XnDong).giaTri[l.key];
              return g ? <span style={{ color: g.bat ? '#c92a2a' : undefined, fontWeight: g.bat ? 700 : undefined }}>{g.v}</span> : '';
            },
          })),
        ]}
      />
    </Modal>
  );
}
