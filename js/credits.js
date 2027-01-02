/* Littlespring · Credits and data sources (12.79). Me › About › Credits and data sources.
   Every outside source of data, sound, type and code the app uses, with its license. Keep CREDITS.md in step. */
const CREDITS=[
 ['🍎','Food data',[
  ['USDA FoodData Central','Ingredients and everyday dishes (SR Legacy and FNDDS), and over 360,000 US grocery products (Branded Foods). Public domain.','https://fdc.nal.usda.gov'],
  ['Open Food Facts','Packaged foods, barcode scans and the online food search. Database under the Open Database License (ODbL), contents under the Database Contents License (DbCL).','https://world.openfoodfacts.org'],
  ['FatSecret','Nutrition for chain restaurants, from FatSecret’s public brand pages.','https://www.fatsecret.com'],
  ['Restaurant and brand names','Belong to their owners. Littlespring isn’t connected with or endorsed by them.',''],
  ['Recipes and grocery prices','Written for Littlespring. Recipe nutrition is estimated from USDA data, and prices are rough averages.','']]],
 ['☀️','Weather',[
  ['MET Norway','Weather forecasts for the garden and Connections, from the Norwegian Meteorological Institute. Data under CC BY 4.0.','https://api.met.no']]],
 ['🔔','Sounds',[
  ['Sleep sounds and bells','Recordings shared on freesound.org, Wikimedia Commons and Pixabay, under CC0, public domain, the Pixabay license or CC BY. Each recordist is listed under Sleep sounds › Sound credits.','']]],
 ['📝','Fonts',[
  ['Inter, Nunito and Barlow Condensed','Under the SIL Open Font License 1.1.','https://openfontlicense.org']]],
 ['⚙️','Code',[
  ['QR Code Generator','By Kazuhiko Arase, MIT license. “QR Code” is a registered trademark of DENSO WAVE.','https://github.com/kazuhikoarase/qrcode-generator'],
  ['ZXing','Barcode reading, Apache License 2.0.','https://github.com/zxing-js/library'],
  ['YAMNet and LiteRT','Telling snoring from other sounds on Android, by Google, Apache License 2.0.','https://github.com/tensorflow/models/tree/master/research/audioset/yamnet'],
  ['Tesseract.js','Reading text from photos, Apache License 2.0.','https://github.com/naptha/tesseract.js'],
  ['Moonshine','Turns speech into text on your computer (English), by Moonshine AI, MIT license.','https://github.com/moonshine-ai/moonshine'],
  ['ONNX Runtime Web','Runs that speech model in the browser, by Microsoft, MIT license.','https://onnxruntime.ai'],
  ['PDF.js','Reading PDFs, by Mozilla, Apache License 2.0.','https://mozilla.github.io/pdf.js/'],
  ['JSZip','Backups and exports, MIT license.','https://stuk.github.io/jszip/'],
  ['noble-ciphers','Encrypting what the app saves on your phone, by Paul Miller, MIT license.','https://github.com/paulmillr/noble-ciphers']]],
 ['🎨','Art and words',[
  ['Sprig, Dewey and every picture','Made for Littlespring.',''],
  ['Spanish translation','Made for Littlespring.','']]]];
let credOpen=false;
function credHTML(){return`<div class="cred-in" style="max-width:640px;margin:0 auto"><div class="row" style="justify-content:space-between;align-items:center;flex-wrap:nowrap;gap:8px"><h2 style="margin:0;flex:1">Credits and data sources</h2><button class="ghost" data-act="credx" aria-label="Close">✕</button></div>
 <p class="lab" style="margin:4px 0 10px">Littlespring is built on free and open work by many people. Thank you.</p>
 ${CREDITS.map(([ic,h,L])=>`<div class="card"><h3 style="margin:0 0 4px">${ic} ${esc(h)}</h3>${L.map(([n,d,u])=>`<p style="margin:8px 0 0"><b>${u?`<a href="${esc(u)}" target="_blank" rel="noopener">${esc(n)}</a>`:esc(n)}</b><br><span class="lab">${esc(d)}</span></p>`).join('')}</div>`).join('')}</div>`}
function credShow(){let o=document.getElementById('credsheet');if(!credOpen){if(o)o.remove();return}
 if(!o){o=document.createElement('div');o.id='credsheet';o.setAttribute('role','dialog');o.setAttribute('aria-label','Credits and data sources');document.body.appendChild(o)}o.innerHTML=credHTML()}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act=credopen],[data-act=credx]');if(!b)return;credOpen=b.dataset.act==='credopen';credShow()});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&credOpen){credOpen=false;credShow()}});
