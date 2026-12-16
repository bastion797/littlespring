#!/usr/bin/env python3
"""Open every page in a language and list the text still showing in English -> tools/i18n/<lang>-missing.json
  python3 tools/i18n/check.py es
"""
import sys, json, re
sys.path.insert(0, str(__import__('pathlib').Path(__file__).resolve().parents[1] / 'qa'))
from lib import PAGES, ROOT, open_app, show, clean, start_server
from playwright.sync_api import sync_playwright
lang = sys.argv[1] if len(sys.argv) > 1 else 'es'
COL = """()=>{const out=new Set();const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;while(n=w.nextNode()){const p=n.parentElement;if(!p||p.closest('script,style,[data-notr]'))continue;const t=n.nodeValue.replace(/\\s+/g,' ').trim();if(t&&/[A-Za-z]{3}/.test(t)&&t===n.nodeValue.replace(/\\s+/g,' ').trim()&&!/[áéíóúñ¿¡ãõçâêôàèìòùäöüßœæëïÿ\u3040-\u30ff\u4e00-\u9fff]/i.test(t))out.add(t)}
 document.querySelectorAll('[placeholder],[aria-label],[title]').forEach(e=>['placeholder','aria-label','title'].forEach(a=>{const v=(e.getAttribute(a)||'').trim();if(v&&/[A-Za-z]{3}/.test(v)&&!/[áéíóúñ¿¡ãõçâêôàèìòùäöüßœæëïÿ\u3040-\u30ff\u4e00-\u9fff]/i.test(v))out.add(v)}));return [...out]}"""
D = json.loads((ROOT / f'i18n/{lang}.json').read_text())
miss = {}
# text already shown in the target language is not missing: skip values of the dictionary (numbers as {n})
num = re.compile(r'(?<![\w{])\d[\d,.]*')
VAL = set(D.values()) | {num.sub('{n}', v) for v in D.values()}
def shown_translated(t):
    return t in VAL or num.sub('{n}', t) in VAL or bool(re.search('[áéíóúñ¿¡ãõçâêôàèìòùäöüßœæëïÿ\u3040-\u30ff\u4e00-\u9fff]', t, re.I))
base = start_server(8795)
with sync_playwright() as p:
    b = p.chromium.launch(); ctx, pg, errs = open_app(b, 'phone', base)
    pg.evaluate(f"st.settings.langBeta=true;st.settings.lang='{lang}';save()"); pg.reload(); pg.wait_for_timeout(2000); clean(pg)
    for label, nav in PAGES + [('Quick add', "go('home');setTimeout(()=>qaOpen('menu'),50)")]:
        show(pg, nav, 600); pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)"); pg.wait_for_timeout(300)
        for t in pg.evaluate(COL):
            if t not in D and not shown_translated(t): miss.setdefault(t, label)
    # screens that aren't pages: Connections with timing, the weekly check-in, the week in review and a food's details
    import sys as _s; _s.path.insert(0, str(ROOT / 'tools/qa')); import check_features as CF
    pg.evaluate(CF.SEED_TIMING)
    pg.evaluate("""(()=>{recapShow=()=>true;delete st.settings.ciSeen;document.getElementById('view').innerHTML='<div>'+insights().map(x=>'<p>'+esc(x.t)+'</p>').join('')+checkinHTML()+wgSuggest().map(g=>'<p>'+esc(g.t)+'</p>').join('')+'</div>'})()"""); pg.wait_for_timeout(500)
    for t in pg.evaluate(COL):
        if t not in D and not shown_translated(t): miss.setdefault(t, 'Connections and check-in')
    pg.evaluate("recapOpen()")
    for i in range(12):
        pg.wait_for_timeout(300)
        for t in pg.evaluate(COL):
            if t not in D and not shown_translated(t): miss.setdefault(t, 'Week in review')
        pg.evaluate("if(RC&&RC.i<RC.slides.length-1){RC.i++;recapDraw()}")
    pg.evaluate("recapClose()")
    show(pg, "go('food')", 500)
    pg.evaluate("(()=>{const f=st.food.find(x=>x.d===today())||st.food[st.food.length-1];foodDay=f.d;fdOpen[f.ml]=true;render();document.querySelector(`[data-act=fedit][data-id='${f.id}']`).click()})()"); pg.wait_for_timeout(500)
    for t in pg.evaluate(COL):
        if t not in D and not shown_translated(t): miss.setdefault(t, 'Food details')
print(len(miss), 'strings still in English')
(ROOT / f'tools/i18n/{lang}-missing.json').write_text(json.dumps(miss, ensure_ascii=False, indent=0))
