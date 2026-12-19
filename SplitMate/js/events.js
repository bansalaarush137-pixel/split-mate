import {boot,fetchAll,modal,$,esc,rs,toPaise,nameOf,logAct,db,configured,today,online,ERR,balances,simplify} from './data.js';
import {openExpenseForm} from './expenses.js';
import {collection,addDoc,updateDoc,deleteDoc,doc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
const ST=['Planning','Confirmed','Completed','Cancelled'];
let ctx,evs=[],exps=[],tasks=[],sel=null;
if(configured)(async()=>{ctx=await boot({onChange:()=>{sel=null;load()}});if(ctx)load()})();
async function load(){
  if(!ctx.gid){$('list').innerHTML='<div class="note">You are not in a group yet.</div>';return}
  [evs,exps,tasks]=await Promise.all(['events','expenses','tasks'].map(n=>fetchAll(n,ctx.gid)));
  evs.sort((a,b)=>(a.date||'').localeCompare(b.date||''));draw();
}
const spent=id=>exps.filter(x=>x.eventId===id).reduce((s,x)=>s+x.amount,0);
function draw(){
  const el=$('list');if(sel&&evs.some(e=>e.id===sel))return detail(el);sel=null;
  el.innerHTML=evs.length?evs.map(e=>{const sp=spent(e.id),pc=e.budget?Math.min(100,sp/e.budget*100):0;
    return `<div class="card" data-ev="${e.id}" style="cursor:pointer"><div class="row" style="border:0;padding:0"><div class="grow"><h3 style="margin:0">${esc(e.name)}</h3><small>${e.date||'No date'} · ${e.participants?.length||0} people</small></div><span class="chip ${e.status==='Completed'?'':'p'}">${e.status}</span></div>
    <div class="cat" style="margin-top:12px"><div style="display:flex;justify-content:space-between"><span>${rs(sp)} spent</span><span>of ${rs(e.budget||0)}</span></div><div class="t"><i style="width:${pc}%;${sp>e.budget?'background:var(--red)':''}"></i></div></div></div>`}).join(''):'<div class="note"><h2>No events yet</h2><p>Create one to plan a party or a trip.</p></div>';
}
function detail(el){
  const e=evs.find(x=>x.id===sel),g=ctx.group(),ee=exps.filter(x=>x.eventId===e.id).sort((a,b)=>b.date.localeCompare(a.date)),sp=spent(e.id),paid={};
  ee.forEach(x=>paid[x.paidBy]=(paid[x.paidBy]||0)+x.amount);
  const b=balances(ee,[]),tr=simplify(b),tk=tasks.filter(t=>t.eventId===e.id),own=ctx.isAdmin||e.createdBy===ctx.me.uid,n=u=>esc(g.names[u]||nameOf(ctx,u));
  el.innerHTML=`<div class="acts" style="margin-bottom:14px"><button class="btn ghost" data-a="bk">Back</button><button class="btn" data-a="ax">+ Event expense</button>${own?'<button class="btn ghost" data-a="ee">Edit event</button><button class="btn danger" data-a="de">Delete</button>':''}</div>
  <h2 style="margin-bottom:4px">${esc(e.name)} <span class="chip">${e.status}</span></h2><p style="color:var(--mute);margin-bottom:16px">${esc(e.description||'')} ${e.date?'· '+e.date:''}</p>
  <div class="grid stats" style="grid-template-columns:repeat(3,1fr)"><div class="card stat"><div class="l">Budget</div><div class="v">${rs(e.budget||0)}</div></div><div class="card stat"><div class="l">Spent</div><div class="v">${rs(sp)}</div></div><div class="card stat"><div class="l">Remaining</div><div class="v" style="${sp>e.budget?'color:var(--red)':''}">${rs((e.budget||0)-sp)}</div></div></div>
  <div class="grid two"><div class="card"><h3>Contributions and balances</h3>${(e.participants||[]).map(u=>`<div class="row"><div class="grow">${n(u)}<small>Contributed ${rs(paid[u]||0)}</small></div><span class="amt ${(b[u]||0)<0?'out':'in'}">${(b[u]||0)<0?'owes ':'gets '}${rs(Math.abs(b[u]||0))}</span></div>`).join('')||'<small>No participants.</small>'}
  ${tr.map(t=>`<small style="display:block;margin-top:8px">${n(t.from)} pays ${n(t.to)} ${rs(t.amount)}</small>`).join('')}</div>
  <div class="card"><h3>Tasks</h3>${tk.map(t=>`<div class="row"><div class="grow">${esc(t.title)}<small>${n(t.assignedTo)}</small></div><span class="chip ${t.status==='Completed'?'':'p'}">${t.status}</span></div>`).join('')||'<small>No tasks yet. Add them on the Tasks page.</small>'}</div></div>
  <div class="card"><h3>Expense history</h3>${ee.map(x=>`<div class="row"><div class="grow">${esc(x.title)}<small>${n(x.paidBy)} paid · ${x.date}</small></div><span class="amt">${rs(x.amount)}</span></div>`).join('')||'<small>No expenses yet.</small>'}</div>`;
}
$('list').onclick=async ev=>{
  const c=ev.target.closest('[data-ev]'),b=ev.target.closest('button');
  if(c&&!b){sel=c.dataset.ev;return draw()}
  if(!b)return;const e=evs.find(x=>x.id===sel);
  if(b.dataset.a==='bk'){sel=null;draw()}
  if(b.dataset.a==='ax')openExpenseForm(ctx,ctx.gid,null,e.id,load);
  if(b.dataset.a==='ee')form(e);
  if(b.dataset.a==='de'&&confirm(`Delete "${e.name}" with its expenses and tasks?`)){
    try{online();for(const x of exps.filter(y=>y.eventId===e.id))await deleteDoc(doc(db,'expenses',x.id));
      for(const t of tasks.filter(y=>y.eventId===e.id))await deleteDoc(doc(db,'tasks',t.id));
      await deleteDoc(doc(db,'events',e.id));sel=null;load()}catch(x){alert(ERR(x))}}
};
$('add').onclick=()=>ctx?.gid?form():alert('Join or create a group first.');
function form(e){
  const g=ctx.group();
  modal(e?'Edit event':'New event',`<label>Event name<input id="en" maxlength="60" value="${esc(e?.name||'')}"></label>
  <label>Description<input id="ed" maxlength="200" value="${esc(e?.description||'')}"></label>
  <label>Date<input id="edt" type="date" value="${e?.date||today()}"></label>
  <label>Budget (₹)<input id="eb" inputmode="decimal" value="${e?(e.budget||0)/100:''}"></label>
  <label>Status<select id="es">${ST.map(s=>`<option ${e?.status===s?'selected':''}>${s}</option>`).join('')}</select></label><div>Participants</div>`+
  g.memberIds.map(u=>`<div class="pr"><label><input type="checkbox" data-u="${u}" ${!e||e.participants?.includes(u)?'checked':''}>${esc(g.names[u])}</label></div>`).join(''),
  async d=>{const v=i=>d.querySelector('#'+i).value.trim(),budget=toPaise(v('eb'));
    if(!v('en'))throw new Error('Enter an event name.');if(!(budget>=0))throw new Error('Enter a valid budget.');
    const parts=[...d.querySelectorAll('input[type=checkbox]:checked')].map(c=>c.dataset.u);
    const data={groupId:ctx.gid,name:v('en'),description:v('ed'),date:v('edt'),budget,status:v('es'),participants:parts};
    if(e)await updateDoc(doc(db,'events',e.id),data);else{await addDoc(collection(db,'events'),{...data,createdBy:ctx.me.uid,createdAt:serverTimestamp()});await logAct(ctx,ctx.gid,'event',`${ctx.me.name} created event "${data.name}"`)}
    setTimeout(load,300)});
}
