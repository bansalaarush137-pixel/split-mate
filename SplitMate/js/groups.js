import {boot,modal,$,esc,db,configured,ERR,online} from './data.js';
import {collection,getDocs,addDoc,updateDoc,deleteDoc,doc,query,where,writeBatch,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
let ctx,users=[];
if(configured)init();
async function init(){
  ctx=await boot();if(!ctx)return;$('grp').style.display='none';
  if(ctx.isAdmin)users=(await getDocs(collection(db,'users'))).docs.map(d=>({uid:d.id,...d.data()})).sort((a,b)=>a.name.localeCompare(b.name));
  render();
}
function render(){
  const t=$('gtools');
  t.innerHTML=ctx.isAdmin?'<button class="btn" id="gn">+ New group</button>'+(ctx.groups.length?'':'<button class="btn ghost" id="gs">Create starter groups</button>'):'';
  if($('gn'))$('gn').onclick=()=>edit();
  if($('gs'))$('gs').onclick=starter;
  $('glist').innerHTML=ctx.groups.length?ctx.groups.map(g=>`<div class="card"><div class="row" style="border:0;padding:0"><div class="grow"><h3 style="margin:0">${esc(g.name)}</h3><small>${g.memberIds.length} members</small></div>
  ${ctx.isAdmin?`<div class="acts"><button class="btn ghost sm" data-a="ed" data-i="${g.id}">Edit</button><button class="btn danger sm" data-a="dl" data-i="${g.id}">Delete</button></div>`:''}</div>
  <div class="acts" style="margin-top:12px">${g.memberIds.map(u=>`<span class="chip">${esc(g.names?.[u]||'Member')}</span>`).join('')}</div></div>`).join(''):'<div class="note"><h2>No groups yet</h2><p>'+(ctx.isAdmin?'Create a group and add members.':'Your administrator will add you to a group.')+'</p></div>';
}
$('glist').onclick=async e=>{const b=e.target.closest('button');if(!b)return;const g=ctx.groups.find(x=>x.id===b.dataset.i);
  if(b.dataset.a==='ed')edit(g);
  if(b.dataset.a==='dl'&&confirm(`Delete "${g.name}" and ALL its expenses, events, tasks and settlements? This cannot be undone.`)){
    try{online();for(const n of ['expenses','events','tasks','settlements','activity']){const s=await getDocs(query(collection(db,n),where('groupId','==',g.id)));
      for(let i=0;i<s.docs.length;i+=400){const w=writeBatch(db);s.docs.slice(i,i+400).forEach(d=>w.delete(d.ref));await w.commit()}}
      await deleteDoc(doc(db,'groups',g.id));init()}catch(x){alert(ERR(x))}}};
function edit(g){
  modal(g?'Edit group':'New group',`<label>Group name<input id="gname" maxlength="40" value="${esc(g?.name||'')}"></label><div>Members</div>`+
   users.map(u=>`<div class="pr"><label><input type="checkbox" data-u="${u.uid}" ${g?.memberIds.includes(u.uid)?'checked':''}>${esc(u.name)}${u.active?'':' (deactivated)'}</label></div>`).join(''),
  async d=>{const name=d.querySelector('#gname').value.trim();if(name.length<2)throw new Error('Enter a group name.');
    const ids=[...d.querySelectorAll('input[type=checkbox]:checked')].map(c=>c.dataset.u);
    if(!ids.length)throw new Error('Pick at least one member.');
    const names={};ids.forEach(u=>names[u]=users.find(x=>x.uid===u).name);
    if(g)await updateDoc(doc(db,'groups',g.id),{name,memberIds:ids,names});
    else await addDoc(collection(db,'groups'),{name,memberIds:ids,names,createdAt:serverTimestamp(),createdBy:ctx.me.uid});
    setTimeout(init,300)});
}
async function starter(){
  const f=s=>users.find(u=>u.name.toLowerCase().includes(s));
  const mk=(name,keys)=>{const m=keys.map(f).filter(Boolean);return{name,memberIds:m.map(u=>u.uid),names:Object.fromEntries(m.map(u=>[u.uid,u.name]))}};
  const gs=[mk('The Four Friends',['aarush','himansh','radhil','chinmay']),mk("Armaan's Group",['armaan'])].filter(g=>g.memberIds.length);
  if(!gs.length)return alert('Add the members first in the Admin page.');
  try{online();for(const g of gs)await addDoc(collection(db,'groups'),{...g,createdAt:serverTimestamp(),createdBy:ctx.me.uid});init()}catch(x){alert(ERR(x))}
}
