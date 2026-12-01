import {
  Alert,
  Badge,
  Box,
  Button,
  Checkbox,
  Group,
  Modal,
  NumberInput,
  Progress,
  Select,
  SimpleGrid,
  Stack,
  Switch,
  Text,
  TextInput,
} from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum } from '@medplum/react';
import { RATE_BHYT_CATALOG } from '@viethuong/bhyt-calc';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WsGrid, WsGroup, type WsColumn } from '../components/winsoft-ui';
import { useActiveSite } from '../hooks/useActiveSite';
import { useStaffRole } from '../hooks/useStaffRole';
import {
  clearDmdcCache,
  dmdcFromWinsoft,
  DMDC_DOITUONG_KCB_SYSTEM,
  DMDC_FORM_CHECKCARD_SYSTEM,
  DMDC_LOAI_KCB_SYSTEM,
  saveDmdc,
} from '../lib/bhyt-dmdc';
import {
  catalogItemProblems,
  fetchWinsoftCatalog,
  loadCatalog,
  MA_NHOM_QD130,
  saveCatalogItems,
  type BhytCatalogItem,
  type BhytCatalogKind,
} from '../lib/bhyt-catalog';
import { legacyCatalog } from '../lib/legacy-api';

/**
 * Danh mục BHYT của cơ sở — WinSoft:
 *   frmVP_DMDichVuBHYT (DV kỹ thuật, công khám) · frmDuoc_DMThuoc_VTTH_BHYT (thuốc, VTYT thầu BHYT)
 *   frmVP_DMNhomBHYT (nhóm chi phí) · frmHis_TiLeBHYT (tỷ lệ thẻ) · frmHis_DMDungTuyen · frmHis_DMQuyenLoi
 *   frmHis_KCBBD · frmHis_ChiPhiBHYTTra
 * Dữ liệu DV / thuốc lưu trên HIS mới (nhập từ WinSoft của đúng cơ sở, sửa được). Tham chiếu khác xem từ WinSoft.
 */

type Tab = 'dv' | 'thuoc' | 'nhom' | 'tyle' | 'dungtuyen' | 'doituongkcb' | 'quyenloi' | 'kcbbd' | 'chiphi';

const TABS: { key: Tab; label: string }[] = [
  { key: 'dv', label: 'DV kỹ thuật / Khám BHYT' },
  { key: 'thuoc', label: 'Thuốc - VTYT thầu BHYT' },
  { key: 'nhom', label: 'Nhóm chi phí BHYT' },
  { key: 'tyle', label: 'Tỷ lệ thẻ BHYT' },
  { key: 'dungtuyen', label: 'Đúng tuyến' },
  { key: 'doituongkcb', label: 'Đối tượng KCB (DMDC)' },
  { key: 'quyenloi', label: 'Quyền lợi' },
  { key: 'kcbbd', label: 'Nơi ĐK KCB BĐ' },
  { key: 'chiphi', label: 'Mức chi phí BHYT trả' },
];

type ItemRow = BhytCatalogItem & { problems: string } & Record<string, unknown>;

const money = (v: unknown): string => (v == null || v === '' ? '' : Number(v).toLocaleString('vi-VN'));
const KIND_LABEL: Record<BhytCatalogKind, string> = { kham: 'Khám', dvkt: 'DVKT', thuoc: 'Thuốc', vtyt: 'VTYT' };

const DV_COLS: WsColumn<ItemRow>[] = [
  { field: 'active', caption: 'Dùng', width: 42, align: 'center', render: (r) => (r.active ? '✓' : '') },
  { field: 'code', caption: 'Mã DV', width: 100 },
  { field: 'name', caption: 'Tên dịch vụ', width: 260 },
  { field: 'kind', caption: 'Loại', width: 55, render: (r) => KIND_LABEL[r.kind] },
  { field: 'maBhyt', caption: 'Mã tương đương', width: 120 },
  { field: 'tenBhyt', caption: 'Tên theo BHYT', width: 240 },
  { field: 'maNhom', caption: 'Mã nhóm', width: 60, align: 'center' },
  { field: 'groupName', caption: 'Nhóm dịch vụ', width: 140 },
  { field: 'unit', caption: 'ĐVT', width: 60 },
  { field: 'priceBhyt', caption: 'Giá BHYT', width: 90, align: 'right', render: (r) => money(r.priceBhyt) },
  { field: 'priceVp', caption: 'Giá viện phí', width: 90, align: 'right', render: (r) => money(r.priceVp) },
  { field: 'tyLeTt', caption: 'TL TT DV %', width: 70, align: 'right' },
  { field: 'nonBhyt', caption: 'Ngoài BHYT', width: 70, align: 'center', render: (r) => (r.nonBhyt ? '✓' : '') },
  { field: 'problems', caption: 'Thiếu cho XML 130', width: 260, render: (r) => <span style={{ color: '#c00' }}>{r.problems}</span> },
];

const THUOC_COLS: WsColumn<ItemRow>[] = [
  { field: 'active', caption: 'Dùng', width: 42, align: 'center', render: (r) => (r.active ? '✓' : '') },
  { field: 'code', caption: 'Mã hàng hóa', width: 100 },
  { field: 'name', caption: 'Tên thuốc - VTYT', width: 230 },
  { field: 'kind', caption: 'Loại', width: 55, render: (r) => KIND_LABEL[r.kind] },
  { field: 'maBhyt', caption: 'Mã BHYT (HC / VT)', width: 120 },
  { field: 'tenBhyt', caption: 'Tên thuốc _AX', width: 200 },
  { field: 'hoatChat', caption: 'Hoạt chất _AX', width: 160 },
  { field: 'hamLuong', caption: 'Hàm lượng _AX', width: 110 },
  { field: 'duongDung', caption: 'Mã đường dùng _AX', width: 90 },
  { field: 'dangBaoChe', caption: 'Dạng bào chế', width: 100 },
  { field: 'soDangKy', caption: 'Số đăng ký', width: 110 },
  { field: 'ttThau', caption: 'TT Thầu 4210', width: 130 },
  { field: 'maNhom', caption: 'Mã nhóm', width: 60, align: 'center' },
  { field: 'unit', caption: 'ĐVT', width: 60 },
  { field: 'priceBhyt', caption: 'Giá BHYT thầu', width: 90, align: 'right', render: (r) => money(r.priceBhyt) },
  { field: 'priceVp', caption: 'Giá bán', width: 90, align: 'right', render: (r) => money(r.priceVp) },
  { field: 'tyLeTt', caption: '% hưởng BHYT', width: 80, align: 'right' },
  { field: 'hangSx', caption: 'Hãng SX', width: 120 },
  { field: 'nuocSx', caption: 'Nước SX', width: 90 },
  { field: 'problems', caption: 'Thiếu cho XML 130', width: 260, render: (r) => <span style={{ color: '#c00' }}>{r.problems}</span> },
];

type RefTab = 'dungtuyen' | 'doituongkcb' | 'quyenloi' | 'kcbbd' | 'chiphi';
const REF_KEY: Record<RefTab, string> = {
  dungtuyen: 'dungTuyen',
  doituongkcb: 'doiTuongKcb',
  quyenloi: 'quyenLoi',
  kcbbd: 'kcbbd',
  chiphi: 'chiPhiBhytTra',
};
const REF_COLS: Record<RefTab, WsColumn<Record<string, unknown>>[]> = {
  doituongkcb: [
    { field: 'Ma', caption: 'Mã', width: 60 },
    { field: 'Ma_Cha', caption: 'Nhóm', width: 50, align: 'center' },
    { field: 'DienGiai', caption: 'Diễn giải (MA_DOITUONG_KCB)', width: 700 },
  ],
  dungtuyen: [
    { field: 'RowID', caption: 'ID', width: 50 },
    { field: 'Content', caption: 'Tên - nội dung diễn giải', width: 420 },
    { field: 'RateTrue', caption: 'Đúng Tuyến', width: 90, align: 'center' },
    { field: 'Note', caption: 'Ghi chú', width: 260 },
    { field: 'Hide', caption: 'Hide', width: 50, align: 'center' },
  ],
  quyenloi: [
    { field: 'RowID', caption: 'ID', width: 50 },
    { field: 'BenefitName', caption: 'Tên - nội dung diễn giải', width: 420 },
    { field: 'Rate', caption: '% BH T.Toán', width: 90, align: 'right' },
    { field: 'Rate_SYT', caption: '% Quyền lợi', width: 90, align: 'right' },
    { field: 'Note', caption: 'Ghi chú', width: 260 },
  ],
  kcbbd: [
    { field: 'ProvincialIDBHYT', caption: 'Mã Tỉnh', width: 70 },
    { field: 'KCBBDCode', caption: 'Mã KCB', width: 80 },
    { field: 'KCBBDName', caption: 'Tên KCB', width: 320 },
    { field: 'TT', caption: 'Thông tuyến', width: 80, align: 'center' },
    { field: 'Hospital_Route', caption: 'Tuyến BV', width: 80 },
    { field: 'Hospital_Rank', caption: 'Hạng BV', width: 70 },
    { field: 'Hospital_Address', caption: 'Địa chỉ', width: 300 },
    { field: 'CV', caption: 'C.Tuyến', width: 60 },
    { field: 'Note', caption: 'Ghi chú', width: 160 },
  ],
  chiphi: [
    { field: 'RowID', caption: 'ID', width: 50 },
    { field: 'BHYTUnderPrice', caption: 'Mức bắt đầu chi trả', width: 160, align: 'right', render: (r) => money(r.BHYTUnderPrice) },
    { field: 'BHYTOnPrice', caption: 'Mức cao nhất', width: 160, align: 'right', render: (r) => money(r.BHYTOnPrice) },
  ],
};

const EMPTY: BhytCatalogItem = { code: '', name: '', kind: 'dvkt', active: true, tyLeTt: 100, source: 'manual' };

export function DanhMucBhytPage(): React.JSX.Element {
  const medplum = useMedplum();
  const { site } = useActiveSite();
  const { role } = useStaffRole();
  const canEdit = role === 'quan-tri-he-thong' || role === 'quan-tri-coso';
  const [tab, setTab] = useState<Tab>('dv');
  const [items, setItems] = useState<BhytCatalogItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [q, setQ] = useState('');
  const [onlyProblems, setOnlyProblems] = useState(false);
  const [ref, setRef] = useState<Record<string, Record<string, unknown>[]>>();
  const [refErr, setRefErr] = useState<string>();
  const [edit, setEdit] = useState<BhytCatalogItem | null>(null);
  const [isNew, setIsNew] = useState(false);
  const [importPreview, setImportPreview] = useState<BhytCatalogItem[] | null>(null);
  const [progress, setProgress] = useState<{ done: number; total: number } | null>(null);

  const reload = useCallback(
    async (force = true) => {
      if (!site) return;
      setLoading(true);
      try {
        setItems(await loadCatalog(medplum, site, force));
      } catch (err) {
        showNotification({ color: 'red', message: (err as Error).message });
      } finally {
        setLoading(false);
      }
    },
    [medplum, site]
  );

  useEffect(() => {
    void reload(false);
  }, [reload]);

  useEffect(() => {
    if (!(tab in REF_KEY) || ref || !site?.cskcbCode) return;
    legacyCatalog('bhyt-ref', site.cskcbCode)
      .then((r) => {
        if (!r.ok) throw new Error(r.error || 'Không đọc được WinSoft');
        setRef(r as unknown as Record<string, Record<string, unknown>[]>);
      })
      .catch((e: Error) => setRefErr(e.message));
  }, [tab, ref, site?.cskcbCode]);

  const saveDmdcToHis = async (): Promise<void> => {
    const r = ref as Record<string, Record<string, unknown>[]> | undefined;
    const dt = dmdcFromWinsoft(r?.doiTuongKcb);
    if (!dt.length) {
      showNotification({ color: 'red', message: 'WinSoft không có bảng DMDC_DOITUONG_KCB (hoặc rỗng)' });
      return;
    }
    try {
      await saveDmdc(medplum, DMDC_DOITUONG_KCB_SYSTEM, dt);
      await saveDmdc(medplum, DMDC_LOAI_KCB_SYSTEM, dmdcFromWinsoft(r?.loaiKcb));
      await saveDmdc(medplum, DMDC_FORM_CHECKCARD_SYSTEM, dmdcFromWinsoft(r?.hinhThucKtThe, 'Content'));
      clearDmdcCache();
      showNotification({ color: 'teal', message: `Đã lưu ${dt.length} mã đối tượng KCB vào HIS` });
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const rows = useMemo((): ItemRow[] => {
    const kinds: BhytCatalogKind[] = tab === 'dv' ? ['kham', 'dvkt'] : ['thuoc', 'vtyt'];
    const term = q.trim().toLowerCase();
    return items
      .filter((i) => kinds.includes(i.kind))
      .map((i) => ({ ...i, problems: catalogItemProblems(i).join('; ') }) as ItemRow)
      .filter((i) => !onlyProblems || i.problems)
      .filter(
        (i) =>
          !term ||
          [i.code, i.name, i.maBhyt, i.tenBhyt, i.hoatChat, i.soDangKy].some((x) => String(x || '').toLowerCase().includes(term))
      );
  }, [items, tab, q, onlyProblems]);

  const stats = useMemo(() => {
    const p = items.filter((i) => catalogItemProblems(i).length).length;
    return { dv: items.filter((i) => i.kind === 'kham' || i.kind === 'dvkt').length, thuoc: items.filter((i) => i.kind === 'thuoc' || i.kind === 'vtyt').length, p };
  }, [items]);

  const startImport = async (): Promise<void> => {
    if (!site?.cskcbCode) return;
    setLoading(true);
    try {
      setImportPreview(await fetchWinsoftCatalog(site.cskcbCode));
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setLoading(false);
    }
  };

  const doImport = async (): Promise<void> => {
    if (!site || !importPreview) return;
    // Giữ mục nhập tay đã có (không ghi đè mục source=manual cùng mã)
    const manual = new Set(items.filter((i) => i.source === 'manual').map((i) => i.code));
    const list = importPreview.filter((i) => !manual.has(i.code));
    setProgress({ done: 0, total: list.length });
    try {
      const r = await saveCatalogItems(medplum, site, list, (done, total) => setProgress({ done, total }));
      showNotification({
        color: r.fail ? 'orange' : 'teal',
        message: `Đã nhập ${r.ok} mục${r.fail ? `, lỗi ${r.fail}: ${r.errors.slice(0, 3).join(' · ')}` : ''}`,
      });
      setImportPreview(null);
      await reload(true);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    } finally {
      setProgress(null);
    }
  };

  const saveEdit = async (): Promise<void> => {
    if (!site || !edit) return;
    if (!edit.code.trim() || !edit.name.trim()) {
      showNotification({ color: 'orange', message: 'Nhập mã và tên' });
      return;
    }
    if (isNew && items.some((i) => i.code === edit.code.trim())) {
      showNotification({ color: 'orange', message: 'Mã đã tồn tại' });
      return;
    }
    try {
      const r = await saveCatalogItems(medplum, site, [{ ...edit, code: edit.code.trim(), name: edit.name.trim(), source: isNew ? 'manual' : edit.source }]);
      if (r.fail) throw new Error(r.errors.join('; '));
      setEdit(null);
      await reload(true);
    } catch (err) {
      showNotification({ color: 'red', message: (err as Error).message });
    }
  };

  const set = <K extends keyof BhytCatalogItem>(k: K, v: BhytCatalogItem[K]): void => setEdit((e) => (e ? { ...e, [k]: v } : e));
  const isRef = tab in REF_KEY;

  return (
    <Box style={{ minWidth: 1100 }}>
      <WsGroup
        title={`Danh mục BHYT · cơ sở ${site?.cskcbCode ?? ''}`}
        right={
          <Text size="xs" c="dimmed">
            {stats.dv} DV · {stats.thuoc} thuốc/VTYT · {stats.p ? `${stats.p} mục thiếu thông tin XML 130` : 'đủ thông tin'}
          </Text>
        }
        bodyStyle={{ padding: 0, display: 'flex', flexDirection: 'column', height: 'calc(100dvh - var(--app-shell-header-offset, 0px) - 64px)', minHeight: 520 }}
      >
        <Box style={{ display: 'flex', flexWrap: 'wrap', background: '#dbe6f5', borderBottom: '1px solid #9db4d6' }}>
          {TABS.map((t) => (
            <div
              key={t.key}
              onClick={() => setTab(t.key)}
              style={{
                padding: '3px 10px',
                fontSize: 12,
                cursor: 'pointer',
                fontWeight: tab === t.key ? 700 : 400,
                color: tab === t.key ? 'navy' : undefined,
                background: tab === t.key ? '#fff' : undefined,
                borderRight: '1px solid #9db4d6',
              }}
            >
              {t.label}
            </div>
          ))}
        </Box>

        {tab === 'dv' || tab === 'thuoc' ? (
          <Group gap="xs" p={6} wrap="nowrap">
            <TextInput size="xs" placeholder="Tìm mã, tên, mã BHYT, hoạt chất, số ĐK…" value={q} onChange={(e) => setQ(e.currentTarget.value)} w={320} />
            <Checkbox size="xs" label="Chỉ mục thiếu thông tin XML 130" checked={onlyProblems} onChange={(e) => setOnlyProblems(e.currentTarget.checked)} />
            <Box style={{ flex: 1 }} />
            <Button size="xs" variant="default" onClick={() => void reload(true)} loading={loading}>
              Làm mới
            </Button>
            {canEdit ? (
              <>
                <Button
                  size="xs"
                  variant="light"
                  onClick={() => {
                    setIsNew(true);
                    setEdit({ ...EMPTY, kind: tab === 'dv' ? 'dvkt' : 'thuoc' });
                  }}
                >
                  Thêm
                </Button>
                <Button size="xs" onClick={() => void startImport()} loading={loading && !items.length}>
                  Nhập từ WinSoft (cơ sở {site?.cskcbCode})
                </Button>
              </>
            ) : null}
          </Group>
        ) : null}

        {!items.length && (tab === 'dv' || tab === 'thuoc') && !loading ? (
          <Alert color="yellow" m={6} p={8}>
            Cơ sở chưa có danh mục. Chỉ định / kê toa đang dùng giá mẫu và XML 130 sẽ thiếu mã BHYT. Bấm “Nhập từ WinSoft” để lấy danh mục thật của cơ sở.
          </Alert>
        ) : null}

        <Box style={{ flex: 1, minHeight: 0, padding: 2 }}>
          {tab === 'dv' || tab === 'thuoc' ? (
            <WsGrid
              columns={tab === 'dv' ? DV_COLS : THUOC_COLS}
              rows={rows}
              height="100%"
              rowKey={(r) => r.code}
              onRowDoubleClick={
                canEdit
                  ? (r) => {
                      setIsNew(false);
                      const { problems, ...it } = r;
                      void problems;
                      setEdit(it as BhytCatalogItem);
                    }
                  : undefined
              }
              emptyText={loading ? 'Đang tải...' : 'Không có mục nào'}
            />
          ) : tab === 'nhom' ? (
            <WsGrid
              columns={[
                { field: 'code', caption: 'Mã nhóm (MA_NHOM)', width: 130, align: 'center' },
                { field: 'name', caption: 'Tên nhóm theo QĐ 130', width: 420 },
                { field: 'count', caption: 'Số mục trong danh mục cơ sở', width: 180, align: 'right' },
              ]}
              rows={MA_NHOM_QD130.map((n) => ({ ...n, count: items.filter((i) => i.maNhom === n.code).length }))}
              height="100%"
            />
          ) : tab === 'tyle' ? (
            <WsGrid
              columns={[
                { field: 'rateCard', caption: 'Mã thẻ', width: 80 },
                { field: 'rateTrue', caption: 'Đúng tuyến (%)', width: 110, align: 'right' },
                { field: 'rateFalse', caption: 'Trái tuyến (%)', width: 110, align: 'right' },
                { field: 'sytTt', caption: 'SYT TT', width: 80, align: 'right' },
              ]}
              rows={RATE_BHYT_CATALOG as unknown as Record<string, unknown>[]}
              height="100%"
            />
          ) : isRef ? (
            refErr ? (
              <Alert color="red" m={6}>
                {refErr}
              </Alert>
            ) : (
              <WsGrid
                columns={REF_COLS[tab as RefTab]}
                rows={(ref?.[REF_KEY[tab as RefTab]] as Record<string, unknown>[]) || []}
                height="100%"
                emptyText={ref ? 'Không có dữ liệu' : 'Đang đọc từ WinSoft...'}
              />
            )
          ) : null}
        </Box>
        {tab === 'tyle' ? (
          <Text size="xs" c="dimmed" p={6}>
            Bảng tỷ lệ thẻ lấy từ RateBHYT của WinSoft (đã đóng gói trong hệ thống, dùng để tính mức hưởng).
          </Text>
        ) : isRef ? (
          <Group gap="xs" p={6} justify="space-between">
            <Text size="xs" c="dimmed">
              Xem trực tiếp từ WinSoft của cơ sở (chỉ đọc). Sửa vẫn làm trên WinSoft.
              {tab === 'doituongkcb' ? ' Tiếp đón BHYT dùng danh mục này để chọn MA_DOITUONG_KCB.' : ''}
            </Text>
            {tab === 'doituongkcb' ? (
              <Button size="compact-xs" onClick={() => void saveDmdcToHis()} disabled={!ref}>
                Lưu DMDC vào HIS
              </Button>
            ) : null}
          </Group>
        ) : null}
      </WsGroup>

      <Modal opened={!!importPreview} onClose={() => !progress && setImportPreview(null)} title="Nhập danh mục BHYT từ WinSoft" size="lg">
        {importPreview ? (
          <Stack gap="xs">
            <Text size="sm">
              Đọc được từ WinSoft cơ sở {site?.cskcbCode}:{' '}
              <b>{importPreview.filter((i) => i.kind === 'kham').length}</b> công khám, <b>{importPreview.filter((i) => i.kind === 'dvkt').length}</b> DV kỹ thuật,{' '}
              <b>{importPreview.filter((i) => i.kind === 'thuoc').length}</b> thuốc, <b>{importPreview.filter((i) => i.kind === 'vtyt').length}</b> VTYT.
            </Text>
            <Text size="sm" c="orange">
              {importPreview.filter((i) => catalogItemProblems(i).length).length} mục đang dùng thiếu thông tin cho XML 130 ngay trên WinSoft (vẫn nhập, sửa sau).
            </Text>
            <Text size="xs" c="dimmed">
              Mục cùng mã đã có sẽ được cập nhật theo WinSoft; mục bạn tự thêm (nhập tay) được giữ nguyên. Chạy lại bao nhiêu lần cũng không tạo trùng.
            </Text>
            {progress ? <Progress value={(progress.done / Math.max(1, progress.total)) * 100} /> : null}
            {progress ? (
              <Text size="xs">
                {progress.done}/{progress.total}
              </Text>
            ) : null}
            <Group justify="flex-end">
              <Button variant="default" onClick={() => setImportPreview(null)} disabled={!!progress}>
                Hủy
              </Button>
              <Button onClick={() => void doImport()} loading={!!progress}>
                Nhập {importPreview.length} mục
              </Button>
            </Group>
          </Stack>
        ) : null}
      </Modal>

      <Modal opened={!!edit} onClose={() => setEdit(null)} title={isNew ? 'Thêm mục danh mục' : `Sửa: ${edit?.code}`} size="xl">
        {edit ? (
          <Stack gap="xs">
            <SimpleGrid cols={3}>
              <TextInput label="Mã" value={edit.code} onChange={(e) => set('code', e.currentTarget.value)} disabled={!isNew} />
              <TextInput label="Tên" value={edit.name} onChange={(e) => set('name', e.currentTarget.value)} />
              <Select
                label="Loại"
                value={edit.kind}
                onChange={(v) => v && set('kind', v as BhytCatalogKind)}
                data={[
                  { value: 'kham', label: 'Khám bệnh' },
                  { value: 'dvkt', label: 'DV kỹ thuật' },
                  { value: 'thuoc', label: 'Thuốc' },
                  { value: 'vtyt', label: 'Vật tư y tế' },
                ]}
              />
              <TextInput
                label={edit.kind === 'thuoc' ? 'MA_THUOC (mã hoạt chất)' : edit.kind === 'vtyt' ? 'MA_VAT_TU' : 'MA_DICH_VU (mã tương đương)'}
                value={edit.maBhyt || ''}
                onChange={(e) => set('maBhyt', e.currentTarget.value)}
              />
              <TextInput label="Tên theo BHYT" value={edit.tenBhyt || ''} onChange={(e) => set('tenBhyt', e.currentTarget.value)} />
              <Select
                label="MA_NHOM (QĐ 130)"
                value={edit.maNhom || null}
                onChange={(v) => set('maNhom', v || undefined)}
                data={MA_NHOM_QD130.map((n) => ({ value: n.code, label: `${n.code} - ${n.name}` }))}
                clearable
                searchable
              />
              <TextInput label="Đơn vị tính" value={edit.unit || ''} onChange={(e) => set('unit', e.currentTarget.value)} />
              <NumberInput label="Giá viện phí" value={edit.priceVp ?? ''} onChange={(v) => set('priceVp', v === '' ? undefined : Number(v))} thousandSeparator="." decimalSeparator="," min={0} />
              <NumberInput label="Giá BHYT" value={edit.priceBhyt ?? ''} onChange={(v) => set('priceBhyt', v === '' ? undefined : Number(v))} thousandSeparator="." decimalSeparator="," min={0} />
              <NumberInput
                label={edit.kind === 'thuoc' || edit.kind === 'vtyt' ? '% hưởng BHYT (TYLE_TT_BH)' : 'Tỷ lệ TT DV % (TYLE_TT_DV)'}
                value={edit.tyLeTt ?? 100}
                onChange={(v) => set('tyLeTt', Number(v) || 0)}
                min={0}
                max={100}
              />
              {edit.kind === 'thuoc' || edit.kind === 'vtyt' ? (
                <>
                  <TextInput label="Hàm lượng" value={edit.hamLuong || ''} onChange={(e) => set('hamLuong', e.currentTarget.value)} />
                  <TextInput label="Mã đường dùng" value={edit.duongDung || ''} onChange={(e) => set('duongDung', e.currentTarget.value)} />
                  <TextInput label="Dạng bào chế" value={edit.dangBaoChe || ''} onChange={(e) => set('dangBaoChe', e.currentTarget.value)} />
                  <TextInput label="Số đăng ký" value={edit.soDangKy || ''} onChange={(e) => set('soDangKy', e.currentTarget.value)} />
                  <TextInput label="TT thầu (TT_THAU)" value={edit.ttThau || ''} onChange={(e) => set('ttThau', e.currentTarget.value)} />
                  <TextInput label="Hoạt chất" value={edit.hoatChat || ''} onChange={(e) => set('hoatChat', e.currentTarget.value)} />
                </>
              ) : null}
            </SimpleGrid>
            <Group>
              <Switch label="Đang dùng" checked={edit.active} onChange={(e) => set('active', e.currentTarget.checked)} />
              <Switch label="Ngoài danh mục BHYT" checked={!!edit.nonBhyt} onChange={(e) => set('nonBhyt', e.currentTarget.checked)} />
              {edit.source === 'winsoft' ? (
                <Badge color="gray" variant="light">
                  Nhập từ WinSoft — lần nhập sau sẽ ghi đè chỉnh sửa này
                </Badge>
              ) : null}
            </Group>
            {catalogItemProblems(edit).length ? <Alert color="orange" p={6}>{catalogItemProblems(edit).join(' · ')}</Alert> : null}
            <Group justify="flex-end">
              <Button variant="default" onClick={() => setEdit(null)}>
                Đóng
              </Button>
              <Button onClick={() => void saveEdit()}>Lưu</Button>
            </Group>
          </Stack>
        ) : null}
      </Modal>
    </Box>
  );
}
