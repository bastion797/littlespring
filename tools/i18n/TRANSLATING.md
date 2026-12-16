# Translating a batch

You are translating part of Littlespring, a friendly all-in-one health app (workouts, food, sleep, mood, habits).
Sprig is a little plant in a pot (the mascot) and Dewey is a bookworm with glasses (the helper). Keep both names.

Each batch is `tools/i18n/work/<lang>/<kind>-NN.txt`, one `index<TAB>English` per line.
Write `tools/i18n/work/<lang>/<kind>-NN.tsv` with **every index from the .txt, in the same order**: `index<TAB>translation`.
One line per index, no blank translations, no tabs or line breaks inside a translation.

## Rules
- Follow `tools/i18n/GLOSSARY-<lang>.md` for the words the app uses everywhere (tab names, buttons, meals).
- Placeholders stay exactly: `{x}`, `{n}`, `{add}`, `{d}`. Keep the same number of each. To reorder two `{x}`, you may write `{1}`, `{2}`.
- Keep HTML tags (`<b>…</b>`) around the matching words, and keep symbols and emoji (› ‹ → ↗ ✓ · 🌱 …).
- Keep brand, restaurant, store and person names as they are (McDonald’s, Trader Joe’s, Wonder, Bobby Flay). Translate the dish part: "Bobby Flay Steak" → the word for steak + Bobby Flay.
- Plain, warm, short. Buttons stay short. Never add advice, warnings or words that aren't in the English.
- Some app strings are fragments that join with others ("Goal at", ", or", "On the"): translate the fragment naturally.
- A few keys are already Spanish (from food data): translate them from the Spanish.
- To see how a string was understood before, look it up in `tools/i18n/es/done.json` (Spanish).

## Kinds
- `ui`: app text.
- `full`: food and recipe names, takeout dishes, ingredients ("2 cups broccoli florets" style names keep the amount).
- `seg`: one comma-separated piece of a USDA food name ("pork", "fresh", "carcass", "raw"). Translate the piece on its own, lowercase unless it's a name.
- `xui`: more app text, found on screen in Spanish (same rules as `ui`).
- `tfull` / `tsteps`: food names and recipe steps added later (new recipes, restaurant menus), same rules as `full` / `steps`.
- `steps`: recipe steps. Short imperative sentences, the way a cookbook in that language writes them. Keep numbers and units as written.

## When done
Run `python3 tools/i18n/batch.py check <lang> tools/i18n/work/<lang>/<kind>-NN.tsv` for each file and fix anything marked ✗.
Don't edit any other file, and don't commit.
