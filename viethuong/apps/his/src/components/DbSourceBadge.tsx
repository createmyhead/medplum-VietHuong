import { Badge, Tooltip } from '@mantine/core';
import React, { useEffect, useState } from 'react';
import { legacySource, type LegacySourceInfo } from '../lib/legacy-api';

/** Thanh đầu trang: đang đọc CSDL WinSoft nào cho cơ sở — server production (chỉ đọc) hay bản sao trên máy dev. */
export function DbSourceBadge(props: { cskcbCode?: string }): React.JSX.Element | null {
  const [info, setInfo] = useState<LegacySourceInfo>();
  useEffect(() => {
    if (!props.cskcbCode) return undefined;
    const code = props.cskcbCode;
    const load = (): void => {
      legacySource(code)
        .then(setInfo)
        .catch((e: Error) => setInfo({ ok: false, error: e.message }));
    };
    load();
    const t = window.setInterval(load, 60000);
    window.addEventListener('focus', load);
    return () => {
      window.clearInterval(t);
      window.removeEventListener('focus', load);
    };
  }, [props.cskcbCode]);

  if (!props.cskcbCode || !info) return null;
  if (!info.ok) {
    return (
      <Tooltip label={info.error} multiline w={420}>
        <Badge size="sm" color="red" variant="light">
          CSDL WinSoft: chưa kết nối
        </Badge>
      </Tooltip>
    );
  }
  if (info.kind === 'copy') {
    const at = info.lastSync?.at ? new Date(info.lastSync.at).toLocaleString('vi-VN') : 'chưa sync';
    return (
      <Tooltip
        label={`Đang đọc bản sao trên máy dev (${info.host} · ${info.database}) — dữ liệu tới lần sync ${at}${
          info.chosen ? '' : '. Chưa chọn nguồn: gateway tự dùng bản sao vì không có kết nối production trong phiên này'
        }`}
        multiline
        w={420}
      >
        <Badge size="sm" color="orange" variant="light">
          CSDL: bản sao máy dev · sync {at}
          {info.lastSync && !info.lastSync.ok ? ' (có lỗi)' : ''}
        </Badge>
      </Tooltip>
    );
  }
  return (
    <Tooltip label={`Đọc trực tiếp server WinSoft ${info.host} · ${info.database} (chỉ đọc)`}>
      <Badge size="sm" color="blue" variant="light">
        CSDL: production · {info.host} (chỉ đọc)
      </Badge>
    </Tooltip>
  );
}
