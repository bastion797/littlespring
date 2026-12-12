/* Loads the app's Help, badges, privacy rows and custom-emoji lists in Node, for the feature upkeep check. */
const fs=require('fs'),path=require('path'),vm=require('vm');
const ROOT=path.join(__dirname,'..','..');
const rd=f=>fs.readFileSync(path.join(ROOT,f),'utf8');
function grab(src,start,endRe){const i=src.indexOf(start);if(i<0)return null;const rest=src.slice(i);const m=rest.search(endRe);return m<0?rest:rest.slice(0,m)}
function load(){
 const ctx={t:s=>s,P1:(n,a,b)=>n===1?a:b,today:()=>'2026-01-01',st:{settings:{}},BHOW:{},BSHORT:{},console};vm.createContext(ctx);
 const g=rd('js/guide.js');vm.runInContext(grab(g,'const HELP=[',/\nlet helpQ/).replace('const HELP','var HELP'),ctx);
 const b=rd('js/badges.js');vm.runInContext(grab(b,'const BFAM=[',/\nconst BIMG2/).replace(/const (BFAM|BSINGLE)/g,'var $1'),ctx);
 // newer badge files push into BFAM
 for(const f of fs.readdirSync(path.join(ROOT,'js')).filter(f=>/^badges\d+\.js$/.test(f))){const s=rd('js/'+f);const p=grab(s,'BFAM.push(',/\);\s*\n/);if(p)vm.runInContext(p+');',ctx)}
 const fams=new Set([...ctx.BFAM.map(x=>x[0]),...ctx.BSINGLE.map(x=>x[0])]);
 const badgeTitles={};ctx.BFAM.forEach(x=>badgeTitles[x[0]]=Array.isArray(x[3])?x[3]:[x[3]]);ctx.BSINGLE.forEach(x=>badgeTitles[x[0]]=typeof x[3]==='string'?[x[3]]:[]);
 // privacy rows: the PRIV list in privacy2.js plus rows other files add with add([...]) or PRIV.push/splice(...,['id',...])
 const priv=new Set(),files=fs.readdirSync(path.join(ROOT,'js')).filter(f=>f.endsWith('.js'));let privSrc='';
 const p2=rd('js/privacy2.js'),pr=grab(p2,'const PRIV=[',/\n\];|\n\]\s*\n/)||'';privSrc+=pr;
 for(const m of pr.matchAll(/^\s*\['([a-z0-9]+)',/gm))priv.add(m[1]);
 for(const f of files){const s=rd('js/'+f);for(const m of s.matchAll(/(?:add\(|PRIV\.push\(|PRIV\.splice\([\s\S]{0,120}?)\['([a-z0-9]+)','/g)){priv.add(m[1]);const e=s.indexOf('\n',m.index);privSrc+=s.slice(m.index,e<0?undefined:e)+'\n'}}
 const em=rd('js/emoji.js');const ectx={};vm.createContext(ectx);
 vm.runInContext(grab(em,'const HAVE_EMO',/\n/).replace('const HAVE_EMO','var HAVE_EMO'),ectx);
 const emoLine=em.match(/const EMO=\{[\s\S]*?\};/);vm.runInContext(emoLine[0].replace('const EMO','var EMO'),ectx);
 const hasArt=e=>{const k=ectx.EMO[e]||ectx.EMO[e.replace(/️/g,'')]||ectx.EMO[e+'️'];return !!(k&&ectx.HAVE_EMO.has(k))};
 return {ROOT,rd,HELP:ctx.HELP,fams,badgeTitles,priv,privSrc,hasArt}}
const EMRE=/(?:\p{Extended_Pictographic}(?:️|‍\p{Extended_Pictographic}️?)*)/gu;
function emojis(src){src=src.replace(/\/\*[\s\S]*?\*\//g,'');return [...new Set(src.match(EMRE)||[])].filter(e=>!/^[©®™↔↕]/.test(e))}
module.exports={load,emojis};
