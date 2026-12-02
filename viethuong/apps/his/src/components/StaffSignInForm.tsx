import {
  Alert,
  Button,
  Checkbox,
  SegmentedControl,
  Select,
  Stack,
  Text,
  TextInput,
  Title,
} from '@mantine/core';
import { normalizeErrorString } from '@medplum/core';
import type { ProjectMembership } from '@medplum/fhirtypes';
import { Document, PasswordInput, useMedplum } from '@medplum/react';
import { useTranslate } from '@viethuong/i18n';
import React, { useCallback, useMemo, useState } from 'react';
import { winsoftDbLogin } from '../lib/legacy-api';
import {
  localizeLoginError,
  MEDPLUM_MIN_PASSWORD_LENGTH,
  readLoginCskcb,
  resolveStaffLoginEmail,
  storeLoginCskcb,
} from '../lib/login-account';
import { getLegacyConnForRequest } from '../lib/legacy-session';
import { ConnectDbModal } from './ConnectDbModal';
import { DataSourceSelect, type SourceInfo } from './DataSourceSelect';
import { storeWorkingCskcb } from '../lib/site';
import { SITES } from '../sites';

type AuthMode = 'winsoft' | 'his';

/**
 * His_Login — chọn cơ sở + tài khoản WinSoft (Employee DB) hoặc tài khoản HIS (Medplum).
 */
export function StaffSignInForm(props: { onSuccess: () => void }): React.JSX.Element {
  const medplum = useMedplum();
  const t = useTranslate();
  const [cskcbCode, setCskcbCode] = useState(() => readLoginCskcb());
  const [authMode, setAuthMode] = useState<AuthMode>('winsoft');
  const [account, setAccount] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [loginId, setLoginId] = useState<string>();
  const [memberships, setMemberships] = useState<ProjectMembership[]>();
  /** Nguồn CSDL WinSoft đang chọn cho cơ sở (production / container bản sao) */
  const [source, setSource] = useState<SourceInfo>({ value: null, needsLiveConn: false, ready: false });
  const onSourceChange = useCallback((v: SourceInfo) => setSource(v), []);
  const winsoftReady = source.ready;
  /** Nút "Kết nối CSDL & Sync" */
  const [connectOpen, setConnectOpen] = useState(false);
  const [sourceRefresh, setSourceRefresh] = useState(0);

  const siteOptions = useMemo(
    () =>
      SITES.map((s) => ({
        value: s.code,
        label: `${s.shortName} — ${s.code}`,
      })),
    []
  );

  const selectedSite = SITES.find((s) => s.code === cskcbCode);


  const finishWithCode = async (code: string): Promise<void> => {
    storeLoginCskcb(cskcbCode);
    storeWorkingCskcb(cskcbCode);
    await medplum.processCode(code);
    props.onSuccess();
  };

  const liveConnBody = (): Record<string, unknown> => {
    const c = getLegacyConnForRequest(cskcbCode);
    return c.host
      ? { host: c.host, port: c.port || 1433, database: c.database, sqlUser: c.user, sqlPassword: c.password, encrypt: c.encrypt }
      : {};
  };

  const submitWinsoft = async (): Promise<void> => {
    if (!source.ready) {
      setError('Chưa có kết nối CSDL cho cơ sở này — bấm "Kết nối CSDL & Sync" để nhập kết nối server hoặc chọn bản sao đã sync.');
      setConnectOpen(true);
      return;
    }
    const username = account.trim();
    if (!username || !password) {
      setError('Nhập tài khoản / mật khẩu WinSoft (bảng Employee).');
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      storeLoginCskcb(cskcbCode);
      storeWorkingCskcb(cskcbCode);
      const result = await winsoftDbLogin({
        cskcbCode,
        username,
        password,
        // Nguồn = production nhập ở "Kết nối CSDL" → gửi kết nối của đúng cơ sở; bản sao / cấu hình server → chỉ mã CSKCB
        ...(source.value === 'live' && source.needsLiveConn ? liveConnBody() : {}),
      });
      if (!result.ok) {
        setError(result.error || 'Đăng nhập WinSoft thất bại');
        return;
      }
      if (result.login?.accessToken) {
        storeLoginCskcb(cskcbCode);
        storeWorkingCskcb(cskcbCode);
        await medplum.setActiveLogin({

          accessToken: result.login.accessToken,
          refreshToken: result.login.refreshToken || '',
          project: result.login.project as { reference: string; display?: string },
          profile: result.login.profile as { reference: string; display?: string },
        });
        props.onSuccess();
        return;
      }
      // fallback cũ (nếu gateway còn trả code)
      if (result.code) {
        await finishWithCode(result.code);
        return;
      }
      setError('WinSoft OK nhưng không nhận được phiên Medplum');
    } catch (err) {
      setError(localizeLoginError(normalizeErrorString(err)));
    } finally {
      setLoading(false);
    }
  };

  const submitHis = async (): Promise<void> => {
    const email = resolveStaffLoginEmail(account);
    if (!email) {
      setError('Nhập tài khoản hoặc email HIS.');
      return;
    }
    if (password.length < MEDPLUM_MIN_PASSWORD_LENGTH) {
      // MK ngắn (vd 1111) chỉ có ở WinSoft → tự chuyển sang đăng nhập tài khoản WinSoft
      if (winsoftReady !== false && !account.includes('@')) {
        setAuthMode('winsoft');
        await submitWinsoft();
        return;
      }
      setError(
        localizeLoginError(`Password must be at least ${MEDPLUM_MIN_PASSWORD_LENGTH} characters`)
      );
      return;
    }
    setLoading(true);
    setError(undefined);
    try {
      storeLoginCskcb(cskcbCode);
      storeWorkingCskcb(cskcbCode);
      const res = await medplum.startLogin({
        email,
        password,
        remember,
        projectId: import.meta.env.MEDPLUM_PROJECT_ID,
      });
      if (res.code) {
        await finishWithCode(res.code);
        return;
      }
      if (res.memberships?.length && res.login) {
        setLoginId(res.login);
        setMemberships(res.memberships);
        return;
      }
      if (res.mfaRequired) {
        setError('Tài khoản bật MFA — tắt MFA cho user demo hoặc dùng WinSoft DB.');
        return;
      }
      setError('Đăng nhập chưa hoàn tất');
    } catch (err) {
      const msg = normalizeErrorString(err);
      // Sai MK HIS nhưng cơ sở có WinSoft → thử luôn tài khoản Employee WinSoft
      if (winsoftReady && !account.includes('@') && /invalid|password|not found/i.test(msg)) {
        setLoading(false);
        setAuthMode('winsoft');
        await submitWinsoft();
        return;
      }
      setError(localizeLoginError(msg));
    } finally {
      setLoading(false);
    }
  };

  const submitCredentials = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    if (!cskcbCode) {
      setError('Chọn cơ sở làm việc (như WinSoft).');
      return;
    }
    if (authMode === 'winsoft') {
      await submitWinsoft();
    } else {
      await submitHis();
    }
  };

  const chooseMembership = async (membershipId: string): Promise<void> => {
    if (!loginId) return;
    setLoading(true);
    setError(undefined);
    try {
      const res = await medplum.post('auth/profile', { login: loginId, profile: membershipId });
      if (res.code) {
        await finishWithCode(res.code as string);
        return;
      }
      setError('Chọn hồ sơ chưa trả về code');
    } catch (err) {
      setError(localizeLoginError(normalizeErrorString(err)));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Document width={440} px="xl" py="xl" bdrs="md">
      <Stack gap="md">
        <div>
          <Title order={2}>{t('Sign In')} — HIS Việt Hương</Title>
          <Text c="dimmed" size="sm" mt={4}>
            Đăng nhập theo cơ sở (WinSoft His_Login)
          </Text>
        </div>

        {error && (
          <Alert color="red" title={t('Error')}>
            {error}
          </Alert>
        )}

        {memberships && loginId ? (
          <Stack gap="sm">
            <Text size="sm">
              Chọn hồ sơ làm việc
              {selectedSite ? ` · ${selectedSite.shortName} (${selectedSite.code})` : ''}:
            </Text>
            {memberships.map((m) => (
              <Button
                key={m.id}
                variant="light"
                loading={loading}
                onClick={() => void chooseMembership(m.id as string)}
              >
                {m.profile?.display || m.user?.display || m.id}
              </Button>
            ))}
          </Stack>
        ) : (
          <form onSubmit={(e) => void submitCredentials(e)}>
            <Stack gap="sm">
              <Select
                label="Cơ sở"
                description="Chọn CSKCB trước khi đăng nhập (giống WinSoft)"
                data={siteOptions}
                value={cskcbCode}
                onChange={(v) => setCskcbCode(v || readLoginCskcb())}
                searchable
                required
                allowDeselect={false}
              />
              <div>
                <Text size="sm" fw={500} mb={6}>
                  Nguồn tài khoản
                </Text>
                <SegmentedControl
                  fullWidth
                  value={authMode}
                  onChange={(v) => setAuthMode(v as AuthMode)}
                  data={[
                    { label: 'WinSoft DB', value: 'winsoft' },
                    { label: 'HIS (Medplum)', value: 'his' },
                  ]}
                />
              </div>
              {authMode === 'winsoft' && (
                <Stack gap={6}>
                  <DataSourceSelect cskcbCode={cskcbCode} refreshToken={sourceRefresh} onChange={onSourceChange} />
                  <Button variant="light" size="xs" onClick={() => setConnectOpen(true)}>
                    Kết nối CSDL &amp; Sync CSDL về máy…
                  </Button>
                </Stack>
              )}
              <TextInput
                label="Tài khoản"
                name="username"
                placeholder={
                  authMode === 'winsoft' ? 'Username WinSoft (Employee)' : 'ten hoặc email@…'
                }
                description={
                  authMode === 'winsoft'
                    ? 'Đúng Username / Password bảng Employee trên SQL server cơ sở'
                    : 'Tên ngắn → ten@viethuong.local · MK ≥ 8 ký tự'
                }
                required
                autoFocus
                autoComplete="username"
                value={account}
                onChange={(e) => setAccount(e.currentTarget.value)}
              />
              <PasswordInput
                label={t('Password')}
                name="password"
                description={
                  authMode === 'winsoft'
                    ? 'Cho phép MK ngắn WinSoft (vd 1111)'
                    : `Tối thiểu ${MEDPLUM_MIN_PASSWORD_LENGTH} ký tự`
                }
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
              />
              {authMode === 'his' && (
                <Checkbox
                  label={t('Remember me')}
                  size="xs"
                  checked={remember}
                  onChange={(e) => setRemember(e.currentTarget.checked)}
                />
              )}
              <Button type="submit" fullWidth loading={loading}>
                {authMode === 'winsoft' ? 'Đăng nhập WinSoft' : t('Sign In')}
                {selectedSite ? ` — ${selectedSite.shortName}` : ''}
              </Button>
              {authMode === 'his' && (
                <Text size="xs" c="dimmed">
                  Demo HIS: quantri.hethong / minhtan · VietHuong123!
                </Text>
              )}
            </Stack>
          </form>
        )}
      </Stack>
      <ConnectDbModal
        opened={connectOpen}
        cskcbCode={cskcbCode}
        onClose={() => {
          setConnectOpen(false);
          setSourceRefresh((x) => x + 1);
        }}
        onUseLive={() => setSourceRefresh((x) => x + 1)}
      />
    </Document>
  );
}
