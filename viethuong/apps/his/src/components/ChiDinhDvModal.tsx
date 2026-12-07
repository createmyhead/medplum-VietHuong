/**
 * Đợt 9j — popup chỉ định dịch vụ trên màn Khám bệnh:
 *   mode 'uu-dai'  Chỉ định ưu đãi dịch vụ (frmKB_ChiDinhDichVu_UuDai): giá gốc, % / giá ưu đãi, chênh lệch, T.Toán, bác sĩ chỉ định
 *   mode 'hen'     Chỉ định hẹn dịch vụ kỹ thuật (frmKB_ChiDinhDichVu_Hen): ngày hẹn CLS, ghi chú, "Các lần chỉ định" + kích hoạt khi BN đến
 */
import { Alert, Group, Modal, Select, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Encounter, ServiceRequest } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useEffect, useMemo, useState } from 'react';
import { createServiceOrder } from '../lib/orders';
import { priceByCode, priceSelectData } from '../lib/price-catalog';
import type { ActiveSite } from '../lib/site';
import { giaUuDai, kiemTraNgayHen } from '../lib/uu-dai-9j';

export const CHI_DINH_SYSTEM = 'https://viethuong.vn/fhir/CodeSystem/chi-dinh-kieu';
const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 12px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const CELL: React.CSSProperties = { height: 22, fontSize: 12, border: '1px solid #c3c8cf', width: '100%', boxSizing: 'border-box', padding: '0 3px' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const money = (v: number): string => Math.round(v).toLocaleString('vi-VN');
type Cat = 'xn' | 'cdha' | 'thu-thuat';
type Dong = { k: number; code: string; ten: string; cat: Cat; goc: number; pct: number | ''; gia: number | ''; ghiChu: string };

export function ChiDinhDvModal(props: {
  opened: boolean;
  mode: 'uu-dai' | 'hen';
  site?: ActiveSite;
  encounter?: Encounter;
  patient?: { reference: string; display?: string };
  onDone?: () => void;
  onClose: () => void;
}): React.JSX.Element {
  const medplum = useMedplum();
  const hen = props.mode === 'hen';
  const [lines, setLines] = useState<Dong[]>([]);
  const [bs, setBs] = useState('');
  const [ngayHen, setNgayHen] = useState('');
  const [busy, setBusy] = useState(false);
  const [cu, setCu] = useState<ServiceRequest[]>([]);
  const opts = useMemo(() => {
    const m = new Map<string, { value: string; label: string; cat: Cat }>();
    for (const [cat, k] of [['xn', 'xn'], ['cdha', 'cdha'], ['khac', 'thu-thuat']] as const) for (const o of priceSelectData(cat)) if (!m.has(o.value)) m.set(o.value, { ...o, cat: k });
    return [...m.values()];
  }, []);
  const loadCu = async (): Promise<void> => {
    if (!hen || !props.patient?.reference) return;
    const list = await medplum.searchResources('ServiceRequest', { subject: props.patient.reference, _tag: `${CHI_DINH_SYSTEM}|hen`, _sort: '-_lastUpdated', _count: '50' }).catch(() => []);
    setCu(list);
  };
  useEffect(() => {
    if (!props.opened) return;
    setLines([]);
    setNgayHen('');
    setBs(props.encounter?.participant?.find((p) => p.individual?.reference?.startsWith('Practitioner/'))?.individual?.display || '');
    void loadCu();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [props.opened]);
  const them = (code: string | null): void => {
    const o = opts.find((x) => x.value === code);
    if (!o || lines.some((l) => l.code === o.value)) return;
    setLines((ls) => [...ls, { k: Date.now(), code: o.value, ten: o.label.split(' — ')[0], cat: o.cat, goc: priceByCode(o.value) ?? 0, pct: '', gia: '', ghiChu: '' }]);
  };
  const tinh = lines.map((l) => ({ l, ...giaUuDai(l.goc, hen ? {} : { pct: l.pct, gia: l.gia }) }));
  const tong = tinh.reduce((a, x) => ({ goc: a.goc + x.l.goc, tt: a.tt + x.gia }), { goc: 0, tt: 0 });
  const loi = [...tinh.filter((x) => x.loi).map((x) => `${x.l.ten}: ${x.loi}`), ...(hen ? [kiemTraNgayHen(ngayHen, today())].filter((x): x is string => !!x) : [])];
  const luu = async (): Promise<void> => {
    if (!props.site || !props.encounter?.id || !props.patient) return;
    if (!lines.length) return void showNotification({ color: 'red', message: 'Chọn dịch vụ' });
    if (loi.length) return void showNotification({ color: 'red', message: loi.join('; ') });
    setBusy(true);
    try {
      for (const x of tinh) {
        const sr = await createServiceOrder(medplum, {
          site: props.site,
          patient: props.patient,
          encounter: { reference: `Encounter/${props.encounter.id}` },
          encounterResource: props.encounter,
          code: x.l.code,
          display: x.l.ten,
          category: x.l.cat,
          unitPriceVnd: x.gia,
        });
        const note = hen
          ? `Hẹn thực hiện ngày ${ngayHen.split('-').reverse().join('/')}${x.l.ghiChu ? ` — ${x.l.ghiChu}` : ''}`
          : `Ưu đãi: giá gốc ${money(x.l.goc)}đ, giảm ${money(x.giam)}đ${x.l.pct !== '' ? ` (${x.l.pct}%)` : ''}${x.l.ghiChu ? ` — ${x.l.ghiChu}` : ''}`;
        await medplum.updateResource<ServiceRequest>({
          ...sr,
          ...(hen ? { status: 'on-hold' as const, occurrenceDateTime: `${ngayHen}T07:00:00+07:00` } : {}),
          requester: bs ? { display: bs } : sr.requester,
          note: [...(sr.note || []), { text: note }],
          meta: { ...sr.meta, tag: [...(sr.meta?.tag || []), { system: CHI_DINH_SYSTEM, code: hen ? 'hen' : 'uu-dai', display: hen ? 'Chỉ định hẹn' : 'Chỉ định ưu đãi' }] },
        });
      }
      showNotification({ color: 'teal', message: `Đã ${hen ? 'hẹn' : 'chỉ định ưu đãi'} ${lines.length} dịch vụ · T.Toán ${money(tong.tt)}đ` });
      props.onDone?.();
      if (hen) {
        setLines([]);
        await loadCu();
      } else props.onClose();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };
  const kichHoat = async (sr: ServiceRequest): Promise<void> => {
    try {
      await medplum.updateResource<ServiceRequest>({ ...sr, status: 'active', occurrenceDateTime: new Date().toISOString() });
      showNotification({ color: 'teal', message: `Đã chuyển ${sr.code?.text || ''} sang thực hiện` });
      props.onDone?.();
      await loadCu();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  return (
    <Modal opened={props.opened} onClose={props.onClose} size="xl" title={hen ? 'Chỉ định hẹn dịch vụ kỹ thuật (X-Quang, Siêu âm, Nội soi, …)' : 'Danh sách dịch vụ kỹ thuật - Ưu đãi'}>
      <Group gap={6} mb={6} align="flex-end">
        <Select size="xs" w={380} searchable data={opts} value={null} onChange={them} placeholder="Tìm dịch vụ…" label="Danh sách dịch vụ" />
        <label style={{ fontSize: 12 }}>
          Bác sĩ chỉ định
          <input style={{ ...CELL, height: 26, width: 180 }} value={bs} onChange={(e) => setBs(e.target.value)} />
        </label>
        {hen && (
          <label style={{ fontSize: 12 }}>
            Ngày hẹn CLS
            <input type="date" style={{ ...CELL, height: 26, width: 140 }} value={ngayHen} min={today()} onChange={(e) => setNgayHen(e.target.value)} />
          </label>
        )}
      </Group>
      <table style={{ borderCollapse: 'collapse', fontSize: 12, width: '100%' }}>
        <thead style={{ background: '#dfe8f6' }}>
          <tr>
            {['STT', 'Mã DV', 'Tên dịch vụ', 'Đơn giá', ...(hen ? [] : ['% ưu đãi', 'Giá ưu đãi', 'Chênh lệch', 'T.Toán']), 'Ghi chú', ''].map((h) => (
              <th key={h} style={{ border: '1px solid #c3c8cf', padding: '2px 4px' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {tinh.map(({ l, gia, giam }, i) => (
            <tr key={l.k}>
              <td>{i + 1}</td>
              <td>{l.code}</td>
              <td>{l.ten}</td>
              <td style={{ textAlign: 'right' }}>{money(l.goc)}</td>
              {!hen && (
                <>
                  <td style={{ width: 70 }}><input type="number" style={{ ...CELL, textAlign: 'right' }} value={String(l.pct)} onChange={(e) => setLines((ls) => ls.map((x) => (x.k === l.k ? { ...x, pct: e.target.value === '' ? '' : Number(e.target.value), gia: '' } : x)))} /></td>
                  <td style={{ width: 90 }}><input type="number" style={{ ...CELL, textAlign: 'right' }} value={String(l.gia)} onChange={(e) => setLines((ls) => ls.map((x) => (x.k === l.k ? { ...x, gia: e.target.value === '' ? '' : Number(e.target.value), pct: '' } : x)))} /></td>
                  <td style={{ textAlign: 'right' }}>{money(giam)}</td>
                  <td style={{ textAlign: 'right' }}>{money(gia)}</td>
                </>
              )}
              <td><input style={CELL} value={l.ghiChu} onChange={(e) => setLines((ls) => ls.map((x) => (x.k === l.k ? { ...x, ghiChu: e.target.value } : x)))} /></td>
              <td><button type="button" style={{ ...BTN, height: 20, padding: '0 6px' }} onClick={() => setLines((ls) => ls.filter((x) => x.k !== l.k))}>×</button></td>
            </tr>
          ))}
        </tbody>
      </table>
      <Group justify="space-between" mt={8}>
        <Text size="sm">T.Chi phí: <b>{money(tong.goc)}</b>{!hen && <> · Ưu đãi: <b>{money(tong.goc - tong.tt)}</b> · BN chi trả: <b>{money(tong.tt)}</b></>}</Text>
        <Group gap={6}>
          <button type="button" style={BTN} onClick={props.onClose}>Bỏ qua</button>
          <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy || !lines.length} onClick={() => void luu()}>F3 - Lưu</button>
        </Group>
      </Group>
      {loi.length > 0 && lines.length > 0 && <Alert color="red" p={6} mt={6}><Text size="xs">{loi.join(' · ')}</Text></Alert>}
      {hen && (
        <>
          <Text size="xs" fw={700} mt={10}>Các lần chỉ định hẹn của người bệnh</Text>
          <table style={{ borderCollapse: 'collapse', fontSize: 12, width: '100%' }}>
            <tbody>
              {cu.map((s) => (
                <tr key={s.id}>
                  <td>{s.code?.text}</td>
                  <td>{s.occurrenceDateTime ? new Date(s.occurrenceDateTime).toLocaleDateString('vi-VN') : ''}</td>
                  <td>{s.status === 'on-hold' ? 'Đang hẹn' : s.status === 'active' ? 'Đã đến — chờ thực hiện' : s.status === 'completed' ? 'Đã thực hiện' : s.status}</td>
                  <td>{s.note?.map((n) => n.text).join('; ')}</td>
                  <td>{s.status === 'on-hold' && <button type="button" style={{ ...BTN, height: 20 }} onClick={() => void kichHoat(s)}>BN đến — thực hiện</button>}</td>
                </tr>
              ))}
              {!cu.length && <tr><td style={{ color: '#888' }}>Chưa có chỉ định hẹn</td></tr>}
            </tbody>
          </table>
        </>
      )}
    </Modal>
  );
}
