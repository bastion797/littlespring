/* Feature upkeep check: every feature file is listed in tools/qa/features.json, and each feature has Help, a badge decision,
   Privacy rows, a decision on what it feeds, art (or prompts), Spanish and custom-art emoji. Prints JSON lines: [title, ok, info]. */
const {load,emojis}=require('./upkeep_lib.js');const fs=require('fs'),path=require('path');
const L=load(),F=JSON.parse(L.rd('tools/qa/features.json'));
const es=(()=>{try{return JSON.parse(L.rd('tools/i18n/es/done.json'))}catch(e){return{}}})();
const strip=s=>String(s).replace(/<[^>]+>/g,'').replace(/\s+/g,' ').trim();
const hasEs=s=>{s=strip(s);if(!s)return true;if(es[s])return true;const n=s.replace(/\d+/g,'{n}');return !!es[n]};
const out=[],ck=(t,ok,info)=>out.push([t,!!ok,info||'']);
const scripts=[...L.rd('index.html').matchAll(/<script src="(js\/[^"]+)"/g)].map(m=>m[1]);
const claimed=new Set([...F.base,...F.features.flatMap(f=>f.files)]);
const un=scripts.filter(s=>!claimed.has(s));
ck('every script is listed in tools/qa/features.json (new features need Help, badges, privacy, art and Spanish)',!un.length,un.join(', '));
const help={};L.HELP.forEach(sec=>sec[1].forEach(e=>help[e[0]]=e));
const brand=fs.readdirSync(path.join(L.ROOT,'brand')).filter(f=>f.endsWith('.md')).map(f=>L.rd('brand/'+f)).join('\n');
const why=v=>typeof v==='string'&&/^(none|reuses):\s*\S/.test(v);
const P={help:[],badge:[],priv:[],feed:[],art:[],es:[],emo:[],store:[]};
for(const f of F.features){const n=f.name;
 f.files.forEach(x=>{if(!scripts.includes(x))P.help.push(`${n}: ${x} isn't loaded in index.html`)});
 if(!Array.isArray(f.help)||!f.help.length)P.help.push(`${n}: no Help entry`);else f.help.forEach(h=>{if(!help[h])P.help.push(`${n}: Help has no entry “${h}”`)});
 if(Array.isArray(f.badges)){f.badges.forEach(b=>{if(!L.fams.has(b))P.badge.push(`${n}: no badge family “${b}”`)})}else if(!why(f.badges))P.badge.push(`${n}: list badges or say “none: why”`);
 if(Array.isArray(f.privacy)){f.privacy.forEach(k=>{if(!L.priv.has(k))P.priv.push(`${n}: no Privacy row “${k}”`)})}else if(!why(f.privacy))P.priv.push(`${n}: list Privacy rows or say “none: why”`);
 if(Array.isArray(f.feeds)){f.feeds.forEach(k=>{if(!F.feeds_words.includes(k))P.feed.push(`${n}: unknown feed “${k}”`)})}else if(!why(f.feeds)&&f.feeds!=='none')P.feed.push(`${n}: list what it feeds or say “none: why”`);
 if(typeof f.art!=='string')P.art.push(`${n}: no art decision`);else if(f.art.startsWith('brand/')){const [file,h]=f.art.split('#');let s='';try{s=L.rd(file)}catch(e){}
  if(!s)P.art.push(`${n}: ${file} is missing`);else if(h&&!new RegExp('^#+\\s*'+h.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\s*$','m').test(s))P.art.push(`${n}: ${file} has no “${h}” heading`)}else if(!why(f.art))P.art.push(`${n}: art should be brand/<file>.md#<heading> or “reuses: what”`);
 // Spanish for its Help entries, badge titles and Privacy rows
 (f.help||[]).forEach(h=>{const e=help[h];if(!e)return;[e[0],e[1],e[2]&&e[2].say].forEach(s=>{if(s&&!hasEs(s))P.es.push(`${n}: “${strip(s).slice(0,60)}”`)})});
 (Array.isArray(f.badges)?f.badges:[]).forEach(b=>(L.badgeTitles[b]||[]).forEach(s=>{if(!hasEs(s))P.es.push(`${n}: badge “${s}”`)}));
 // emoji need custom art, or a prompt somewhere in brand/*.md
 f.files.forEach(x=>emojis(L.rd(x)).forEach(e=>{if(!L.hasArt(e)&&!brand.includes(e))P.emo.push(`${n}: ${e} in ${x}`)}));
 // saved data the feature creates must be in a Privacy row so it can be exported and deleted
 const keys=new Set();f.files.forEach(x=>{for(const m of L.rd(x).matchAll(/\(?st\.([a-zA-Z0-9]+)=(?!=)/g))if(!['settings','garden','food','sleep','moods','walks','habits','symptoms','weights','hub','logs'].includes(m[1]))keys.add(m[1])});
 keys.forEach(k=>{if(!new RegExp('o\\.'+k+'\\b').test(L.privSrc))P.store.push(`${n}: st.${k}`)});}
ck('each feature has Help entries that exist',!P.help.length,P.help.join('; '));
ck('each feature has badges, or says why not',!P.badge.length,P.badge.join('; '));
ck('each feature’s data is in Privacy (so it can be exported and deleted)',!P.priv.length&&!P.store.length,[...P.priv,...P.store].join('; '));
ck('each feature says what it feeds (Connections, check-in, recap, reports, stats, Sprig, garden)',!P.feed.length,P.feed.join('; '));
ck('each feature has art prompts, or says what art it reuses',!P.art.length,P.art.join('; '));
ck('each feature’s Help, badges and Privacy have Spanish',!P.es.length,P.es.slice(0,12).join('; ')+(P.es.length>12?` … and ${P.es.length-12} more`:''));
ck('every emoji in a feature has custom art or an art prompt',!P.emo.length,P.emo.join('; '));
// Privacy titles in Spanish
const pt=[...L.privSrc.matchAll(/\['[a-z0-9]+','[^']*','([^']+)','([^']+)'/g)].flatMap(m=>[m[1],m[2]]).filter(s=>!hasEs(s));
ck('every Privacy row has Spanish',!pt.length,pt.join('; '));

// a function defined twice silently replaces the first (that broke Hub › Challenges in 12.71); allow only deliberate upgrades
const OK_DUP=new Set(['vGarden','gardenDecoHTML','eventCardHTML','eventCheck','streak']);const seenF={},dupF=[];
for(const f of scripts){const s=L.rd(f).replace(/\/\*[\s\S]*?\*\//g,'');for(const m of s.matchAll(/^(?:async\s+)?function\s+([A-Za-z_$][\w$]*)/gm)){if(seenF[m[1]]&&seenF[m[1]]!==f){if(!OK_DUP.has(m[1]))dupF.push(`${m[1]} in ${seenF[m[1]]} and ${f}`)}else seenF[m[1]]=f}}
ck('no function name is defined in two files (the second would silently replace the first)',!dupF.length,dupF.join('; '));
// a const or let declared at the top of two files makes the second file fail to load at all
const seenV={},dupV=[];for(const f of scripts){const s=L.rd(f).replace(/\/\*[\s\S]*?\*\//g,'');for(const m of s.matchAll(/^(?:const|let)\s+([A-Za-z_$][\w$]*(?:\s*=[^,;\n]*?)?(?:\s*,\s*[A-Za-z_$][\w$]*)*)/gm)){const names=[...m[0].replace(/^(const|let)\s+/,'').matchAll(/(?:^|,)\s*([A-Za-z_$][\w$]*)\s*=/g)].map(x=>x[1]);for(const n of names){if(seenV[n]&&seenV[n]!==f)dupV.push(`${n} in ${seenV[n]} and ${f}`);else seenV[n]=f}}}
ck('no top-level const or let name is used in two files (the second file would stop loading)',!dupV.length,dupV.slice(0,12).join('; '));

// every recipe (name, ingredients and steps) has Spanish, from i18n/es-food.json or the app dictionary
try{const vm=require('vm');const ctx={window:{}};vm.createContext(ctx);['data/recipes.js','data/recipes2.js'].forEach(f=>vm.runInContext(L.rd(f),ctx));
 const EF=JSON.parse(L.rd('i18n/es-food.json')),RX=ctx.window.THRIVE_RX||[],miss=[];
 const has=x=>!!(EF.full[x]||es[x]);
 RX.forEach(r=>{if(!has(r[1]))miss.push('name: '+r[1]);String(r[8]||'').split(';').forEach(i=>{const nm=(i.split('|')[1]||'').trim();if(nm&&!has(nm)&&!EF.full[nm.toLowerCase()])miss.push('ingredient: '+nm)});
  String(r[9]||'').split('|').map(x=>x.trim()).filter(Boolean).forEach(st=>{const k=/\[\d+(?:n|\*\d+\/\d+)?\]/.test(st)?require('../../js/rxsteps.js').rxtKey(st):null;if(k?!es[k]:!(EF.steps[st]||es[st]))miss.push('step: '+st.slice(0,50))})});
 const u=[...new Set(miss)];ck('every recipe has Spanish (name, ingredients, steps): add lines to tools/i18n/food/es/text-*.tsv, then run food_build.py es',!u.length,u.slice(0,10).join('; ')+(u.length>10?` … and ${u.length-10} more`:''))}
catch(e){ck('recipe Spanish check runs',false,String(e).slice(0,200))}
console.log(JSON.stringify(out));
