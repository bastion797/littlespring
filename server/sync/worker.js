/* Littlespring sync service: a tiny mailbox for encrypted sync files, on Cloudflare Workers + D1 (free plan).
   The app locks everything on the device (AES-256-GCM, a random key that never leaves your devices) before sending it,
   so this service only ever stores scrambled bytes. It knows no names, emails or passwords.

   GET    /v/<id>   the latest file          (Authorization: Bearer <access key>; If-None-Match: <ver> → 304)
   PUT    /v/<id>   save a new file          (body {ver: the version it replaces (0 = new), doc}; 409 when someone else saved first)
   DELETE /v/<id>   delete it
   POST   /p/<code> leave a linking parcel   (already locked with the short link code; kept 10 minutes)
   GET    /p/<code> pick it up (once)
   An id's access key is fixed by whoever saves it first; the service stores only a hash of it.

   Abuse limits (one person must not use up the free plan for everyone): per-address rate limits on writes and on
   new syncs/link codes, a size cap, and a daily clean-up of expired link codes and syncs nobody has used for 400 days.
   Nothing is logged: no request logs or analytics are turned on, and nothing here writes addresses down. */

const PART = 900000;              // characters per stored piece (D1 keeps up to 2 MB a value)
const MAX_DOC = 24 * 1024 * 1024; // biggest sync file accepted
const MAX_PAIR = 8192, PAIR_TTL = 10 * 60e3;
const IDLE = 400 * 864e5;         // a sync nobody has opened for this long is removed (devices still have the data and upload it again)
const CORS = { 'Access-Control-Allow-Origin': '*', 'Access-Control-Allow-Methods': 'GET, PUT, POST, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, If-None-Match', 'Access-Control-Expose-Headers': 'ETag', 'Access-Control-Max-Age': '86400' };
const out = (status, body, h = {}) => new Response(body == null ? null : typeof body === 'string' ? body : JSON.stringify(body), { status, headers: { ...CORS, 'Content-Type': 'application/json', 'Cache-Control': 'no-store', ...h } });
const okId = s => /^[A-Za-z0-9_-]{16,64}$/.test(s);
async function sha(s) { const b = new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))); return [...b].map(x => x.toString(16).padStart(2, '0')).join(''); }
function same(a, b) { if (a.length !== b.length) return false; let d = 0; for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i); return d === 0; }
const bearer = req => ((req.headers.get('Authorization') || '').match(/^Bearer ([A-Za-z0-9_-]{20,200})$/) || [])[1] || '';

// per-address limits (Workers rate limiting; missing bindings, e.g. in local tests, mean no limit)
async function slow(env, name, req) {
  const rl = env[name]; if (!rl) return false;
  try { const { success } = await rl.limit({ key: req.headers.get('CF-Connecting-IP') || 'none' }); return !success; } catch (e) { return false; }
}
const busy = () => out(429, { error: 'busy' }, { 'Retry-After': '60' });

async function vault(req, env, id) {
  const db = env.DB, key = bearer(req);
  if (!key) return out(401, { error: 'no key' });
  if (req.method !== 'GET' && await slow(env, 'RL_WRITE', req)) return busy();
  const row = await db.prepare('SELECT auth, ver, tag, at FROM vault WHERE id = ?').bind(id).first();
  if (row && !same(row.auth, await sha(key))) return out(403, { error: 'wrong key' });
  if (!row && req.method === 'PUT' && await slow(env, 'RL_NEW', req)) return busy();
  if (req.method === 'GET') {
    if (!row) return out(404, { error: 'none' });
    if (req.headers.get('If-None-Match') === String(row.ver)) return out(304, null, { ETag: String(row.ver) });
    const { results } = await db.prepare('SELECT data FROM part WHERE id = ? AND tag = ? ORDER BY i').bind(id, row.tag).all();
    return out(200, '{"ver":' + row.ver + ',"at":' + row.at + ',"doc":' + results.map(r => r.data).join('') + '}', { ETag: String(row.ver) });
  }
  if (req.method === 'DELETE') {
    if (row) await db.batch([db.prepare('DELETE FROM part WHERE id = ?').bind(id), db.prepare('DELETE FROM vault WHERE id = ?').bind(id)]);
    return out(200, { ok: true });
  }
  if (req.method === 'PUT') {
    const text = await req.text();
    if (text.length > MAX_DOC) return out(413, { error: 'too big' });
    let body; try { body = JSON.parse(text); } catch (e) { return out(400, { error: 'bad json' }); }
    if (!body || typeof body.doc !== 'object' || !Number.isInteger(body.ver)) return out(400, { error: 'bad body' });
    const cur = row ? row.ver : 0;
    if (body.ver !== cur) return out(409, { error: 'changed', ver: cur });
    const doc = JSON.stringify(body.doc), ver = cur + 1, at = Date.now(), tag = crypto.randomUUID(), parts = [];
    for (let i = 0; i * PART < doc.length; i++) parts.push(doc.slice(i * PART, (i + 1) * PART));
    // one transaction: store the pieces, swap the version only if nobody saved in between, then drop every piece
    // that isn't the current file's (a loser's pieces go too)
    const swap = row
      ? db.prepare('UPDATE vault SET ver = ?, tag = ?, size = ?, at = ? WHERE id = ? AND ver = ?').bind(ver, tag, doc.length, at, id, cur)
      : db.prepare('INSERT OR IGNORE INTO vault (id, auth, ver, tag, size, at) VALUES (?, ?, ?, ?, ?, ?)').bind(id, await sha(key), ver, tag, doc.length, at);
    const res = await db.batch([
      ...parts.map((p, i) => db.prepare('INSERT INTO part (id, tag, i, data) VALUES (?, ?, ?, ?)').bind(id, tag, i, p)),
      swap,
      db.prepare('DELETE FROM part WHERE id = ? AND tag <> (SELECT tag FROM vault WHERE id = ?)').bind(id, id),
    ]);
    if (!res[parts.length].meta.changes) return out(409, { error: 'changed' });
    return out(200, { ver, at });
  }
  return out(405, { error: 'method' });
}

async function pair(req, env, code) {
  const db = env.DB, now = Date.now();
  if (req.method === 'POST') {
    const text = await req.text();
    if (!text || text.length > MAX_PAIR) return out(413, { error: 'size' });
    if (!/^[A-Za-z0-9+/=_-]{8,40}\.[A-Za-z0-9+/=_-]{16,}$/.test(text)) return out(400, { error: 'bad' });
    if (await slow(env, 'RL_NEW', req)) return busy();
    const r = await db.prepare('INSERT OR IGNORE INTO pair (code, data, exp) VALUES (?, ?, ?)').bind(code, text, now + PAIR_TTL).run();
    return r.meta.changes ? out(200, { ok: true, exp: now + PAIR_TTL }) : out(409, { error: 'taken' });
  }
  if (req.method === 'GET') {
    if (await slow(env, 'RL_WRITE', req)) return busy();
    const row = await db.prepare('DELETE FROM pair WHERE code = ? RETURNING data, exp').bind(code).first();
    if (!row || row.exp < now) return out(404, { error: 'none' });
    return out(200, row.data);
  }
  return out(405, { error: 'method' });
}

export default {
  async fetch(req, env) {
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: CORS });
    const m = new URL(req.url).pathname.match(/^\/(v|p)\/([^/]+)$/);
    try {
      if (m && okId(m[2])) return m[1] === 'v' ? await vault(req, env, m[2]) : await pair(req, env, m[2]);
      if (new URL(req.url).pathname === '/') return out(200, { littlespring: 'sync', ok: true });
      return out(404, { error: 'not here' });
    } catch (e) {
      return out(500, { error: 'server' });
    }
  },
  // daily clean-up (cron in wrangler.toml)
  async scheduled(ev, env) {
    const db = env.DB, now = Date.now();
    await db.batch([
      db.prepare('DELETE FROM pair WHERE exp < ?').bind(now),
      db.prepare('DELETE FROM part WHERE id IN (SELECT id FROM vault WHERE at < ?)').bind(now - IDLE),
      db.prepare('DELETE FROM vault WHERE at < ?').bind(now - IDLE),
    ]);
  },
};
