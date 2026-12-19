import {boot,fetchAll,$,esc,rs,balances,nameOf,configured,today,ts} from './data.js';
let ctx;
if(configured)(async()=>{ctx=await boot({all:true,onChange:load});if(ctx)load()})();
const sum=a=>a.reduce((s,x)=>s+x.amount,0),empty=t=>`<small style="color:var(--mute)">${t}</small>`;
async function load(){
  const gid=ctx.gid;['s1','s2','s3'].forEach(i=>$(i).textContent='…');$('s4').textContent=ctx.groups.length;
  if(!gid){['s1','s2','s3'].forEach(i=>$(i).textContent=rs(0));$('sn').textContent='';['bars','cats','recent','ev','feed'].forEach(i=>$(i).innerHTML=empty('You are not in a group yet. Ask your administrator.'));return}
  const [ex,se,ev,ac]=await Promise.all(['expenses','settlements','events','activity'].map(n=>fetchAll(n,gid)));
  let pending=0;[...new Set(ex.concat(se).map(x=>x.groupId))].forEach(g=>Object.values(balances(ex.filter(x=>x.groupId===g),se.filter(x=>x.groupId===g))).forEach(v=>{if(v>0)pending+=v}));
  $('s1').textContent=rs(sum(ex));$('s2').textContent=rs(sum(se.filter(s=>s.status==='paid')));$('s3').textContent=rs(pending);
  $('sn').textContent=gid==='all'?'All groups':ctx.group()?.name||'';
  const n=new Date(),ms=[];for(let i=5;i>=0;i--){const d=new Date(n.getFullYear(),n.getMonth()-i,1);ms.push([`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}`,d.toLocaleString('en',{month:'short'})])}
  const mt=ms.map(([k,l])=>[l,sum(ex.filter(e=>e.date?.startsWith(k)))]),mx=Math.max(1,...mt.map(x=>x[1]));
  $('bars').innerHTML=mt.map(([l,v])=>`<div title="${rs(v)}"><i style="height:${Math.max(2,v/mx*100)}%"></i>${l}</div>`).join('');
  const cat={};ex.forEach(e=>cat[e.category]=(cat[e.category]||0)+e.amount);const tot=sum(ex)||1;
  $('cats').innerHTML=Object.entries(cat).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="cat"><div style="display:flex;justify-content:space-between"><span>${esc(k)}</span><span>${Math.round(v/tot*100)}%</span></div><div class="t"><i style="width:${v/tot*100}%"></i></div></div>`).join('')||empty('No expenses yet.');
  $('recent').innerHTML=ex.sort((a,b)=>b.date.localeCompare(a.date)||ts(b)-ts(a)).slice(0,5).map(e=>`<div class="row"><span class="av">${esc(e.title[0].toUpperCase())}</span><div class="grow">${esc(e.title)}<small>${esc(nameOf(ctx,e.paidBy))} paid · ${esc(e.category)}</small></div><span class="amt out">${rs(e.amount)}</span></div>`).join('')||empty('No expenses yet.');
  $('ev').innerHTML=ev.filter(e=>['Planning','Confirmed'].includes(e.status)&&(e.date||'')>=today()).sort((a,b)=>a.date.localeCompare(b.date)).slice(0,4).map(e=>`<div class="row"><div class="grow">${esc(e.name)}<small>${e.date} · Budget ${rs(e.budget||0)}</small></div><span class="chip p">${e.status}</span></div>`).join('')||empty('No upcoming events.');
  $('feed').innerHTML=ac.sort((a,b)=>ts(b)-ts(a)).slice(0,8).map(a=>`<div class="row"><div class="grow">${esc(a.description)}<small>${a.timestamp?.toDate?.().toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})||''}</small></div></div>`).join('')||empty('No activity yet.');
}
