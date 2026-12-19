// Pure helpers (no Firebase). All money is integer paise.
export const rs=p=>'₹'+(p/100).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});
export const toPaise=v=>{const s=String(v??'').trim();if(s==='')return 0;const n=Number(s);return Number.isFinite(n)?Math.round(n*100):NaN};
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
export const today=()=>iso(new Date());
export function range(p){const n=new Date(),y=n.getFullYear(),m=n.getMonth();
  if(p==='today')return[iso(n),iso(n)];
  if(p==='week'){const s=new Date(n);s.setDate(n.getDate()-((n.getDay()+6)%7));const e=new Date(s);e.setDate(s.getDate()+6);return[iso(s),iso(e)]}
  if(p==='prev')return[iso(new Date(y,m-1,1)),iso(new Date(y,m,0))];
  return[iso(new Date(y,m,1)),iso(new Date(y,m+1,0))]}
// Split `total` paise by integer weights; leftover paise go to the first people, so the sum is exact.
export function spread(total,ids,w){const sum=w.reduce((a,b)=>a+b,0),out={};let used=0;
  ids.forEach((id,i)=>{out[id]=Math.floor(total*w[i]/sum);used+=out[id]});
  for(let r=total-used,i=0;r>0;r--,i=(i+1)%ids.length)out[ids[i]]++;return out}
export function shares(type,total,ids,vals={}){
  if(type==='custom'){let s=0;const o={};ids.forEach(u=>{const v=vals[u];if(!Number.isInteger(v)||v<0)throw new Error('Enter a valid amount for everyone.');o[u]=v;s+=v});
    if(s!==total)throw new Error(`Custom amounts add up to ${rs(s)}, but the total is ${rs(total)}.`);return o}
  if(type==='percent'){let s=0;ids.forEach(u=>{const v=vals[u];if(!Number.isInteger(v)||v<0)throw new Error('Enter a valid percentage for everyone.');s+=v});
    if(s!==10000)throw new Error(`Percentages add up to ${s/100}%, not 100%.`);return spread(total,ids,ids.map(u=>vals[u]))}
  return spread(total,ids,ids.map(()=>1))}
// net = paid - owed (positive: is owed money). Paid settlements move balances.
export function balances(exps,sets){const b={},add=(u,v)=>b[u]=(b[u]||0)+v;
  exps.forEach(e=>{add(e.paidBy,e.amount);Object.entries(e.shares||{}).forEach(([u,s])=>add(u,-s))});
  sets.filter(s=>s.status==='paid').forEach(s=>{add(s.from,s.amount);add(s.to,-s.amount)});return b}
export function simplify(b){const c=[],d=[];for(const[u,v]of Object.entries(b)){if(v>0)c.push([u,v]);else if(v<0)d.push([u,-v])}
  c.sort((x,y)=>y[1]-x[1]);d.sort((x,y)=>y[1]-x[1]);const out=[];let i=0,j=0;
  while(i<c.length&&j<d.length){const m=Math.min(c[i][1],d[j][1]);out.push({from:d[j][0],to:c[i][0],amount:m});c[i][1]-=m;d[j][1]-=m;if(!c[i][1])i++;if(!d[j][1])j++}return out}
