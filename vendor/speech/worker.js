/* Littlespring · private voice on a computer. Turns recorded speech into text on this device, in the background, so the page stays smooth.
   Speech model: Moonshine Base (English, MIT). Engine: ONNX Runtime Web (MIT). Nothing here ever sends audio anywhere.
   If any file in this folder changes, bump VOICE_CACHE in sw.js and LV.cache in js/voicepc.js so computers fetch the new copy. */
importScripts('ort.wasm.min.js');
ort.env.wasm.numThreads = 1; ort.env.wasm.wasmPaths = new URL('./', self.location.href).href;
const LAYERS = 8, HEADS = 8, DIM = 52, BOS = 1, EOS = 2;
let enc, dec, tok;
async function bytes(parts) {
  const b = await Promise.all(parts.map(async f => { const r = await caches.match(new URL(f, self.location.href).href) || await fetch(f); if (!r.ok) throw new Error('missing ' + f); return new Uint8Array(await r.arrayBuffer()) }));
  if (b.length === 1) return b[0];
  const o = new Uint8Array(b.reduce((a, x) => a + x.length, 0)); let n = 0; for (const x of b) { o.set(x, n); n += x.length } return o }
async function load() {
  const o = { executionProviders: ['wasm'] };
  tok = []; new TextDecoder().decode(await bytes(['tokens.txt'])).split('\n').forEach(l => { const i = l.lastIndexOf(' '); if (i > 0) tok[+l.slice(i + 1)] = Uint8Array.from(atob(l.slice(0, i)), c => c.charCodeAt(0)) });
  enc = await ort.InferenceSession.create(await bytes(['enc.ort']), o);
  dec = await ort.InferenceSession.create(await bytes(['dec.ort.0', 'dec.ort.1', 'dec.ort.2']), o) }
const i64 = (a, d) => new ort.Tensor('int64', BigInt64Array.from(a, BigInt), d);
function text(ids) {
  const td = new TextDecoder(), out = []; for (const id of ids) { const b = tok[id]; if (!b) continue; const s = td.decode(b), h = /^<0x([0-9A-F]{2})>$/.exec(s); if (h) out.push(parseInt(h[1], 16)); else if (!/^<.*>$/.test(s)) out.push(...b) }
  return td.decode(Uint8Array.from(out)).replace(/▁/g, ' ').trim() }
// pcm: 16,000 samples a second, one channel
async function piece(pcm) {
  const n = pcm.length, e = await enc.run({ input_values: new ort.Tensor('float32', pcm.slice(), [1, n]), attention_mask: i64(new Uint8Array(n).fill(1), [1, n]) });
  const h = e.last_hidden_state, T = h.dims[1], mask = i64(new Uint8Array(T).fill(1), [1, T]), past = {}, ids = [];
  for (let l = 0; l < LAYERS; l++) for (const k of ['decoder', 'encoder']) for (const v of ['key', 'value']) past[`past_key_values.${l}.${k}.${v}`] = new ort.Tensor('float32', new Float32Array(0), [1, HEADS, 0, DIM]);
  let last = BOS; const max = Math.ceil(n / 16000 * 6.5) + 4;
  for (let s = 0; s < max; s++) {
    const r = await dec.run({ encoder_attention_mask: mask, input_ids: i64([last], [1, 1]), encoder_hidden_states: h, ...past, use_cache_branch: new ort.Tensor('bool', [s > 0], [1]) });
    const L = r.logits.data; let b = 0; for (let i = 1; i < L.length; i++) if (L[i] > L[b]) b = i;
    if (b === EOS) break; ids.push(b); last = b;
    for (const k in r) if (k.startsWith('present.') && (s === 0 || k.includes('.decoder.'))) past[k.replace('present', 'past_key_values')] = r[k] }
  return text(ids) }
// The model takes at most about 9 seconds at a time, so longer speech is cut at the quietest moment between 5.5 and 9 seconds.
// Pieces already worked out for this recording (sid) are remembered, because the page asks again about once a second.
const SR = 16000, MAX = 9 * SR; let memo = new Map(), memoFor = 0;
function cut(p, from) {
  const w = 800; let best = from + MAX - w, low = Infinity;
  for (let a = from + 5.5 * SR; a + w <= from + MAX; a += w / 2) { let e = 0; for (let k = a; k < a + w; k++) e += p[k] * p[k]; if (e < low) { low = e; best = a + w / 2 } }
  return best }
async function hear(pcm, sid) {
  if (sid !== memoFor) { memo = new Map(); memoFor = sid }
  const out = []; let a = 0;
  while (pcm.length - a > MAX) { const b = cut(pcm, a), k = a + '-' + b; if (!memo.has(k)) memo.set(k, await piece(pcm.subarray(a, b))); out.push(memo.get(k)); a = b }
  if (pcm.length - a > SR * .15) out.push(await piece(pcm.subarray(a)));
  return out.filter(Boolean).join(' ') }
let ready = null;
self.onmessage = async e => { const { id, pcm, sid } = e.data; try { await (ready = ready || load()); self.postMessage({ id, text: pcm ? await hear(pcm, sid) : '' }) } catch (x) { ready = null; self.postMessage({ id, error: String(x && x.message || x) }) } };
