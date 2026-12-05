# Littlespring QA and release routine

## One command

```
pip install playwright && python3 -m playwright install chromium   # once
python3 tools/qa/qa.py quick    # ~2–3 min: every check except the slow ones
python3 tools/qa/qa.py full     # before a release: + accessibility (light and dark) + tap every button
python3 tools/qa/qa.py static   # seconds: code and version checks only, no browser
```

It prints ✓/✗ for each check and writes `tools/qa/out/report.md` plus screenshots of every page (phone and PC) to `tools/qa/out/`. It exits with an error if anything failed, so GitHub shows a red ✗ on the commit.

GitHub runs `quick` on every push (`.github/workflows/qa.yml`). Results: the repo's **Actions** tab → *QA*, and the report is attached to each run.

## What's checked

| File | What |
|---|---|
| `check_static.py` | Every script exists, parses and is in the offline cache. App version matches the newest What's new entry. The offline cache name was bumped when web files changed. Known Android pitfalls (`call.getLong`, lock prompt off the UI thread). |
| `check_pages.py` | All 32 pages on a phone (390×844) and a PC (1440×950): no errors, no text spilling out, no sideways scrolling. Saves a screenshot of each. |
| `check_features.py` | Voice food parsing, multi-select move, meal planner hitting protein and calories, Help “Show me” targets, Dewey menu, reminders (no clashing ids, 15-minute breaks, under Android's limit), swipes, steppers, bottom picker, search, remembered scroll, workout next set, PC keyboard shortcuts and drag and drop, Back closing each window, keyboard visibility, data surviving restarts, app lock timing with a pretend Android. |
| `check_a11y.py` | Contrast and screen-reader labels on every page with axe-core, light and dark. |
| `check_buttons.py` | Taps every button on every page; any that throws an error fails. |

## The routine for every change

1. **Make the change.** For a bug: first add a check that fails because of the bug (section *Fixed bugs stay fixed* in `check_features.py`), then fix it, so it can never quietly come back.
2. **Run** `python3 tools/qa/qa.py quick` and fix anything red.
3. **Release notes:** `python3 tools/release.py "Short title" "What changed, in plain words" ...` bumps the version, the offline cache and adds the What's new entry. (`--cache-only` for a tiny fix.)
4. **Big release or native change:** `python3 tools/qa/qa.py full`.
5. **Push.** The web app updates in about a minute. If anything under `native/` changed, GitHub builds a new Android release (android-N) automatically.
6. **Android build:** go through `PHONE-CHECKLIST.md` on the phone.

## Adding a check

```python
R.check('what should be true, in plain words', condition, info_shown_if_it_fails)
```

Put it in the matching section of `check_features.py`. `open_app(browser, 'phone'|'pc', base)` gives a fresh app with a month of sample data; `show(pg, "go('food')")` opens a page.
