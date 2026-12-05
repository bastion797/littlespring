"""Taps every button on every page (up to a limit per page) and reports any that cause an error or do nothing."""
from lib import PAGES, open_app, show, clean

SEL = "#view button:not([disabled]), #view [data-act]:not(button):not(input):not(select), #view summary"
STATE = """()=>{const v=document.body.innerHTML.replace(/style="[^"]*"/g,'').replace(/title="[^"]*"/g,'').replace(/\\d{1,2}:\\d{2}/g,'');let h=0;for(let i=0;i<v.length;i+=3)h=(h*31+v.charCodeAt(i))|0;
 return h+'|'+(localStorage.getItem('wlog_v1')||'').length+'|'+location.hash+'|'+[...document.querySelectorAll('input,select,textarea')].map(e=>e.value).join(',').length}"""
SKIP = {'discard', 'reset', 'delsess', 'bkforget', 'share', 'shareapp', 'download', 'natupd', 'chkupd', 'repshare', 'stshare', 'scan', 'voicefood', 'voice', 'phadd', 'bkrestore', 'paste'}


def run(R, browser, base, per_page=40):
    R.sec(f'Every button does something (up to {per_page} per page)')
    ctx, pg, errs = open_app(browser, 'phone', base)
    tapped, dead, broken = 0, [], []
    for label, nav in PAGES:
        show(pg, nav); n = pg.locator(SEL).count()
        i = 0
        while i < min(n, per_page):
            els = pg.query_selector_all(SEL)
            if i >= len(els): break
            el = els[i]; i += 1
            try:
                act = el.get_attribute('data-act') or ''
                if act in SKIP or not el.is_visible(): continue
                name = (el.inner_text() or el.get_attribute('aria-label') or act)[:30].replace('\n', ' ')
                b4 = pg.evaluate(STATE); e0 = len(errs)
                el.scroll_into_view_if_needed(timeout=1500); el.click(timeout=2000, force=True, no_wait_after=True); pg.wait_for_timeout(300)
                after = pg.evaluate(STATE); tapped += 1
                if len(errs) > e0: broken.append(f'{label} · {name}: {errs[-1][:100]}')
                elif after == b4 and pg.evaluate("[...document.querySelectorAll('#qa,#modal,#uxpick,#uxsearch,#scan,#plates,.bcel')].every(o=>o.hidden||getComputedStyle(o).display==='none')"): dead.append(f'{label} · {name}')
                if after != b4:
                    pg.evaluate("try{qaClose()}catch(e){}"); clean(pg); show(pg, nav)
            except Exception as e:
                show(pg, nav)
    R.check(f'no button causes an error ({tapped} tapped)', not broken, broken[:8])
    # some buttons legitimately change nothing (an option that's already picked), so this is a list to review, not a failure
    print(f'     {len(dead)} buttons changed nothing (usually an option that was already selected):', '; '.join(dead[:12]))
    ctx.close()
