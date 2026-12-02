import { Alert, Box, Text } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { downloadCsv, openPrintHtml, toCsv } from '@viethuong/print-templates';
import React, { useMemo, useState } from 'react';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { caption, fmtCell, renderReportHtml, reportCsvRows, reportTotals, type ReportRow } from '../lib/bhyt-report';
import { legacyBhytReport, type LegacyBhytReportMau } from '../lib/legacy-api';
import { getLegacyConnForRequest } from '../lib/legacy-session';

/**
 * WinSoft frmBC_BHYT_19_20_21_79_80_TE — Báo cáo BHYT mẫu 19, 20, 21, 79a, 80a.
 * Số liệu lấy đúng SP WinSoft dùng (pro_BM19, pro_BM20_3360, pro_BM21_3360, pro_BM_79a…, pro_BM_80a) trên CSDL
 * WinSoft của cơ sở (bản sao dev hoặc server, chỉ đọc). Kỳ: theo ngày ra viện hoặc theo tháng quyết toán.
 */
const MAU: { value: LegacyBhytReportMau; label: string; qt: boolean; ngay: boolean }[] = [
  { value: '19', label: 'Mẫu 19 — VTYT', qt: true, ngay: true },
  { value: '20', label: 'Mẫu 20 — Thuốc', qt: true, ngay: true },
  { value: '21', label: 'Mẫu 21 — DVKT', qt: true, ngay: true },
  { value: '79a', label: 'Mẫu 79a — chi tiết (theo ngày)', qt: false, ngay: true },
  { value: '79a-qt', label: 'Mẫu 79a — chi tiết (tháng QT)', qt: true, ngay: false },
  { value: '79a-th', label: 'Mẫu 79a — tổng hợp', qt: true, ngay: true },
  { value: '79a-tt102', label: 'Mẫu 79a CT — TT 102/2018', qt: true, ngay: true },
  { value: '80a', label: 'Mẫu 80a — nội trú', qt: false, ngay: true },
];

const pad = (n: number): string => String(n).padStart(2, '0');
const iso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const BTN: React.CSSProperties = {
  height: 26,
  fontSize: 12,
  padding: '0 10px',
  cursor: 'pointer',
  background: 'linear-gradient(#fdfdfd,#e2e8f0)',
  border: '1px solid #a5acb5',
};

export function BhytReportPage(): React.JSX.Element {
  const { site } = useActiveSite();
  const now = new Date();
  const [mau, setMau] = useState<LegacyBhytReportMau>('79a-th');
  const [kind, setKind] = useState<'ngay' | 'qt'>('ngay');
  const [from, setFrom] = useState(iso(new Date(now.getFullYear(), now.getMonth(), 1)));
  const [to, setTo] = useState(iso(now));
  const [thang, setThang] = useState(now.getMonth() + 1);
  const [nam, setNam] = useState(now.getFullYear());
  const [round, setRound] = useState(0);
  const [busy, setBusy] = useState(false);
  const [res, setRes] = useState<{ title: string; sp: string; columns: string[]; rows: ReportRow[]; ky: string }>();
  const [err, setErr] = useState<string>();

  const def = MAU.find((m) => m.value === mau) ?? MAU[0];
  const effKind = !def.qt ? 'ngay' : !def.ngay ? 'qt' : kind;
  const ky =
    effKind === 'qt'
      ? `Tháng quyết toán ${pad(thang)}/${nam}`
      : `Từ ngày ${from.split('-').reverse().join('/')} đến ngày ${to.split('-').reverse().join('/')} (theo ngày ra viện)`;

  const view = async (): Promise<void> => {
    if (!site) return;
    setBusy(true);
    setErr(undefined);
    try {
      const r = await legacyBhytReport({
        ...getLegacyConnForRequest(site.cskcbCode),
        cskcbCode: site.cskcbCode,
        mau,
        kind: effKind,
        from,
        to,
        thangQt: thang,
        namQt: nam,
        round,
      });
      if (!r.ok) throw new Error(r.error || 'Không chạy được báo cáo');
      setRes({ title: r.title || mau, sp: r.sp || '', columns: r.columns || [], rows: r.rows || [], ky });
    } catch (e) {
      setRes(undefined);
      setErr((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const totals = useMemo(() => (res ? reportTotals(res.columns, res.rows) : {}), [res]);
  const cols: WsColumn<ReportRow>[] = useMemo(
    () =>
      (res?.columns || []).map((c) => {
        const numeric = res?.rows.some((r) => typeof r[c] === 'number');
        return {
          field: c,
          caption: caption(c),
          width: Math.min(260, Math.max(60, caption(c).length * 8 + 16)),
          align: numeric ? 'right' : undefined,
          render: (r: ReportRow) => fmtCell(r[c]),
        } as WsColumn<ReportRow>;
      }),
    [res]
  );
  const rowsWithTotal = useMemo((): ReportRow[] => {
    if (!res) return [];
    if (!Object.keys(totals).length || !res.columns.length) return res.rows;
    return [...res.rows, { [res.columns[0]]: 'Tổng cộng', ...totals, __total: true }];
  }, [res, totals]);

  const print = (): void => {
    if (!res || !site) return;
    try {
      openPrintHtml(
        renderReportHtml({
          title: res.title,
          cskcbName: site.organizationRef.display || '',
          maCskcb: site.cskcbCode,
          ky: res.ky,
          columns: res.columns,
          rows: res.rows,
        })
      );
    } catch (e) {
      showNotification({ color: 'red', message: (e as Error).message });
    }
  };

  const exportCsv = (): void => {
    if (!res) return;
    downloadCsv(`BHYT_${mau}_${site?.cskcbCode || ''}_${effKind === 'qt' ? `${nam}${pad(thang)}` : `${from}_${to}`}.csv`, toCsv(res.columns.map(caption), reportCsvRows(res.columns, res.rows)));
  };

  return (
    <Box style={{ display: 'flex', flexDirection: 'column', gap: 4, height: 'calc(100dvh - var(--app-shell-header-offset, 0px) - 40px)', minHeight: 520, minWidth: 1000 }}>
      <WsGroup title="Chọn thời gian xem báo cáo" bodyStyle={{ padding: 6 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 14, alignItems: 'center', fontSize: 12 }}>
          <label>
            Mẫu{' '}
            <select value={mau} onChange={(e) => setMau(e.target.value as LegacyBhytReportMau)} style={{ fontSize: 12, height: 24 }}>
              {MAU.map((m) => (
                <option key={m.value} value={m.value}>
                  {m.label}
                </option>
              ))}
            </select>
          </label>
          <label style={{ opacity: def.ngay ? 1 : 0.5 }}>
            <input type="radio" disabled={!def.ngay} checked={effKind === 'ngay'} onChange={() => setKind('ngay')} /> Theo ngày ra viện
          </label>
          <span style={{ opacity: effKind === 'ngay' ? 1 : 0.5 }}>
            Từ <input type="date" value={from} disabled={effKind !== 'ngay'} onChange={(e) => setFrom(e.target.value)} /> đến{' '}
            <input type="date" value={to} disabled={effKind !== 'ngay'} onChange={(e) => setTo(e.target.value)} />
          </span>
          <label style={{ opacity: def.qt ? 1 : 0.5 }}>
            <input type="radio" disabled={!def.qt} checked={effKind === 'qt'} onChange={() => setKind('qt')} /> Theo tháng quyết toán
          </label>
          <span style={{ opacity: effKind === 'qt' ? 1 : 0.5 }}>
            Tháng QT{' '}
            <select value={thang} disabled={effKind !== 'qt'} onChange={(e) => setThang(Number(e.target.value))}>
              {Array.from({ length: 12 }, (_, i) => (
                <option key={i + 1} value={i + 1}>
                  {i + 1}
                </option>
              ))}
            </select>{' '}
            Năm QT <input type="number" value={nam} disabled={effKind !== 'qt'} onChange={(e) => setNam(Number(e.target.value))} style={{ width: 64 }} />
          </span>
          <span>
            Làm tròn{' '}
            <select value={round} onChange={(e) => setRound(Number(e.target.value))}>
              {[0, 1, 2, 3].map((n) => (
                <option key={n} value={n}>
                  {n}
                </option>
              ))}
            </select>{' '}
            số thập phân
          </span>
          <button type="button" style={BTN} onClick={() => void view()} disabled={busy}>
            {busy ? 'Đang chạy...' : 'Xem BC'}
          </button>
          <button type="button" style={BTN} onClick={print} disabled={!res?.rows.length}>
            In
          </button>
          <button type="button" style={BTN} onClick={exportCsv} disabled={!res?.rows.length}>
            Xuất Excel (CSV)
          </button>
        </div>
      </WsGroup>
      <WsGroup
        title={res ? `${res.title} · ${res.ky} · ${res.rows.length} dòng` : 'Kết quả - Báo cáo'}
        style={{ flex: 1, minHeight: 0 }}
        bodyStyle={{ display: 'flex', flexDirection: 'column', padding: 2 }}
      >
        {err ? (
          <Alert color="red" m={6}>
            {err}
          </Alert>
        ) : null}
        <Box style={{ flex: 1, minHeight: 0 }}>
          <WsGrid columns={cols} rows={rowsWithTotal} height="100%" emptyText={busy ? 'Đang chạy báo cáo trên CSDL WinSoft...' : 'Chọn mẫu, kỳ báo cáo rồi bấm "Xem BC"'} />
        </Box>
        <Text size="xs" c="dimmed" p={4}>
          Số liệu từ CSDL WinSoft của cơ sở (chỉ đọc){res?.sp ? ` · ${res.sp}` : ''}. Mẫu 19, 20, 21, 79a chỉ tính hồ sơ BV01 đã gửi giám định (SendFile ≠ 0) — giống WinSoft.
        </Text>
      </WsGroup>
    </Box>
  );
}
