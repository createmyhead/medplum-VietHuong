import { AppShell, Button, Group, NavLink, Select, Text, Title } from '@mantine/core';
import { useMedplumProfile } from '@medplum/react';
import { setAppLanguage, useAppLanguage, useDomTranslator, useTranslate } from '@viethuong/i18n';
import React, { useEffect, useMemo } from 'react';
import { Navigate, Outlet, Route, Routes, useLocation, useNavigate } from 'react-router';
import { RequireWorkingSite } from './components/RequireWorkingSite';
import { SiteSwitcher } from './components/SiteSwitcher';
import { StaffSignInForm } from './components/StaffSignInForm';
import { ActiveSiteProvider, useActiveSite } from './hooks/useActiveSite';
import { useStaffRole } from './hooks/useStaffRole';
import { canSeeNav, NAV_ITEMS } from './lib/roles';
import { BaoCaoPage } from './pages/BaoCaoPage';
import { BhytClaimPage } from './pages/BhytClaimPage';
import { BhytReportPage } from './pages/BhytReportPage';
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

function SiteScopedOutlet(): React.JSX.Element {
  return (
    <RequireWorkingSite>
      <Outlet />
    </RequireWorkingSite>
  );
}

function AppShellLayout(): React.JSX.Element {
  const language = useAppLanguage();
  const t = useTranslate();
  useDomTranslator();
  const navigate = useNavigate();
  const location = useLocation();
  const { site, isSystemWide } = useActiveSite();
  const { role } = useStaffRole();

  const nav = useMemo(() => NAV_ITEMS.filter((item) => canSeeNav(role, item)), [role]);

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
    <AppShell header={{ height: 56 }} navbar={{ width: 220, breakpoint: 'sm' }} padding="md">
      <AppShell.Header>
        <Group h="100%" px="md" justify="space-between">
          <div>
            <Title order={3}>HIS Việt Hương</Title>
            <Text size="xs" c="dimmed">
              {isSystemWide ? 'QT hệ thống · ' : ''}
              {site?.site?.shortName ||
                site?.organizationRef.display ||
                (isSystemWide ? 'chưa chọn cơ sở' : '—')}{' '}
              {site?.cskcbCode ? `(${site.cskcbCode})` : ''}
              {role !== 'unknown' ? ` · ${role}` : ''}
            </Text>
          </div>
          <Group gap="sm">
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
              size="xs"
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
      </AppShell.Header>

      <AppShell.Navbar p="sm">
        {nav.map((item) => (
          <NavLink
            key={item.path}
            label={item.label}
            active={
              item.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(item.path)
            }
            onClick={() => navigate(item.path)}
          />
        ))}
      </AppShell.Navbar>

      <AppShell.Main>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/portal" element={<PortalPage />} />
          <Route element={<SiteScopedOutlet />}>
            <Route path="/tiep-don" element={<ReceptionPage />} />
            <Route path="/hang-doi" element={<QueuePage />} />
            <Route path="/kham/:encounterId" element={<ExamPage />} />
            <Route path="/cls" element={<ClsQueuePage />} />
            <Route path="/cls/connect" element={<ClsConnectPage />} />
            <Route path="/cls/xn/:serviceRequestId" element={<LabWorkbenchPage />} />
            <Route path="/cls/cdha/:serviceRequestId" element={<ImagingWorkbenchPage />} />
            <Route path="/duoc" element={<PharmacyQueuePage />} />
            <Route path="/duoc/kho" element={<PharmacyStockPage />} />
            <Route path="/duoc/ban-le" element={<PharmacyRetailPage />} />
            <Route path="/thu-ngan" element={<CashierPage />} />
            <Route path="/giam-dinh" element={<BhytClaimPage />} />
            <Route path="/giam-dinh/bao-cao" element={<BhytReportPage />} />
            <Route path="/bao-cao" element={<BaoCaoPage />} />
            <Route path="/lien-thong" element={<LienThongPage />} />
            <Route path="/mo-rong" element={<MoRongPage />} />
            <Route path="/lich-hen" element={<LichHenPage />} />
            <Route path="/cskh" element={<CskhPage />} />
          </Route>
          <Route path="/kiosk" element={<Navigate to="/" replace />} />
          <Route path="/lcd" element={<Navigate to="/" replace />} />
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
    return <StaffSignInForm onSuccess={() => window.location.reload()} />;
  }

  return (
    <ActiveSiteProvider>
      <AppShellLayout />
    </ActiveSiteProvider>
  );
}
