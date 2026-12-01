import { Modal } from '@mantine/core';
import React, { useEffect, useMemo, useState } from 'react';
import { getLegacyConnForRequest } from '../lib/legacy-session';
import type { SyncSource } from '../lib/sync-api';
import { WinsoftSyncPanel } from './WinsoftSyncPanel';

/** Màn đăng nhập ghi cờ này khi người dùng chọn "hỏi sync CSDL sau khi đăng nhập". */
export const SYNC_OFFER_KEY = 'vh.sync.offer.v1';

/**
 * Sau khi đăng nhập WinSoft trên máy dev: hỏi có sync CSDL của server vừa kết nối về máy không
 * (mỗi server = 1 container SQL Server riêng). Dùng chung WinsoftSyncPanel của màn DB WinSoft.
 */
export function PostLoginSyncPrompt(): React.JSX.Element | null {
  const [offer, setOffer] = useState<SyncSource | null>(null);

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(SYNC_OFFER_KEY);
      if (raw) setOffer(JSON.parse(raw) as SyncSource);
    } catch {
      /* ignore */
    }
  }, []);

  const source = useMemo((): SyncSource | null => {
    if (!offer) return null;
    // Mật khẩu SQL nhập lúc đăng nhập chỉ nằm trong sessionStorage của tab này; kết nối đã lưu trên server thì không cần
    const conn = offer.host ? getLegacyConnForRequest(offer.cskcbCode) : {};
    return { ...offer, password: conn.password };
  }, [offer]);

  const close = (): void => {
    try {
      sessionStorage.removeItem(SYNC_OFFER_KEY);
    } catch {
      /* ignore */
    }
    setOffer(null);
  };

  if (!source) return null;
  return (
    <Modal opened onClose={close} title="Sync CSDL WinSoft về máy dev" size="xl">
      <WinsoftSyncPanel source={source} offerToken={1} onDecline={close} />
    </Modal>
  );
}
