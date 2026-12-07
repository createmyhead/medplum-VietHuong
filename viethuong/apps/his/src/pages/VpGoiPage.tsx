/**
 * frmVP_DMGoi — Khai báo gói dịch vụ (Viện phí › Danh mục), bố cục như WinSoft:
 *   trái  "Danh sách gói" (Mã gói, Tên gói, Ẩn, KSK, Xóa; ô DS Ẩn)
 *   phải  "Chi tiết dịch vụ trong gói" (STT, Mã VP, Tên viện phí, Nhóm, SL, Giá dịch vụ, Xóa)
 * Lưu ở core /vpg/* theo cơ sở. Dịch vụ lấy từ danh mục giá của cơ sở (/danh-muc/bhyt).
 * Cùng file: ChiDinhGoiModal — chỉ định theo gói trong khám bệnh.
 */
import { Alert, Checkbox, Group, Modal, NumberInput, Select, Text, TextInput } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Encounter, Patient, Reference } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { loadCatalog } from '../lib/bhyt-catalog';
import { catalogItem, priceSelectData } from '../lib/price-catalog';
import type { ActiveSite } from '../lib/site';
import { anGoi, ghiApDungGoi, listGoi, NHOM_GOI, phanBoGiaGoi, saveGoi, xoaGoi, type Goi, type GoiCt, type GoiNhom } from '../lib/vp-goi';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const money = (v: number | null | undefined): string => (v == null ? '' : Math.round(v).toLocaleString('vi-VN'));
type Draft = { id?: number; ma: string; ten: string; giaGoi: number | null; laKsk: boolean; an: boolean; ghiChu: string; items: GoiCt[] };
const EMPTY: Draft = { ma: '', ten: '', giaGoi: null, laKsk: false, an: false, ghiChu: '', items: [] };
const nhomOf = (code: string): GoiNhom => {
  const c = catalogItem(code)?.category;
  return c === 'kham' || c === 'xn' || c === 'cdha' ? c : 'khac';
};

export function VpGoiPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const code = site?.cskcbCode || '';
  const [rows, setRows] = useState<Goi[]>([]);
  const [hien, setHien] = useState(false);
  const [d, setD] = useState<Draft>(EMPTY);
  const [them, setThem] = useState<string | null>(null);
  const [err, setErr] = useState('');
  const [, setCatReady] = useState(0);

  const load = useCallback(async () => {
    if (!code) return;
    try {
      setRows((await listGoi(code, hien)).rows);
    } catch (e) {
      setErr((e as Error).message);
    }
  }, [code, hien]);
  useEffect(() => {
    void load();
  }, [load]);
  useEffect(() => {
    if (site) loadCatalog(medplum, site).then(() => setCatReady((x) => x + 1)).catch(() => undefined);
  }, [medplum, site]);

  const chon = (g: Goi): void => {
    setD({ id: g.id, ma: g.ma, ten: g.ten, giaGoi: g.gia_goi, laKsk: g.la_ksk, an: g.an, ghiChu: g.ghi_chu || '', items: g.items });
    setErr('');
  };
  const tong = d.items.reduce((s, i) => s + i.so_luong * i.don_gia, 0);
  const themDv = (v: string | null): void => {
    if (!v) return;
    if (d.items.some((i) => i.ma_dv === v)) {
      setErr(`Dịch vụ ${v} đã có trong gói`);
      return;
    }
    const it = catalogItem(v);
    setD({ ...d, items: [...d.items, { ma_dv: v, ten_dv: it?.label || v, nhom: nhomOf(v), so_luong: 1, don_gia: it?.priceVnd ?? 0 }] });
    setThem(null);
    setErr('');
  };
  const setItem = (k: number, patch: Partial<GoiCt>): void => setD({ ...d, items: d.items.map((x, i) => (i === k ? { ...x, ...patch } : x)) });
  const luu = async (): Promise<void> => {
    try {
      const r = await saveGoi(code, d);
      showNotification({ color: 'teal', message: `Đã lưu gói ${d.ma.toUpperCase()}` });
      setD({ ...d, id: r.id, ma: d.ma.toUpperCase() });
      await load();
    } catch (e) {
      setErr((e as Error).message);
    }
  };
  const dvData = useMemo(() => priceSelectData().filter((x) => catalogItem(x.value)?.category !== 'thuoc'), [rows]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '520px 1fr', gap: 6, height: 'calc(100dvh - 110px)' }}>
      <WsGroup
        title="Danh sách gói"
        right={
          <Group gap={6}>
            <Checkbox size="xs" label="DS Ẩn" checked={hien} onChange={(e) => setHien(e.currentTarget.checked)} />
            <button type="button" style={BTN} onClick={() => setD(EMPTY)}>Thêm gói</button>
          </Group>
        }
      >
        <WsGrid
          height="calc(100dvh - 170px)"
          rows={rows as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.id)}
          selectedKey={d.id ? String(d.id) : undefined}
          onRowClick={(r) => chon(r as unknown as Goi)}
          emptyText="Chưa có gói dịch vụ"
          columns={[
            { field: 'ma', caption: 'Mã gói', width: 90 },
            { field: 'ten', caption: 'Tên gói', width: 180 },
            { field: 'gia_ap_dung', caption: 'Giá gói', width: 85, align: 'right', render: (r) => money(Number(r.gia_ap_dung)) },
            { field: 'an', caption: 'Ẩn', width: 36, align: 'center' },
            { field: 'la_ksk', caption: 'KSK', width: 36, align: 'center' },
            {
              field: 'xoa',
              caption: 'Xóa',
              width: 50,
              render: (r) => (
                <button
                  type="button"
                  style={{ ...BTN, height: 18, color: '#c92a2a' }}
                  onClick={async (e) => {
                    e.stopPropagation();
                    const g = r as unknown as Goi;
                    if (!window.confirm(`Xóa gói ${g.ma}?`)) return;
                    try {
                      await xoaGoi(code, g.id);
                    } catch (x) {
                      if (window.confirm(`${(x as Error).message}. Ẩn gói?`)) await anGoi(code, g.id, true);
                    }
                    if (d.id === g.id) setD(EMPTY);
                    await load();
                  }}
                >
                  Xóa
                </button>
              ),
            },
          ]}
        />
      </WsGroup>
      <WsGroup title="Chi tiết dịch vụ trong gói" right={<button type="button" style={BTN} disabled={!code} onClick={() => void luu()}>Lưu gói</button>}>
        <Group gap={6} align="flex-end" mb={6}>
          <TextInput size="xs" label="Mã gói" withAsterisk value={d.ma} onChange={(e) => setD({ ...d, ma: e.currentTarget.value })} w={110} />
          <TextInput size="xs" label="Tên gói" withAsterisk value={d.ten} onChange={(e) => setD({ ...d, ten: e.currentTarget.value })} w={240} />
          <NumberInput size="xs" label="Giá gói (trống = tổng)" value={d.giaGoi ?? ''} onChange={(v) => setD({ ...d, giaGoi: v === '' ? null : Number(v) })} thousandSeparator="." decimalSeparator="," min={0} w={150} />
          <Checkbox size="xs" label="Gói KSK" checked={d.laKsk} onChange={(e) => setD({ ...d, laKsk: e.currentTarget.checked })} />
          <Checkbox size="xs" label="Ẩn" checked={d.an} onChange={(e) => setD({ ...d, an: e.currentTarget.checked })} />
        </Group>
        <Group gap={6} align="flex-end" mb={6}>
          <Select size="xs" label="Thêm dịch vụ (danh mục giá cơ sở)" searchable data={dvData} value={them} onChange={themDv} w={420} />
          <Text size="xs">
            Tổng chi tiết <b>{money(tong)}</b>
            {d.giaGoi != null && Math.round(d.giaGoi) !== Math.round(tong) ? ` · giá gói ${money(d.giaGoi)} · chiết khấu ${money(tong - d.giaGoi)}` : ''}
          </Text>
        </Group>
        {err && <Alert color="red" p={6} mb={6}><Text size="xs">{err}</Text></Alert>}
        <WsGrid
          height="calc(100dvh - 300px)"
          rows={d.items.map((x, i) => ({ ...x, _i: i })) as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.ma_dv)}
          emptyText="Chọn dịch vụ để thêm vào gói"
          columns={[
            { field: 'stt', caption: 'STT', width: 40, render: (r) => Number(r._i) + 1 },
            { field: 'ma_dv', caption: 'Mã VP', width: 110 },
            { field: 'ten_dv', caption: 'Tên viện phí', width: 260 },
            {
              field: 'nhom',
              caption: 'Nhóm',
              width: 110,
              render: (r) => (
                <select value={String(r.nhom)} style={{ fontSize: 12, width: '100%' }} onChange={(e) => setItem(Number(r._i), { nhom: e.target.value as GoiNhom })}>
                  {NHOM_GOI.map((n) => <option key={n.value} value={n.value}>{n.label}</option>)}
                </select>
              ),
            },
            { field: 'so_luong', caption: 'SL', width: 50, render: (r) => <input type="number" min={1} value={Number(r.so_luong)} style={{ width: '100%', fontSize: 12 }} onChange={(e) => setItem(Number(r._i), { so_luong: Math.max(1, Number(e.target.value) || 1) })} /> },
            { field: 'don_gia', caption: 'Giá dịch vụ', width: 100, render: (r) => <input type="number" min={0} value={Number(r.don_gia)} style={{ width: '100%', fontSize: 12, textAlign: 'right' }} onChange={(e) => setItem(Number(r._i), { don_gia: Math.max(0, Number(e.target.value) || 0) })} /> },
            { field: 'xoa', caption: 'Xóa', width: 46, render: (r) => <button type="button" style={{ ...BTN, height: 18, color: '#c92a2a' }} onClick={() => setD({ ...d, items: d.items.filter((_, i) => i !== Number(r._i)) })}>Xóa</button> },
          ]}
        />
      </WsGroup>
    </div>
  );
}

/** Chỉ định theo gói: tạo chỉ định cho các dịch vụ CLS / thủ thuật trong gói (giá đã phân bổ), bỏ qua công khám. */
export function ChiDinhGoiModal(props: {
  opened: boolean;
  onClose: () => void;
  site?: ActiveSite;
  encounter?: Encounter;
  patient?: Reference<Patient>;
  onDone?: () => void;
}): React.JSX.Element {
  const medplum = useMedplum();
  const [rows, setRows] = useState<Goi[]>([]);
  const [g, setG] = useState<Goi>();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  useEffect(() => {
    if (props.opened && props.site?.cskcbCode) {
      setG(undefined);
      setErr('');
      listGoi(props.site.cskcbCode).then((r) => setRows(r.rows)).catch((e: Error) => setErr(e.message));
    }
  }, [props.opened, props.site?.cskcbCode]);
  const gia = g ? phanBoGiaGoi(g.items, g.gia_goi) : [];
  const chiDinh = async (): Promise<void> => {
    if (!g || !props.site || !props.encounter?.id || !props.patient) return;
    setBusy(true);
    setErr('');
    try {
      const { createServiceOrder } = await import('../lib/orders');
      let n = 0;
      let tien = 0;
      for (let k = 0; k < g.items.length; k++) {
        const it = g.items[k];
        if (it.nhom === 'kham') continue;
        for (let q = 0; q < Math.max(1, Math.round(it.so_luong)); q++) {
          await createServiceOrder(medplum, {
            site: props.site,
            patient: props.patient,
            encounter: { reference: `Encounter/${props.encounter.id}` },
            encounterResource: props.encounter,
            code: it.ma_dv,
            display: it.ten_dv,
            category: it.nhom === 'xn' ? 'xn' : it.nhom === 'cdha' ? 'cdha' : 'thu-thuat',
            unitPriceVnd: gia[k],
          });
          n++;
          tien += gia[k];
        }
      }
      await ghiApDungGoi(props.site.cskcbCode || '', g.id, `Encounter/${props.encounter.id}`, n, Math.round(tien)).catch(() => undefined);
      showNotification({ color: 'teal', message: `Đã chỉ định ${n} dịch vụ theo gói ${g.ma}` });
      props.onDone?.();
      props.onClose();
    } catch (e) {
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };
  return (
    <Modal opened={props.opened} onClose={props.onClose} title="Chỉ định theo gói dịch vụ" size="xl">
      <Select size="xs" label="Gói dịch vụ" searchable data={rows.map((r) => ({ value: String(r.id), label: `${r.ma} — ${r.ten} (${money(r.gia_ap_dung)}đ)` }))} value={g ? String(g.id) : null} onChange={(v) => setG(rows.find((r) => String(r.id) === v))} mb={6} />
      {g && (
        <WsGrid
          height={280}
          rows={g.items.map((x, k) => ({ ...x, gia: gia[k], _k: k })) as unknown as Record<string, unknown>[]}
          rowKey={(r) => String(r.ma_dv)}
          columns={[
            { field: 'ma_dv', caption: 'Mã VP', width: 110 },
            { field: 'ten_dv', caption: 'Tên dịch vụ', width: 260 },
            { field: 'nhom', caption: 'Nhóm', width: 90, render: (r) => (r.nhom === 'kham' ? 'Khám (bỏ qua)' : NHOM_GOI.find((n) => n.value === r.nhom)?.label) },
            { field: 'so_luong', caption: 'SL', width: 40, align: 'right' },
            { field: 'don_gia', caption: 'Giá DV', width: 90, align: 'right', render: (r) => money(Number(r.don_gia)) },
            { field: 'gia', caption: 'Giá trong gói', width: 100, align: 'right', render: (r) => money(Number(r.gia)) },
          ]}
        />
      )}
      {err && <Alert color="red" p={6} mt={6}><Text size="xs">{err}</Text></Alert>}
      <Group justify="flex-end" mt={8}>
        <button type="button" style={BTN} disabled={!g || busy || !props.encounter?.id} onClick={() => void chiDinh()}>{busy ? 'Đang chỉ định…' : 'Chỉ định'}</button>
      </Group>
    </Modal>
  );
}
