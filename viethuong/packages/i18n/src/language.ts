// SPDX-FileCopyrightText: Copyright Orangebot, Inc. and Medplum contributors
// SPDX-License-Identifier: Apache-2.0
import { useSyncExternalStore } from 'react';
import { vi } from './vi';

export type AppLanguage = 'en' | 'vi';

const STORAGE_KEY = 'viethuong.language';

const listeners = new Set<() => void>();

export function getAppLanguage(): AppLanguage {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'vi' ? 'vi' : 'en';
  } catch {
    return 'en';
  }
}

export function setAppLanguage(language: AppLanguage): void {
  localStorage.setItem(STORAGE_KEY, language);
  if (typeof document !== 'undefined') {
    document.documentElement.lang = language;
  }
  for (const listener of listeners) {
    listener();
  }
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useAppLanguage(): AppLanguage {
  return useSyncExternalStore(subscribe, getAppLanguage, getAppLanguage);
}

const PREFIXES: readonly [string, string][] = [
  ['Add ', 'Thêm'],
  ['Remove ', 'Gỡ'],
  ['Edit ', 'Sửa'],
  ['Delete ', 'Xóa'],
  ['Create ', 'Tạo'],
  ['New ', 'Thêm'],
  ['View ', 'Xem'],
  ['Open ', 'Mở'],
  ['Close ', 'Đóng'],
  ['Save ', 'Lưu'],
  ['Select ', 'Chọn'],
  ['Search ', 'Tìm'],
  ['Show ', 'Hiện'],
  ['Hide ', 'Ẩn'],
  ['Update ', 'Cập nhật'],
  ['Upload ', 'Tải lên'],
  ['Download ', 'Tải xuống'],
  ['Export ', 'Xuất'],
  ['Import ', 'Nhập'],
  ['Resend ', 'Gửi lại'],
  ['Reset ', 'Đặt lại'],
  ['Reload ', 'Tải lại'],
  ['Rebuild ', 'Dựng lại'],
  ['Reindex ', 'Lập chỉ mục lại'],
];

const SUFFIXES: readonly [string, string][] = [
  [' Applied', ' đang áp dụng'],
  [' successfully', ' thành công'],
  [' Failed', ' thất bại'],
  [' Error', ' lỗi'],
  ['...', '...'],
];

export function translate(language: AppLanguage, text: string): string {
  if (language !== 'vi' || !text) {
    return text;
  }
  const direct = vi[text];
  if (direct) {
    return direct;
  }
  for (const [prefix, label] of PREFIXES) {
    if (text.startsWith(prefix)) {
      const rest = text.slice(prefix.length);
      const translatedRest = vi[rest] ?? (rest ? translate('vi', rest) : '');
      if (translatedRest && translatedRest !== rest) {
        return `${label} ${translatedRest}`.trim();
      }
    }
  }
  for (const [suffix, label] of SUFFIXES) {
    if (text.endsWith(suffix) && text.length > suffix.length) {
      const rest = text.slice(0, -suffix.length);
      const translatedRest = vi[rest] ?? translate('vi', rest);
      if (translatedRest && translatedRest !== rest) {
        return `${translatedRest}${label}`;
      }
    }
  }
  // "New Patient", "1 Filter Applied", etc. already covered; try last token for resource types.
  const parts = text.split(' ');
  if (parts.length === 2) {
    const [first, second] = parts;
    const t1 = vi[first];
    const t2 = vi[second];
    if (t1 && t2) {
      return `${t1} ${t2}`;
    }
  }
  return text;
}

export function useTranslate(): (text: string) => string {
  const language = useAppLanguage();
  return (text: string) => translate(language, text);
}
