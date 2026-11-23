// SPDX-FileCopyrightText: Copyright Orangebot, Inc. and Medplum contributors
// SPDX-License-Identifier: Apache-2.0
import { getAppLanguage, setAppLanguage, translate } from './language';

describe('language', () => {
  afterEach(() => {
    localStorage.clear();
    document.documentElement.lang = 'en';
  });

  test('defaults to English', () => {
    expect(getAppLanguage()).toBe('en');
    expect(translate('en', 'Sign out')).toBe('Sign out');
  });

  test('translates prefixed UI actions', () => {
    expect(translate('vi', 'Edit Patient')).toBe('Sửa Bệnh nhân');
    expect(translate('vi', 'New Organization')).toBe('Thêm Tổ chức');
  });

  test('stores Tiếng Việt and translates known strings', () => {
    setAppLanguage('vi');

    expect(getAppLanguage()).toBe('vi');
    expect(document.documentElement.lang).toBe('vi');
    expect(translate('vi', 'Sign out')).toBe('Đăng xuất');
    expect(translate('vi', 'Patient')).toBe('Bệnh nhân');
    expect(translate('vi', 'Not a known string')).toBe('Not a known string');
    expect(translate('vi', 'Add Name')).toBe('Thêm Tên');
    expect(translate('en', 'Add Name')).toBe('Add Name');
  });
});
