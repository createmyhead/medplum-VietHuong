import { Alert, Button, Checkbox, Stack, Text, TextInput, Title } from '@mantine/core';
import { normalizeErrorString } from '@medplum/core';
import type { ProjectMembership } from '@medplum/fhirtypes';
import { Document, PasswordInput, useMedplum } from '@medplum/react';
import { useTranslate } from '@viethuong/i18n';
import React, { useState } from 'react';
import { SITES } from '../sites';

/**
 * Đăng nhập 1 bước: email + mật khẩu cùng lúc (không qua Continue rồi mới hiện password).
 */
export function StaffSignInForm(props: { onSuccess: () => void }): React.JSX.Element {
  const medplum = useMedplum();
  const t = useTranslate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [loginId, setLoginId] = useState<string>();
  const [memberships, setMemberships] = useState<ProjectMembership[]>();

  const finishWithCode = async (code: string): Promise<void> => {
    await medplum.processCode(code);
    props.onSuccess();
  };

  const submitCredentials = async (e: React.FormEvent): Promise<void> => {
    e.preventDefault();
    setError(undefined);
    setLoading(true);
    try {
      const res = await medplum.startLogin({
        email: email.trim(),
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
        setError('Tài khoản bật MFA — dùng form MFA tạm thời chưa hỗ trợ trên HIS; tắt MFA cho user demo.');
        return;
      }
      setError('Đăng nhập chưa hoàn tất');
    } catch (err) {
      setError(normalizeErrorString(err));
    } finally {
      setLoading(false);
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
      setError(normalizeErrorString(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <Document width={400} px="xl" py="xl" bdrs="md">
      <Stack gap="md">
        <div>
          <Title order={2}>{t('Sign In')} — HIS Việt Hương</Title>
          <Text c="dimmed" size="sm" mt={4}>
            {SITES.map((s) => s.code).join(' · ')}
          </Text>
        </div>

        {error && (
          <Alert color="red" title={t('Error')}>
            {error}
          </Alert>
        )}

        {memberships && loginId ? (
          <Stack gap="sm">
            <Text size="sm">Chọn hồ sơ làm việc:</Text>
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
              <TextInput
                label="Email"
                type="email"
                name="email"
                placeholder="name@domain.com"
                required
                autoFocus
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.currentTarget.value)}
              />
              <PasswordInput
                label={t('Password')}
                name="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.currentTarget.value)}
              />
              <Checkbox
                label={t('Remember me')}
                size="xs"
                checked={remember}
                onChange={(e) => setRemember(e.currentTarget.checked)}
              />
              <Button type="submit" fullWidth loading={loading}>
                {t('Sign In')}
              </Button>
            </Stack>
          </form>
        )}
      </Stack>
    </Document>
  );
}
