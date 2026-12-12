import { WinsoftDuyetToaPanel } from './components/WinsoftDuyetToaPanel';
import { ChuyenKhoSwitch } from './components/WinsoftChuyenKhoPanel';
import { NhapKhoSwitch } from './components/WinsoftNhapKhoPanel';
import { ClsSwitch } from './components/WinsoftClsPanel';
import { XnSwitch } from './components/WinsoftXnPanel';
import { Bv01Switch } from './components/WinsoftBv01Panel';
import { AppShell, Button, Group, Select, Text } from '@mantine/core';
import { useMedplum, useMedplumProfile } from '@medplum/react';
import { setAppLanguage, useAppLanguage, useDomTranslator, useTranslate } from '@viethuong/i18n';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useParams } from 'react-router';
import { RequireModule } from './components/RequireModule';
import { RequireWorkStation } from './components/RequireWorkStation';
import { RequireWorkingSite } from './components/RequireWorkingSite';
import { SiteSwitcher } from './components/SiteSwitcher';
import { StaffSignInForm } from './components/StaffSignInForm';
import { WinSoftRibbon } from './components/WinSoftRibbon';
import { SyncJobIndicator } from './components/SyncJobIndicator';
import { HsbaDongBoPage } from './pages/HsbaDongBoPage';
import { HsbaBenhAnDtPage } from './pages/HsbaBenhAnDtPage';
import { HsbaGhepHoSoPage } from './pages/HsbaGhepHoSoPage';
import { KskLienThongPage } from './pages/KskLienThongPage';
import { WinsoftReportPage } from './pages/WinsoftReportPage';
import { DoiSoatBhytPage } from './pages/DoiSoatBhytPage';
import { WinsoftPrintGalleryPage } from './pages/WinsoftPrintGalleryPage';
import { DuocPhieuPage } from './pages/DuocPhieuPage';
import { DuocTheKhoPage } from './pages/DuocTheKhoPage';
import { KskBaoCaoPage, KskDanhMucPage, KskGoiPage, KskHopDongPage, KskKetQuaPage } from './pages/KskPages';
import { DhstMacDinhPage, DmKhoPage, DmThuocPage, ToaMauPage } from './pages/DanhMucDuocPages';
import { AdrPage, DlsPhanTichPage, DlsVenPage, DuocThongKePage, KhoChotPage } from './pages/DuocLamSangPages';
import { BaoCaoDuocPage } from './pages/BaoCaoDuocPages';
import { GiuThePage, ThongTuyenPage } from './pages/TiepDonPages';
import { DvQuaNgayPage } from './pages/DvQuaNgayPage';
import { VpGoiPage } from './pages/VpGoiPage';
import { TiemChungPage } from './pages/TiemChungPage';
import { ChietKhauPage } from './pages/ChietKhauPage';
import { TuTrucPage } from './pages/TuTrucPage';
import { ClsModalityPage, SttKetLuanPage } from './pages/ClsModalityPages';
import { YhctVltlThucHienPage } from './pages/YhctVltlPages';
import { LienThongQgPage } from './pages/LienThongQgPage';
import { ChiTietHenPage, DsDangKyKhamPage, GuiHoSoEmailPage, LichLamViecPage, SmsHenPage } from './pages/CskhPages';
import { Bv01NhatKyPage, ThuocDuyetBv01Page } from './pages/BhytBv01Pages';
import { CapNhatPhieuNhapPage, DsToaBanLePage, KeToaBanLePage, LoHanDungPage, SaiSotThuocPage } from './pages/Duoc9iPages';
import { ChuyenDoiDoiTuongPage, GiftCodePage, KskThongKeDvPage } from './pages/Pages9j';
import { ChiTietDieuTriPage, GiayChuyenTuyenPage, GiayNghiBhxhPage, TheoDoiSinhTonPage } from './pages/Pages9k';
import { KskSoXnPage, KskTongHopClsPage, KskXnPage } from './pages/KskXnPages';
import { VienPhiGhiChuDvktPage, VienPhiHoaDonPage, VienPhiPhieuThuPage, VienPhiQuyenSoPage, VienPhiSoThuPage } from './pages/VienPhiPages';
import { DbSourceBadge } from './components/DbSourceBadge';
import { ActiveSiteProvider, useActiveSite } from './hooks/useActiveSite';
import { useStaffRole } from './hooks/useStaffRole';
import { setCoreAccessTokenProvider } from './lib/core-api';
import { setLegacyAccessTokenProvider } from './lib/legacy-api';
import { ribbonModuleFromPath } from './lib/winsoft-ribbon';
import { BaoCaoPage } from './pages/BaoCaoPage';
import { BhytClaimPage } from './pages/BhytClaimPage';
import { BhytReportPage } from './pages/BhytReportPage';
import { DanhMucBhytPage } from './pages/DanhMucBhytPage';
import { KiemDuyetBv01Page } from './pages/KiemDuyetBv01Page';
import { loadCatalog } from './lib/bhyt-catalog';
import { GiamDinhXuatXmlPage } from './pages/GiamDinhXuatXmlPage';
import { CheckInPage, NhapXmlPage, UploadHsGdPage } from './pages/BhytGdPages';
import { AppDoanhThuPage, EmailPage, KetNoiPage, QrLogPage, SaoLuuPage } from './pages/HeThongPages';
import { BaoCaoKbPage } from './pages/BaoCaoKbPages';
import { Lcd2DaySoPage } from './pages/Lcd2DaySoPage';
import { DmChungHubPage, DmChungPage } from './pages/DmChungPages';
import { CashierPage } from './pages/CashierPage';
import { ClsConnectPage } from './pages/ClsConnectPage';
import { ClsQueuePage } from './pages/ClsQueuePage';
import { CskhPage } from './pages/CskhPage';
import { ExamPage } from './pages/ExamPage';
import { HomePage } from './pages/HomePage';
import { ImagingWorkbenchPage } from './pages/ImagingWorkbenchPage';
import { LabWorkbenchPage } from './pages/LabWorkbenchPage';
import { LichHenPage } from './pages/LichHenPage';
import { LienThongPage } from './pages/LienThongPage';
import { MoRongPage } from './pages/MoRongPage';
import { PharmacyQueuePage } from './pages/PharmacyQueuePage';
import { PharmacyRetailPage } from './pages/PharmacyRetailPage';
import { PharmacyStockPage } from './pages/PharmacyStockPage';
import { PortalPage } from './pages/PortalPage';
import { QueuePage } from './pages/QueuePage';
import { ReceptionPage } from './pages/ReceptionPage';
import { ChangePasswordPage } from './pages/ChangePasswordPage';
import { ClsRegistryPage } from './pages/ClsRegistryPage';
import { ExamStatsPage } from './pages/ExamStatsPage';
import { HsbaHoSoPage } from './pages/HsbaHoSoPage';
import { HsbaSearchPage } from './pages/HsbaSearchPage';
import { HsbaTraCuuPage } from './pages/HsbaTraCuuPage';
import { LcdDisplayPage } from './pages/LcdDisplayPage';
import { CatalogHubPage } from './pages/CatalogHubPage';
import { LocationCatalogPage } from './pages/LocationCatalogPage';
import { SiteConfigPage } from './pages/SiteConfigPage';
import { KetNoiDbPage } from './pages/KetNoiDbPage';
import { SiteInfoPage } from './pages/SiteInfoPage';
import { LegacyDbPage } from './pages/LegacyDbPage';
import { ParityRemainPage } from './pages/ParityRemainPage';
import { StaffAdminPage } from './pages/StaffAdminPage';
import { WinSoftModuleHubPage } from './pages/WinSoftModuleHubPage';
import { XnLayMauPage } from './pages/XnLayMauPage';

function SiteScopedOutlet(): React.JSX.Element {
  return (
    <RequireWorkingSite>
      <RequireModule>
        <RequireWorkStation>
          <Outlet />
        </RequireWorkStation>
      </RequireModule>
    </RequireWorkingSite>
  );
}

function WorkStationPage({ children }: { children: React.ReactNode }): React.JSX.Element {
  return (
    <RequireWorkingSite>
      <RequireWorkStation>{children}</RequireWorkStation>
    </RequireWorkingSite>
  );
}

function ClsHub({ kind }: { kind: string }): React.JSX.Element {
  return (
    <WinSoftModuleHubPage
      ribbonId="can-lam-sang"
      title={`Cận lâm sàng — ${kind}`}
      note="WinSoft submenu: Siêu âm · Nội soi · X-Quang · Điện Tim · Đo mật độ xương. Worklist CĐHA tại /cls."
    />
  );
}

function AppShellLayout(): React.JSX.Element {
  const medplum = useMedplum();
  const language = useAppLanguage();
  const t = useTranslate();
  useDomTranslator();
  const location = useLocation();
  const { site, isSystemWide } = useActiveSite();
  const { role } = useStaffRole();
  const ribbon = ribbonModuleFromPath(location.pathname);
  // Chiều cao header = chiều cao thật của thanh trên + ribbon + menu con (menu con có thể xuống dòng
  // khi cửa sổ hẹp) → đo bằng ResizeObserver, không gán cứng để nội dung không bị header che.
  const headerRef = useRef<HTMLDivElement>(null);
  const [headerH, setHeaderH] = useState(ribbon?.children?.length ? 150 : 104);
  useLayoutEffect(() => {
    const el = headerRef.current;
    if (!el) return undefined;
    const update = (): void => {
      const h = Math.ceil(el.getBoundingClientRect().height) + 1; // + viền dưới
      setHeaderH((old) => (Math.abs(old - h) > 0 ? h : old));
    };
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    setCoreAccessTokenProvider(() => medplum.getAccessToken());
    setLegacyAccessTokenProvider(() => medplum.getAccessToken());
    return () => {
      setCoreAccessTokenProvider(undefined);
      setLegacyAccessTokenProvider(undefined);
    };
  }, [medplum]);

  // Nạp danh mục giá / BHYT của cơ sở đang làm việc (chỉ định, kê toa, XML 130 dùng)
  useEffect(() => {
    if (!site?.cskcbCode) return;
    loadCatalog(medplum, site).catch((err: Error) => console.warn('[danh mục BHYT]', err.message));
  }, [medplum, site]);

  useEffect(() => {
    try {
      if (localStorage.getItem('viethuong.language') == null) {
        setAppLanguage('vi');
      }
    } catch {
      setAppLanguage('vi');
    }
    document.documentElement.lang = language;
  }, [language]);

  return (
    <AppShell
      header={{ height: headerH }}
      padding="md"
      styles={{
        header: {
          background: 'linear-gradient(180deg, #f7fbff 0%, #e8f1fa 100%)',
          borderBottom: '1px solid #b8d0e8',
        },
      }}
    >
      <AppShell.Header style={{ height: 'auto' }}>
        <div ref={headerRef}>
        <Group
          h={36}
          px="md"
          justify="space-between"
          style={{ borderBottom: '1px solid #d0e0f0' }}
        >
          <Text size="xs" fw={600}>
            HIS Việt Hương
            <Text span size="xs" c="dimmed" ml={6}>
              {isSystemWide ? 'QT · ' : ''}
              {site?.site?.shortName || site?.organizationRef.display || '—'}
              {site?.cskcbCode ? ` (${site.cskcbCode})` : ''}
              {role !== 'unknown' ? ` · ${role}` : ''}
            </Text>
          </Text>
          <Group gap="sm">
            <DbSourceBadge cskcbCode={site?.cskcbCode} />
            <SiteSwitcher />
            <Select
              size="xs"
              w={110}
              data={[
                { value: 'vi', label: 'Tiếng Việt' },
                { value: 'en', label: 'English' },
              ]}
              value={language}
              onChange={(v) => setAppLanguage(v === 'en' ? 'en' : 'vi')}
              aria-label={t('Language')}
            />
            <Button
              size="compact-xs"
              variant="light"
              onClick={() => {
                localStorage.clear();
                sessionStorage.clear();
                window.location.href = '/';
              }}
            >
              {t('Sign out')}
            </Button>
          </Group>
        </Group>
        <WinSoftRibbon />
        </div>
        <SyncJobIndicator siteCode={site?.cskcbCode} />
      </AppShell.Header>

      <AppShell.Main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/portal" element={<PortalPage />} />
          <Route path="/doi-mat-khau" element={<ChangePasswordPage />} />

          {/* Ribbon WinSoft — ngoài RequireModule (tránh race role) */}
          <Route path="/hang-doi" element={<WorkStationPage><QueuePage /></WorkStationPage>} />
          <Route path="/tiep-don" element={<WorkStationPage><ReceptionPage /></WorkStationPage>} />
          {/* HSBA — WinSoft frmHis_HSBA_TraCuu → frmHis_HSBA_HoSo (đọc CSDL WinSoft) */}
          <Route
            path="/hsba"
            element={
              <RequireWorkingSite>
                <HsbaTraCuuPage />
              </RequireWorkingSite>
            }
          />
          <Route
            path="/hsba/ho-so"
            element={
              <RequireWorkingSite>
                <HsbaHoSoPage />
              </RequireWorkingSite>
            }
          />
          {/* Ghép hồ sơ bệnh nhân trùng (HIS mới ↔ WinSoft) */}
          <Route
            path="/hsba/ghep-ho-so"
            element={
              <RequireWorkingSite>
                <HsbaGhepHoSoPage />
              </RequireWorkingSite>
            }
          />
          {/* Bệnh án điện tử (TT 13/2025): dựng bệnh án ngoại trú + ký số cá nhân */}
          <Route
            path="/hsba/benh-an-dt"
            element={
              <RequireWorkingSite>
                <HsbaBenhAnDtPage />
              </RequireWorkingSite>
            }
          />
          {/* WinSoft frmHSBA_Synchronize — Đồng bộ HSBA WinSoft → FHIR (hồ sơ bệnh án điện tử) */}
          <Route
            path="/hsba/dong-bo"
            element={
              <RequireWorkingSite>
                <HsbaDongBoPage />
              </RequireWorkingSite>
            }
          />
          {/* Tiện ích HSBA trên hệ thống mới (gộp mã, đóng/mở, tra thẻ BHYT) */}
          <Route
            path="/hsba/tien-ich"
            element={
              <RequireWorkingSite>
                <HsbaSearchPage />
              </RequireWorkingSite>
            }
          />
          {/* WinSoft frmConfirmReportBV01_GDBH_130 — Kiểm duyệt BV01 (hồ sơ HIS mới) */}
          <Route
            path="/giam-dinh"
            element={
              <RequireWorkingSite>
                <Bv01Switch fallback={<KiemDuyetBv01Page />} />
              </RequireWorkingSite>
            }
          />
          {/* BV01 của WinSoft — chỉ xem */}
          <Route
            path="/giam-dinh/winsoft"
            element={
              <RequireWorkingSite>
                <BhytClaimPage />
              </RequireWorkingSite>
            }
          />
          <Route path="/xn" element={<WorkStationPage><XnSwitch fallback={<XnLayMauPage />} /></WorkStationPage>} />
          <Route
            path="/xn/danh-sach"
            element={
              <WorkStationPage>
                <ClsQueuePage />
              </WorkStationPage>
            }
          />
          <Route
            path="/xn/vtth"
            element={
              <WorkStationPage>
                <WinSoftModuleHubPage
                  ribbonId="xet-nghiem"
                  title="Xuất VTTH xét nghiệm"
                  note="WinSoft XN_XuatVTTH — xuất vật tư tiêu hao XN."
                />
              </WorkStationPage>
            }
          />
          <Route
            path="/xn/danh-muc"
            element={
              <WorkStationPage>
                <WinSoftModuleHubPage ribbonId="xet-nghiem" title="Danh mục XN" />
              </WorkStationPage>
            }
          />
          <Route
            path="/xn/bao-cao"
            element={
              <WorkStationPage>
                <WinSoftModuleHubPage ribbonId="xet-nghiem" title="Báo cáo XN" />
              </WorkStationPage>
            }
          />
          <Route
            path="/pt-tt"
            element={
              <WorkStationPage>
                <WinSoftModuleHubPage
                  ribbonId="pt-tt"
                  title="PT - TT · T.Thuật - P.Thuật"
                  note="Chọn phòng (Tiểu phẫu / Bó bột / RHM…) + BS + KTV + Máy thực hiện."
                />
              </WorkStationPage>
            }
          />
          <Route
            path="/pt-tt/danh-muc"
            element={
              <WorkStationPage>
                <WinSoftModuleHubPage ribbonId="pt-tt" title="Danh mục PT-TT" />
              </WorkStationPage>
            }
          />
          <Route
            path="/tiem-chung"
            element={
              <WorkStationPage>
                <WinSoftModuleHubPage ribbonId="tiem-chung" title="Tiêm Chủng" />
              </WorkStationPage>
            }
          />
          <Route
            path="/tiem-chung/danh-muc"
            element={
              <WorkStationPage>
                <WinSoftModuleHubPage ribbonId="tiem-chung" title="Danh mục tiêm chủng" />
              </WorkStationPage>
            }
          />
          <Route
            path="/yhct-vltl"
            element={
              <WorkStationPage>
                <WinSoftModuleHubPage ribbonId="yhct-vltl" title="YHCT - VLTL" />
              </WorkStationPage>
            }
          />
          <Route path="/yhct-vltl/thuc-hien" element={<RequireWorkingSite><YhctVltlThucHienPage /></RequireWorkingSite>} />
          <Route path="/yhct-vltl/pttt" element={<RequireWorkingSite><YhctVltlThucHienPage /></RequireWorkingSite>} />
          <Route
            path="/yhct-vltl/danh-muc"
            element={
              <WorkStationPage>
                <WinSoftModuleHubPage ribbonId="yhct-vltl" title="Danh mục YHCT-VLTL" />
              </WorkStationPage>
            }
          />
          <Route
            path="/tien-ich"
            element={
              <RequireWorkingSite>
                <WinSoftModuleHubPage ribbonId="tien-ich" title="Tiện ích" />
              </RequireWorkingSite>
            }
          />
          <Route path="/cls" element={<WorkStationPage><ClsQueuePage /></WorkStationPage>} />
          <Route path="/cls/sieu-am" element={<WorkStationPage><ClsSwitch kind="Siêu âm" fallback={<ClsHub kind="Siêu âm" />} /></WorkStationPage>} />
          <Route path="/cls/noi-soi" element={<WorkStationPage><ClsSwitch kind="Nội soi" fallback={<ClsHub kind="Nội soi" />} /></WorkStationPage>} />
          <Route path="/cls/x-quang" element={<WorkStationPage><ClsSwitch kind="X-Quang" fallback={<ClsHub kind="X-Quang" />} /></WorkStationPage>} />
          <Route
            path="/cls/dien-tim"
            element={<WorkStationPage><ClsSwitch kind="Điện Tim - TDCN" fallback={<ClsHub kind="Điện Tim - TDCN" />} /></WorkStationPage>}
          />
          <Route
            path="/cls/mat-do-xuong"
            element={<WorkStationPage><ClsSwitch kind="Đo mật độ xương" fallback={<ClsHub kind="Đo mật độ xương" />} /></WorkStationPage>}
          />
          <Route
            path="/cls/danh-muc"
            element={<WorkStationPage><ClsHub kind="Danh mục" /></WorkStationPage>}
          />
          <Route path="/duoc" element={<WorkStationPage><PharmacyQueuePage /></WorkStationPage>} />
          <Route
            path="/thu-ngan"
            element={
              <RequireWorkingSite>
                <CashierPage />
              </RequireWorkingSite>
            }
          />

          <Route element={<SiteScopedOutlet />}>
            <Route path="/bao-cao/luot-kham" element={<ExamStatsPage />} />
            <Route path="/kham/:encounterId" element={<ExamPage />} />
            <Route path="/kham" element={<Navigate to="/hang-doi" replace />} />
            <Route path="/cls/connect" element={<ClsConnectPage />} />
            <Route path="/cls/so/:kind" element={<ClsRegistryPage />} />
            <Route path="/cls/xn/:serviceRequestId" element={<LabWorkbenchPage />} />
            <Route path="/cls/cdha/:serviceRequestId" element={<ImagingWorkbenchPage />} />
            <Route path="/duoc/kho" element={<PharmacyStockPage />} />
            <Route path="/duoc/duyet-toa" element={<RequireWorkingSite><WinsoftDuyetToaPanel key="0" /></RequireWorkingSite>} />
            <Route path="/duoc/duyet-toa/da-duyet" element={<RequireWorkingSite><WinsoftDuyetToaPanel key="1" initialStatus={1} /></RequireWorkingSite>} />
            <Route path="/duoc/nhap-kho" element={<RequireWorkingSite><NhapKhoSwitch fallback={<DuocPhieuPage key="NHAP_NCC" type="NHAP_NCC" />} /></RequireWorkingSite>} />
            <Route path="/duoc/chuyen-kho" element={<RequireWorkingSite><ChuyenKhoSwitch fallback={<DuocPhieuPage key="CHUYEN_KHO" type="CHUYEN_KHO" />} /></RequireWorkingSite>} />
            <Route path="/duoc/hoan-tra-kho" element={<RequireWorkingSite><DuocPhieuPage key="HOAN_TRA_KHO" type="HOAN_TRA_KHO" /></RequireWorkingSite>} />
            <Route path="/duoc/hoan-tra-ncc" element={<RequireWorkingSite><DuocPhieuPage key="HOAN_TRA_NCC" type="HOAN_TRA_NCC" /></RequireWorkingSite>} />
            <Route path="/duoc/du-tru" element={<RequireWorkingSite><DuocPhieuPage key="DU_TRU" type="DU_TRU" /></RequireWorkingSite>} />
            <Route path="/duoc/xuat-hao-phi" element={<RequireWorkingSite><DuocPhieuPage key="XUAT_HAO_PHI" type="XUAT_HAO_PHI" /></RequireWorkingSite>} />
            <Route path="/duoc/xuat-noi-bo" element={<RequireWorkingSite><DuocPhieuPage key="XUAT_NOI_BO" type="XUAT_NOI_BO" /></RequireWorkingSite>} />
            <Route path="/duoc/xuat-huy" element={<RequireWorkingSite><DuocPhieuPage key="XUAT_HUY" type="XUAT_HUY" /></RequireWorkingSite>} />
            <Route path="/duoc/kiem-ke" element={<RequireWorkingSite><DuocPhieuPage key="KIEM_KE" type="KIEM_KE" /></RequireWorkingSite>} />
            <Route path="/duoc/the-kho" element={<RequireWorkingSite><DuocTheKhoPage /></RequireWorkingSite>} />
            {/* Đợt 3 — danh mục Dược HIS mới: frmDuoc_DMThuoc_VTTH, frmDuoc_DanhMucKho, frmDuoc_ToaMau, frmConfig_DauHieuSinhTon */}
            <Route path="/duoc/danh-muc/thuoc" element={<RequireWorkingSite><DmThuocPage /></RequireWorkingSite>} />
            <Route path="/duoc/danh-muc/kho" element={<RequireWorkingSite><DmKhoPage /></RequireWorkingSite>} />
            <Route path="/duoc/danh-muc/toa-mau" element={<RequireWorkingSite><ToaMauPage /></RequireWorkingSite>} />
            <Route path="/thiet-lap/dhst" element={<RequireWorkingSite><DhstMacDinhPage /></RequireWorkingSite>} />
            {/* Đợt 4a — Dược lâm sàng TT21/2013, chốt số liệu kho, ADR */}
            <Route path="/duoc/lam-sang/ven" element={<RequireWorkingSite><DlsVenPage /></RequireWorkingSite>} />
            <Route path="/duoc/lam-sang/:kind" element={<RequireWorkingSite><DlsPhanTichPage /></RequireWorkingSite>} />
            <Route path="/duoc/chot-so-lieu" element={<RequireWorkingSite><KhoChotPage /></RequireWorkingSite>} />
            <Route path="/duoc/adr" element={<RequireWorkingSite><AdrPage /></RequireWorkingSite>} />
            <Route path="/duoc/thong-ke/:kind" element={<RequireWorkingSite><DuocThongKePage /></RequireWorkingSite>} />
            <Route path="/duoc/bao-cao/:kind" element={<RequireWorkingSite><BaoCaoDuocPage /></RequireWorkingSite>} />
            <Route path="/duoc/ban-le" element={<PharmacyRetailPage />} />
            <Route path="/duoc/lo-han" element={<RequireWorkingSite><LoHanDungPage /></RequireWorkingSite>} />
            <Route path="/duoc/cap-nhat-phieu-nhap" element={<RequireWorkingSite><CapNhatPhieuNhapPage /></RequireWorkingSite>} />
            <Route path="/duoc/ke-toa-ban-le/:loai" element={<RequireWorkingSite><KeToaBanLePage /></RequireWorkingSite>} />
            <Route path="/duoc/toa-ban-le" element={<RequireWorkingSite><DsToaBanLePage /></RequireWorkingSite>} />
            <Route path="/duoc/sai-sot-thuoc" element={<RequireWorkingSite><SaiSotThuocPage /></RequireWorkingSite>} />
            <Route path="/giam-dinh/bao-cao" element={<BhytReportPage />} />
            {/* WinSoft frmGDBH_UploadALL_QD130 — Kết xuất dữ liệu gửi GĐ_BHXH */}
            <Route path="/giam-dinh/xuat-xml" element={<GiamDinhXuatXmlPage />} />
            <Route path="/giam-dinh/upload-file" element={<RequireWorkingSite><UploadHsGdPage /></RequireWorkingSite>} />
            <Route path="/giam-dinh/check-in" element={<RequireWorkingSite><CheckInPage /></RequireWorkingSite>} />
            <Route path="/giam-dinh/nhap-xml" element={<RequireWorkingSite><NhapXmlPage /></RequireWorkingSite>} />
            <Route path="/he-thong/sao-luu" element={<RequireWorkingSite><SaoLuuPage /></RequireWorkingSite>} />
            <Route path="/he-thong/ket-noi" element={<RequireWorkingSite><KetNoiPage /></RequireWorkingSite>} />
            <Route path="/he-thong/email" element={<RequireWorkingSite><EmailPage /></RequireWorkingSite>} />
            <Route path="/he-thong/doanh-thu-app" element={<RequireWorkingSite><AppDoanhThuPage /></RequireWorkingSite>} />
            <Route path="/tiep-don/nhat-ky-qr" element={<RequireWorkingSite><QrLogPage /></RequireWorkingSite>} />
            <Route path="/tiep-don/thong-tuyen" element={<RequireWorkingSite><ThongTuyenPage /></RequireWorkingSite>} />
            <Route path="/tiep-don/giu-the" element={<RequireWorkingSite><GiuThePage /></RequireWorkingSite>} />
            <Route path="/vien-phi/dv-qua-ngay" element={<RequireWorkingSite><DvQuaNgayPage /></RequireWorkingSite>} />
            <Route path="/vien-phi/goi" element={<RequireWorkingSite><VpGoiPage /></RequireWorkingSite>} />
            <Route path="/tiem-chung/thuc-hien" element={<RequireWorkingSite><TiemChungPage /></RequireWorkingSite>} />
            <Route path="/bao-cao/chiet-khau/:loai" element={<RequireWorkingSite><ChietKhauPage /></RequireWorkingSite>} />
            <Route path="/tu-truc" element={<RequireWorkingSite><TuTrucPage /></RequireWorkingSite>} />
            <Route path="/cls/doc-kq/:mod" element={<RequireWorkingSite><ClsModalityPage /></RequireWorkingSite>} />
            <Route path="/kham/stt-ket-luan" element={<RequireWorkingSite><SttKetLuanPage /></RequireWorkingSite>} />
            <Route path="/kham/sinh-ton" element={<RequireWorkingSite><TheoDoiSinhTonPage /></RequireWorkingSite>} />
            <Route path="/giay-to/chuyen-tuyen" element={<RequireWorkingSite><GiayChuyenTuyenPage /></RequireWorkingSite>} />
            <Route path="/giay-to/nghi-bhxh" element={<RequireWorkingSite><GiayNghiBhxhPage /></RequireWorkingSite>} />
            <Route path="/tien-ich/chi-tiet-dieu-tri" element={<RequireWorkingSite><ChiTietDieuTriPage /></RequireWorkingSite>} />
            <Route path="/bao-cao/kb/:kind" element={<RequireWorkingSite><BaoCaoKbPage /></RequireWorkingSite>} />
            <Route path="/dmc" element={<RequireWorkingSite><DmChungHubPage /></RequireWorkingSite>} />
            <Route path="/dmc/:loai" element={<RequireWorkingSite><DmChungPage /></RequireWorkingSite>} />
            {/* WinSoft frmVP_DMDichVuBHYT · frmDuoc_DMThuoc_VTTH_BHYT · nhóm BHYT · tỷ lệ thẻ · đúng tuyến · quyền lợi · KCBBĐ */}
            <Route path="/danh-muc/bhyt" element={<DanhMucBhytPage />} />
            <Route path="/bao-cao" element={<BaoCaoPage />} />
            <Route path="/lien-thong" element={<LienThongPage />} />
            <Route path="/lien-thong/qg/:kenh" element={<RequireWorkingSite><LienThongQgPage /></RequireWorkingSite>} />
            <Route path="/lien-thong/ksk" element={<RequireWorkingSite><KskLienThongPage /></RequireWorkingSite>} />
            {/* Báo cáo WinSoft theo form (chỉ đọc): dược, viện phí, thống kê… */}
            <Route path="/giam-dinh/nhat-ky/:kieu" element={<RequireWorkingSite><Bv01NhatKyPage /></RequireWorkingSite>} />
            <Route path="/giam-dinh/thuoc-duyet" element={<RequireWorkingSite><ThuocDuyetBv01Page /></RequireWorkingSite>} />
            <Route path="/giam-dinh/doi-soat" element={<RequireWorkingSite><DoiSoatBhytPage /></RequireWorkingSite>} />
            <Route path="/duoc/bao-cao-winsoft" element={<RequireWorkingSite><WinsoftReportPage group="duoc" /></RequireWorkingSite>} />
            <Route path="/ksk/hop-dong" element={<RequireWorkingSite><KskHopDongPage /></RequireWorkingSite>} />
            <Route path="/ksk/goi" element={<RequireWorkingSite><KskGoiPage /></RequireWorkingSite>} />
            <Route path="/ksk/danh-muc" element={<RequireWorkingSite><KskDanhMucPage /></RequireWorkingSite>} />
            <Route path="/ksk/ket-qua" element={<RequireWorkingSite><KskKetQuaPage /></RequireWorkingSite>} />
            <Route path="/ksk/thong-ke-dv" element={<RequireWorkingSite><KskThongKeDvPage /></RequireWorkingSite>} />
            <Route path="/uu-dai/gift-code" element={<RequireWorkingSite><GiftCodePage /></RequireWorkingSite>} />
            <Route path="/vien-phi/chuyen-doi-doi-tuong" element={<RequireWorkingSite><ChuyenDoiDoiTuongPage /></RequireWorkingSite>} />
            <Route path="/ksk/bao-cao/:kind" element={<RequireWorkingSite><KskBaoCaoPage /></RequireWorkingSite>} />
            <Route path="/ksk/xet-nghiem" element={<RequireWorkingSite><KskXnPage /></RequireWorkingSite>} />
            <Route path="/ksk/so-xn" element={<RequireWorkingSite><KskSoXnPage /></RequireWorkingSite>} />
            <Route path="/ksk/tong-hop-cls" element={<RequireWorkingSite><KskTongHopClsPage /></RequireWorkingSite>} />
            <Route path="/vien-phi/phieu-thu" element={<RequireWorkingSite><VienPhiPhieuThuPage /></RequireWorkingSite>} />
            <Route path="/vien-phi/hoa-don" element={<RequireWorkingSite><VienPhiHoaDonPage /></RequireWorkingSite>} />
            <Route path="/vien-phi/quyen-so" element={<RequireWorkingSite><VienPhiQuyenSoPage /></RequireWorkingSite>} />
            <Route path="/vien-phi/ghi-chu-dvkt" element={<RequireWorkingSite><VienPhiGhiChuDvktPage /></RequireWorkingSite>} />
            <Route path="/vien-phi/so-thu" element={<RequireWorkingSite><VienPhiSoThuPage /></RequireWorkingSite>} />
            <Route path="/vien-phi/bao-cao-winsoft" element={<RequireWorkingSite><WinsoftReportPage group="vien-phi" /></RequireWorkingSite>} />
            <Route path="/bao-cao/mau-in-winsoft" element={<WinsoftPrintGalleryPage />} />
            <Route path="/bao-cao/winsoft/:group" element={<RequireWorkingSite><WinsoftReportByGroup /></RequireWorkingSite>} />
            <Route path="/mo-rong" element={<MoRongPage />} />
            <Route path="/lich-hen" element={<LichHenPage />} />
            <Route path="/lich-hen/:id" element={<RequireWorkingSite><ChiTietHenPage /></RequireWorkingSite>} />
            <Route path="/cskh/sms-hen" element={<RequireWorkingSite><SmsHenPage /></RequireWorkingSite>} />
            <Route path="/cskh/ds-dang-ky" element={<RequireWorkingSite><DsDangKyKhamPage /></RequireWorkingSite>} />
            <Route path="/cskh/gui-ho-so" element={<RequireWorkingSite><GuiHoSoEmailPage /></RequireWorkingSite>} />
            <Route path="/he-thong/lich-lam-viec" element={<RequireWorkingSite><LichLamViecPage /></RequireWorkingSite>} />
            <Route path="/cskh" element={<CskhPage />} />
            <Route path="/phan-quyen" element={<StaffAdminPage />} />
            <Route path="/cau-hinh/thong-tin-pk" element={<SiteInfoPage />} />
            <Route path="/cau-hinh/he-thong" element={<SiteConfigPage />} />
            <Route path="/cau-hinh/winsoft-db" element={<LegacyDbPage />} />
            {/* Thiết lập kết nối: DB WinSoft + DB HSBA điện tử + lịch đồng bộ */}
            <Route path="/cau-hinh/ket-noi-db" element={<KetNoiDbPage />} />
            <Route path="/danh-muc" element={<CatalogHubPage />} />
            <Route path="/danh-muc/khoa-phong" element={<LocationCatalogPage />} />
            <Route path="/parity" element={<ParityRemainPage />} />
          </Route>
          <Route path="/kiosk" element={<Navigate to="/" replace />} />
          <Route path="/lcd" element={<LcdDisplayPage />} />
          <Route path="/lcd/2-day-so" element={<Lcd2DaySoPage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppShell.Main>
    </AppShell>
  );
}

export function App(): React.JSX.Element {
  const profile = useMedplumProfile();
  useDomTranslator();

  if (!profile) {
    return (
      <>
        <StaffSignInForm onSuccess={() => window.location.reload()} />
        {/* Sync CSDL chạy nền: tiến độ hiện cả trên màn đăng nhập */}
        <SyncJobIndicator />
      </>
    );
  }

  return (
    <ActiveSiteProvider>
      <AppShellLayout />
    </ActiveSiteProvider>
  );
}

function WinsoftReportByGroup(): React.JSX.Element {
  const { group = 'bao-cao' } = useParams();
  return <WinsoftReportPage key={group} group={group} />;
}
