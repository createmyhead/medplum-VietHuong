/**
 * Đợt 8i — frmTiemChung_ThucHien / frmDuyetCapTiemChung (lib/tiem-chung):
 *   Trái: lượt khám trong ngày của cơ sở. Phải: lịch sử mũi tiêm của người bệnh + phiếu thực hiện tiêm.
 *   Chọn vaccine từ tồn kho (core) → gợi ý mũi thứ / ngày hẹn theo lịch tiêm khai báo (/dmc/lich-tiem), cảnh báo tiêm sớm.
 *   Thực hiện: xuất kho FEFO 1 liều (ghi lô) rồi ghi Immunization; ghi phản ứng sau tiêm trên mũi đã tiêm.
 */
import { Alert, Group, Select, Text, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { formatHumanName } from '@medplum/core';
import type { Encounter, Immunization, Patient, Reference } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { byIds, fetchAll } from '../lib/bc-medplum';
import { listStock, type StockRow } from '../lib/core-api';
import { dmList } from '../lib/dm-chung';
import { henMuiTiep, listImmunizations } from '../lib/immunization';
import { ghiPhanUng, goiYMui, thucHienTiem, type LichTiem } from '../lib/tiem-chung';

const BTN: React.CSSProperties = { height: 26, fontSize: 12, padding: '0 12px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const dmy = (s?: string): string => (s ? s.slice(0, 10).split('-').reverse().join('/') : '');
const KHO = [
  { value: 'le', label: 'Kho lẻ (nhà thuốc)' },
  { value: 'chan', label: 'Kho chẵn' },
  { value: 'tutruc', label: 'Tủ trực' },
];

type Luot = { _key: string; patientRef: string; hoTen: string; namSinh: string; gio: string; trangThai: string };

export function TiemChungPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [ngay, setNgay] = useState(today());
  const [luot, setLuot] = useState<Luot[]>([]);
  const [cur, setCur] = useState<Luot>();
  const [hist, setHist] = useState<Immunization[]>([]);
  const [kho, setKho] = useState('le');
  const [ton, setTon] = useState<StockRow[]>([]);
  const [lich, setLich] = useState<LichTiem[]>([]);
  const [maThuoc, setMaThuoc] = useState<string | null>(null);
  const [mui, setMui] = useState('');
  const [hen, setHen] = useState('');
  const [viTri, setViTri] = useState('Bắp tay trái');
  const [nguoiTiem, setNguoiTiem] = useState(() => {
    const p = medplum.getProfile();
    return p && 'name' in p && p.name?.[0] ? formatHumanName(p.name[0]) : '';
  });
  const [ghiChu, setGhiChu] = useState('');
  const [chonMui, setChonMui] = useState<Immunization>();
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
            return { _key: e.id as string, patientRef: e.subject?.reference || '', hoTen: p?.name?.[0] ? formatHumanName(p.name[0]) : e.subject?.display || '', namSinh: p?.birthDate?.slice(0, 4) || '', gio: e.period?.start?.slice(11, 16) || '', trangThai: e.status };
          })
      );
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [medplum, ngay, site?.organizationId]);
  useEffect(() => {
    void loadLuot();
  }, [loadLuot]);
  useEffect(() => {
    if (!code) return;
    listStock(code, kho).then((r) => setTon(r.filter((x) => Number(x.qty_on_hand) > 0))).catch((e: Error) => setErr(e.message));
  }, [code, kho]);
  useEffect(() => {
    if (!code) return;
    dmList(code, 'lich-tiem')
      .then((r) => setLich(r.rows.filter((x) => !x.an).map((x) => ({ ten: x.ten, mui: Number(x.mui) || 1, so_ngay: x.so_ngay == null ? undefined : Number(x.so_ngay), ngay_mui_tiep: x.ngay_mui_tiep == null ? undefined : Number(x.ngay_mui_tiep), canh_bao: (x.canh_bao as string) || undefined }))))
      .catch(() => setLich([]));
  }, [code]);
  const loadHist = useCallback(async () => {
    if (!site || !cur) return setHist([]);
    setHist(await listImmunizations(medplum, site, cur.patientRef.split('/')[1]).catch(() => []));
  }, [cur, medplum, site]);
  useEffect(() => {
    void loadHist();
  }, [loadHist]);

  const vaccines = useMemo(() => {
    const m = new Map<string, { value: string; label: string; ten: string; sl: number }>();
    for (const r of ton) {
      const o = m.get(r.medication_code) || { value: r.medication_code, label: '', ten: r.medication_name || r.medication_code, sl: 0 };
      o.sl += Number(r.qty_on_hand);
      o.label = `${o.ten} — tồn ${o.sl}`;
      m.set(r.medication_code, o);
    }
    return [...m.values()];
  }, [ton]);
  const vac = vaccines.find((v) => v.value === maThuoc);
  const goiY = useMemo(() => (vac && cur ? goiYMui(hist, vac.ten, lich, today()) : undefined), [cur, hist, lich, vac]);
  useEffect(() => {
    setMui(goiY ? String(goiY.mui) : '');
    setHen(goiY?.henNgay || '');
  }, [goiY]);

  const thucHien = async (): Promise<void> => {
    if (!site || !cur || !vac) return;
    if (goiY?.canhBao.length && !window.confirm(`Cảnh báo:\n- ${goiY.canhBao.join('\n- ')}\n\nVẫn thực hiện tiêm?`)) return;
    setBusy(true);
    setErr('');
    try {
      const r = await thucHienTiem(medplum, site, { patient: { reference: cur.patientRef, display: cur.hoTen } as Reference<Patient>, encounterId: cur._key, maThuoc: vac.value, tenVaccine: vac.ten, kho, mui: Number(mui) || 1, henNgay: hen || undefined, viTri, nguoiTiem, ghiChu });
      showNotification({ color: 'teal', message: `Đã tiêm ${vac.ten} mũi ${mui} — lô ${r.lo || '?'} · phiếu xuất ${r.docNumber}` });
      setGhiChu('');
      setMaThuoc(null);
      await loadHist();
      setTon(await listStock(code, kho).then((x) => x.filter((y) => Number(y.qty_on_hand) > 0)));
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div style={{ padding: 8 }}>
      <Group gap={6} mb={6} align="flex-end">
        <TextInput size="xs" type="date" label="Ngày" value={ngay} onChange={(e) => setNgay(e.currentTarget.value)} w={140} />
        <button type="button" style={BTN} onClick={() => void loadLuot()}>Tải lại</button>
        <Text size="xs" c="dimmed">{luot.length} lượt khám</Text>
      </Group>
      {err && <Alert color="red" p={6} mb={6} withCloseButton onClose={() => setErr('')}><Text size="xs">{err}</Text></Alert>}
      <Group align="flex-start" wrap="nowrap" gap={8}>
        <div style={{ width: 360 }}>
          <WsGroup title="Danh sách người bệnh">
            <WsGrid
              height={560}
              rows={luot as unknown as Record<string, unknown>[]}
              rowKey={(r) => String(r._key)}
              selectedKey={cur?._key}
              onRowClick={(r) => setCur(r as unknown as Luot)}
              emptyText="Không có lượt khám"
              columns={[
                { field: 'gio', caption: 'Giờ', width: 45 },
                { field: 'hoTen', caption: 'Họ tên', width: 180 },
                { field: 'namSinh', caption: 'NS', width: 45 },
              ]}
            />
          </WsGroup>
        </div>
        <div style={{ flex: 1 }}>
          <WsGroup title={`Lịch sử tiêm${cur ? ` — ${cur.hoTen}` : ''}`}>
            <WsGrid
              height={220}
              rows={hist.map((i) => ({ _key: i.id, ngay: dmy(i.occurrenceDateTime), vaccine: i.vaccineCode?.text, mui: i.protocolApplied?.[0]?.doseNumberString || '', lo: i.lotNumber || '', hen: dmy(henMuiTiep(i)), nguoi: i.performer?.[0]?.actor?.display || '', phan_ung: (i.reaction || []).map((x) => x.detail?.display).join('; '), trang_thai: i.status === 'completed' ? '' : i.status }))}
              rowKey={(r) => String(r._key)}
              selectedKey={chonMui?.id}
              onRowClick={(r) => setChonMui(hist.find((i) => i.id === r._key))}
              emptyText={cur ? 'Chưa có mũi tiêm' : 'Chọn người bệnh'}
              columns={[
                { field: 'ngay', caption: 'Ngày tiêm', width: 85 },
                { field: 'vaccine', caption: 'Vaccine', width: 180 },
                { field: 'mui', caption: 'Mũi', width: 45, align: 'center' },
                { field: 'lo', caption: 'Lô', width: 80 },
                { field: 'hen', caption: 'Hẹn mũi sau', width: 85 },
                { field: 'nguoi', caption: 'Người tiêm', width: 130 },
                { field: 'phan_ung', caption: 'Phản ứng sau tiêm', width: 180 },
              ]}
            />
            <Group gap={6} mt={4}>
              <button
                type="button"
                style={BTN}
                disabled={!chonMui}
                onClick={async () => {
                  const mt = chonMui && window.prompt('Phản ứng sau tiêm (sốt, sưng đỏ, sốc phản vệ…)');
                  if (!chonMui?.id || !mt?.trim()) return;
                  await ghiPhanUng(medplum, chonMui.id, mt).catch((e: Error) => setErr(e.message));
                  await loadHist();
                }}
              >
                Ghi phản ứng sau tiêm
              </button>
            </Group>
          </WsGroup>
          <WsGroup title="Thực hiện tiêm (xuất vaccine từ kho)">
            <Group gap={6} align="flex-end">
              <Select size="xs" label="Kho" data={KHO} value={kho} onChange={(v) => setKho(v || 'le')} w={160} />
              <Select size="xs" label="Vaccine (tồn kho)" data={vaccines} value={maThuoc} onChange={setMaThuoc} searchable w={320} nothingFoundMessage="Kho không có vaccine" />
              <TextInput size="xs" label="Mũi thứ" value={mui} onChange={(e) => setMui(e.currentTarget.value)} w={70} />
              <TextInput size="xs" type="date" label="Hẹn mũi sau" value={hen} onChange={(e) => setHen(e.currentTarget.value)} w={140} />
            </Group>
            <Group gap={6} align="flex-end" mt={4}>
              <TextInput size="xs" label="Vị trí tiêm" value={viTri} onChange={(e) => setViTri(e.currentTarget.value)} w={160} />
              <TextInput size="xs" label="Người tiêm" value={nguoiTiem} onChange={(e) => setNguoiTiem(e.currentTarget.value)} w={200} />
              <TextInput size="xs" label="Ghi chú" value={ghiChu} onChange={(e) => setGhiChu(e.currentTarget.value)} w={260} />
              <button type="button" style={{ ...BTN, fontWeight: 600 }} disabled={busy || !cur || !vac} onClick={() => void thucHien()}>
                Thực hiện tiêm
              </button>
            </Group>
            {goiY && (
              <Text size="xs" mt={4} c={goiY.canhBao.length ? 'red' : 'dimmed'}>
                Đã tiêm {goiY.daTiem} mũi {vac?.ten}. {goiY.canhBao.join(' · ') || 'Đúng lịch tiêm.'}
              </Text>
            )}
          </WsGroup>
        </div>
      </Group>
    </div>
  );
}
