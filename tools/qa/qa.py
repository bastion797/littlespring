#!/usr/bin/env python3
"""Littlespring QA — one command (groups run side by side, see README) checks the app on a phone-sized and a PC-sized browser.

  python3 tools/qa/qa.py quick     # about 2 minutes: code checks, every page, features, fixed bugs
  python3 tools/qa/qa.py full      # before a release: quick + accessibility + tap every button
  python3 tools/qa/qa.py static    # just the code checks (no browser)

Report: tools/qa/out/report.md · Screenshots: tools/qa/out/*.png
Exit code is 0 when everything passed, 1 when anything failed.
"""
import json, os, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import OUT, Results, start_server
import subprocess
from lib import ROOT
import check_static, traceback


def step(R, name, fn, *a):
    """Run one group of checks; if it crashes, record that as a failure and keep going."""
    try:
        fn(R, *a)
    except Exception as e:
        R.check(f'{name} finished without crashing', False, (str(e).strip().splitlines() or [''])[0] + ' at ' + ', '.join(f'{os.path.basename(f.filename)}:{f.lineno}' for f in traceback.extract_tb(e.__traceback__) if 'check_' in f.filename))


# Each group of browser checks. They run side by side in a few worker processes (QA_WORKERS, default: one per CPU core,
# at most 4), each with its own test server and browser; the output is printed in this order once all are done.
STEPS = [
    ('pages', 'check_pages', 'run', ()),
    ('phone features', 'check_features', 'phone', ()),
    ('PC features', 'check_features', 'pc', ()),
    ('data checks', 'check_features', 'data', ()),
    ('Android settings', 'check_features', 'native_ui', ()),
    ('iPhone', 'check_features', 'iphone', ()),
    ('Dewey', 'check_features', 'dewey', ()),
    ('Journal', 'check_features', 'journal', ()),
    ('Measurements and cycle', 'check_features', 'body_more', ()),
    ('Encouraging messages', 'check_features', 'cheers', ()),
    ('Checkups and medical records', 'check_features', 'care_records', ()),
    ('Timing and Connections', 'check_features', 'timing', ()),
    ('More timing connections', 'check_features', 'more_timing', ()),
    ('Saving the Home mood check-in', 'check_features', 'mood_done', ()),
    ('Limit marks on the Food log bars', 'check_features', 'limit_marks', ()),
    ('Sprig’s bubble in the Today panel', 'check_features', 'panel_sprig', ()),
    ('Experiments and weather', 'check_features', 'lab_weather', ()),
    ('Listening to your body', 'check_features', 'body_listen', ()),
    ('Seeing your progress', 'check_features', 'progress_more', ()),
    ('Friends', 'check_features', 'friends_flow', ()),
    ('Night mode', 'check_features', 'night_mode', ()),
    ('Therapy notes', 'check_features', 'therapy_notes', ()),
    ('What should I eat?', 'check_features', 'food_picker', ()),
    ('Maintenance, filling, labs, Help right now, lessons', 'check_features', 'noom_ideas', ()),
    ('Food noise and hiding calorie numbers', 'check_features', 'food_noise', ()),
    ('Hub challenges open', 'check_features', 'challenges_open', ()),
    ('Feedback on GitHub', 'check_features', 'feedback_github', ()),
    ('Takeout dishes', 'check_features', 'wonder_dishes', ()),
    ('Chain restaurants and grocery brands', 'check_features', 'chain_foods', ()),
    ('Online search by store', 'check_features', 'off_store', ()),
    ('US grocery products', 'check_features', 'usda_foods', ()),
    ('Tip jar', 'check_features', 'tip_jar', ()),
    ('Sync through Google Drive', 'check_features', 'drive_sync', ()),
    ('Littlespring sync service', 'check_features', 'lss_sync', ()),
    ('Usage counts and private feedback', 'check_features', 'counts_and_private_feedback', ()),
    ('Art pack 13', 'check_features', 'art_pack_13', ()),
    ('Duplicate foods', 'check_features', 'food_dupes', ()),
    ('Dewey’s courses', 'check_features', 'courses', ()),
    ('Sprig’s tour', 'check_features', 'tour_interests', ()),
    ('Calmer first run', 'check_features', 'calm_first_run', ()),
    ('Dewey’s coaches', 'check_features', 'coaches', ()),
    ('Simple plan guide', 'check_features', 'simple_guide', ()),
    ('Private voice on PC', 'check_features', 'pc_voice', ()),
    ('Own private voice on PC', 'check_features', 'pc_voice_own', ()),
    ('Quick log', 'check_features', 'quicklog', ()),
    ('Arrange Home', 'check_features', 'home_drag', ()),
    ('Night screen', 'check_features', 'night_screen', ()),
    ('Deep connections', 'check_features', 'deep_connections', ()),
    ('Soft panels', 'check_features', 'soft_panels', ()),
    ('First run and Spanish', 'check_features', 'first_run', ()),
    ('Read a record, more symptoms', 'check_features', 'records_read', ()),
    ('Encryption at rest', 'check_features', 'at_rest', ()),
    ('App lock in setup', 'check_features', 'setup_lock', ()),
    ('Security follow-ups', 'check_features', 'hardening', ()),
    ('Dewey walkthroughs, things stay put', 'check_features', 'coach_walk', ()),
    ('More from Dewey, locked backups', 'check_features', 'coach_more', ()),
    ('What only the Android app can do', 'check_features', 'platform_card', ()),
    ('Home-screen widgets', 'check_features', 'widgets_home', ()),
    ('Nights list', 'check_features', 'sleep_log', ()),
    ('Art packs 14 to 16', 'check_features', 'art_pack_16', ()),
    ('Big screens', 'check_features', 'big_screens', ()),
    ('Tours point at the right things', 'check_features', 'tour_targets', ()),
    ('Ways of eating and replacing meals', 'check_features', 'nutrition_choices', ()),
    ('Portuguese', 'check_features', 'portuguese', ()),
    ('French', 'check_features', 'french', ()),
    ('German', 'check_features', 'german', ()),
    ('Chinese', 'check_features', 'chinese', ()),
    ('Japanese', 'check_features', 'japanese', ()),
    ('Ready for Google Play', 'check_features', 'play_ready', ()),
    ('Beta download page', 'check_features', 'beta_download', ()),
    ('Cook days', 'check_features', 'cook_days', ()),
    ('Share recipes, heat and times', 'check_features', 'recipe_share_cook', ()),
    ('Change recipe units', 'check_features', 'recipe_units', ()),
    ('Recipe amounts and calories', 'check_features', 'recipe_amounts', ()),
    ('Recipe prep (Get it ready)', 'check_features', 'recipe_prep', ()),
    ('Fresh, frozen or canned, and swaps', 'check_features', 'recipe_shop', ()),
    ('Explicit recipe steps', 'check_features', 'recipe_steps', ()),
    ('Recipe photos', 'check_features', 'recipe_photos', ()),
    ('Eating-out food photos', 'check_features', 'food_photos', ()),
    ('Snoring clips listed by night', 'check_features', 'snoring_clips', ()),
    ('Bedtime alerts that start night mode', 'check_features', 'bedtime_alerts', ()),
    ('Share with Storybound', 'check_features', 'storybound_share', ()),
    ('Start over', 'check_features', 'start_over', ()),
]
FULL_STEPS = [
    ('accessibility', 'check_a11y', 'run', ()),
    ('button crawl', 'check_buttons', 'run', ()),
]
TIMES = OUT.parent / 'timings.json'   # kept in git so GitHub starts the longest groups first too
_W = {}


def _worker_init(port0):
    import io, importlib
    from playwright.sync_api import sync_playwright
    import socket
    with socket.socket() as so:   # a free port of its own
        so.bind(('127.0.0.1', 0)); port = so.getsockname()[1]
    _W['base'] = start_server(port)
    _W['pw'] = sync_playwright().start()
    _W['b'] = _W['pw'].chromium.launch()


def _run_one(i, st):
    import io, contextlib, importlib, time
    name, mod, fn, extra = st
    R = Results()
    buf = io.StringIO()
    t = time.time()
    with contextlib.redirect_stdout(buf):
        step(R, name, getattr(importlib.import_module(mod), fn), _W['b'], _W['base'], *extra)
    from lib import SEEN
    return i, R.rows, buf.getvalue(), time.time() - t, sorted(SEEN)


def run_steps(R, mode):
    import concurrent.futures as cf, multiprocessing as mp
    todo = list(STEPS)
    if mode == 'full':
        todo += FULL_STEPS + [(f'pages in {lg}', 'check_pages', 'run', (True, lg))
                              for lg in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'langs.json')))]
    try:
        last = json.loads(TIMES.read_text())
    except Exception:
        last = {}
    order = sorted(range(len(todo)), key=lambda i: -last.get(todo[i][0], 60))   # longest first keeps the workers busy
    n = int(os.environ.get('QA_WORKERS') or min(4, os.cpu_count() or 1))
    port0 = int(os.environ.get('QA_PORT', 8765))
    got, seen, times = {}, set(), dict(last)
    with cf.ProcessPoolExecutor(n, mp.get_context('fork'), initializer=_worker_init, initargs=(port0,)) as ex:
        futs = [ex.submit(_run_one, i, todo[i]) for i in order]
        for f in cf.as_completed(futs):
            i, rows, text, secs, s2 = f.result()
            got[i] = (rows, text)
            times[todo[i][0]] = round(secs, 1)
            seen.update(s2)
            print(f'  … {todo[i][0]} ({secs:.0f}s)', file=sys.stderr, flush=True)
    for i in range(len(todo)):
        rows, text = got[i]
        sys.stdout.write(text)
        R.rows += rows
    TIMES.write_text(json.dumps(times, indent=1, ensure_ascii=False))
    (OUT / 'files-loaded.json').write_text(json.dumps(sorted(seen), indent=0))


def main():
    mode = (sys.argv[1] if len(sys.argv) > 1 else 'quick').lower()
    ci = bool(os.environ.get('CI'))
    R = Results()
    if not ci:  # 13.2: rebuild the one-file app first so checks see the latest scripts (CI checks it is already fresh)
        subprocess.run(['python3', str(ROOT / 'tools/bundle.py')], check=False)
    check_static.run(R, ci=ci)
    if mode != 'static':
        run_steps(R, mode)
    R.report(OUT / 'report.md')
    n, f = len(R.rows), len(R.failed)
    print(f'\n{"✅ All" if not f else "❌"} {n - f} of {n} checks passed.  Report: tools/qa/out/report.md')
    for s, name, _, info in R.failed:
        print(f'   ✗ {s} · {name}  {info[:200]}')
    sys.exit(1 if f else 0)


if __name__ == '__main__':
    main()
