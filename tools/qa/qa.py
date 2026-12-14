#!/usr/bin/env python3
"""Littlespring QA — one command checks the app on a phone-sized and a PC-sized browser.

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


def main():
    mode = (sys.argv[1] if len(sys.argv) > 1 else 'quick').lower()
    ci = bool(os.environ.get('CI'))
    R = Results()
    if not ci:  # 13.2: rebuild the one-file app first so checks see the latest scripts (CI checks it is already fresh)
        subprocess.run(['python3', str(ROOT / 'tools/bundle.py')], check=False)
    check_static.run(R, ci=ci)
    if mode != 'static':
        from playwright.sync_api import sync_playwright
        import check_pages, check_features
        base = start_server(int(os.environ.get('QA_PORT', 8765)))
        with sync_playwright() as p:
            b = p.chromium.launch()
            step(R, 'pages', check_pages.run, b, base)
            step(R, 'phone features', check_features.phone, b, base)
            step(R, 'PC features', check_features.pc, b, base)
            step(R, 'data checks', check_features.data, b, base)
            step(R, 'Android settings', check_features.native_ui, b, base)
            step(R, 'iPhone', check_features.iphone, b, base)
            step(R, 'Dewey', check_features.dewey, b, base)
            step(R, 'Journal', check_features.journal, b, base)
            step(R, 'Measurements and cycle', check_features.body_more, b, base)
            step(R, 'Encouraging messages', check_features.cheers, b, base)
            step(R, 'Checkups and medical records', check_features.care_records, b, base)
            step(R, 'Timing and Connections', check_features.timing, b, base)
            step(R, 'More timing connections', check_features.more_timing, b, base)
            step(R, 'Experiments and weather', check_features.lab_weather, b, base)
            step(R, 'Listening to your body', check_features.body_listen, b, base)
            step(R, 'Seeing your progress', check_features.progress_more, b, base)
            step(R, 'Friends', check_features.friends_flow, b, base)
            step(R, 'Night mode', check_features.night_mode, b, base)
            step(R, 'Therapy notes', check_features.therapy_notes, b, base)
            step(R, 'What should I eat?', check_features.food_picker, b, base)
            step(R, 'Maintenance, filling, labs, Help right now, lessons', check_features.noom_ideas, b, base)
            step(R, 'Hub challenges open', check_features.challenges_open, b, base)
            step(R, 'Feedback on GitHub', check_features.feedback_github, b, base)
            step(R, 'Wonder dishes', check_features.wonder_dishes, b, base)
            step(R, 'Chain restaurants and grocery brands', check_features.chain_foods, b, base)
            step(R, 'Online search by store', check_features.off_store, b, base)
            step(R, 'Art pack 13', check_features.art_pack_13, b, base)
            step(R, 'Duplicate foods', check_features.food_dupes, b, base)
            step(R, 'Dewey’s courses', check_features.courses, b, base)
            step(R, 'Sprig’s tour', check_features.tour_interests, b, base)
            step(R, 'Dewey’s coaches', check_features.coaches, b, base)
            step(R, 'Quick log', check_features.quicklog, b, base)
            step(R, 'Arrange Home', check_features.home_drag, b, base)
            step(R, 'Night screen', check_features.night_screen, b, base)
            step(R, 'Soft panels', check_features.soft_panels, b, base)
            step(R, 'First run and Spanish', check_features.first_run, b, base)
            step(R, 'Read a record, more symptoms', check_features.records_read, b, base)
            step(R, 'Encryption at rest', check_features.at_rest, b, base)
            step(R, 'App lock in setup', check_features.setup_lock, b, base)
            step(R, 'Security follow-ups', check_features.hardening, b, base)
            step(R, 'Dewey walkthroughs, things stay put', check_features.coach_walk, b, base)
            step(R, 'More from Dewey, locked backups', check_features.coach_more, b, base)
            step(R, 'What only the Android app can do', check_features.platform_card, b, base)
            step(R, 'Home-screen widgets', check_features.widgets_home, b, base)
            step(R, 'Nights list', check_features.sleep_log, b, base)
            step(R, 'Art packs 14 to 16', check_features.art_pack_16, b, base)
            step(R, 'Big screens', check_features.big_screens, b, base)
            step(R, 'Tours point at the right things', check_features.tour_targets, b, base)
            if mode == 'full':
                import check_a11y, check_buttons
                step(R, 'accessibility', check_a11y.run, b, base)
                step(R, 'button crawl', check_buttons.run, b, base)
                for lg in json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'langs.json'))):
                    step(R, f'pages in {lg}', check_pages.run, b, base, True, lg)
            b.close()
    R.report(OUT / 'report.md')
    n, f = len(R.rows), len(R.failed)
    print(f'\n{"✅ All" if not f else "❌"} {n - f} of {n} checks passed.  Report: tools/qa/out/report.md')
    for s, name, _, info in R.failed:
        print(f'   ✗ {s} · {name}  {info[:200]}')
    sys.exit(1 if f else 0)


if __name__ == '__main__':
    main()
