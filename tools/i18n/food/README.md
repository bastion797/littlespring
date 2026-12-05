# Food names in other languages

The app saves every food under its English name. In another language it shows, searches and listens for a translated name.

## Files

- `keys.json`: what needs translating, made by `food_extract.py`.
  - `full`: whole names (common foods, recipe names, recipe ingredients, takeout).
  - `seg`: the comma pieces of the big USDA lists (`ingredients.js`, `dishes.js`). The app joins translated pieces at run time.
- `<lang>/full-N.tsv` and `<lang>/seg-N.tsv`: each line is `index<TAB>translation`.
- `es_templates.py`: builds the Spanish names of the recipe families that follow a fixed pattern ("Cajun shrimp bowls with brown rice"). Copy it for a new language.
- `i18n/<lang>-food.json` (in the app): the result, made by `food_build.py <lang>`.

## Adding a language

1. Run `python3 tools/i18n/food/food_extract.py` to refresh the keys.
2. Translate the `full` and `seg` lists into `<lang>/*.tsv`.
3. Run `python3 tools/i18n/food/food_build.py <lang>`. It lists anything that's missing.
4. In `js/foodlang.js`, add the language to `FOOD_LANGS`. Give it its own entries in:
   - `FLX`: filler words, number words, units, other names for the same food, one-word defaults and plural rules, for voice logging.
   - `FLU`: unit words, for showing amounts.
   - `FLAGREE`, if describing words need to agree with the food.
5. Add a voice check for it in `tools/qa/check_features.py`.
