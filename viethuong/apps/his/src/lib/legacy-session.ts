/** Kết nối SQL WinSoft trong phiên trình duyệt (sau login) — không commit. */

const LS_SQL = 'vh.legacy.db.conn.v1';
const SS_SQL_PASSWORD = 'vh.legacy.db.sqlPassword';
/** Kết nối server production theo TỪNG cơ sở (màn "Kết nối CSDL") — mật khẩu chỉ giữ trong phiên tab */
const LS_SQL_BY_SITE = 'vh.legacy.db.conn.bySite.v1';
const ssSitePassword = (code: string): string => `${SS_SQL_PASSWORD}.${code}`;

function readBySite(): Record<string, Omit<LegacySessionConn, 'password'>> {
  try {
    return JSON.parse(localStorage.getItem(LS_SQL_BY_SITE) || '{}') as Record<string, Omit<LegacySessionConn, 'password'>>;
  } catch {
    return {};
  }
}

/** Kết nối production đã lưu của cơ sở (không kèm mật khẩu) + có mật khẩu trong phiên chưa. */
export function readSiteConn(code?: string): (Omit<LegacySessionConn, 'password'> & { hasPassword: boolean }) | null {
  if (!code) return null;
  const c = readBySite()[code];
  if (!c?.host) return null;
  let hasPassword = false;
  try {
    hasPassword = !!sessionStorage.getItem(ssSitePassword(code));
  } catch {
    /* ignore */
  }
  return { ...c, hasPassword };
}

/** Lưu kết nối production cho 1 cơ sở (mật khẩu: sessionStorage, mất khi đóng tab). */
export function saveSiteConn(code: string, conn: Omit<LegacySessionConn, 'cskcbCode'>): void {
  try {
    const all = readBySite();
    all[code] = {
      host: conn.host.trim(),
      port: Number(conn.port) || 1433,
      database: (conn.database || 'iHIS_VietHuong').trim(),
      user: (conn.user || '').trim(),
      encrypt: !!conn.encrypt,
      cskcbCode: code,
    };
    localStorage.setItem(LS_SQL_BY_SITE, JSON.stringify(all));
    if (conn.password) sessionStorage.setItem(ssSitePassword(code), conn.password);
  } catch {
    /* ignore */
  }
}

export type LegacySessionConn = {
  host: string;
  port: number;
  database: string;
  user: string;
  password?: string;
  encrypt?: boolean;
  cskcbCode?: string;
};

export function saveLegacyConn(conn: {
  host?: string;
  port?: number;
  database?: string;
  user?: string;
  password?: string;
  encrypt?: boolean;
  cskcbCode?: string;
}): void {
  try {
    const prev = readLegacyConnSaved();
    const next = {
      host: (conn.host || prev?.host || '').trim(),
      port: Number(conn.port || prev?.port || 1433) || 1433,
      database: (conn.database || prev?.database || 'iHIS_VietHuong').trim(),
      user: (conn.user || prev?.user || '').trim(),
      encrypt: conn.encrypt != null ? !!conn.encrypt : !!prev?.encrypt,
      cskcbCode: conn.cskcbCode || prev?.cskcbCode,
    };
    if (next.host) {
      localStorage.setItem(LS_SQL, JSON.stringify(next));
    }
    if (conn.password) {
      sessionStorage.setItem(SS_SQL_PASSWORD, conn.password);
    }
  } catch {
    /* ignore */
  }
}

export function readLegacyConnSaved(): Omit<LegacySessionConn, 'password'> | null {
  try {
    const raw = localStorage.getItem(LS_SQL);
    return raw ? (JSON.parse(raw) as Omit<LegacySessionConn, 'password'>) : null;
  } catch {
    return null;
  }
}

/**
 * Kết nối gửi lên gateway.
 * Không có SQL password trong session → chỉ gửi cskcbCode (gateway dùng LEGACY_DQ_*).
 * Tránh gửi host/user thiếu password làm buildConfig báo «Thiếu mật khẩu».
 */
export function getLegacyConnForRequest(cskcbCode?: string): Partial<LegacySessionConn> {
  // 1) Kết nối production của đúng cơ sở (màn "Kết nối CSDL")
  if (cskcbCode) {
    const site = readSiteConn(cskcbCode);
    let sitePw = '';
    try {
      sitePw = sessionStorage.getItem(ssSitePassword(cskcbCode)) || '';
    } catch {
      /* ignore */
    }
    if (site && sitePw) return { ...site, password: sitePw, cskcbCode };
  }
  // 2) Kết nối cũ (1 bộ) — chỉ dùng khi đúng cơ sở, tránh đọc nhầm CSDL cơ sở khác
  const saved = readLegacyConnSaved();
  let password = '';
  try {
    password = sessionStorage.getItem(SS_SQL_PASSWORD) || '';
  } catch {
    /* ignore */
  }
  const sameSite = !cskcbCode || !saved?.cskcbCode || saved.cskcbCode === cskcbCode;
  if (!password || !sameSite) {
    return { cskcbCode: cskcbCode || saved?.cskcbCode };
  }
  return {
    host: saved?.host || '',
    port: saved?.port || 1433,
    database: saved?.database || 'iHIS_VietHuong',
    user: saved?.user || '',
    password,
    encrypt: saved?.encrypt,
    cskcbCode: cskcbCode || saved?.cskcbCode,
  };
}
