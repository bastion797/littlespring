// Which recipes share a picture: generated recipes from one template (g-bowl-teriyaki-chicken, -tofu …) share the first one's photo.
// They differ only in protein, flavor or base. A member that's a different kind of dish (g-comfort-chicken: pot pie vs wings) gets no shared photo.
function families(RX,dishOf){const g=new Map();RX.forEach(x=>{const f=/^g-/.test(x[0])?x[0].split('-').slice(0,3).join('-'):x[0];if(!g.has(f))g.set(f,[]);g.get(f).push(x)});
 const D=x=>dishOf({id:x[0],name:x[1],meal:x[2],ing:x[8].split(';').map(s=>({n:s.split('|')[1]||''}))});
 const out=new Map();for(const [f,L] of g){const d=D(L[0]),mixed=/^g-comfort-/.test(f);const same=(x,i)=>i===0||!mixed&&D(x)===d;
  out.set(f,{first:L[0],ids:L.filter(same).map(x=>x[0]),left:L.filter((x,i)=>!same(x,i)).map(x=>x[0])})}return out}
module.exports={families};
