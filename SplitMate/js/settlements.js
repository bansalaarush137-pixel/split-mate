import {boot,fetchAll,$,esc,rs,balances,simplify,nameOf,logAct,db,configured,today,online,ERR} from './data.js';
import {collection,addDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
let ctx;
if(configured)(async()=>{ctx=await boot({onChange:load});if(ctx)load()})();
async function load(){
  if(!ctx.gid){$('bal').innerHTML=$('sug').innerHTML=$('his').innerHTML='<div class="note">You are not in a group yet.</div>';return}
  const g=ctx.group(),[ex,se]=await Promise.all([fetchAll('expenses',g.id),fetchAll('settlements',g.id)]);
  const b=balances(ex,se),paid={},owed={};
  ex.forEach(e=>{paid[e.paidBy]=(paid[e.paidBy]||0)+e.amount;Object.entries(e.shares||{}).forEach(([u,s])=>owed[u]=(owed[u]||0)+s)});
  $('bal').innerHTML=g.memberIds.map(u=>{const n=b[u]||0;return `<div class="row"><div class="grow">${esc(g.names[u])}<small>Paid ${rs(paid[u]||0)} · Share ${rs(owed[u]||0)}</small></div><span class="amt ${n<0?'out':'in'}">${n>0?'gets ':n<0?'owes ':''}${rs(Math.abs(n))}</span></div>`}).join('');
  const sg=simplify(b);
  $('sug').innerHTML=sg.length?sg.map((s,i)=>`<div class="row"><div class="grow">${esc(g.names[s.from])} pays ${esc(g.names[s.to])}<small>${rs(s.amount)}</small></div>${ctx.isAdmin||s.from===ctx.me.uid||s.to===ctx.me.uid?`<button class="btn sm" data-i="${i}">Mark paid</button>`:''}</div>`).join(''):'<div class="note">Everyone is settled up.</div>';
  $('sug').onclick=async e=>{const bt=e.target.closest('button');if(!bt)return;const s=sg[bt.dataset.i];
    if(!confirm(`Record that ${g.names[s.from]} paid ${g.names[s.to]} ${rs(s.amount)}? No real money moves in this app.`))return;
    try{online();await addDoc(collection(db,'settlements'),{groupId:g.id,from:s.from,to:s.to,amount:s.amount,status:'paid',date:today(),createdBy:ctx.me.uid,createdAt:serverTimestamp()});
      await logAct(ctx,g.id,'settlement',`${g.names[s.from]} settled ${rs(s.amount)} with ${g.names[s.to]}`);load()}catch(x){alert(ERR(x))}};
  const h=se.sort((a,b)=>b.date.localeCompare(a.date));
  $('his').innerHTML=h.length?h.map(s=>`<div class="row"><div class="grow">${esc(g.names[s.from]||'Member')} paid ${esc(g.names[s.to]||'Member')}<small>${s.date}</small></div><span class="chip">${rs(s.amount)}</span></div>`).join(''):'<div class="note">No settlements yet.</div>';
}
