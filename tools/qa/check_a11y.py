"""Accessibility: readable contrast and screen-reader labels on every page, in light and dark mode (uses axe-core)."""
import subprocess
from pathlib import Path
from lib import PAGES, PHONE, show, clean, SEED

HERE = Path(__file__).resolve().parent


def axe_js():
    p = HERE / 'node_modules/axe-core/axe.min.js'
    if not p.exists():
        subprocess.run(['npm', 'install', '--silent', '--no-audit', '--no-fund'], cwd=HERE, check=False)
    return p.read_text() if p.exists() else None


def run(R, browser, base, pages=None):
    js = axe_js()
    R.sec('Accessibility (contrast and labels)')
    if not js:
        R.check('axe-core is available (npm install in tools/qa)', False); return
    for scheme in ('light', 'dark'):
        ctx = browser.new_context(**PHONE, bypass_csp=True, color_scheme=scheme)
        pg = ctx.new_page(); pg.on('dialog', lambda d: d.accept())
        pg.add_init_script("try{delete webkitSpeechRecognition.available}catch(e){}")   # see lib.open_app
        pg.goto(base); pg.evaluate('localStorage.clear()'); pg.reload(); pg.wait_for_timeout(1200)
        pg.evaluate("document.getElementById('splash')&&document.getElementById('splash').remove()"); pg.evaluate(SEED); clean(pg)
        pg.evaluate(js)
        issues = []
        for label, nav in (pages or PAGES):
            show(pg, nav, 900)
            pg.evaluate("document.querySelectorAll('#view details').forEach(d=>d.open=true)")
            v = pg.evaluate("""async()=>{const r=await axe.run(document,{runOnly:{type:'tag',values:['wcag2a','wcag2aa']},resultTypes:['violations']});return r.violations.map(v=>{const n=v.nodes[0],d=n.any[0]&&n.any[0].data;return v.id+' ×'+v.nodes.length+' '+n.target.join(' ').slice(-60)+(d&&d.contrastRatio?` (${d.fgColor} on ${d.bgColor}: ${d.contrastRatio})`:'')})}""")
            issues += [f'{label}: {x}' for x in v]
        R.check(f'no accessibility problems in {scheme} mode', not issues, issues[:6])
        ctx.close()
