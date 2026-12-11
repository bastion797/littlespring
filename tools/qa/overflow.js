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
      const t = n.textContent, re = /[^\s\-\/·–—(),.]{3,}/g; let m;
      while ((m = re.exec(t))) { const w = document.createRange(); w.setStart(n, m.index); w.setEnd(n, m.index + m[0].length); const rs = [...w.getClientRects()].filter(r => r.width > 0); if (rs.length > 1 && Math.abs(rs[0].top - rs[rs.length - 1].top) > 4) { out.push(`the word “${m[0]}” is split across lines`); break } }
    }
  });
  return [...new Set(out)];
})()
