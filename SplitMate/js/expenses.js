import {boot,fetchAll,modal,$,esc,rs,toPaise,shares,nameOf,logAct,db,configured,today} from './data.js';
import {collection,addDoc,updateDoc,deleteDoc,doc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
export const CATS=['Food','Snacks','Drinks','Travel','Shopping','Entertainment','Party','Decoration','Other'];
export function openExpenseForm(ctx,gid,exp,eventId,done){
  const g=ctx.groups.find(x=>x.id===gid),ids=g.memberIds,st=exp?.splitType||'equal';
  const pre=u=>exp?.shares?.[u]==null?'':st==='custom'?exp.shares[u]/100:st==='percent'?Math.round(exp.shares[u]/exp.amount*10000)/100:'';
  const d=modal(exp?'Edit expense':'Add expense',`
  <label>Title<input id="xt" maxlength="60" value="${esc(exp?.title||'')}"></label>
  <label>Amount (₹)<input id="xa" inputmode="decimal" value="${exp?exp.amount/100:''}"></label>
  <label>Category<select id="xc">${CATS.map(c=>`<option ${exp?.category===c?'selected':''}>${c}</option>`).join('')}</select></label>
  <label>Date<input id="xd" type="date" value="${exp?.date||today()}"></label>
  <label>Paid by<select id="xp">${ids.map(u=>`<option value="${u}" ${(exp?exp.paidBy:ctx.me.uid)===u?'selected':''}>${esc(g.names[u])}</option>`).join('')}</select></label>
  <label>Description (optional)<input id="xe" maxlength="200" value="${esc(exp?.description||'')}"></label>
  <label>Split<select id="xs">${[['equal','Equally between everyone'],['selected','Selected members'],['custom','Custom amounts'],['percent','Percentages']].map(([v,n])=>`<option value="${v}" ${st===v?'selected':''}>${n}</option>`).join('')}</select></label>
  <div>${ids.map(u=>`<div class="pr"><label><input type="checkbox" data-u="${u}" ${!exp||exp.participants.includes(u)?'checked':''}>${esc(g.names[u])}</label><input class="pv" data-u="${u}" inputmode="decimal" value="${pre(u)}"></div>`).join('')}</div>`,
  async dlg=>{
    const v=i=>dlg.querySelector('#'+i).value.trim(),type=v('xs'),amount=toPaise(v('xa'));
    if(!v('xt'))throw new Error('Enter a title.');
    if(!(amount>0))throw new Error('Enter an amount greater than 0.');
    if(!v('xd'))throw new Error('Pick a date.');
    let parts=[...dlg.querySelectorAll('input[type=checkbox]')].filter(c=>c.checked).map(c=>c.dataset.u);
    if(type==='equal')parts=ids.slice();
    if(!parts.length)throw new Error('Select at least one participant.');
    const vals={},pv=u=>dlg.querySelector(`.pv[data-u="${u}"]`).value;
    if(type==='custom')parts.forEach(u=>vals[u]=toPaise(pv(u)));
    if(type==='percent')parts.forEach(u=>vals[u]=Math.round(Number(pv(u)||0)*100));
    const base={groupId:gid,title:v('xt'),amount,category:v('xc'),description:v('xe'),paidBy:v('xp'),date:v('xd'),participants:parts,splitType:type,shares:shares(type,amount,parts,vals),eventId:exp?exp.eventId||null:eventId||null};
    if(exp)await updateDoc(doc(db,'expenses',exp.id),base);
    else await addDoc(collection(db,'expenses'),{...base,createdBy:ctx.me.uid,createdAt:serverTimestamp()});
    await logAct(ctx,gid,'expense',`${ctx.me.name} ${exp?'updated':'added'} ${rs(amount)} for ${base.category.toLowerCase()}`);
    done&&done();
  });
  const sync=()=>{const t=d.querySelector('#xs').value;
    d.querySelectorAll('.pv').forEach(i=>{i.style.display=t==='custom'||t==='percent'?'':'none';i.placeholder=t==='percent'?'%':'₹'});
    d.querySelectorAll('input[type=checkbox]').forEach(c=>{if(t==='equal')c.checked=true;c.disabled=t==='equal'})};
  d.querySelector('#xs').onchange=sync;sync();
}
if(document.body.dataset.page==='expenses'&&configured)page();
async function page(){
  let ctx,all=[];
  const load=async()=>{
    if(!ctx.gid){$('rows').innerHTML='<tr><td colspan="6" style="color:var(--mute)">You are not in a group yet.</td></tr>';return}
    all=await fetchAll('expenses',ctx.gid);const g=ctx.group();
    $('fm').innerHTML='<option value="">All members</option>'+(g?g.memberIds.map(u=>`<option value="${u}">${esc(g.names[u])}</option>`).join(''):'');
    draw();
  };
  ctx=await boot({onChange:load});if(!ctx)return;
  const draw=()=>{
    const q=$('q').value.toLowerCase(),c=$('fc').value,m=$('fm').value,f=$('df').value,t=$('dt').value,ie=$('ie').checked;
    const l=all.filter(e=>(ie||!e.eventId)&&(!q||(e.title+' '+(e.description||'')).toLowerCase().includes(q))&&(!c||e.category===c)&&(!m||e.paidBy===m||e.participants.includes(m))&&(!f||e.date>=f)&&(!t||e.date<=t)).sort((a,b)=>b.date.localeCompare(a.date));
    $('rows').innerHTML=l.length?l.map(e=>{const own=ctx.isAdmin||e.createdBy===ctx.me.uid;
      return `<tr><td>${esc(e.title)}<small style="display:block;color:var(--mute)">${esc(e.description||'')}</small></td><td>${esc(nameOf(ctx,e.paidBy))}</td><td><span class="chip">${esc(e.category)}</span></td><td>${e.date}</td><td class="amt">${rs(e.amount)}</td>
      <td class="acts">${own?`<button class="btn ghost sm" data-a="ed" data-i="${e.id}">Edit</button><button class="btn danger sm" data-a="dl" data-i="${e.id}">Delete</button>`:''}</td></tr>`}).join(''):'<tr><td colspan="6" style="color:var(--mute)">No expenses match. Add one to get started.</td></tr>';
  };
  ['q','fc','fm','df','dt','ie'].forEach(i=>$(i).oninput=draw);
  $('add').onclick=()=>{if(!ctx.gid)return alert('Join or create a group first.');openExpenseForm(ctx,ctx.gid,null,null,load)};
  $('rows').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const x=all.find(y=>y.id===b.dataset.i);
    if(b.dataset.a==='ed')openExpenseForm(ctx,ctx.gid,x,null,load);
    if(b.dataset.a==='dl'&&confirm(`Delete "${x.title}"?`)){try{if(!navigator.onLine)throw new Error('You are offline.');await deleteDoc(doc(db,'expenses',x.id));await logAct(ctx,ctx.gid,'expense',`${ctx.me.name} deleted ${rs(x.amount)} (${x.title})`);load()}catch(err){alert(err.message)}}};
  load();
}
