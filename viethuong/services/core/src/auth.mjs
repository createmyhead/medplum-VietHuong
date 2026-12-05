/**
 * Bearer Medplum access token → membership → CSKCB codes allowed for this caller.
 * Never trust client-supplied cskcbCode alone for mutating APIs.
 */

const MEDPLUM_BASE = (process.env.MEDPLUM_BASE_URL || 'http://localhost:8103').replace(/\/$/, '');
const MA_CSKCB = 'https://viethuong.vn/fhir/sid/ma-cskcb';
const CORS_ORIGINS = (process.env.CORS_ORIGINS || 'http://localhost:3010,http://127.0.0.1:3010')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

/** @type {Map<string, { at: number, caller: object }>} */
const cache = new Map();
const CACHE_MS = 30_000;

/** Web HIS mở từ máy khác cùng server (IP LAN / Tailscale): cho phép origin cùng hostname, cổng web 3010–3012. */
function sameServerOrigin(req, origin) {
  try {
    const o = new URL(origin);
    const host = String(req.headers.host || '').replace(/:\d+$/, '').replace(/^\[|\]$/g, '');
    return !!host && o.hostname === host && ['3010', '3011', '3012'].includes(o.port);
  } catch {
    return false;
  }
}

export function corsHeaders(req) {
  const origin = req.headers.origin || '';
  const allow =
    CORS_ORIGINS.includes('*') || CORS_ORIGINS.includes(origin) || sameServerOrigin(req, origin) ? origin || CORS_ORIGINS[0] : CORS_ORIGINS[0];
  return {
    'access-control-allow-origin': allow || '*',
    'access-control-allow-methods': 'GET,POST,OPTIONS',
    'access-control-allow-headers': 'content-type,authorization',
    vary: 'Origin',
  };
}

/**
 * @param {import('node:http').IncomingMessage} req
 * @param {import('pg').Pool} pool
 * @returns {Promise<{
 *   email?: string,
 *   profileRef?: string,
 *   isSystemWide: boolean,
 *   organizationIds: string[],
 *   cskcbCodes: string[],
 * } | null>}
 */
export async function resolveCaller(req, pool) {
  const auth = req.headers.authorization || '';
  if (!auth.startsWith('Bearer ')) return null;
  const token = auth.slice(7).trim();
  if (!token) return null;

  const hit = cache.get(token);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.caller;

  const meRes = await fetch(`${MEDPLUM_BASE}/auth/me`, {
    headers: { authorization: `Bearer ${token}`, accept: 'application/fhir+json, application/json' },
  });
  if (!meRes.ok) return null;
  const me = await meRes.json();

  const membership = me.membership || me.projectMembership || {};
  const profileRef = membership.profile?.reference || me.profile?.reference;
  const email = me.profile?.telecom?.find?.((t) => t.system === 'email')?.value || me.login?.email;

  /** @type {string[]} */
  const organizationIds = [];
  for (const grant of membership.access || []) {
    for (const p of grant.parameter || []) {
      if (p.name === 'organization' && p.valueReference?.reference) {
        const id = String(p.valueReference.reference).replace(/^Organization\//, '');
        if (id) organizationIds.push(id);
      }
    }
  }

  const isSystemWide = organizationIds.length === 0 && !!membership.admin;

  /** @type {string[]} */
  let cskcbCodes = [];
  if (organizationIds.length) {
    const { rows } = await pool.query(
      `SELECT cskcb_code, fhir_org_id FROM site WHERE fhir_org_id::text = ANY($1::text[])`,
      [organizationIds]
    );
    cskcbCodes = rows.map((r) => r.cskcb_code).filter(Boolean);

    // Fallback: resolve CSKCB from Medplum Organization identifier when site.fhir_org_id not synced
    if (!cskcbCodes.length) {
      for (const oid of organizationIds) {
        try {
          const orgRes = await fetch(`${MEDPLUM_BASE}/fhir/R4/Organization/${oid}`, {
            headers: { authorization: `Bearer ${token}`, accept: 'application/fhir+json' },
          });
          if (!orgRes.ok) continue;
          const org = await orgRes.json();
          const code = (org.identifier || []).find((i) => i.system === MA_CSKCB)?.value;
          if (code) cskcbCodes.push(code);
        } catch {
          /* ignore */
        }
      }
    }
  } else if (isSystemWide) {
    const { rows } = await pool.query(`SELECT cskcb_code FROM site ORDER BY cskcb_code`);
    cskcbCodes = rows.map((r) => r.cskcb_code);
  }

  const caller = {
    email,
    profileRef,
    isSystemWide,
    organizationIds,
    cskcbCodes: [...new Set(cskcbCodes)],
  };
  cache.set(token, { at: Date.now(), caller });
  return caller;
}

/**
 * Resolve effective CSKCB for this request: must be in caller's allowed set.
 * @param {{ cskcbCodes: string[], isSystemWide: boolean }} caller
 * @param {string | undefined | null} requested
 */
export function resolveCskcb(caller, requested) {
  const reqCode = (requested || '').trim();
  if (caller.isSystemWide) {
    if (reqCode) return reqCode;
    return caller.cskcbCodes[0] || null;
  }
  if (reqCode) {
    if (!caller.cskcbCodes.includes(reqCode)) return null;
    return reqCode;
  }
  return caller.cskcbCodes.length === 1 ? caller.cskcbCodes[0] : null;
}
