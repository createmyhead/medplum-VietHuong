/**
 * Bộ định tuyến chung cho các phân hệ core (KSK, danh mục, dược lâm sàng, BHYT, CĐHA, hệ thống…).
 * Mọi route đều gắn cskcb_code theo membership (cskcbOrForbid) — không tin cskcbCode từ client.
 */
export class ApiError extends Error {
  constructor(msg, status = 400) {
    super(msg);
    this.status = status;
  }
}

export const n = (v) => (v == null || v === '' ? 0 : Number(v));
export const day = (v) => (v ? String(v).slice(0, 10) : null);
export const round2 = (v) => Math.round(Number(v) * 100) / 100;
export const by = (caller) => caller.profileRef || caller.email || null;

/**
 * @param {string} prefix  vd '/ksk/'
 * @param {{ get?: Record<string, Function>, post?: Record<string, Function>, tx?: Record<string, Function>, noSite?: Set<string> }} routes
 *   get:  (db, cskcb, query, caller) => data
 *   post: (db, cskcb, body, caller) => data         (không transaction)
 *   tx:   (client, cskcb, body, caller) => data     (BEGIN/COMMIT)
 */
export function makeRouter(prefix, routes) {
  return async function handle({ req, url, pathName, pool, reply, readJson, cskcbOrForbid, caller }) {
    if (!pathName.startsWith(prefix)) return false;
    try {
      if (req.method === 'GET') {
        const fn = routes.get?.[pathName];
        if (!fn) return false;
        const cskcb = cskcbOrForbid(url.searchParams.get('cskcbCode'));
        if (!cskcb) return reply(403, { error: 'cskcbCode not allowed' }), true;
        const out = await fn(pool, cskcb, Object.fromEntries(url.searchParams), caller, url);
        if (out && out.__raw) {
          out.__raw();
          return true;
        }
        return reply(200, out), true;
      }
      if (req.method !== 'POST') return false;
      const post = routes.post?.[pathName];
      const tx = routes.tx?.[pathName];
      if (!post && !tx) return false;
      const body = await readJson(req);
      const cskcb = cskcbOrForbid(body.cskcbCode);
      if (!cskcb) return reply(403, { error: 'cskcbCode not allowed' }), true;
      if (post) return reply(200, await post(pool, cskcb, body, caller)), true;
      const client = await pool.connect();
      let out;
      try {
        await client.query('BEGIN');
        out = await tx(client, cskcb, body, caller);
        await client.query('COMMIT');
      } catch (err) {
        await client.query('ROLLBACK');
        throw err;
      } finally {
        client.release();
      }
      if (typeof out === 'function') out = await out(pool);
      return reply(200, out), true;
    } catch (err) {
      if (err instanceof ApiError || err?.status) return reply(err.status || 400, { error: err.message }), true;
      if (err?.code === '22P02' || err?.code === '22007' || err?.code === '22008') return reply(400, { error: `Dữ liệu không hợp lệ: ${err.message}` }), true;
      if (err?.code === '23505') return reply(409, { error: `Trùng dữ liệu: ${err.detail || err.message}` }), true;
      if (err?.code === '23514') return reply(400, { error: `Giá trị không hợp lệ: ${err.constraint || err.message}` }), true;
      throw err;
    }
  };
}
