// SPDX-FileCopyrightText: Copyright Orangebot, Inc. and Medplum contributors
// SPDX-License-Identifier: Apache-2.0
import type { MantineColorScheme } from '@mantine/core';
import { Box, Divider, Flex, Menu, NativeSelect, SegmentedControl, Text, useMantineColorScheme } from '@mantine/core';
import type { LoginState, ProfileResource } from '@medplum/core';
import { formatHumanName, getReferenceString, locationUtils } from '@medplum/core';
import { useMedplumContext } from '@medplum/react-hooks';
import type { TablerIcon } from '@tabler/icons-react';
import {
  IconDeviceDesktop,
  IconLanguage,
  IconLogout,
  IconMoon,
  IconPalette,
  IconSettings,
  IconSunHigh,
  IconSwitchHorizontal,
  IconTable,
} from '@tabler/icons-react';
import cx from 'clsx';
import type { JSX } from 'react';
import { useState } from 'react';
import { ProjectLoginOption } from '../auth/ProjectLoginOption';
import type { AppLanguage } from '../i18n/language';
import { setAppLanguage, useAppLanguage, useTranslate } from '../i18n/language';
import { getAppName } from '../utils/app';
import classes from './HeaderDropdown.module.css';

type AppShellLayoutVersion = 'v1' | 'v2';

const MENU_ICON_COLOR = 'var(--mantine-color-dimmed)';

const LANGUAGE_OPTIONS: { value: AppLanguage; label: string }[] = [
  { value: 'en', label: 'English' },
  { value: 'vi', label: 'Tiếng Việt' },
];

const LAYOUT_OPTIONS: { label: string; value: AppShellLayoutVersion }[] = [
  { label: 'v1', value: 'v1' },
  { label: 'v2', value: 'v2' },
];

function ThemeOptionLabel({ Icon, label }: { readonly Icon: TablerIcon; readonly label: string }): JSX.Element {
  return (
    <span aria-label={label} style={{ display: 'flex' }}>
      <Icon size={16} color={MENU_ICON_COLOR} aria-hidden />
    </span>
  );
}

function HeaderDropdownDivider(): JSX.Element {
  return <Divider my={4} mx={4} className={classes.divider} />;
}

function isSameLogin(a: LoginState, b: LoginState | undefined): boolean {
  if (!b) {
    return false;
  }
  return a.project.reference === b.project.reference && a.profile.reference === b.profile.reference;
}

function getLoginKey(login: LoginState): string {
  return `${login.project.reference}-${login.profile.reference}`;
}

export interface HeaderDropdownProps {
  readonly version?: string;
  readonly showLayoutVersionToggle?: boolean;
}

export function HeaderDropdown(props: HeaderDropdownProps): JSX.Element {
  const context = useMedplumContext();
  const { medplum, profile, navigate } = context;
  const activeLogin = medplum.getActiveLogin();
  const logins = medplum.getLogins();
  const recentLogins = logins.filter((login) => !isSameLogin(login, activeLogin));
  const project = medplum.getProject();
  const { colorScheme, setColorScheme } = useMantineColorScheme();
  const language = useAppLanguage();
  const t = useTranslate();
  const themeOptions: { value: string; label: JSX.Element }[] = [
    { value: 'light', label: <ThemeOptionLabel Icon={IconSunHigh} label={t('Light')} /> },
    { value: 'auto', label: <ThemeOptionLabel Icon={IconDeviceDesktop} label={t('System')} /> },
    { value: 'dark', label: <ThemeOptionLabel Icon={IconMoon} label={t('Dark')} /> },
  ];
  const [layoutVersion] = useState(
    () => (localStorage['appShellLayoutVersion'] as AppShellLayoutVersion | undefined) ?? 'v1'
  );
  const showLayoutToggle = props.showLayoutVersionToggle ?? true;

  const projectDisplay = project?.name ?? medplum.getActiveLogin()?.project.display;
  const profileDisplay = activeLogin?.profile.display ?? (profile ? formatHumanName(profile.name?.[0]) : undefined);

  function switchLogin(login: LoginState): void {
    medplum
      .setActiveLogin(login)
      .then(() => locationUtils.reload())
      .catch(console.error);
  }

  return (
    <>
      <Box className={classes.accountSection}>
        <Box className={classes.projectOption}>
          <ProjectLoginOption projectDisplay={projectDisplay} profileDisplay={profileDisplay} selected />
        </Box>
      </Box>
      {recentLogins.length > 0 && (
        <>
          <HeaderDropdownDivider />
          <Box className={classes.projectList} role="group" aria-label={t('Projects')}>
            {recentLogins.map((login) => (
              <Menu.Item
                key={getLoginKey(login)}
                className={classes.recentProjectItem}
                onClick={() => switchLogin(login)}
              >
                <Box className={classes.projectOption}>
                  <ProjectLoginOption projectDisplay={login.project.display} profileDisplay={login.profile.display} />
                </Box>
              </Menu.Item>
            ))}
          </Box>
        </>
      )}
      <Box className={classes.menuFooter}>
        <HeaderDropdownDivider />
        <Menu.Item
          leftSection={<IconSwitchHorizontal size={16} color={MENU_ICON_COLOR} />}
          onClick={() => navigate('/signin')}
        >
          <Text size="sm">{t('Switch to another project')}</Text>
        </Menu.Item>
        <Menu.Item
          leftSection={<IconSettings size={16} color={MENU_ICON_COLOR} />}
          onClick={() => navigate(`/${getReferenceString(profile as ProfileResource)}`)}
        >
          <Text size="sm">{t('Account settings')}</Text>
        </Menu.Item>

        <Flex className={classes.languageRow} align="center">
          <Flex align="center" gap="xs">
            <IconLanguage size={16} color={MENU_ICON_COLOR} />
            <Text size="sm">{t('Language')}</Text>
          </Flex>
          <NativeSelect
            className={classes.languageSelect}
            size="xs"
            radius="xl"
            aria-label={t('Language')}
            value={language}
            data={LANGUAGE_OPTIONS}
            onChange={(event) => setAppLanguage(event.currentTarget.value as AppLanguage)}
          />
        </Flex>

        <Flex className={classes.settingsRow} align="center" pl="sm" pr="xs" py="xs">
          <Flex align="center" gap="xs">
            <IconPalette size={16} color={MENU_ICON_COLOR} />
            <Text size="sm">{t('Appearance')}</Text>
          </Flex>
          <Box className={classes.settingsControlWrapper}>
            <SegmentedControl
              classNames={{ root: cx(classes.segmentedControl, classes.appearanceControl) }}
              size="xs"
              radius="xl"
              withItemsBorders={false}
              value={colorScheme}
              onChange={(newValue) => setColorScheme(newValue as MantineColorScheme)}
              data={themeOptions}
              aria-label={t('Color scheme')}
            />
          </Box>
        </Flex>
        {showLayoutToggle && (
          <Flex className={classes.settingsRow} align="center" pl="sm" pr="xs" py="xs">
            <Flex align="center" gap="xs">
              <IconTable size={16} color={MENU_ICON_COLOR} />
              <Text size="sm">{t('Layout')}</Text>
            </Flex>
            <Box className={classes.settingsControlWrapper}>
              <SegmentedControl
                classNames={{ root: cx(classes.segmentedControl, classes.layoutControl) }}
                size="xs"
                radius="xl"
                withItemsBorders={false}
                value={layoutVersion}
                onChange={(newValue) => {
                  localStorage['appShellLayoutVersion'] = newValue;
                  locationUtils.reload();
                }}
                data={LAYOUT_OPTIONS}
                aria-label={t('App shell layout version')}
              />
            </Box>
          </Flex>
        )}
        <Menu.Item
          leftSection={<IconLogout size={16} color={MENU_ICON_COLOR} />}
          onClick={async () => {
            await medplum.signOut();
            navigate('/signin');
          }}
        >
          <Text size="sm">{t('Sign out')}</Text>
        </Menu.Item>
        <HeaderDropdownDivider />
        <Text size="xs" c="dimmed" fw={500} my="sm" ta="center">
          {getAppName()} {props.version}
        </Text>
      </Box>
    </>
  );
}
