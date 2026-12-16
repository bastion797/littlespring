/* Finds text that doesn't fit: spills out of its box or button, is cut off, or splits a word across lines.
   Run with page.evaluate(src) on a rendered page; returns a list of plain-words problems. */
(() => {
  const out = [], V = document.querySelector('#view') || document.body;
  const ok = e => e.checkVisibility({ contentVisibilityAuto: true, opacityProperty: true, visibilityProperty: true });
  const skip = e => { for (let x = e; x && x !== document.body; x = x.parentElement) { const cs = getComputedStyle(x); if (cs.position === 'fixed' || cs.position === 'sticky' || /auto|scroll/.test(cs.overflowX) && x !== V) return true; if (x.classList && (x.classList.contains('dupttl') || x.classList.contains('scrollx'))) return true } return false };
  const isBox = e => { if (e === V) return true; if (/^(BUTTON|INPUT|SELECT|TEXTAREA|SUMMARY)$/.test(e.tagName)) return true; const cs = getComputedStyle(e), bg = cs.backgroundColor; if (bg && bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') return true; return parseFloat(cs.borderTopWidth) > 0 && parseFloat(cs.borderLeftWidth) > 0 };
  const name = e => (typeof e.className === 'string' && e.className ? '.' + e.className.split(' ')[0] : e.tagName.toLowerCase());
  V.querySelectorAll('*').forEach(e => {
    const tn = [...e.childNodes].filter(n => n.nodeType === 3 && /[A-Za-zÀ-ÿ0-9]/.test(n.textContent));
    if (!tn.length || e.closest('svg,[aria-hidden=true],option,textarea,pre,code') || !ok(e) || skip(e)) return;
    const cs = getComputedStyle(e); if (cs.textOverflow === 'ellipsis') return;
    let B = e; while (B && !isBox(B)) B = B.parentElement; if (!B) return; const br = B.getBoundingClientRect(); if (br.width < 4 || br.height < 4) return;
    const txt = tn.map(n => n.textContent.trim()).join(' ').slice(0, 40);
    // text squeezed into a thin column inside a wide box
    { const er = e.getBoundingClientRect(); if (B !== V && er.width < 110 && br.width > 260 && er.height > (parseFloat(cs.lineHeight) || parseFloat(cs.fontSize) * 1.3) * 6 && cs.display !== 'inline') out.push(`“${txt}” is squeezed into a narrow column`) }
    for (const n of tn) {
      const g = document.createRange(); g.selectNodeContents(n);
      const bad = [...g.getClientRects()].find(r => r.width > 1 && (r.right > br.right + 2 || r.left < br.left - 2 || (B !== V && (r.bottom > br.bottom + 3 || r.top < br.top - 3))));
      if (bad) { out.push(`“${txt}” spills out of ${name(B)}`); break }
      if (getComputedStyle(e).hyphens === 'auto') continue;
      // Chinese and Japanese wrap between any two characters, so their runs are not words to keep whole
      const t = n.textContent, re = /[^\s\-\/·–—(),.\u3000-\u30ff\u3400-\u9fff\uff00-\uffef]{3,}/g; let m;
      while ((m = re.exec(t))) { const w = document.createRange(); w.setStart(n, m.index); w.setEnd(n, m.index + m[0].length); const rs = [...w.getClientRects()].filter(r => r.width > 0); if (rs.length > 1 && Math.abs(rs[0].top - rs[rs.length - 1].top) > 4) { out.push(`the word “${m[0]}” is split across lines`); break } }
    }
  });
  // text drawn on top of other text, or under a button or box you type in. Uses where the letters really are
  // (about 0.72 × the font size around the middle of each line), so tall line spacing doesn't count as overlap.
  const ink = [], ctl = [];
  V.querySelectorAll('*').forEach(e => {
    if (e.closest('svg,[aria-hidden=true],option,textarea,pre,code,canvas') || !ok(e) || skip(e)) return;
    if (/^(BUTTON|INPUT|SELECT)$/.test(e.tagName) && e.type !== 'hidden' && e.type !== 'checkbox' && e.type !== 'radio') { const r = e.getBoundingClientRect(); if (r.width > 4 && r.height > 4) ctl.push({ e, r }) }
    const cs = getComputedStyle(e); if (cs.textOverflow === 'ellipsis' || parseFloat(cs.opacity) < .1) return;
    const fs = parseFloat(cs.fontSize) || 14;
    for (const n of e.childNodes) {
      if (n.nodeType !== 3 || !/[A-Za-zÀ-ÿ0-9]/.test(n.textContent)) continue;
      const g = document.createRange(); g.selectNodeContents(n);
      for (const r of g.getClientRects()) { if (r.width < 3) continue; const mid = (r.top + r.bottom) / 2, h = Math.min(r.height, fs) * .36;
        ink.push({ e, t: n.textContent.trim().slice(0, 30), l: r.left + 1, r: r.right - 1, top: mid - h, bot: mid + h }) }
    }
  });
  const rel = (a, b) => a === b || a.contains(b) || b.contains(a);
  ink.sort((a, b) => a.top - b.top);
  for (let i = 0; i < ink.length; i++) for (let j = i + 1; j < ink.length && ink[j].top < ink[i].bot; j++) {
    const a = ink[i], b = ink[j]; if (rel(a.e, b.e)) continue;
    if (Math.min(a.r, b.r) - Math.max(a.l, b.l) > 3 && Math.min(a.bot, b.bot) - Math.max(a.top, b.top) > 2) out.push(`“${a.t}” overlaps “${b.t}”`);
  }
  for (const a of ink) for (const c of ctl) { if (rel(a.e, c.e) || c.e.closest('label') && c.e.closest('label') === a.e.closest('label')) continue; const r = c.r;
    if (Math.min(a.r, r.right) - Math.max(a.l, r.left) > 4 && Math.min(a.bot, r.bottom) - Math.max(a.top, r.top) > 3) out.push(`“${a.t}” is covered by ${c.e.tagName.toLowerCase()} “${(c.e.textContent || c.e.placeholder || c.e.getAttribute('aria-label') || '').trim().slice(0, 20)}”`) }
  return [...new Set(out)];
})()
