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
| `check_static.py` | Every script exists, parses and is in the offline cache. App version matches the newest What's new entry. The offline cache name was bumped when web files changed. Known Android pitfalls (`call.getLong`, lock prompt off the UI thread). **Feature upkeep** (`upkeep.js` + `features.json`, below). |
| `check_pages.py` | All 32 pages on a phone (390×844) and a PC (1440×950): no errors, no text spilling out, no sideways scrolling. Saves a screenshot of each. |
| `check_features.py` | Voice food parsing, multi-select move, meal planner hitting protein and calories, Help “Show me” targets, Dewey menu, reminders (no clashing ids, 15-minute breaks, under Android's limit), swipes, steppers, bottom picker, search, remembered scroll, workout next set, PC keyboard shortcuts and drag and drop, Back closing each window, keyboard visibility, data surviving restarts, app lock timing with a pretend Android. |
| `check_a11y.py` | Contrast and screen-reader labels on every page with axe-core, light and dark. |
| `check_buttons.py` | Taps every button on every page; any that throws an error fails. |

## Feature upkeep: new features stay connected to everything else

Every script in `index.html` must be listed in `tools/qa/features.json`. A new feature file that isn't listed fails the static check. Each feature entry records:

| Field | What it needs |
|---|---|
| `help` | Titles of its Help entries in `js/guide.js` (`HELP`). Every “Show me” must land on something real (a feature check covers that). |
| `badges` | Badge family ids it earns (see `js/badges2.js`), or `"none: why"`. Think about rewards for every new feature, and never reward eating less or being sick. |
| `privacy` | Privacy rows (`PRIV` ids) that list its data. Any new `st.something` it saves must be exported and deletable from a Privacy row. |
| `feeds` | Where its data shows up: `connections`, `checkin`, `recap`, `report`, `stats`, `sprig`, `garden`, or `"none: why"`. |
| `art` | `brand/<pack>.md#<heading>` with Gemini prompts for its art, or `"reuses: what"`. Every emoji it uses needs custom art or a prompt in `brand/*.md`. |

Spanish is checked too: its Help entries, badge titles and Privacy rows need translations in `tools/i18n/es/done.json`.

## The routine for every change

1. **Make the change.** For a bug: first add a check that fails because of the bug (section *Fixed bugs stay fixed* in `check_features.py`), then fix it, so it can never quietly come back.
2. **New feature?** Add it to `tools/qa/features.json` and fill in Help, badges, Privacy, feeds, art prompts and Spanish (`qa.py static` tells you what's missing).
3. **Run** `python3 tools/qa/qa.py quick` and fix anything red.
4. **Release notes:** `python3 tools/release.py "Short title" "What changed, in plain words" ...` bumps the version, the offline cache and adds the What's new entry. (`--cache-only` for a tiny fix.)
5. **Big release or native change:** `python3 tools/qa/qa.py full`.
6. **Push.** The web app updates in about a minute. If anything under `native/` changed, GitHub builds a new Android release (android-N) automatically.
7. **Android build:** go through `PHONE-CHECKLIST.md` on the phone.

## Adding a check

```python
R.check('what should be true, in plain words', condition, info_shown_if_it_fails)
```

Put it in the matching section of `check_features.py`. `open_app(browser, 'phone'|'pc', base)` gives a fresh app with a month of sample data; `show(pg, "go('food')")` opens a page.

## One-file app (13.2)

The app scripts are listed in index.html inside `<!--app-scripts … -->`. `tools/bundle.py` joins them into `js/app.bundle.js` (top-level `const`/`let` become `var`), and `js/load.js` loads that one file. `qa.py` and `release.py` rebuild it for you; the static check fails if it is out of date (`python3 tools/bundle.py`). New scripts go in that block only, not in sw.js FILES. To debug with the separate files, run `sessionStorage.ls_nobundle=1` in the console and reload; `js/load2.js` also falls back to them by itself if the bundle fails.

## Running side by side (13.2)

The browser check groups run in parallel worker processes, each with its own test server and browser (QA_WORKERS, default one per CPU core, at most 4). Output is printed in the usual order when all are done; progress lines go to stderr. tools/qa/timings.json records how long each group took so the longest start first. tools/qa/out/files-loaded.json lists every file the app asked for during the run (handy for finding unused art: note many images only load in a certain season or time of day).
