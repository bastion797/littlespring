"""Every page opens on a phone and on a PC without errors, nothing spills sideways, and a screenshot is saved."""
from lib import PAGES, LAYOUT, OUT, open_app, show


def run(R, browser, base, shots=True):
    for kind in ('phone', 'pc'):
        R.sec(f'Every page on {"a phone" if kind == "phone" else "a PC"}')
        ctx, pg, errs = open_app(browser, kind, base)
        bad_layout, broken = [], []
        for label, js in PAGES:
            n0 = len(errs)
            try:
                show(pg, js, 450)
            except Exception as e:
                broken.append(f'{label}: {str(e)[:80]}')
                continue
            if len(errs) > n0:
                broken.append(f'{label}: {errs[-1][:120]}')
            lay = pg.evaluate(LAYOUT)
            if lay:
                bad_layout.append(f'{label}: {lay[0]}')
            if shots:
                pg.screenshot(path=str(OUT / f'{kind}-{label.replace(" · ", "-").replace(" ", "").replace("’", "")}.png'))
        R.check(f'all {len(PAGES)} pages open without errors', not broken, broken[:5])
        R.check('no text spills out and nothing scrolls sideways', not bad_layout, bad_layout[:5])
        ctx.close()
