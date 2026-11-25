import { Alert, Button, PasswordInput, Stack, Text, Title } from '@mantine/core';
import { showNotification } from '@mantine/notifications';
import { useMedplum, useMedplumProfile } from '@medplum/react';
import React, { useState } from 'react';

/** WinSoft ChangePass — đổi mật khẩu tài khoản đang đăng nhập. */
export function ChangePasswordPage(): React.JSX.Element {
  const medplum = useMedplum();
  const profile = useMedplumProfile();
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);

  const email =
    profile?.resourceType === 'Practitioner'
      ? profile.telecom?.find((t) => t.system === 'email')?.value
      : undefined;

  const submit = async (): Promise<void> => {
    if (!email) {
      showNotification({ color: 'red', message: 'Không tìm thấy email trên hồ sơ' });
      return;
    }
    if (!oldPassword || !newPassword) {
      showNotification({ color: 'red', message: 'Nhập mật khẩu cũ và mới' });
      return;
    }
    if (newPassword !== confirm) {
      showNotification({ color: 'red', message: 'Mật khẩu mới không khớp' });
      return;
    }
    if (newPassword.length < 8) {
      showNotification({ color: 'red', message: 'Mật khẩu mới tối thiểu 8 ký tự' });
      return;
    }
    setBusy(true);
    try {
      await medplum.post('auth/changePassword', {
        oldPassword,
        newPassword,
      });
      showNotification({ color: 'teal', message: 'Đã đổi mật khẩu' });
      setOldPassword('');
      setNewPassword('');
      setConfirm('');
    } catch (err) {
      showNotification({
        color: 'red',
        message: (err as Error).message || 'Đổi mật khẩu thất bại',
      });
    } finally {
      setBusy(false);
    }
  };

  return (
    <Stack gap="md" maw={420}>
      <div>
        <Title order={2}>Đổi mật khẩu</Title>
        <Text c="dimmed" size="sm">
          WinSoft ChangePass · {email || profile?.resourceType || '—'}
        </Text>
      </div>
      {!email && (
        <Alert color="orange">Hồ sơ không có email — liên hệ QT để đặt lại mật khẩu.</Alert>
      )}
      <PasswordInput
        label="Mật khẩu hiện tại"
        value={oldPassword}
        onChange={(e) => setOldPassword(e.currentTarget.value)}
      />
      <PasswordInput
        label="Mật khẩu mới"
        value={newPassword}
        onChange={(e) => setNewPassword(e.currentTarget.value)}
      />
      <PasswordInput
        label="Nhập lại mật khẩu mới"
        value={confirm}
        onChange={(e) => setConfirm(e.currentTarget.value)}
      />
      <Button loading={busy} onClick={() => void submit()} disabled={!email}>
        Lưu mật khẩu
      </Button>
    </Stack>
  );
}
