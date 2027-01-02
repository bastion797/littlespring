# Littlespring credits and data sources

The same list is in the app under **Me › About › Credits and data sources** (js/credits.js). Keep both in step.

## Food data
| Source | Used for | License |
|---|---|---|
| [USDA FoodData Central](https://fdc.nal.usda.gov) (SR Legacy, FNDDS) | Ingredients and everyday dishes (data/ingredients.js, data/dishes.js) | Public domain |
| [USDA FoodData Central](https://fdc.nal.usda.gov) (Branded Foods, Oct 2026) | US grocery products and their barcodes (data/usda/, built by tools/food/usda_branded_*.py) | Public domain |
| [Open Food Facts](https://world.openfoodfacts.org) | Packaged foods, barcode scans, online search (live API, one call per user search or scan) | ODbL (database), DbCL (contents) |
| [FatSecret](https://www.fatsecret.com) brand pages | Chain restaurant nutrition (data/brands.js) | FatSecret's terms; see note below |
| Littlespring | Recipes (data/recipes*.js), takeout dishes (js/takeout2.js, generic dish names with our own estimates; replaced the Wonder menus in 14.9), grocery price estimates (data/prices.js) | Own work; nutrition estimated from USDA data |

Restaurant and brand names belong to their owners. Littlespring isn't connected with or endorsed by them.

**Note on FatSecret:** the brand data was collected from FatSecret's public web pages. Crediting a source doesn't by itself give permission to reuse its data. The licensed route is the FatSecret Platform API, which requires a "Powered by fatsecret" credit.

## Weather
Weather forecasts from [MET Norway](https://api.met.no) (the Norwegian Meteorological Institute), under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Littlespring summarizes them into daily highs, rain and air pressure. Until 14.7 the app used Open-Meteo.

## Sounds
See brand/SOUND_CREDITS.md and Sleep sounds › Sound credits in the app. All recordings are CC0, public domain, Pixabay license or CC BY.

## Fonts
Inter, Nunito, Barlow Condensed: SIL Open Font License 1.1.

## Code (vendor/)
| Library | Used for | License |
|---|---|---|
| QR Code Generator (Kazuhiko Arase) | Friend and sync QR codes | MIT |
| ZXing | Barcode reading | Apache 2.0 (vendor/ZXING-LICENSE) |
| YAMNet and LiteRT (Google) | Telling snoring from other sounds (Android app) | Apache 2.0 |
| Tesseract.js | Reading text from photos | Apache 2.0 |
| Moonshine Base (Moonshine AI) | Speech to text on a computer, English | MIT (vendor/speech/LICENSE-moonshine.txt) |
| ONNX Runtime Web (Microsoft) | Runs the speech model | MIT (vendor/speech/LICENSE-onnxruntime.txt) |
| PDF.js (Mozilla) | Reading PDFs | Apache 2.0 (vendor/pdfjs/LICENSE) |
| JSZip | Backups and exports | MIT (or GPLv3) |

## Art and words
Sprig, Dewey and every picture were made for Littlespring. The Spanish translation was made for Littlespring.
