import {boot,fetchAll,modal,$,esc,nameOf,logAct,db,configured,today,online,ERR} from './data.js';
import {collection,addDoc,updateDoc,deleteDoc,doc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
let ctx,tasks=[],evs=[];
if(configured)(async()=>{ctx=await boot({onChange:load});if(ctx)load()})();
async function load(){
  if(!ctx.gid){$('list').innerHTML='<div class="note">You are not in a group yet.</div>';return}
  [tasks,evs]=await Promise.all([fetchAll('tasks',ctx.gid),fetchAll('events',ctx.gid)]);draw();
}
function draw(){
  const f=$('tf').value,me=ctx.me.uid;
  const l=tasks.filter(t=>f==='all'||(f==='mine'?t.assignedTo===me:t.status.toLowerCase()===f)).sort((a,b)=>(a.deadline||'9').localeCompare(b.deadline||'9'));
  $('list').innerHTML=l.length?l.map(t=>{const own=ctx.isAdmin||t.createdBy===me,can=own||t.assignedTo===me,done=t.status==='Completed';
    return `<div class="row"><div class="grow"><b${done?' style="text-decoration:line-through;color:var(--mute)"':''}>${esc(t.title)}</b><small>${esc(nameOf(ctx,t.assignedTo))}${t.deadline?' · due '+t.deadline:''}${t.eventId?' · '+esc(evs.find(e=>e.id===t.eventId)?.name||'Event'):''}</small>${t.description?`<small>${esc(t.description)}</small>`:''}</div>
    <span class="chip ${done?'':'p'}">${t.status}</span><div class="acts">${can?`<button class="btn ghost sm" data-a="tg" data-i="${t.id}">${done?'Reopen':'Complete'}</button>`:''}${own?`<button class="btn ghost sm" data-a="ed" data-i="${t.id}">Edit</button><button class="btn danger sm" data-a="dl" data-i="${t.id}">Delete</button>`:''}</div></div>`}).join(''):'<div class="note">No tasks here. Add one to get started.</div>';
}
$('tf').onchange=()=>ctx&&draw();
$('add').onclick=()=>ctx?.gid?form():alert('Join or create a group first.');
$('list').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const t=tasks.find(x=>x.id===b.dataset.i);
  try{online();
    if(b.dataset.a==='ed')return form(t);
    if(b.dataset.a==='tg'){const s=t.status==='Completed'?'Pending':'Completed';await updateDoc(doc(db,'tasks',t.id),{status:s});if(s==='Completed')await logAct(ctx,ctx.gid,'task',`${ctx.me.name} completed task "${t.title}"`)}
    if(b.dataset.a==='dl'){if(!confirm(`Delete "${t.title}"?`))return;await deleteDoc(doc(db,'tasks',t.id))}
    load()}catch(x){alert(ERR(x))}};
function form(t){
  const g=ctx.group();
  modal(t?'Edit task':'New task',`<label>Task<input id="tt" maxlength="80" value="${esc(t?.title||'')}"></label>
  <label>Assigned to<select id="ta">${g.memberIds.map(u=>`<option value="${u}" ${(t?.assignedTo||ctx.me.uid)===u?'selected':''}>${esc(g.names[u])}</option>`).join('')}</select></label>
  <label>Deadline<input id="td" type="date" value="${t?.deadline||''}"></label>
  <label>Event (optional)<select id="te"><option value="">None</option>${evs.map(e=>`<option value="${e.id}" ${t?.eventId===e.id?'selected':''}>${esc(e.name)}</option>`).join('')}</select></label>
  <label>Description<input id="tx" maxlength="200" value="${esc(t?.description||'')}"></label>`,
  async d=>{const v=i=>d.querySelector('#'+i).value.trim();if(!v('tt'))throw new Error('Enter a task name.');
    const data={groupId:ctx.gid,title:v('tt'),assignedTo:v('ta'),deadline:v('td'),eventId:v('te')||null,description:v('tx'),status:t?.status||'Pending'};
    if(t)await updateDoc(doc(db,'tasks',t.id),data);else await addDoc(collection(db,'tasks'),{...data,createdBy:ctx.me.uid,createdAt:serverTimestamp()});
    setTimeout(load,300)});
}
