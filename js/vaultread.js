/* Littlespring · Read a medical record (12.91). In an unlocked record, “Read this record” pulls the text out of its
   PDFs and photos right on the phone (pdf.js for PDFs with text, Tesseract for photos and scanned pages), finds lab
   values like cholesterol, A1C or vitamin D, and lets you check them before they're added to Lab results.
   Nothing is sent anywhere: the file is decrypted in memory only, like when you view it. The text can also be kept in
   the record's notes, which stay encrypted in the locked records. */
const VR_TESTS=[ // order matters: the more specific names first
 ['ldl',/\b(ldl|low[- ]density)\b(?![- ]?(\/|:)\s*hdl)/i],['hdl',/\b(hdl|high[- ]density)\b(?![- ]?(\/|:)\s*ldl)/i],['trig',/triglic[eé]ridos|triglycerides?/i],
 ['a1c',/\b(hemoglobin[ae]?\s+a1c|hb\s?a1c|a1c|glycated|glyco(?:hemoglobin|sylated)|hemoglobina\s+glicosilada)\b/i],['vitd',/vitamina?\s*d\b|25[- ]?(oh|hydroxy)/i],
 ['tsh',/\btsh\b|thyroid[- ]stimulating|tirotropina/i],['ferr',/ferritin[ae]?/i],['b12',/\b(vitamina?\s*)?b[- ]?12\b|cobalamin[ae]?/i],
 ['glu',/\bgluc(ose|osa)\b/i],['chol',/\b(total\s+cholesterol|cholesterol(,?\s*total)?|colesterol(\s+total)?)\b/i]];
const VR_OK={chol:[50,600],ldl:[10,400],hdl:[5,200],trig:[10,3000],a1c:[3,20],glu:[20,700],vitd:[2,250],tsh:[0.001,200],ferr:[1,5000],b12:[50,5000]};
// results in other units, changed to the units Lab results uses
const VR_CONV={chol:{mmol:38.67},ldl:{mmol:38.67},hdl:{mmol:38.67},trig:{mmol:88.57},glu:{mmol:18.016},vitd:{nmol:1/2.496},b12:{pmol:1.355},a1c:{mmolmol:null}};
let vrState={};
function vrFind(text){const out=[],seen=new Set(),lines=String(text).split(/\n+/);
 for(const raw of lines){const ln=raw.replace(/\s+/g,' ').trim();if(ln.length<4)continue;
  if(/\b(ratio|non[- ]?hdl|vldl|risk|goal|target|optimal\s*<)\b/i.test(ln)&&!/\bldl\b/i.test(ln.replace(/vldl/ig,'')))continue;
  for(const[k,re]of VR_TESTS){const m=ln.match(re);if(!m)continue;if(k==='chol'&&/\b(ldl|hdl|vldl|non)/i.test(ln))break;if(k==='glu'&&/a1c|urine|orina/i.test(ln))break;
   const after=ln.slice(m.index+m[0].length).replace(/^[\s,:(-]*(total\s*)?(25[- ]?(oh|hydroxy)[a-z0-9]*\)?|d[23]\b)?/i,'').replace(/^[^\d<>]*?(?=[<>]?\s*\d)/,'');const n=after.match(/^[<>]?\s*(\d{1,4}(?:[.,]\d{1,3})?)/);if(!n)break;
   let v=parseFloat(n[1].replace(',','.'));const u=after.slice(n[0].length,n[0].length+14).toLowerCase();
   const C=VR_CONV[k]||{};if(/mmol\/mol/.test(u)&&k==='a1c')v=v/10.929+2.15;else if(/mmol/.test(u)&&C.mmol)v=v*C.mmol;else if(/nmol/.test(u)&&C.nmol)v=v*C.nmol;else if(/pmol/.test(u)&&C.pmol)v=v*C.pmol;
   v=Math.round(v*100)/100;const[lo,hi]=VR_OK[k];if(!(v>=lo&&v<=hi))break;
   if(!seen.has(k)){seen.add(k);out.push({k,v,line:ln.slice(0,90),on:true})}break}}
 return out}
function vrDate(text){const T=String(text),mo={jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12,ene:1,abr:4,ago:8,dic:12};
 const iso=(y,m,d)=>{y=+y;if(y<100)y+=2000;const s=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;return y>1990&&+m>=1&&+m<=12&&+d>=1&&+d<=31&&s<=today()?s:null};
 const near=T.match(/(collected|collection|drawn|specimen|reported|received|fecha|date)[^\n\d]{0,25}([^\n]{0,30})/i),zones=near?[near[2],T]:[T];
 for(const z of zones){let m=z.match(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/);if(m){const r=iso(m[1],m[2],m[3]);if(r)return r}
  m=z.match(/\b(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{2,4})\b/);if(m){const r=iso(m[3],m[1],m[2])||iso(m[3],m[2],m[1]);if(r)return r}
  m=z.match(/\b([A-Za-z]{3})[a-z]*\.?\s+(\d{1,2}),?\s+(\d{4})\b/);if(m&&mo[m[1].toLowerCase()]){const r=iso(m[3],mo[m[1].toLowerCase()],m[2]);if(r)return r}}
 return null}
async function vrOcr(canvases,onPct){if(!window.Tesseract)await new Promise((ok,no)=>{const sc=document.createElement('script');sc.src='vendor/tesseract/tesseract.min.js';sc.onload=ok;sc.onerror=()=>no(new Error('offline'));document.head.appendChild(sc)});
 const base=new URL('vendor/tesseract/',location.href).href;let i=0;
 const w=await Tesseract.createWorker('eng',1,{workerPath:base+'worker.min.js',corePath:base+'core',langPath:base+'lang',gzip:true,logger:m=>{if(m.status==='recognizing text'&&onPct)onPct(Math.round(((i+m.progress)/canvases.length)*100))}});
 await w.setParameters({tessedit_pageseg_mode:'6',preserve_interword_spaces:'1'});let txt='';
 try{for(;i<canvases.length;i++){const{data}=await w.recognize(canvases[i]);txt+=data.text+'\n';canvases[i].width=canvases[i].height=0}}finally{await w.terminate()}return txt}
async function vrText(f,onPct){const buf=await vReadFile(f.id),bytes=new Uint8Array(buf);
 try{if(/pdf/.test(f.m)||/\.pdf$/i.test(f.n)){const at=p=>new URL(p,location.href).href,lib=await import(at('vendor/pdfjs/pdf.min.mjs'));lib.GlobalWorkerOptions.workerSrc=at('vendor/pdfjs/pdf.worker.min.mjs');
   const doc=await lib.getDocument({data:bytes.slice(),isEvalSupported:false}).promise,N=Math.min(doc.numPages,8);let txt='';
   for(let p=1;p<=N;p++){const pg=await doc.getPage(p),tc=await pg.getTextContent(),rows=new Map();tc.items.forEach(it=>{if(!it.str)return;const y=Math.round(it.transform[5]/3);const r=rows.get(y)||[];r.push([it.transform[4],it.str]);rows.set(y,r)});
    txt+=[...rows.entries()].sort((a,b)=>b[0]-a[0]).map(([,r])=>r.sort((a,b)=>a[0]-b[0]).map(x=>x[1]).join(' ')).join('\n')+'\n'}
   if(txt.replace(/\s/g,'').length>60){doc.destroy();return txt}
   // a scanned PDF: draw its pages and read them like photos
   const C=[];for(let p=1;p<=Math.min(N,4);p++){const pg=await doc.getPage(p),vp=pg.getViewport({scale:2}),cv=document.createElement('canvas');cv.width=vp.width;cv.height=vp.height;await pg.render({canvasContext:cv.getContext('2d'),viewport:vp}).promise;C.push(cv)}
   doc.destroy();return vrOcr(C,onPct)}
  if(/^image\//.test(f.m)){const u=URL.createObjectURL(new Blob([bytes],{type:f.m}));try{const img=await new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=u});
   const sc=Math.min(1,2400/Math.max(img.width,img.height)),cv=document.createElement('canvas');cv.width=Math.round(img.width*sc);cv.height=Math.round(img.height*sc);const cx=cv.getContext('2d');cx.filter='grayscale(1) contrast(1.5)';cx.drawImage(img,0,0,cv.width,cv.height);return vrOcr([cv],onPct)}finally{URL.revokeObjectURL(u)}}
  return''}finally{bytes.fill(0)}}
function vrHTML(r){const S=vrState[r.id];if(!(r.files||[]).length)return'';
 if(!S)return`<div class="vread" id="vr-${esc(r.id)}"><button class="ghost" data-act="vread" data-id="${esc(r.id)}">Read this record</button></div>`;
 if(S.busy)return`<div class="vread" id="vr-${esc(r.id)}"><img src="img/art/still-read-record.webp" alt="" style="width:84px;height:84px;object-fit:contain;display:block;margin:6px auto 0"><p class="lab" style="margin:6px 0;text-align:center" role="status">Reading on this phone… <span class="vrpct">${S.pct?S.pct+'%':''}</span></p></div>`;
 const name=k=>(LABN[k]||[k,k])[1],unit=k=>(LABN[k]||[0,0,''])[2];
 return`<div class="vread card" id="vr-${esc(r.id)}" style="margin-top:8px">${S.err?`<p class="lab" style="margin:0">${esc(S.err)}</p>`:S.L.length?`<b>Found in this record</b><p class="lab" style="margin:2px 0 8px">Check each number against the report before adding it.</p>
  ${S.L.map((x,i)=>`<label class="row" style="gap:8px;flex-wrap:nowrap;margin:4px 0"><input type="checkbox" data-vri="${i}" ${x.on?'checked':''} style="width:22px;min-height:22px"><span style="flex:1;min-width:0"><b>${esc(name(x.k))}</b> <span class="lab">${esc(unit(x.k))}</span><span class="lab" style="display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(x.line)}</span></span><input data-vrv="${i}" inputmode="decimal" value="${esc(x.v)}" style="width:5.5em" aria-label="${esc(name(x.k))}"></label>`).join('')}
  <label class="f" style="margin-top:8px"><span>Date of the test</span><input type="date" id="vrd-${esc(r.id)}" value="${esc(S.d||r.d||today())}"></label>
  <div class="row" style="gap:6px;margin-top:8px"><button class="pri" data-act="vradd" data-id="${esc(r.id)}">Add to Lab results</button><button class="ghost" data-act="vrclose" data-id="${esc(r.id)}">Close</button></div>`
  :`<p class="lab" style="margin:0 0 6px">No lab values found that Littlespring tracks (cholesterol, A1C, glucose, vitamin D, thyroid, iron, B12). You can still keep the text in this record’s notes.</p>`}
  ${S.txt&&!S.err?`<button class="ghost" data-act="vrnote" data-id="${esc(r.id)}" style="margin-top:6px">Keep the text in this record’s notes</button>`:''}${!S.L.length||S.err?`<button class="ghost" data-act="vrclose" data-id="${esc(r.id)}">Close</button>`:''}</div>`}
// add the button and results under each open record
{const _v=vaultHTML;vaultHTML=function(){let h=_v.apply(this,arguments);try{if(typeof vRecs!=='undefined'&&vRecs&&vOpen){const r=vRecs.find(x=>x.id===vOpen);if(r){const at=h.indexOf(`data-act="vedit" data-id="${esc(r.id)}"`);if(at>0){const s=h.lastIndexOf('<div class="row"',at);if(s>0)h=h.slice(0,s)+vrHTML(r)+h.slice(s)}}}}catch(e){}return h}}
const vrRedraw=id=>{const el=document.getElementById('vr-'+id),r=(vRecs||[]).find(x=>x.id===id);if(el&&r)el.outerHTML=vrHTML(r);else render()};
V0.addEventListener('click',async e=>{const b=e.target.closest('[data-act^=vr]');if(!b||!/^vr(ead|add|close|note)$/.test(b.dataset.act))return;const a=b.dataset.act,id=b.dataset.id,r=(vRecs||[]).find(x=>x.id===id);if(!r)return;
 if(typeof vTouch==='function')vTouch();
 if(a==='vread'){vrState[id]={busy:true,pct:0};vrRedraw(id);let txt='';
  try{for(const f of r.files||[]){txt+=await vrText(f,p=>{const el=document.querySelector('#vr-'+CSS.escape(id)+' .vrpct');if(el)el.textContent=p+'%';if(typeof vTouch==='function')vTouch()})+'\n'}
   vrState[id]={L:vrFind(txt),d:vrDate(txt),txt:txt.trim().slice(0,20000)}}
  catch(x){vrState[id]={L:[],err:String(x&&x.message)==='offline'?'The reader needs to download once. Open the app online, then try again.':'Littlespring couldn’t read this file. Photos work best when they’re flat, sharp and well lit.'}}
  if(!vKey){vrState={};return}vrRedraw(id);return}
 if(a==='vrclose'){delete vrState[id];vrRedraw(id);return}
 if(a==='vrnote'){const S=vrState[id];if(!S||!S.txt)return;r.notes=((r.notes||'')+(r.notes?'\n\n':'')+S.txt).slice(0,30000);try{await vSaveRec(r);toast('Saved in the record’s notes (encrypted)')}catch(x){toast('Couldn’t save the notes')}S.txt='';vrRedraw(id);return}
 if(a==='vradd'){const S=vrState[id];if(!S)return;const d=(document.getElementById('vrd-'+id)||{}).value||S.d||r.d||today();let n=0;
  S.L.forEach((x,i)=>{const on=document.querySelector(`[data-vri="${i}"]`),vi=document.querySelector(`[data-vrv="${i}"]`);if(on&&!on.checked)return;const v=num(vi?vi.value:x.v);if(!(v>0))return;
   if(H.vitals().some(o=>o.t===x.k&&o.d===d&&+o.v===Math.round(v*100)/100))return;H.vitals().push({id:hid(),t:x.k,d,v:Math.round(v*100)/100,src:'record'});n++});
  save();delete vrState[id];vrRedraw(id);toast(n?(n===1?t('Added 1 result to Lab results'):t('Added {n} results to Lab results').replace('{n}',n)):t('Nothing new to add'));return}});
// leaving or locking the records forgets anything that was read
{const _l=vLock;vLock=function(){vrState={};return _l.apply(this,arguments)}}
