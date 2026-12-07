/**
 * Đợt 8i — frmConfirmDiscountDoctorDone / …DoctorPointed / …Intro / …_NguoiGuiMau (lib/chiet-khau):
 *   Trái: tổng chiết khấu theo người (đã chốt / chưa chốt). Phải: dòng dịch vụ đã thu của người đang chọn, cột Chọn.
 *   Xác nhận chi = chốt dòng ở core (giữ % và số tiền); Bỏ xác nhận cần lý do. In bảng kê / Excel.
 */
import { Group, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Encounter, Patient } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { downloadCsv, toCsv } from '@viethuong/print-templates';
import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router';
import { WsGrid, WsGroup } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { byIds, loadChargeLines } from '../lib/bc-medplum';
import { ckDs, ckHuy, ckXacNhan, LOAI_CK, tinhChietKhau, tongTheoNguoi, type CkDong, type LoaiCk, type TyLe } from '../lib/chiet-khau';
import { dmList } from '../lib/dm-chung';
import { PrintPreviewEditModal } from './HeThongPages';

const BTN: React.CSSProperties = { height: 24, fontSize: 12, padding: '0 10px', cursor: 'pointer', background: 'linear-gradient(#fdfdfd,#e2e8f0)', border: '1px solid #a5acb5' };
const INP: React.CSSProperties = { height: 24, fontSize: 12, border: '1px solid #a5acb5' };
const today = (): string => new Date(Date.now() + 7 * 3600000).toISOString().slice(0, 10);
const money = (v: number): string => Math.round(v).toLocaleString('vi-VN');
const esc = (s: string): string => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
const pName = (p?: Patient): string => p?.name?.[0]?.text || [p?.name?.[0]?.family, ...(p?.name?.[0]?.given || [])].filter(Boolean).join(' ');

export function ChietKhauPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const loai = (useParams().loai || 'thuc-hien') as LoaiCk;
  const def = LOAI_CK.find((l) => l.value === loai) || LOAI_CK[0];
  const code = site?.cskcbCode || '';
  const [from, setFrom] = useState(today().slice(0, 8) + '01');
  const [to, setTo] = useState(today());
  const [rows, setRows] = useState<CkDong[]>([]);
  const [nguoi, setNguoi] = useState<string>();
  const [chon, setChon] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [canhBao, setCanhBao] = useState('');
  const [preview, setPreview] = useState<{ title: string; html: string }>();
  useEffect(() => {
    setRows([]);
    setNguoi(undefined);
    setChon(new Set());
  }, [loai]);

  const load = async (): Promise<void> => {
    if (!site?.organizationId || !code) return;
    if (from > to) return void showNotification({ color: 'red', message: 'Từ ngày phải trước đến ngày' });
    setBusy(true);
    try {
      const [lines, rates, gt, chot] = await Promise.all([
        loadChargeLines(medplum, site.organizationId, from, to, false),
        dmList(code, 'ck-ty-le').then((r) => r.rows as unknown as TyLe[]),
        loai === 'gui-mau' ? dmList(code, 'nguoi-gioi-thieu').then((r) => r.rows) : Promise.resolve([]),
        ckDs(code, loai, from, to),
      ]);
      const need = loai === 'gioi-thieu' || loai === 'gui-mau';
      const [enc, pats] = await Promise.all([
        need ? byIds<Encounter>(medplum, 'Encounter', lines.map((l) => l.encounter)) : Promise.resolve(new Map<string, Encounter>()),
        byIds<Patient>(medplum, 'Patient', lines.map((l) => l.patient)),
      ]);
      const out = tinhChietKhau(lines, loai, rates, {
        enc,
        gioiThieuPct: new Map(gt.filter((g) => g.ck_gui_mau != null).map((g) => [g.ma, Number(g.ck_gui_mau)])),
        daChot: new Map(chot.rows.map((c) => [c.line_key, c])),
        patientName: (r) => pName(pats.get(r)) || r,
      });
      const thieu = chot.rows.filter((c) => !out.some((o) => o._key === c.line_key)).length;
      setCanhBao(
        thieu
          ? `${thieu} dòng đã xác nhận không còn trong dữ liệu đã thu (hủy thu / hoàn tiền) — kiểm tra và bỏ xác nhận`
          : rates.length || loai === 'gui-mau'
            ? ''
            : 'Chưa khai báo tỷ lệ chiết khấu (Tỷ lệ chiết khấu bác sĩ / người giới thiệu)'
      );
      setRows(out);
      setChon(new Set());
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    } finally {
      setBusy(false);
    }
  };

  const tong = useMemo(() => tongTheoNguoi(rows), [rows]);
  const ds = useMemo(() => rows.filter((r) => !nguoi || r.nguoi === nguoi), [nguoi, rows]);
  const chonRows = ds.filter((r) => chon.has(r._key));
  const toggle = (k: string): void =>
    setChon((s) => {
      const n = new Set(s);
      if (n.has(k)) n.delete(k);
      else n.add(k);
      return n;
    });

  const xacNhan = async (): Promise<void> => {
    const list = chonRows.filter((r) => !r.da_chot);
    if (!list.length) return void showNotification({ color: 'yellow', message: 'Chọn dòng chưa xác nhận' });
    if (!window.confirm(`Xác nhận chi ${list.length} dòng, tổng ${money(list.reduce((a, r) => a + r.tien_ck, 0))}₫?`)) return;
    try {
      const r = await ckXacNhan(code, loai, list);
      showNotification({ color: 'teal', message: `Đã xác nhận ${r.them} dòng${r.bo_qua ? ` (${r.bo_qua} dòng đã chốt trước)` : ''}` });
      await load();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };
  const boXacNhan = async (): Promise<void> => {
    const list = chonRows.filter((r) => r.da_chot);
    if (!list.length) return void showNotification({ color: 'yellow', message: 'Chọn dòng đã xác nhận' });
    const lyDo = window.prompt(`Lý do bỏ xác nhận ${list.length} dòng`);
    if (!lyDo?.trim()) return;
    try {
      const r = await ckHuy(code, loai, list.map((x) => x._key), lyDo);
      showNotification({ color: 'teal', message: `Đã bỏ xác nhận ${r.huy} dòng` });
      await load();
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };

  const COLS: [keyof CkDong, string][] = [
    ['ngay', 'Ngày khám'],
    ['patient', 'Tên bệnh nhân'],
    ['ten_dv', 'Dịch vụ'],
    ['sl', 'SL'],
    ['thanh_tien', 'T.Tiền'],
    ['pct', 'CK %'],
    ['tien_ck', 'T.T CK'],
  ];
  const print = (): void => {
    const groups = tong.filter((t) => !nguoi || t.nguoi === nguoi);
    const body = groups
      .map((g) => {
        const tr = rows
          .filter((r) => r.nguoi === g.nguoi)
          .map((r) => `<tr>${COLS.map(([k]) => `<td class="${typeof r[k] === 'number' ? 'r' : ''}">${esc(typeof r[k] === 'number' ? money(r[k] as number) : k === 'ngay' ? String(r[k]).split('-').reverse().join('/') : String(r[k]))}</td>`).join('')}</tr>`)
          .join('');
        return `<tr><th colspan="${COLS.length}" style="text-align:left">${esc(g.nguoi)}</th></tr>${tr}<tr><th colspan="4" class="r">Cộng</th><th class="r">${money(g.thanh_tien)}</th><th></th><th class="r">${money(g.tien_ck)}</th></tr>`;
      })
      .join('');
    const total = groups.reduce((a, g) => a + g.tien_ck, 0);
    setPreview({
      title: def.title.toUpperCase(),
      html: `<!DOCTYPE html><html><head><meta charset="utf-8"><style>@page{size:A4;margin:10mm}body{font:12px 'Times New Roman',serif}table{border-collapse:collapse;width:100%}td,th{border:1px solid #444;padding:2px 4px}.r{text-align:right}h3{text-align:center;margin:4px}</style></head><body><b>${esc(site?.organizationRef.display || '')}</b><h3>BẢNG KÊ ${esc(def.title.toUpperCase())}</h3><div style="text-align:center"><i>Từ ngày ${from.split('-').reverse().join('/')} đến ngày ${to.split('-').reverse().join('/')}</i></div><table><tr>${COLS.map(([, c]) => `<th>${c}</th>`).join('')}</tr>${body}<tr><th colspan="6" class="r">TỔNG CỘNG</th><th class="r">${money(total)}</th></tr></table><table style="border:none;margin-top:14px"><tr>${['NGƯỜI LẬP BẢNG', 'KẾ TOÁN', 'NGƯỜI NHẬN'].map((x) => `<td style="border:none;text-align:center"><b>${x}</b><br/><i>(Ký, ghi rõ họ tên)</i></td>`).join('')}</tr></table></body></html>`,
    });
  };
  const excel = (): void =>
    downloadCsv(`chiet-khau-${loai}_${from}_${to}.csv`, toCsv(['Người hưởng', ...COLS.map(([, c]) => c), 'Đã xác nhận'], ds.map((r) => [r.nguoi, ...COLS.map(([k]) => String(r[k])), r.da_chot ? 'x' : ''])));

  return (
    <WsGroup
      title={def.title}
      right={
        <Group gap={4}>
          <span style={{ fontSize: 12 }}>Từ ngày</span>
          <input type="date" style={INP} value={from} onChange={(e) => setFrom(e.target.value)} />
          <span style={{ fontSize: 12 }}>Đến ngày</span>
          <input type="date" style={INP} value={to} onChange={(e) => setTo(e.target.value)} />
          <button type="button" style={BTN} disabled={busy} onClick={() => void load()}>{busy ? 'Đang lấy…' : 'Lấy dữ liệu'}</button>
          <button type="button" style={BTN} disabled={!chonRows.length} onClick={() => void xacNhan()}>Xác nhận chi</button>
          <button type="button" style={BTN} disabled={!chonRows.length} onClick={() => void boXacNhan()}>Bỏ xác nhận</button>
          <button type="button" style={BTN} disabled={!rows.length} onClick={print}>In bảng kê</button>
          <button type="button" style={BTN} disabled={!rows.length} onClick={excel}>Excel</button>
        </Group>
      }
    >
      {canhBao && <Text size="xs" c="red" mb={4}>{canhBao}</Text>}
      <Group align="flex-start" wrap="nowrap" gap={8}>
        <div style={{ width: 430 }}>
          <WsGrid
            height="calc(100dvh - 180px)"
            rows={tong as unknown as Record<string, unknown>[]}
            rowKey={(r) => String(r._key)}
            selectedKey={nguoi}
            onRowClick={(r) => setNguoi(nguoi === r._key ? undefined : String(r._key))}
            emptyText="Bấm Lấy dữ liệu"
            columns={[
              { field: 'nguoi', caption: def.label, width: 170 },
              { field: 'so_dong', caption: 'Số DV', width: 50, align: 'right' },
              { field: 'tien_ck', caption: 'Tiền CK', width: 85, align: 'right', render: (r) => money(Number(r.tien_ck)) },
              { field: 'chua_chot', caption: 'Chưa xác nhận', width: 90, align: 'right', render: (r) => money(Number(r.chua_chot)) },
            ]}
          />
        </div>
        <div style={{ flex: 1 }}>
          <Text size="xs" mb={2}>
            {ds.length} dòng · chọn {chonRows.length} ({money(chonRows.reduce((a, r) => a + r.tien_ck, 0))}₫){' '}
            <a href="#" onClick={(e) => { e.preventDefault(); setChon(new Set(ds.map((r) => r._key))); }}>chọn tất cả</a> ·{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); setChon(new Set(ds.filter((r) => !r.da_chot).map((r) => r._key))); }}>chọn chưa xác nhận</a> ·{' '}
            <a href="#" onClick={(e) => { e.preventDefault(); setChon(new Set()); }}>bỏ chọn</a>
          </Text>
          <WsGrid
            height="calc(100dvh - 200px)"
            rows={ds as unknown as Record<string, unknown>[]}
            rowKey={(r) => String(r._key)}
            emptyText="Không có dòng chiết khấu"
            columns={[
              { field: '_chon', caption: 'Chọn', width: 40, align: 'center', render: (r) => <input type="checkbox" checked={chon.has(String(r._key))} onChange={() => toggle(String(r._key))} /> },
              { field: 'ngay', caption: 'Ngày khám', width: 85, render: (r) => String(r.ngay).split('-').reverse().join('/') },
              { field: 'patient', caption: 'Tên bệnh nhân', width: 160 },
              { field: 'nguoi', caption: def.label, width: 150 },
              { field: 'ma_dv', caption: 'Mã DV', width: 80 },
              { field: 'ten_dv', caption: 'Dịch vụ', width: 200 },
              { field: 'sl', caption: 'SL', width: 35, align: 'right' },
              { field: 'thanh_tien', caption: 'T.Tiền', width: 85, align: 'right', render: (r) => money(Number(r.thanh_tien)) },
              { field: 'pct', caption: 'CK %', width: 45, align: 'right' },
              { field: 'tien_ck', caption: 'T.T CK', width: 80, align: 'right', render: (r) => money(Number(r.tien_ck)) },
              { field: 'da_chot', caption: 'Đã XN', width: 50, align: 'center', render: (r) => (r.da_chot ? '✔' : '') },
            ]}
          />
        </div>
      </Group>
      <PrintPreviewEditModal opened={!!preview} onClose={() => setPreview(undefined)} title={preview?.title || ''} html={preview?.html || ''} fileName={preview?.title} />
    </WsGroup>
  );
}
