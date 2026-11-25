/** Kết nối SQL WinSoft trong phiên trình duyệt (sau login) — không commit. */

const LS_SQL = 'vh.legacy.db.conn.v1';
const SS_SQL_PASSWORD = 'vh.legacy.db.sqlPassword';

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
  const saved = readLegacyConnSaved();
  let password = '';
  try {
    password = sessionStorage.getItem(SS_SQL_PASSWORD) || '';
  } catch {
    /* ignore */
  }
  if (!password) {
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
