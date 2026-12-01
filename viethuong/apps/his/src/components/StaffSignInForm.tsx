import {
  Alert,
  Button,
  Checkbox,
  Group,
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
import React, { useEffect, useMemo, useState } from 'react';
import { legacyDefaults, winsoftDbLogin } from '../lib/legacy-api';
import {
  localizeLoginError,
  MEDPLUM_MIN_PASSWORD_LENGTH,
  readLoginCskcb,
  resolveStaffLoginEmail,
  storeLoginCskcb,
} from '../lib/login-account';
import { readLegacyConnSaved, saveLegacyConn } from '../lib/legacy-session';
import { SYNC_OFFER_KEY } from './PostLoginSyncPrompt';
import { syncAgentHealth } from '../lib/sync-api';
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
  const [winsoftReady, setWinsoftReady] = useState<boolean | null>(null);
  /** Cơ sở đang đọc bản sao CSDL trên máy dev (đã sync) */
  const [winsoftDevCopy, setWinsoftDevCopy] = useState(false);
  /** Máy dev có dịch vụ sync (winsoft-sync-agent) → cho chọn sync CSDL sau khi đăng nhập */
  const [syncAgentOk, setSyncAgentOk] = useState(false);
  const [offerSync, setOfferSync] = useState(true);
  useEffect(() => {
    syncAgentHealth()
      .then((h) => setSyncAgentOk(!!h.docker))
      .catch(() => setSyncAgentOk(false));
  }, []);
  const [sqlHost, setSqlHost] = useState(() => readLegacyConnSaved()?.host || '');
  const [sqlPort, setSqlPort] = useState(() => String(readLegacyConnSaved()?.port || 1433));
  const [sqlDatabase, setSqlDatabase] = useState(
    () => readLegacyConnSaved()?.database || 'iHIS_VietHuong'
  );
  const [sqlUser, setSqlUser] = useState(() => readLegacyConnSaved()?.user || 'db_remote');
  const [sqlPassword, setSqlPassword] = useState('');

  const siteOptions = useMemo(
    () =>
      SITES.map((s) => ({
        value: s.code,
        label: `${s.shortName} — ${s.code}`,
      })),
    []
  );

  const selectedSite = SITES.find((s) => s.code === cskcbCode);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const h = await fetch(
          `${import.meta.env.VIETHUONG_LEGACY_URL || 'http://localhost:4110'}/health`
        ).then((r) => r.json());
        if (!cancelled) {
          setWinsoftReady(!!h?.winsoftLogin?.[cskcbCode]);
          setWinsoftDevCopy(h?.winsoftSource?.[cskcbCode] === 'dev-copy');
        }
      } catch {
        if (!cancelled) setWinsoftReady(false);
      }
      // Prefill SQL từ gateway LEGACY_DQ_* nếu form còn trống / port mặc định sai
      try {
        const d = await legacyDefaults();
        if (cancelled || !d.host) return;
        const saved = readLegacyConnSaved();
        if (!sqlHost.trim()) setSqlHost(d.host);
        if (!sqlPort.trim() || sqlPort === '1433') setSqlPort(String(d.port || 1433));
        if (!sqlDatabase.trim() || sqlDatabase === 'iHIS_VietHuong') {
          setSqlDatabase(d.database || 'iHIS_VietHuong');
        }
        if (!sqlUser.trim() || sqlUser === 'db_remote') setSqlUser(d.user || 'db_remote');
        if (!saved?.host && d.host) {
          saveLegacyConn({
            host: d.host,
            port: d.port,
            database: d.database,
            user: d.user,
            encrypt: d.encrypt,
            cskcbCode: d.cskcbCode || cskcbCode,
          });
        }
      } catch {
        /* gateway chưa sẵn sàng */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [cskcbCode]);

  const finishWithCode = async (code: string): Promise<void> => {
    storeLoginCskcb(cskcbCode);
    storeWorkingCskcb(cskcbCode);
    await medplum.processCode(code);
    props.onSuccess();
  };

  const submitWinsoft = async (): Promise<void> => {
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
        // Cơ sở đã cấu hình SQL trên server (setup / cau-hinh-winsoft) → chỉ gửi mã CSKCB
        ...(winsoftReady
          ? {}
          : {
              host: sqlHost.trim() || undefined,
              port: Number(sqlPort) || 1433,
              database: sqlDatabase.trim() || undefined,
              sqlUser: sqlUser.trim() || undefined,
              sqlPassword: sqlPassword || undefined,
              encrypt: readLegacyConnSaved()?.encrypt,
            }),
      });
      if (!result.ok) {
        setError(result.error || 'Đăng nhập WinSoft thất bại');
        return;
      }
      saveLegacyConn({
        host: sqlHost.trim(),
        port: Number(sqlPort) || 1433,
        database: sqlDatabase.trim(),
        user: sqlUser.trim(),
        password: sqlPassword,
        encrypt: readLegacyConnSaved()?.encrypt,
        cskcbCode,
      });
      if (syncAgentOk && offerSync) {
        try {
          sessionStorage.setItem(
            SYNC_OFFER_KEY,
            JSON.stringify(
              winsoftReady
                ? { cskcbCode }
                : { cskcbCode, host: sqlHost.trim(), port: Number(sqlPort) || 1433, database: sqlDatabase.trim(), user: sqlUser.trim() }
            )
          );
        } catch {
          /* ignore */
        }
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
                <Stack gap="xs">
                  {syncAgentOk ? (
                    <Checkbox
                      size="xs"
                      checked={offerSync}
                      onChange={(e) => setOfferSync(e.currentTarget.checked)}
                      label="Máy dev: sau khi đăng nhập, hỏi sync CSDL WinSoft của server này về máy (container SQL riêng)"
                    />
                  ) : null}
                  {winsoftReady === false && (
                    <Alert color="yellow" p="xs">
                      Cơ sở này chưa lưu kết nối SQL WinSoft trên server. Nhập tạm bên dưới (user chỉ đọc),
                      hoặc chạy <b>{".\\cau-hinh-winsoft.cmd"}</b> trong thư mục viethuong để lưu lâu dài.
                    </Alert>
                  )}
                  {winsoftReady === true && (
                    <Alert color="teal" p="xs">
                      {winsoftDevCopy
                        ? 'Cơ sở này đang dùng bản sao CSDL WinSoft đã sync về máy dev — đăng nhập bằng tài khoản / mật khẩu WinSoft (như phần mềm WinSoft).'
                        : 'Đã lưu kết nối SQL WinSoft của cơ sở này trên server — chỉ cần tài khoản Employee.'}
                    </Alert>
                  )}
                  {winsoftReady !== true && (
                    <>
                    <TextInput
                      label="SQL Host"
                      placeholder="100.x.x.x"
                      value={sqlHost}
                      onChange={(e) => setSqlHost(e.currentTarget.value)}
                    />
                    <Group grow>
                      <TextInput
                        label="Port"
                        value={sqlPort}
                        onChange={(e) => setSqlPort(e.currentTarget.value)}
                      />
                      <TextInput
                        label="Database"
                        value={sqlDatabase}
                        onChange={(e) => setSqlDatabase(e.currentTarget.value)}
                      />
                    </Group>
                    <Group grow>
                      <TextInput
                        label="SQL User"
                        value={sqlUser}
                        onChange={(e) => setSqlUser(e.currentTarget.value)}
                      />
                      <PasswordInput
                        label="SQL Password"
                        description="Không lưu — chỉ dùng lúc đăng nhập"
                        value={sqlPassword}
                        onChange={(e) => setSqlPassword(e.currentTarget.value)}
                      />
                    </Group>
                    </>
                  )}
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
    </Document>
  );
}
