import {db,configured} from './firebase.js';
import {ready} from './auth.js';
import {collection,query,where,getDocs,addDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
export {db,configured};
export * from './money.js';
export const $=id=>document.getElementById(id);
export const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const nameOf=(ctx,u)=>{for(const g of ctx.groups)if(g.names?.[u])return g.names[u];return 'Member'};
export const online=()=>{if(!navigator.onLine)throw new Error('You are offline. Changes need an internet connection.')};
export const ERR=x=>x.code==='permission-denied'?'You do not have permission to do that.':(x.message||'Something went wrong.');
export const ts=x=>x.timestamp?.toMillis?.()||x.createdAt?.toMillis?.()||0;

// Signs-in check, loads the groups this person may see, fills the group selector.
export async function boot({all=false,onChange}={}){
  if(!configured)return null;
  const me=await ready,col=collection(db,'groups');
  const snap=await getDocs(me.role==='admin'?col:query(col,where('memberIds','array-contains',me.uid)));
  const groups=snap.docs.map(d=>({id:d.id,...d.data()})).sort((a,b)=>a.name.localeCompare(b.name));
  const sel=$('grp'),isAdmin=me.role==='admin';
  const opts=(all&&isAdmin?[['all','All groups']]:[]).concat(groups.map(g=>[g.id,g.name]));
  sel.innerHTML=opts.map(([v,n])=>`<option value="${v}">${esc(n)}</option>`).join('');
  const saved=localStorage.getItem('sm_group');
  sel.value=opts.some(o=>o[0]===saved)?saved:(opts[0]?.[0]||'');
  sel.onchange=()=>{localStorage.setItem('sm_group',sel.value);onChange&&onChange(ctx)};
  const ctx={me,groups,isAdmin,get gid(){return sel.value},group:()=>groups.find(g=>g.id===sel.value)};
  return ctx;
}
export async function fetchAll(name,gid){
  const c=collection(db,name),s=await getDocs(gid==='all'?c:query(c,where('groupId','==',gid)));
  return s.docs.map(d=>({id:d.id,...d.data()}));
}
export async function logAct(ctx,gid,action,description){
  try{await addDoc(collection(db,'activity'),{groupId:gid,userId:ctx.me.uid,action,description,timestamp:serverTimestamp()})}catch(e){console.warn('activity not logged',e)}
}
export function modal(title,html,onSave){
  const d=document.createElement('dialog');d.className='dlg';
  d.innerHTML=`<form><h3>${title}</h3><div class="mb">${html}</div><div class="err" id="merr"></div><div class="acts" style="margin-top:14px"><button class="btn" id="msave" type="button">Save</button><button class="btn ghost" id="mcx" type="button">Cancel</button></div></form>`;
  document.body.append(d);d.showModal();
  d.querySelector('form').onsubmit=e=>e.preventDefault();
  d.querySelector('#mcx').onclick=()=>d.close();
  d.addEventListener('close',()=>d.remove());
  d.querySelector('#msave').onclick=async()=>{const e=d.querySelector('#merr');e.textContent='';
    try{online();await onSave(d);d.close()}catch(x){e.textContent=ERR(x)}};
  return d;
}
