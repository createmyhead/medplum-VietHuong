import { Alert, Box, Text, Tooltip } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import type { Claim, Encounter } from '@medplum/fhirtypes';
import { useMedplum } from '@medplum/react';
import { openPrintHtml } from '@viethuong/print-templates';
import {
  hoSoFromInput,
  validateQd130HoSo,
  type Qd130HoSo,
  type Qd130Issue,
  type Qd130Row,
} from '@viethuong/xml130';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import {
  buildAndStoreXml130,
  cancelSavedClaim,
  claimsByMaLk,
  claimStatusOf,
  listBhytEncountersBetween,
  loadBangKe,
  maLkFromEncounter,
  mucHuongForEncounter,
  toXmlInput,
  type BangKeBundle,
  type BhytClaimStatus,
} from '../lib/bhyt-claim';
import { computeBhytShare, type BhytShare } from '../lib/bhyt-share';
import { renderBv01Html } from '../lib/bv01-print';

/**
 * WinSoft frmConfirmReportBV01_GDBH_130 — BH | Kiểm Duyệt BV01 (hồ sơ BHYT trên HIS mới).
 *  Trái: danh sách lượt khám BHYT (chờ duyệt / đã lưu BV01 / đã gửi GĐ)
 *  Phải: thông tin người bệnh, 9 nhóm chi phí, tổng tiền (T.Tiền/BH · BHYT · BN cùng chi trả/tự trả),
 *        tab Dịch vụ · Thuốc · Thông tin khám bệnh · Kiểm tra
 *  Nút: Tiếp · F3 - Lưu · Hủy · In BV · Gửi GĐ   (F4 - Sửa dòng, In T.Thuốc, In CĐ: bước sau)
 * Hồ sơ WinSoft: xem ở "BV01 WinSoft (xem)" — kiểm duyệt vẫn làm trên WinSoft.
 */

type Phase = 'cho' | 'luu' | 'gui' | 'all';
type Item = { encounter: Encounter; maLk: string; claim?: Claim; status: BhytClaimStatus };
type Detail = { bundle: BangKeBundle; hoSo: Qd130HoSo; issues: Qd130Issue[]; share?: BhytShare };

const pad = (n: number): string => String(n).padStart(2, '0');
const iso = (d: Date): string => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const money = (v: unknown): string => (v == null || v === '' ? '' : Math.round(Number(v) || 0).toLocaleString('vi-VN'));
const STATUS_LABEL: Record<BhytClaimStatus, string> = {
  draft: 'Chờ duyệt',
  'validation-error': 'Lỗi kiểm tra',
  ready: 'Đã lưu BV01',
  submitted: 'Đã gửi GĐ',
  rejected: 'Bị từ chối',
};

/** 9 nhóm trên màn WinSoft ← MA_NHOM QĐ 130 */
const SUMMARY: { label: string; nhom: string[] }[] = [
  { label: '1. Khám bệnh', nhom: ['13'] },
  { label: '2. CĐHA', nhom: ['2', '3'] },
  { label: '3. Xét nghiệm', nhom: ['1'] },
  { label: '4. PT-TT', nhom: ['8', '18', '9'] },
  { label: '5. Thuốc - VT', nhom: ['4', '5', '6', '10', '11'] },
  { label: '6. Máu', nhom: ['7', '17'] },
  { label: '7. Vận chuyển', nhom: ['12'] },
  { label: '8. P- giường', nhom: ['14', '15', '16'] },
  { label: '9. Khác', nhom: [] },
];

const LIST_COLS: WsColumn<Record<string, unknown>>[] = [
  { field: 'maLk', caption: 'Mã LK', width: 120 },
  { field: 'hoTen', caption: 'Họ tên', width: 170 },
  { field: 'ngay', caption: 'Ngày khám', width: 82, align: 'center' },
  { field: 'trangThai', caption: 'Trạng thái', width: 90 },
];

const DV_COLS: WsColumn<Qd130Row>[] = [
  { field: 'STT', caption: 'STT', width: 40, align: 'right' },
  { field: 'MA_DICH_VU', caption: 'Mã DV', width: 90 },
  { field: 'TEN_DICH_VU', caption: 'Dịch vụ / VTYT', width: 230, render: (r) => String(r.TEN_DICH_VU || r.TEN_VAT_TU || '') },
  { field: 'MA_NHOM', caption: 'Nhóm', width: 45, align: 'center' },
  { field: 'DON_VI_TINH', caption: 'ĐVT', width: 50 },
  { field: 'SO_LUONG', caption: 'SL', width: 45, align: 'right' },
  { field: 'DON_GIA_BH', caption: 'Đơn giá BH', width: 85, align: 'right', render: (r) => money(r.DON_GIA_BH) },
  { field: 'TYLE_TT_DV', caption: 'TL DV', width: 50, align: 'right' },
  { field: 'THANH_TIEN_BV', caption: 'Thành tiền', width: 90, align: 'right', render: (r) => money(r.THANH_TIEN_BV) },
  { field: 'T_BHTT', caption: 'BHYT trả', width: 85, align: 'right', render: (r) => money(r.T_BHTT) },
  { field: 'T_BNCCT', caption: 'BN CCT', width: 75, align: 'right', render: (r) => money(r.T_BNCCT) },
  { field: 'T_BNTT', caption: 'BN tự trả', width: 75, align: 'right', render: (r) => money(r.T_BNTT) },
  { field: 'NGAY_YL', caption: 'Ngày YL', width: 100 },
  { field: 'MA_BAC_SI', caption: 'BS', width: 80 },
];

const THUOC_COLS: WsColumn<Qd130Row>[] = [
  { field: 'STT', caption: 'STT', width: 40, align: 'right' },
  { field: 'MA_THUOC', caption: 'Mã HC', width: 80 },
  { field: 'TEN_THUOC', caption: 'Thuốc', width: 200 },
  { field: 'HAM_LUONG', caption: 'Hàm lượng', width: 80 },
  { field: 'DUONG_DUNG', caption: 'Đ.Dùng', width: 55 },
  { field: 'SO_DANG_KY', caption: 'Số ĐK', width: 90 },
  { field: 'MA_NHOM', caption: 'Nhóm', width: 45, align: 'center' },
  { field: 'DON_VI_TINH', caption: 'ĐVT', width: 50 },
  { field: 'SO_LUONG', caption: 'SL', width: 45, align: 'right' },
  { field: 'DON_GIA', caption: 'Đơn giá', width: 75, align: 'right', render: (r) => money(r.DON_GIA) },
  { field: 'TYLE_TT_BH', caption: 'T.Lệ', width: 45, align: 'right' },
  { field: 'THANH_TIEN_BV', caption: 'Thành tiền', width: 85, align: 'right', render: (r) => money(r.THANH_TIEN_BV) },
  { field: 'T_BHTT', caption: 'BHYT trả', width: 80, align: 'right', render: (r) => money(r.T_BHTT) },
  { field: 'T_BNCCT', caption: 'BN CCT', width: 70, align: 'right', render: (r) => money(r.T_BNCCT) },
  { field: 'TT_THAU', caption: 'Mã thầu', width: 120 },
];

const BTN: React.CSSProperties = {
  height: 24,
  fontSize: 12,
  padding: '0 8px',
  cursor: 'pointer',
  background: 'linear-gradient(#fdfdfd,#e2e8f0)',
  border: '1px solid #a5acb5',
};

export function KiemDuyetBv01Page(): React.JSX.Element {
  const medplum = useMedplum();
  const navigate = useNavigate();
  const { site } = useActiveSite();
  const [from, setFrom] = useState(iso(new Date()));
  const [to, setTo] = useState(iso(new Date()));
  const [phase, setPhase] = useState<Phase>('cho');
  const [items, setItems] = useState<Item[]>([]);
  const [sel, setSel] = useState<Item>();
  const [detail, setDetail] = useState<Detail>();
  const [tab, setTab] = useState<'info' | 'dv' | 'thuoc' | 'check'>('dv');
  const [busy, setBusy] = useState<string>();

  const load = useCallback(async (): Promise<void> => {
    if (!site) return;
    setBusy('Đang tải...');
    try {
      const [encs, claims] = await Promise.all([listBhytEncountersBetween(medplum, site, from, to), claimsByMaLk(medplum, site)]);
      const list: Item[] = encs
        .filter((e) => e.status === 'finished' || e.status === 'in-progress')
        .map((e) => {
          const maLk = maLkFromEncounter(e);
          const claim = claims.get(maLk);
          return { encounter: e, maLk, claim, status: claim ? claimStatusOf(claim) : 'draft' };
        })
        .filter((i) =>
          phase === 'all' ? true : phase === 'cho' ? ['draft', 'validation-error', 'rejected'].includes(i.status) : phase === 'luu' ? i.status === 'ready' : i.status === 'submitted'
        );
      setItems(list);
      if (!list.some((i) => i.maLk === sel?.maLk)) {
        setSel(undefined);
        setDetail(undefined);
      }
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(undefined);
    }
  }, [medplum, site, from, to, phase, sel?.maLk]);

  useEffect(() => {
    void load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [site, phase]);

  const open = useCallback(
    async (it: Item): Promise<void> => {
      if (!site || !it.encounter.id) return;
      setSel(it);
      setDetail(undefined);
      setBusy('Đang mở hồ sơ...');
      try {
        const [bundle, mucCard] = await Promise.all([loadBangKe(medplum, it.encounter.id, site), mucHuongForEncounter(medplum, it.encounter)]);
        const hoSo = hoSoFromInput(toXmlInput(bundle, site));
        setDetail({
          bundle,
          hoSo,
          issues: validateQd130HoSo(hoSo),
          share: mucCard != null ? computeBhytShare(bundle.charges, mucCard) : undefined,
        });
      } catch (err) {
        showNotification({ color: 'red', message: (err as Error).message });
      } finally {
        setBusy(undefined);
      }
    },
    [medplum, site]
  );

  const save = useCallback(async (): Promise<void> => {
    if (!site || !detail || !sel) return;
    const errs = detail.issues.filter((i) => i.level === 'error');
    if (errs.length && !window.confirm(`Hồ sơ còn ${errs.length} lỗi (xem tab Kiểm tra). Vẫn lưu BV01?`)) return;
    setBusy('Đang lưu BV01...');
    try {
      await buildAndStoreXml130(medplum, detail.bundle, site, { forceErrors: true });
      showNotification({ color: 'teal', message: `Đã lưu BV01 ${sel.maLk}` });
      await load();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setBusy(undefined);
    }
  }, [medplum, site, detail, sel, load]);

  const cancel = async (): Promise<void> => {
    if (!site || !sel?.claim) return;
    if (!window.confirm(`Hủy lưu BV01 của ${sel.maLk}?`)) return;
    try {
      await cancelSavedClaim(medplum, sel.claim, site);
      showNotification({ color: 'teal', message: 'Đã hủy lưu BV01' });
      await load();
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const printBv = (): void => {
    if (!detail || !site) return;
    openPrintHtml(
      renderBv01Html({
        hoSo: detail.hoSo,
        cskcbName: site.organizationRef.display || '',
        soYTe: 'SỞ Y TẾ ĐỒNG NAI',
        khoa: 'Khám bệnh',
        phuThu: detail.share?.phuThu,
      })
    );
  };

  const next = (): void => {
    const i = items.findIndex((x) => x.maLk === sel?.maLk);
    const n = items[i + 1] || items[0];
    if (n) void open(n);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'F3') {
        e.preventDefault();
        void save();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [save]);

  const x1 = detail?.hoSo.tables.XML1?.[0];
  const allLines = useMemo(() => [...(detail?.hoSo.tables.XML3 || []), ...(detail?.hoSo.tables.XML2 || [])], [detail]);
  const known = new Set(SUMMARY.flatMap((g) => g.nhom));
  const groupSum = (g: (typeof SUMMARY)[number]): number =>
    allLines.filter((l) => (g.nhom.length ? g.nhom.includes(String(l.MA_NHOM)) : !known.has(String(l.MA_NHOM)))).reduce((a, l) => a + (Number(l.THANH_TIEN_BV) || 0), 0);
  const errCount = detail?.issues.filter((i) => i.level === 'error').length ?? 0;
  const st = sel?.status;

  const listRows = items.map((i) => ({
    maLk: i.maLk,
    hoTen: i.encounter.subject?.display || '',
    ngay: i.encounter.period?.start ? new Date(i.encounter.period.start).toLocaleDateString('vi-VN') : '',
    trangThai: STATUS_LABEL[i.status],
  }));

  return (
    <Box style={{ display: 'flex', gap: 4, minWidth: 1250, height: 'calc(100vh - 150px)', minHeight: 560 }}>
      <WsGroup title="Danh sách BN chờ duyệt BV01" style={{ width: 480, flex: 'none' }} bodyStyle={{ display: 'flex', flexDirection: 'column', gap: 4, padding: 4 }}>
        <div style={{ fontSize: 12, display: 'flex', gap: 6, alignItems: 'center', flexWrap: 'wrap' }}>
          Từ <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} /> đến <input type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          <button type="button" style={BTN} onClick={() => void load()}>
            Xem
          </button>
        </div>
        <div style={{ fontSize: 12, display: 'flex', gap: 10 }}>
          {(
            [
              ['cho', 'Chờ duyệt'],
              ['luu', 'Đã lưu BV01'],
              ['gui', 'Đã gửi GĐ'],
              ['all', 'Tất cả'],
            ] as [Phase, string][]
          ).map(([k, l]) => (
            <label key={k}>
              <input type="radio" checked={phase === k} onChange={() => setPhase(k)} /> {l}
            </label>
          ))}
        </div>
        <Box style={{ flex: 1, minHeight: 0 }}>
          <WsGrid
            columns={LIST_COLS}
            rows={listRows}
            height="100%"
            rowKey={(r) => String(r.maLk)}
            selectedKey={sel?.maLk}
            onRowClick={(r) => {
              const it = items.find((i) => i.maLk === r.maLk);
              if (it) void open(it);
            }}
            emptyText={busy || 'Không có hồ sơ'}
          />
        </Box>
        <Text size="xs" c="dimmed">
          {items.length} hồ sơ · lượt khám BHYT trên HIS mới.{' '}
          <span style={{ color: '#15428b', cursor: 'pointer' }} onClick={() => navigate('/giam-dinh/winsoft')}>
            BV01 WinSoft (xem) →
          </span>
        </Text>
      </WsGroup>

      <WsGroup
        title={x1 ? `${String(x1.HO_TEN ?? '').toUpperCase()} · ${sel?.maLk} · ${st ? STATUS_LABEL[st] : ''}` : 'Thông tin bảng kê'}
        style={{ flex: 1, minWidth: 0 }}
        bodyStyle={{ display: 'flex', flexDirection: 'column', padding: 0 }}
      >
        {!detail ? (
          <Text c="dimmed" p="md">
            {busy || 'Chọn một hồ sơ bên trái.'}
          </Text>
        ) : (
          <>
            <div style={{ position: 'relative', height: 108, fontSize: 12, borderBottom: '1px solid #9db4d6' }}>
              {SUMMARY.map((g, i) => (
                <div key={g.label} style={{ position: 'absolute', left: 8 + Math.floor(i / 3) * 165, top: 5 + (i % 3) * 19 }}>
                  {g.label}: <b>{money(groupSum(g))}</b>
                </div>
              ))}
              <div style={{ position: 'absolute', left: 510, top: 5, lineHeight: '19px' }}>
                T.Tiền / BH: <b>{money(x1?.T_TONGCHI_BV)}</b> / <b>{money(x1?.T_TONGCHI_BH)}</b>
                <br />
                BHYT ({detail.share?.mucHuong ?? '?'}%): <b>{money(x1?.T_BHTT)}</b>
                <br />
                BN cùng chi trả / tự trả: <b>{money(x1?.T_BNCCT)}</b> / <b>{money(x1?.T_BNTT)}</b>
                {detail.share?.phuThu ? ` · phụ thu ${money(detail.share.phuThu)}` : ''}
              </div>
              <div style={{ position: 'absolute', left: 8, top: 78, display: 'flex', gap: 2 }}>
                <button type="button" style={BTN} onClick={next}>
                  Tiếp
                </button>
                <button type="button" style={BTN} onClick={() => void save()} disabled={!!busy || st === 'submitted'}>
                  F3 - Lưu
                </button>
                <Tooltip label="Sửa từng dòng chi phí: làm ở bước sau (hiện sửa tại màn khám / chỉ định)">
                  <button type="button" style={{ ...BTN, color: '#888' }} disabled>
                    F4 - Sửa
                  </button>
                </Tooltip>
                <button type="button" style={BTN} onClick={() => void cancel()} disabled={st !== 'ready'}>
                  Hủy
                </button>
                <Tooltip label="In toa / phiếu chỉ định: dùng nút in ở màn khám">
                  <button type="button" style={{ ...BTN, color: '#888' }} disabled>
                    In T.Thuốc
                  </button>
                </Tooltip>
                <Tooltip label="In toa / phiếu chỉ định: dùng nút in ở màn khám">
                  <button type="button" style={{ ...BTN, color: '#888' }} disabled>
                    In CĐ
                  </button>
                </Tooltip>
                <button type="button" style={BTN} onClick={printBv}>
                  In BV
                </button>
                <button type="button" style={BTN} onClick={() => navigate(`/giam-dinh/xuat-xml?malk=${encodeURIComponent(sel?.maLk || '')}`)} disabled={st !== 'ready'}>
                  Gửi GĐ
                </button>
                {errCount ? (
                  <Text size="xs" c="red" ml={8} style={{ alignSelf: 'center', cursor: 'pointer' }} onClick={() => setTab('check')}>
                    {errCount} lỗi XML 130
                  </Text>
                ) : null}
              </div>
            </div>
            <Box style={{ display: 'flex', background: '#dbe6f5', borderBottom: '1px solid #9db4d6' }}>
              {(
                [
                  ['info', 'Thông tin khám bệnh'],
                  ['dv', `Dịch vụ (${detail.hoSo.tables.XML3?.length || 0})`],
                  ['thuoc', `Thuốc (${detail.hoSo.tables.XML2?.length || 0})`],
                  ['check', `Kiểm tra (${detail.issues.length})`],
                ] as [typeof tab, string][]
              ).map(([k, l]) => (
                <div
                  key={k}
                  onClick={() => setTab(k)}
                  style={{
                    padding: '3px 10px',
                    fontSize: 12,
                    cursor: 'pointer',
                    fontWeight: tab === k ? 700 : 400,
                    color: k === 'check' && errCount ? '#c00' : tab === k ? 'navy' : undefined,
                    background: tab === k ? '#fff' : undefined,
                    borderRight: '1px solid #9db4d6',
                  }}
                >
                  {l}
                </div>
              ))}
            </Box>
            <Box style={{ flex: 1, minHeight: 0, padding: 2, overflow: 'auto' }}>
              {tab === 'dv' ? (
                <WsGrid columns={DV_COLS} rows={detail.hoSo.tables.XML3 || []} height="100%" />
              ) : tab === 'thuoc' ? (
                <WsGrid columns={THUOC_COLS} rows={detail.hoSo.tables.XML2 || []} height="100%" />
              ) : tab === 'check' ? (
                detail.issues.length ? (
                  <WsGrid
                    columns={[
                      { field: 'level', caption: 'Mức', width: 70, render: (r) => (r.level === 'error' ? <b style={{ color: '#c00' }}>LỖI</b> : 'cảnh báo') },
                      { field: 'table', caption: 'Bảng', width: 60 },
                      { field: 'row', caption: 'Dòng', width: 50, align: 'right' },
                      { field: 'field', caption: 'Trường', width: 140 },
                      { field: 'message', caption: 'Nội dung', width: 520 },
                    ]}
                    rows={detail.issues as unknown as Record<string, unknown>[]}
                    height="100%"
                  />
                ) : (
                  <Alert color="teal" m={6}>
                    Hồ sơ hợp lệ theo QĐ 130.
                  </Alert>
                )
              ) : (
                <div style={{ fontSize: 12, padding: 8, lineHeight: '20px' }}>
                  <div>
                    Mã thẻ: <b>{String(x1?.MA_THE_BHYT ?? '')}</b> · Hạn {String(x1?.GT_THE_TU ?? '')}–{String(x1?.GT_THE_DEN ?? '')} · Nơi ĐKBĐ {String(x1?.MA_DKBD ?? '')} · Mức hưởng thẻ{' '}
                    {detail.share?.mucHuongCard ?? '?'}%
                  </div>
                  <div>
                    Ngày vào {String(x1?.NGAY_VAO ?? '')} · ra {String(x1?.NGAY_RA ?? '')} · Loại KCB {String(x1?.MA_LOAI_KCB ?? '')} · Đối tượng {String(x1?.MA_DOITUONG_KCB ?? '')}
                  </div>
                  <div>
                    Chẩn đoán: <b>{String(x1?.MA_BENH_CHINH ?? '')}</b> {String(x1?.CHAN_DOAN_RV ?? '')} · Bệnh kèm: {String(x1?.MA_BENH_KT ?? '')}
                  </div>
                  <div>KQ điều trị: {String(x1?.KET_QUA_DTRI ?? '')} · Loại ra viện: {String(x1?.MA_LOAI_RV ?? '')}</div>
                  <div>
                    Quỹ BHYT: {money(x1?.T_BHTT)} · Tổng chi BV: {money(x1?.T_TONGCHI_BV)} · Thuốc: {money(x1?.T_THUOC)} · VTYT: {money(x1?.T_VTYT)}
                  </div>
                </div>
              )}
            </Box>
          </>
        )}
      </WsGroup>
    </Box>
  );
}
