/**
 * Đợt 9h — các hộp thoại trên màn Kiểm duyệt BV01 (lib/bhyt-bv01):
 *   KqClsModal        frmBHYT_ChiTietKQCLS / frmBHYT_ChiTietKQXN — kết quả CLS và chỉ số xét nghiệm của hồ sơ
 *   DienBienModal     frmBHYT_DienBienLamSang — lý do khám, chẩn đoán, sinh hiệu, ghi chép lâm sàng, thủ thuật
 *   NgayVaoRaModal    frmConfirmReportBV01_CapNhat_NgayVaoRa — sửa ngày vào / ra, tháng quyết toán (lưu nhật ký)
 *   TrungGioModal     frmConfirmPatientBV01_TrungGio_DVKT — DVKT trùng giờ cùng người thực hiện trong ngày
 *   ThemDvktModal     chỉ định thêm DVKT khi duyệt (lưu nhật ký "thêm DVKT" — frmBC_BHYT_BangKeDVThem_BV01)
 */
import { Alert, Group, Modal, NumberInput, Select, Tabs, Text, Textarea, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { DiagnosticReport, Encounter, Observation, Patient, Procedure } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useMemo, useState } from 'react';
import { useActiveSite } from '../hooks/useActiveSite';
import { byIds, fetchAll } from '../lib/bc-medplum';
import { activeCatalogItems } from '../lib/bhyt-catalog';
import { bv01Log, capNhatNgayVaoRa, kiemTraNgayVaoRa, thangQtOf, themDvktBv01, trungGioDvkt, type KhoangTh } from '../lib/bhyt-bv01';
import type { BangKeBundle } from '../lib/bhyt-claim';
import { WsGrid } from './winsoft-ui';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const vn = (iso?: string): string => (iso ? new Date(Date.parse(iso) + 7 * 3600000).toISOString().slice(0, 16).replace('T', ' ').split(' ').map((x, i) => (i ? x : x.split('-').reverse().join('/'))).join(' ') : '');
const toLocal = (iso?: string): string => (iso ? new Date(Date.parse(iso) + 7 * 3600000).toISOString().slice(0, 16) : '');
const fromLocal = (l: string): string => (l ? new Date(`${l}:00+07:00`).toISOString() : '');
const obsValue = (o: Observation): string =>
  o.valueQuantity ? `${o.valueQuantity.value ?? ''} ${o.valueQuantity.unit ?? ''}`.trim() : o.valueString ?? o.valueCodeableConcept?.text ?? (o.component?.map((c) => `${c.code?.text || ''} ${c.valueQuantity?.value ?? ''}`).join(' / ') || '');
const refRange = (o: Observation): string => {
  const r = o.referenceRange?.[0];
  return r?.text || [r?.low?.value, r?.high?.value].filter((x) => x != null).join(' – ');
};
export type Bv01Ctx = { bundle: BangKeBundle; maLk: string; trangThai?: string };

export function KqClsModal(props: { opened: boolean; onClose: () => void; ctx?: Bv01Ctx; tab?: 'cls' | 'xn' }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [reps, setReps] = useState<DiagnosticReport[]>([]);
  const [obs, setObs] = useState<Map<string, Observation>>(new Map());
  const [tab, setTab] = useState<string | null>(props.tab || 'cls');
  useEffect(() => setTab(props.tab || 'cls'), [props.tab, props.opened]);
  useEffect(() => {
    const id = props.ctx?.bundle.encounter.id;
    if (!props.opened || !id || !site?.organizationId) return;
    fetchAll<DiagnosticReport>(medplum, 'DiagnosticReport', { _compartment: `Organization/${site.organizationId}`, encounter: `Encounter/${id}` }, 300)
      .then(async (r) => {
        setReps(r);
        setObs(await byIds<Observation>(medplum, 'Observation', r.flatMap((x) => (x.result || []).map((y) => y.reference))));
      })
      .catch((e: Error) => showNotification({ color: 'red', message: e.message }));
  }, [medplum, props.ctx, props.opened, site?.organizationId]);
  const isXn = (r: DiagnosticReport): boolean => !!r.category?.some((c) => c.coding?.some((x) => x.code === 'LAB') || /xn|xét nghiệm|lab/i.test(c.text || ''));
  const xnRows = reps.filter(isXn).flatMap((r) =>
    (r.result || []).map((ref, i) => {
      const o = obs.get(ref.reference || '');
      const flag = o?.interpretation?.[0]?.coding?.[0]?.code || '';
      return { _key: `${r.id}-${i}`, nhom: r.code?.text || '', chi_so: o?.code?.text || ref.display || '', ket_qua: o ? obsValue(o) : '', csbt: o ? refRange(o) : '', danh_gia: flag === 'H' ? 'Cao' : flag === 'L' ? 'Thấp' : flag === 'A' ? 'Bất thường' : '', ngay: vn(o?.effectiveDateTime || r.issued) };
    })
  );
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={`Kết quả cận lâm sàng — ${props.ctx?.maLk || ''}`} size="90%">
      <Tabs value={tab} onChange={setTab}>
        <Tabs.List>
          <Tabs.Tab value="cls">Chi tiết KQ CLS ({reps.length})</Tabs.Tab>
          <Tabs.Tab value="xn">Chi tiết KQ xét nghiệm ({xnRows.length})</Tabs.Tab>
        </Tabs.List>
        <Tabs.Panel value="cls" pt={4}>
          <WsGrid
            height={420}
            rows={reps.map((r) => ({ _key: r.id as string, ngay: vn(r.effectiveDateTime || r.issued), dv: r.code?.text || r.code?.coding?.[0]?.display || '', loai: isXn(r) ? 'Xét nghiệm' : 'CĐHA / TDCN', mo_ta: r.presentedForm?.[0]?.title || '', ket_luan: r.conclusion || '', bs: r.resultsInterpreter?.[0]?.display || r.performer?.[0]?.display || '', tt: r.status === 'final' || r.status === 'amended' ? 'Đã có KQ' : r.status }))}
            rowKey={(r) => String(r._key)}
            emptyText="Hồ sơ chưa có kết quả CLS"
            columns={[
              { field: 'ngay', caption: 'Ngày KQ', width: 110 },
              { field: 'loai', caption: 'Loại', width: 90 },
              { field: 'dv', caption: 'Dịch vụ', width: 220 },
              { field: 'ket_luan', caption: 'Kết luận', width: 320 },
              { field: 'bs', caption: 'BS đọc / KTV', width: 130 },
              { field: 'tt', caption: 'Trạng thái', width: 80 },
            ]}
          />
        </Tabs.Panel>
        <Tabs.Panel value="xn" pt={4}>
          <WsGrid
            height={420}
            rows={xnRows}
            rowKey={(r) => String(r._key)}
            emptyText="Không có chỉ số xét nghiệm"
            columns={[
              { field: 'nhom', caption: 'Xét nghiệm', width: 180 },
              { field: 'chi_so', caption: 'Chỉ số', width: 180 },
              { field: 'ket_qua', caption: 'Kết quả', width: 110 },
              { field: 'csbt', caption: 'CSBT', width: 110 },
              { field: 'danh_gia', caption: 'Đánh giá', width: 80, render: (r) => <span style={{ color: r.danh_gia ? '#c00' : undefined }}>{String(r.danh_gia)}</span> },
              { field: 'ngay', caption: 'Ngày', width: 110 },
            ]}
          />
        </Tabs.Panel>
      </Tabs>
    </Modal>
  );
}

export function DienBienModal(props: { opened: boolean; onClose: () => void; ctx?: Bv01Ctx }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [procs, setProcs] = useState<Procedure[]>([]);
  const b = props.ctx?.bundle;
  useEffect(() => {
    if (!props.opened || !b?.encounter.id || !site?.organizationId) return;
    fetchAll<Procedure>(medplum, 'Procedure', { _compartment: `Organization/${site.organizationId}`, encounter: `Encounter/${b.encounter.id}` }, 200).then(setProcs).catch(() => setProcs([]));
  }, [b?.encounter.id, medplum, props.opened, site?.organizationId]);
  if (!b) return <Modal opened={false} onClose={props.onClose}>{null}</Modal>;
  const vitals = b.observations.filter((o) => o.category?.some((c) => c.coding?.some((x) => x.code === 'vital-signs')));
  const e = b.encounter;
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={`Diễn biến lâm sàng — ${props.ctx?.maLk}`} size="xl">
      <div style={{ fontSize: 12, lineHeight: '20px' }}>
        <div>Vào: <b>{vn(e.period?.start)}</b> · Ra: <b>{vn(e.period?.end)}</b></div>
        <div>Lý do khám: <b>{e.reasonCode?.map((r) => r.text).filter(Boolean).join('; ')}</b></div>
        <div>Chẩn đoán: <b>{b.conditions.map((c) => `${c.code?.coding?.[0]?.code || ''} ${c.code?.text || c.code?.coding?.[0]?.display || ''}`.trim()).join('; ')}</b></div>
        {b.clinicalNotes && (
          <div style={{ marginTop: 6 }}>
            <b>Diễn biến / ghi chép lâm sàng:</b>
            <div style={{ whiteSpace: 'pre-wrap', border: '1px solid #ddd', padding: 4, background: '#fafafa' }}>{b.clinicalNotes}</div>
          </div>
        )}
      </div>
      <Text size="xs" fw={600} mt={8}>Sinh hiệu</Text>
      <WsGrid height={150} rows={vitals.map((o) => ({ _key: o.id as string, ngay: vn(o.effectiveDateTime), chi_so: o.code?.text || o.code?.coding?.[0]?.display || '', gia_tri: obsValue(o) }))} rowKey={(r) => String(r._key)} emptyText="Chưa ghi sinh hiệu"
        columns={[{ field: 'ngay', caption: 'Lúc', width: 110 }, { field: 'chi_so', caption: 'Chỉ số', width: 200 }, { field: 'gia_tri', caption: 'Giá trị', width: 150 }]} />
      <Text size="xs" fw={600} mt={8}>Thủ thuật / phẫu thuật / thực hiện</Text>
      <WsGrid height={130} rows={procs.filter((p) => p.status !== 'entered-in-error').map((p) => ({ _key: p.id as string, ngay: vn(p.performedPeriod?.start || p.performedDateTime), ten: p.code?.text || '', nguoi: p.performer?.map((x) => x.actor?.display).filter(Boolean).join(', ') || '', ghi_chu: p.note?.map((n) => n.text).join('; ') || '' }))} rowKey={(r) => String(r._key)} emptyText="Không có"
        columns={[{ field: 'ngay', caption: 'Lúc', width: 110 }, { field: 'ten', caption: 'Tên', width: 220 }, { field: 'nguoi', caption: 'Người thực hiện', width: 160 }, { field: 'ghi_chu', caption: 'Ghi chú', width: 260 }]} />
    </Modal>
  );
}

export function NgayVaoRaModal(props: { opened: boolean; onClose: () => void; ctx?: Bv01Ctx; onSaved: () => void }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const e = props.ctx?.bundle.encounter;
  const [vao, setVao] = useState('');
  const [ra, setRa] = useState('');
  const [qt, setQt] = useState('');
  const [lyDo, setLyDo] = useState('');
  useEffect(() => {
    setVao(toLocal(e?.period?.start));
    setRa(toLocal(e?.period?.end));
    setQt(thangQtOf(e) || (e?.period?.end || e?.period?.start || '').slice(0, 7));
    setLyDo('');
  }, [e, props.opened]);
  const dvTimes = (props.ctx?.bundle.charges || []).filter((c) => c.occurrenceDateTime && c.status !== 'entered-in-error').map((c) => ({ ten: c.code?.text || '', at: c.occurrenceDateTime as string }));
  const chk = kiemTraNgayVaoRa(fromLocal(vao), fromLocal(ra), new Date().toISOString(), qt, dvTimes);
  const daLuu = props.ctx?.trangThai === 'ready' || props.ctx?.trangThai === 'submitted';
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={`Cập nhật thông tin BV01 — ${props.ctx?.maLk}`} size="md">
      <Group grow>
        <TextInput size="xs" type="datetime-local" label="Ngày giờ vào" value={vao} onChange={(x) => setVao(x.currentTarget.value)} />
        <TextInput size="xs" type="datetime-local" label="Ngày giờ ra" value={ra} onChange={(x) => setRa(x.currentTarget.value)} />
      </Group>
      <TextInput size="xs" mt={4} type="month" label="Tháng quyết toán BV01" value={qt} onChange={(x) => setQt(x.currentTarget.value)} w={180} />
      <Textarea size="xs" mt={4} label={`Lý do sửa${daLuu ? ' (bắt buộc — hồ sơ đã lưu / gửi BV01)' : ''}`} value={lyDo} onChange={(x) => setLyDo(x.currentTarget.value)} />
      {chk.loi.length > 0 && <Alert color="red" p={4} mt={4}><Text size="xs">{chk.loi.join('; ')}</Text></Alert>}
      {chk.canhBao.length > 0 && <Alert color="orange" p={4} mt={4}><Text size="xs">{chk.canhBao.slice(0, 6).join('; ')}</Text></Alert>}
      <Group mt={8} justify="flex-end">
        <button type="button" style={BTN} onClick={props.onClose}>Thoát</button>
        <button
          type="button"
          style={{ ...BTN, fontWeight: 600 }}
          disabled={chk.loi.length > 0 || (daLuu && !lyDo.trim()) || !e?.id || !site?.cskcbCode}
          onClick={async () => {
            if (!e?.id || !site?.cskcbCode || !props.ctx) return;
            try {
              const r = await capNhatNgayVaoRa(medplum, e.id, fromLocal(vao), fromLocal(ra), qt);
              await bv01Log(site.cskcbCode, [{ maLk: props.ctx.maLk, encounterRef: `Encounter/${e.id}`, patient: props.ctx.bundle.patient?.name?.[0]?.text, loai: 'ngay-vao-ra', trangThaiHs: props.ctx.trangThai, doiTuong: `Encounter/${e.id}`, noiDung: `Vào ${vn(r.truoc.vao)} → ${vn(r.sau.vao)}; ra ${vn(r.truoc.ra)} → ${vn(r.sau.ra)}; tháng QT ${r.truoc.thang_qt || '—'} → ${qt || '—'}`, truoc: r.truoc, sau: r.sau, lyDo: lyDo.trim() || undefined }]).catch((x: Error) =>
                showNotification({ color: 'orange', message: `Đã sửa nhưng chưa ghi nhật ký: ${x.message}` })
              );
              showNotification({ color: 'teal', message: daLuu ? 'Đã cập nhật — bấm F3 - Lưu để lập lại BV01' : 'Đã cập nhật ngày vào / ra' });
              props.onSaved();
            } catch (x) {
              showNotification({ color: 'red', message: (x as Error).message });
            }
          }}
        >
          Lưu
        </button>
      </Group>
    </Modal>
  );
}

export function TrungGioModal(props: { opened: boolean; onClose: () => void; ctx?: Bv01Ctx }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const [list, setList] = useState<KhoangTh[]>([]);
  const [busy, setBusy] = useState(false);
  const e = props.ctx?.bundle.encounter;
  const ngay = (e?.period?.start ? new Date(Date.parse(e.period.start) + 7 * 3600000).toISOString() : new Date().toISOString()).slice(0, 10);
  useEffect(() => {
    if (!props.opened || !site?.organizationId) return;
    setBusy(true);
    const comp = `Organization/${site.organizationId}`;
    const rg = [`ge${ngay}T00:00:00+07:00`, `le${ngay}T23:59:59+07:00`];
    Promise.all([fetchAll<DiagnosticReport>(medplum, 'DiagnosticReport', { _compartment: comp, date: rg }, 3000), fetchAll<Procedure>(medplum, 'Procedure', { _compartment: comp, date: rg }, 3000)])
      .then(async ([reps, procs]) => {
        const pts = await byIds<Patient>(medplum, 'Patient', [...reps.map((r) => r.subject?.reference), ...procs.map((p) => p.subject?.reference)]);
        const nm = (ref?: string): string => {
          const p = pts.get(ref || '');
          return p?.name?.[0]?.text || [p?.name?.[0]?.family, ...(p?.name?.[0]?.given || [])].filter(Boolean).join(' ') || ref || '';
        };
        const add15 = (s: string): string => new Date(Date.parse(s) + 15 * 60000).toISOString();
        const out: KhoangTh[] = [];
        for (const r of reps) {
          const bd = r.effectiveDateTime || r.effectivePeriod?.start;
          if (!bd || r.status === 'entered-in-error' || r.status === 'cancelled') continue;
          for (const who of [...(r.performer || []), ...(r.resultsInterpreter || [])].map((x) => x.display || '').filter(Boolean).slice(0, 1))
            out.push({ key: `DiagnosticReport/${r.id}`, patient: r.subject?.reference || '', ten: nm(r.subject?.reference), dv: r.code?.text || '', nguoi: who, bd, kt: r.effectivePeriod?.end || add15(bd) });
        }
        for (const p of procs) {
          const bd = p.performedPeriod?.start || p.performedDateTime;
          if (!bd || p.status === 'entered-in-error') continue;
          for (const who of (p.performer || []).map((x) => x.actor?.display || '').filter(Boolean))
            out.push({ key: `Procedure/${p.id}|${who}`, patient: p.subject?.reference || '', ten: nm(p.subject?.reference), dv: p.code?.text || '', nguoi: who, bd, kt: p.performedPeriod?.end || add15(bd) });
        }
        setList(out);
      })
      .catch((x: Error) => showNotification({ color: 'red', message: x.message }))
      .finally(() => setBusy(false));
  }, [medplum, ngay, props.opened, site?.organizationId]);
  const pr = e?.subject?.reference;
  const trung = useMemo(() => trungGioDvkt(list), [list]);
  const [chiBn, setChiBn] = useState(true);
  const view = trung.filter((t) => !chiBn || t.a.patient === pr || t.b.patient === pr);
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={`DS bệnh nhân có ngày, giờ thực hiện DVKT trùng — ngày ${ngay.split('-').reverse().join('/')}`} size="90%">
      <Group gap={8} mb={4}>
        <label style={{ fontSize: 12 }}><input type="checkbox" checked={chiBn} onChange={(x) => setChiBn(x.target.checked)} /> Chỉ cặp liên quan BN đang duyệt</label>
        <Text size="xs">{busy ? 'Đang tải…' : `${view.length} cặp trùng / ${list.length} lượt thực hiện trong ngày`}</Text>
      </Group>
      <WsGrid
        height={420}
        rows={view.map((t, i) => ({ _key: `${i}`, nguoi: t.nguoi, bn1: t.a.ten, dv1: t.a.dv, gio1: `${vn(t.a.bd).slice(11)}–${vn(t.a.kt).slice(11)}`, bn2: t.b.ten, dv2: t.b.dv, gio2: `${vn(t.b.bd).slice(11)}–${vn(t.b.kt).slice(11)}` }))}
        rowKey={(r) => String(r._key)}
        emptyText={busy ? 'Đang tải…' : 'Không có DVKT trùng giờ'}
        columns={[
          { field: 'nguoi', caption: 'Người thực hiện', width: 150 },
          { field: 'bn1', caption: 'Người bệnh 1', width: 150 },
          { field: 'dv1', caption: 'DVKT 1', width: 180 },
          { field: 'gio1', caption: 'Giờ', width: 90 },
          { field: 'bn2', caption: 'Người bệnh 2', width: 150 },
          { field: 'dv2', caption: 'DVKT 2', width: 180 },
          { field: 'gio2', caption: 'Giờ', width: 90 },
        ]}
      />
    </Modal>
  );
}

export function ThemDvktModal(props: { opened: boolean; onClose: () => void; ctx?: Bv01Ctx; onSaved: () => void }): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const items = useMemo(() => activeCatalogItems().filter((x) => x.kind !== 'thuoc'), []);
  const [ma, setMa] = useState<string | null>(null);
  const [sl, setSl] = useState<number | string>(1);
  const [ngay, setNgay] = useState('');
  const [bs, setBs] = useState('');
  const [lyDo, setLyDo] = useState('');
  const e = props.ctx?.bundle.encounter as Encounter | undefined;
  useEffect(() => {
    setMa(null);
    setSl(1);
    setNgay(toLocal(e?.period?.start) || toLocal(new Date().toISOString()));
    setLyDo('');
  }, [e, props.opened]);
  const item = items.find((x) => x.code === ma);
  const daLuu = props.ctx?.trangThai === 'ready' || props.ctx?.trangThai === 'submitted';
  return (
    <Modal opened={props.opened} onClose={props.onClose} title={`Chỉ định thêm DVKT — ${props.ctx?.maLk}`} size="md">
      <Select size="xs" label="Dịch vụ kỹ thuật / VTYT (danh mục BHYT cơ sở)" data={items.map((x) => ({ value: x.code, label: `${x.code} · ${x.name}` }))} value={ma} onChange={setMa} searchable limit={80} nothingFoundMessage="Chưa nạp danh mục BHYT" />
      {item && <Text size="xs" mt={2}>Nhóm {item.maNhom || '?'} · giá BH {(item.priceBhyt ?? 0).toLocaleString('vi-VN')} · giá VP {(item.priceVp ?? 0).toLocaleString('vi-VN')} · TT {item.tyLeTt ?? 100}%</Text>}
      <Group grow mt={4}>
        <NumberInput size="xs" label="Số lượng" min={1} value={sl} onChange={setSl} />
        <TextInput size="xs" type="datetime-local" label="Ngày giờ thực hiện" value={ngay} onChange={(x) => setNgay(x.currentTarget.value)} />
      </Group>
      <TextInput size="xs" mt={4} label="Bác sĩ chỉ định" value={bs} onChange={(x) => setBs(x.currentTarget.value)} />
      <Textarea size="xs" mt={4} label={`Lý do${daLuu ? ' (bắt buộc — hồ sơ đã lưu / gửi BV01)' : ''}`} value={lyDo} onChange={(x) => setLyDo(x.currentTarget.value)} />
      <Group mt={8} justify="flex-end">
        <button type="button" style={BTN} onClick={props.onClose}>Thoát</button>
        <button
          type="button"
          style={{ ...BTN, fontWeight: 600 }}
          disabled={!item || !e || !site?.cskcbCode || (daLuu && !lyDo.trim())}
          onClick={async () => {
            if (!item || !e || !site?.cskcbCode || !props.ctx) return;
            try {
              const c = await themDvktBv01(medplum, site, e, item, { soLuong: Number(sl), ngayTh: fromLocal(ngay), bacSi: bs.trim() || undefined });
              await bv01Log(site.cskcbCode, [{ maLk: props.ctx.maLk, encounterRef: `Encounter/${e.id}`, patient: props.ctx.bundle.patient?.name?.[0]?.text, loai: 'them-dv', trangThaiHs: props.ctx.trangThai, doiTuong: `ChargeItem/${c.id}`, noiDung: `Thêm ${item.code} · ${item.name} × ${sl}`, sau: { ma: item.code, sl: Number(sl), ngay_th: fromLocal(ngay), bac_si: bs.trim() }, lyDo: lyDo.trim() || undefined }]).catch((x: Error) =>
                showNotification({ color: 'orange', message: `Đã thêm nhưng chưa ghi nhật ký: ${x.message}` })
              );
              showNotification({ color: 'teal', message: 'Đã thêm DVKT — bấm F3 - Lưu để lập lại BV01' });
              props.onSaved();
            } catch (x) {
              showNotification({ color: 'red', message: (x as Error).message });
            }
          }}
        >
          Thêm
        </button>
      </Group>
    </Modal>
  );
}
