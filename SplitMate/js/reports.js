import {boot,fetchAll,$,esc,rs,range,balances,simplify,configured} from './data.js';
let ctx,ex=[],se=[],ev=[];
if(configured)(async()=>{ctx=await boot({onChange:load});if(ctx)load()})();
const span=()=>$('pr').value==='custom'?[$('rf').value||'0000-01-01',$('rt').value||'9999-12-31']:range($('pr').value);
async function load(){
  if(!ctx.gid){$('rep').innerHTML='<div class="note">You are not in a group yet.</div>';return}
  [ex,se,ev]=await Promise.all(['expenses','settlements','events'].map(n=>fetchAll(n,ctx.gid)));draw();
}
const bars=(o,tot)=>Object.entries(o).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="cat"><div style="display:flex;justify-content:space-between"><span>${esc(k)}</span><span>${rs(v)}</span></div><div class="t"><i style="width:${tot?v/tot*100:0}%"></i></div></div>`).join('')||'<small>No data in this period.</small>';
function draw(){
  const [f,t]=span(),g=ctx.group(),l=ex.filter(x=>x.date>=f&&x.date<=t),tot=l.reduce((s,x)=>s+x.amount,0);
  const cat={},mem={},own={},evn={},add=(o,k,v)=>o[k]=(o[k]||0)+v;
  l.forEach(x=>{add(cat,x.category,x.amount);add(mem,g.names[x.paidBy]||'Member',x.amount);add(evn,ev.find(e=>e.id===x.eventId)?.name||'General',x.amount);Object.entries(x.shares||{}).forEach(([u,s])=>add(own,g.names[u]||'Member',s))});
  const sg=simplify(balances(ex,se)),sp=se.filter(s=>s.status==='paid'&&s.date>=f&&s.date<=t).reduce((s,x)=>s+x.amount,0);
  $('rep').innerHTML=`<h2 style="margin-bottom:4px">${esc(g.name)}</h2><p style="color:var(--mute);margin-bottom:16px">${f.startsWith('0000')?'Start':f} to ${t.startsWith('9999')?'today':t}</p>
  <div class="grid stats" style="grid-template-columns:repeat(3,1fr)"><div class="card stat hero"><div class="l">Total expenditure</div><div class="v">${rs(tot)}</div></div><div class="card stat"><div class="l">Expenses</div><div class="v">${l.length}</div></div><div class="card stat"><div class="l">Settled in period</div><div class="v">${rs(sp)}</div></div></div>
  <div class="grid two"><div class="card"><h3>Category-wise spending</h3>${bars(cat,tot)}</div><div class="card"><h3>Individual contributions (paid)</h3>${bars(mem,tot)}</div></div>
  <div class="grid two"><div class="card"><h3>Member-wise share of costs</h3>${bars(own,tot)}</div><div class="card"><h3>Event-wise expenditure</h3>${bars(evn,tot)}</div></div>
  <div class="card"><h3>Settlement summary (all time)</h3>${sg.map(s=>`<div class="row"><div class="grow">${esc(g.names[s.from])} pays ${esc(g.names[s.to])}</div><span class="amt">${rs(s.amount)}</span></div>`).join('')||'<small>Everyone is settled up.</small>'}</div>`;
}
['pr','rf','rt'].forEach(i=>$(i).oninput=()=>{$('cust').style.display=$('pr').value==='custom'?'flex':'none';ctx&&ctx.gid&&draw()});
$('prt').onclick=()=>window.print();
