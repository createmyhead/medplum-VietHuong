import { useMedplumProfile } from '@medplum/react';
import { useEffect, useState } from 'react';
import { useActiveSite } from './useActiveSite';
import { winsoftMenuQuyen } from '../lib/legacy-api';

export type WinsoftMenuState = {
  loading: boolean;
  /** null = không phải tài khoản WinSoft (hoặc chưa đọc được) → dùng phân quyền HIS */
  allowed: Set<string> | null;
  /** Tài khoản WinSoft chưa được phân quyền menu nào (e.Medical: "Chưa được phân quyền!") */
  empty: boolean;
  error?: string;
};

const cache = new Map<string, WinsoftMenuState>();
const listeners = new Set<() => void>();

/** Quyền menu WinSoft (MenuSecurity) → các tab ribbon được thấy, như e.Medical. Đọc 1 lần mỗi phiên + cơ sở. */
export function useWinsoftMenu(): WinsoftMenuState {
  const { site } = useActiveSite();
  const profile = useMedplumProfile();
  const site0 = site?.cskcbCode || '';
  // Khóa theo người dùng + cơ sở (đổi tài khoản không dùng lại quyền cũ)
  const code = site0 && profile?.id ? `${site0}|${profile.id}` : '';
  const [, force] = useState(0);
  useEffect(() => {
    const fn = (): void => force((x) => x + 1);
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }, []);
  useEffect(() => {
    if (!code || cache.has(code)) return;
    cache.set(code, { loading: true, allowed: null, empty: false });
    winsoftMenuQuyen(site0)
      .then((r) => {
        if (!r.winsoft) cache.set(code, { loading: false, allowed: null, empty: false });
        else if (!r.ok) cache.set(code, { loading: false, allowed: null, empty: false, error: r.error });
        else cache.set(code, { loading: false, allowed: new Set(r.ribbon || []), empty: !r.menuCount });
      })
      .catch((e: Error) => cache.set(code, { loading: false, allowed: null, empty: false, error: e.message }))
      .finally(() => listeners.forEach((l) => l()));
  }, [code]);
  return (code && cache.get(code)) || { loading: !!code, allowed: null, empty: false };
}

export function resetWinsoftMenuCache(): void {
  cache.clear();
}
