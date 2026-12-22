var __defProp = Object.defineProperty;
var __name = (target, value) => __defProp(target, "name", { value, configurable: true });

// worker.js
var PART = 9e5;
var MAX_DOC = 24 * 1024 * 1024;
var MAX_PAIR = 8192;
var PAIR_TTL = 10 * 6e4;
var CORS = { "Access-Control-Allow-Origin": "*", "Access-Control-Allow-Methods": "GET, PUT, POST, DELETE, OPTIONS", "Access-Control-Allow-Headers": "Authorization, Content-Type, If-None-Match", "Access-Control-Expose-Headers": "ETag", "Access-Control-Max-Age": "86400" };
var out = /* @__PURE__ */ __name((status, body, h = {}) => new Response(body == null ? null : typeof body === "string" ? body : JSON.stringify(body), { status, headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store", ...h } }), "out");
var okId = /* @__PURE__ */ __name((s) => /^[A-Za-z0-9_-]{16,64}$/.test(s), "okId");
async function sha(s) {
  const b = new Uint8Array(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(s)));
  return [...b].map((x) => x.toString(16).padStart(2, "0")).join("");
}
__name(sha, "sha");
function same(a, b) {
  if (a.length !== b.length) return false;
  let d = 0;
  for (let i = 0; i < a.length; i++) d |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return d === 0;
}
__name(same, "same");
var bearer = /* @__PURE__ */ __name((req) => ((req.headers.get("Authorization") || "").match(/^Bearer ([A-Za-z0-9_-]{20,200})$/) || [])[1] || "", "bearer");
async function vault(req, env, id) {
  const db = env.DB, key = bearer(req);
  if (!key) return out(401, { error: "no key" });
  const row = await db.prepare("SELECT auth, ver, tag, at FROM vault WHERE id = ?").bind(id).first();
  if (row && !same(row.auth, await sha(key))) return out(403, { error: "wrong key" });
  if (req.method === "GET") {
    if (!row) return out(404, { error: "none" });
    if (req.headers.get("If-None-Match") === String(row.ver)) return out(304, null, { ETag: String(row.ver) });
    const { results } = await db.prepare("SELECT data FROM part WHERE id = ? AND tag = ? ORDER BY i").bind(id, row.tag).all();
    return out(200, '{"ver":' + row.ver + ',"at":' + row.at + ',"doc":' + results.map((r) => r.data).join("") + "}", { ETag: String(row.ver) });
  }
  if (req.method === "DELETE") {
    if (row) await db.batch([db.prepare("DELETE FROM part WHERE id = ?").bind(id), db.prepare("DELETE FROM vault WHERE id = ?").bind(id)]);
    return out(200, { ok: true });
  }
  if (req.method === "PUT") {
    const text = await req.text();
    if (text.length > MAX_DOC) return out(413, { error: "too big" });
    let body;
    try {
      body = JSON.parse(text);
    } catch (e) {
      return out(400, { error: "bad json" });
    }
    if (!body || typeof body.doc !== "object" || !Number.isInteger(body.ver)) return out(400, { error: "bad body" });
    const cur = row ? row.ver : 0;
    if (body.ver !== cur) return out(409, { error: "changed", ver: cur });
    const doc = JSON.stringify(body.doc), ver = cur + 1, at = Date.now(), tag = crypto.randomUUID(), parts = [];
    for (let i = 0; i * PART < doc.length; i++) parts.push(doc.slice(i * PART, (i + 1) * PART));
    const swap = row ? db.prepare("UPDATE vault SET ver = ?, tag = ?, size = ?, at = ? WHERE id = ? AND ver = ?").bind(ver, tag, doc.length, at, id, cur) : db.prepare("INSERT OR IGNORE INTO vault (id, auth, ver, tag, size, at) VALUES (?, ?, ?, ?, ?, ?)").bind(id, await sha(key), ver, tag, doc.length, at);
    const res = await db.batch([
      ...parts.map((p, i) => db.prepare("INSERT INTO part (id, tag, i, data) VALUES (?, ?, ?, ?)").bind(id, tag, i, p)),
      swap,
      db.prepare("DELETE FROM part WHERE id = ? AND tag <> (SELECT tag FROM vault WHERE id = ?)").bind(id, id)
    ]);
    if (!res[parts.length].meta.changes) return out(409, { error: "changed" });
    return out(200, { ver, at });
  }
  return out(405, { error: "method" });
}
__name(vault, "vault");
async function pair(req, env, code) {
  const db = env.DB, now = Date.now();
  if (req.method === "POST") {
    const text = await req.text();
    if (!text || text.length > MAX_PAIR) return out(413, { error: "size" });
    await db.prepare("DELETE FROM pair WHERE exp < ?").bind(now).run();
    const r = await db.prepare("INSERT OR IGNORE INTO pair (code, data, exp) VALUES (?, ?, ?)").bind(code, text, now + PAIR_TTL).run();
    return r.meta.changes ? out(200, { ok: true, exp: now + PAIR_TTL }) : out(409, { error: "taken" });
  }
  if (req.method === "GET") {
    const row = await db.prepare("DELETE FROM pair WHERE code = ? RETURNING data, exp").bind(code).first();
    if (!row || row.exp < now) return out(404, { error: "none" });
    return out(200, row.data);
  }
  return out(405, { error: "method" });
}
__name(pair, "pair");
var worker_default = {
  async fetch(req, env) {
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: CORS });
    const m = new URL(req.url).pathname.match(/^\/(v|p)\/([^/]+)$/);
    try {
      if (m && okId(m[2])) return m[1] === "v" ? await vault(req, env, m[2]) : await pair(req, env, m[2]);
      if (new URL(req.url).pathname === "/") return out(200, { littlespring: "sync", ok: true });
      return out(404, { error: "not here" });
    } catch (e) {
      return out(500, { error: "server" });
    }
  }
};

// ../../../../../tmp/wr/node_modules/wrangler/templates/middleware/middleware-ensure-req-body-drained.ts
var drainBody = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } finally {
    try {
      if (request.body !== null && !request.bodyUsed) {
        const reader = request.body.getReader();
        while (!(await reader.read()).done) {
        }
      }
    } catch (e) {
      console.error("Failed to drain the unused request body.", e);
    }
  }
}, "drainBody");
var middleware_ensure_req_body_drained_default = drainBody;

// ../../../../../tmp/wr/node_modules/wrangler/templates/middleware/middleware-miniflare3-json-error.ts
function reduceError(e) {
  return {
    name: e?.name,
    message: e?.message ?? String(e),
    stack: e?.stack,
    cause: e?.cause === void 0 ? void 0 : reduceError(e.cause)
  };
}
__name(reduceError, "reduceError");
var jsonError = /* @__PURE__ */ __name(async (request, env, _ctx, middlewareCtx) => {
  try {
    return await middlewareCtx.next(request, env);
  } catch (e) {
    const error = reduceError(e);
    const body = JSON.stringify(error);
    const headers = {
      "Content-Type": "application/json",
      "MF-Experimental-Error-Stack": "true"
    };
    const encoded = encodeURIComponent(body);
    if (encoded.length <= 8192) {
      headers["MF-Experimental-Error-Stack-Payload"] = encoded;
    }
    return new Response(body, { status: 500, headers });
  }
}, "jsonError");
var middleware_miniflare3_json_error_default = jsonError;

// .wrangler/tmp/bundle-jd6i0M/middleware-insertion-facade.js
var __INTERNAL_WRANGLER_MIDDLEWARE__ = [
  middleware_ensure_req_body_drained_default,
  middleware_miniflare3_json_error_default
];
var middleware_insertion_facade_default = worker_default;

// ../../../../../tmp/wr/node_modules/wrangler/templates/middleware/common.ts
var __facade_middleware__ = [];
function __facade_register__(...args) {
  __facade_middleware__.push(...args.flat());
}
__name(__facade_register__, "__facade_register__");
function __facade_invokeChain__(request, env, ctx, dispatch, middlewareChain) {
  const [head, ...tail] = middlewareChain;
  const middlewareCtx = {
    dispatch,
    next(newRequest, newEnv) {
      return __facade_invokeChain__(newRequest, newEnv, ctx, dispatch, tail);
    }
  };
  return head(request, env, ctx, middlewareCtx);
}
__name(__facade_invokeChain__, "__facade_invokeChain__");
function __facade_invoke__(request, env, ctx, dispatch, finalMiddleware) {
  return __facade_invokeChain__(request, env, ctx, dispatch, [
    ...__facade_middleware__,
    finalMiddleware
  ]);
}
__name(__facade_invoke__, "__facade_invoke__");

// .wrangler/tmp/bundle-jd6i0M/middleware-loader.entry.ts
var __Facade_ScheduledController__ = class ___Facade_ScheduledController__ {
  constructor(scheduledTime, cron, noRetry) {
    this.scheduledTime = scheduledTime;
    this.cron = cron;
    this.#noRetry = noRetry;
  }
  scheduledTime;
  cron;
  static {
    __name(this, "__Facade_ScheduledController__");
  }
  #noRetry;
  noRetry() {
    if (!(this instanceof ___Facade_ScheduledController__)) {
      throw new TypeError("Illegal invocation");
    }
    this.#noRetry();
  }
};
function wrapExportedHandler(worker) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return worker;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  const fetchDispatcher = /* @__PURE__ */ __name(function(request, env, ctx) {
    if (worker.fetch === void 0) {
      throw new Error("Handler does not export a fetch() function.");
    }
    return worker.fetch(request, env, ctx);
  }, "fetchDispatcher");
  return {
    ...worker,
    fetch(request, env, ctx) {
      const dispatcher = /* @__PURE__ */ __name(function(type, init) {
        if (type === "scheduled" && worker.scheduled !== void 0) {
          const controller = new __Facade_ScheduledController__(
            Date.now(),
            init.cron ?? "",
            () => {
            }
          );
          return worker.scheduled(controller, env, ctx);
        }
      }, "dispatcher");
      return __facade_invoke__(request, env, ctx, dispatcher, fetchDispatcher);
    }
  };
}
__name(wrapExportedHandler, "wrapExportedHandler");
function wrapWorkerEntrypoint(klass) {
  if (__INTERNAL_WRANGLER_MIDDLEWARE__ === void 0 || __INTERNAL_WRANGLER_MIDDLEWARE__.length === 0) {
    return klass;
  }
  for (const middleware of __INTERNAL_WRANGLER_MIDDLEWARE__) {
    __facade_register__(middleware);
  }
  return class extends klass {
    #fetchDispatcher = /* @__PURE__ */ __name((request, env, ctx) => {
      this.env = env;
      this.ctx = ctx;
      if (super.fetch === void 0) {
        throw new Error("Entrypoint class does not define a fetch() function.");
      }
      return super.fetch(request);
    }, "#fetchDispatcher");
    #dispatcher = /* @__PURE__ */ __name((type, init) => {
      if (type === "scheduled" && super.scheduled !== void 0) {
        const controller = new __Facade_ScheduledController__(
          Date.now(),
          init.cron ?? "",
          () => {
          }
        );
        return super.scheduled(controller);
      }
    }, "#dispatcher");
    fetch(request) {
      return __facade_invoke__(
        request,
        this.env,
        this.ctx,
        this.#dispatcher,
        this.#fetchDispatcher
      );
    }
  };
}
__name(wrapWorkerEntrypoint, "wrapWorkerEntrypoint");
var WRAPPED_ENTRY;
if (typeof middleware_insertion_facade_default === "object") {
  WRAPPED_ENTRY = wrapExportedHandler(middleware_insertion_facade_default);
} else if (typeof middleware_insertion_facade_default === "function") {
  WRAPPED_ENTRY = wrapWorkerEntrypoint(middleware_insertion_facade_default);
}
var middleware_loader_entry_default = WRAPPED_ENTRY;
export {
  __INTERNAL_WRANGLER_MIDDLEWARE__,
  middleware_loader_entry_default as default
};
//# sourceMappingURL=worker.js.map
