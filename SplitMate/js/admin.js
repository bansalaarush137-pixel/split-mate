import {db,configured,firebaseConfig,toEmail} from './firebase.js';
import {ready} from './auth.js';
import {initializeApp,deleteApp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import {getAuth,createUserWithEmailAndPassword,signOut} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {collection,getDocs,doc,setDoc,updateDoc,deleteDoc,serverTimestamp} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let me,users=[];

if(configured){ready.then(p=>{
  if(p.role!=='admin'){location.href='dashboard.html';return}  // UI guard only; Firestore rules enforce it
  me=p;load();loadActs();
})}else{$('rows').innerHTML='<tr><td colspan="5" style="color:var(--mute)">Connect Firebase to manage members.</td></tr>'}

async function load(){
  try{
    users=(await getDocs(collection(db,'users'))).docs.map(d=>({uid:d.id,...d.data()})).sort((a,b)=>a.name.localeCompare(b.name));
    $('rows').innerHTML=users.map(u=>{
      const self=u.uid===me.uid;
      return `<tr><td>${esc(u.name)}${self?' (you)':''}</td><td>${esc(u.username)}</td><td>${u.role==='admin'?'Administrator':'Member'}</td>
      <td><span class="chip ${u.active?'':'off'}">${u.active?'Active':'Deactivated'}</span></td>
      <td class="acts">${self?'':`<button class="btn ghost sm" data-a="name" data-u="${u.uid}">Rename</button>
      <button class="btn ghost sm" data-a="active" data-u="${u.uid}">${u.active?'Deactivate':'Activate'}</button>
      <button class="btn ghost sm" data-a="role" data-u="${u.uid}">Make ${u.role==='admin'?'member':'admin'}</button>
      <button class="btn danger sm" data-a="del" data-u="${u.uid}">Remove</button>`}</td></tr>`}).join('');
  }catch(e){$('err').textContent='Could not load members: '+e.code}
}

$('gen').onclick=()=>{const c='abcdefghjkmnpqrstuvwxyzABCDEFGHJKMNPQRSTUVWXYZ23456789',a=new Uint32Array(12);crypto.getRandomValues(a);$('pw1').value=[...a].map(x=>c[x%c.length]).join('')};

$('add').onclick=async()=>{
  const name=$('n').value.trim(),username=$('un').value.trim().toLowerCase(),pw=$('pw1').value,role=$('ro').value;
  $('err').textContent='';$('made').textContent='';
  if(name.length<2)return $('err').textContent='Enter the full name.';
  if(!/^[a-z0-9._-]{3,20}$/.test(username))return $('err').textContent='Username: 3-20 letters, numbers, dot, dash or underscore.';
  if(pw.length<8)return $('err').textContent='Password needs at least 8 characters.';
  if(users.some(u=>u.username===username))return $('err').textContent='That username is taken.';
  $('add').disabled=true;
  let sec;
  try{
    // A second Firebase app creates the login so the admin stays signed in.
    sec=initializeApp(firebaseConfig,'sec'+Date.now());
    const a=getAuth(sec),c=await createUserWithEmailAndPassword(a,toEmail(username),pw);
    await setDoc(doc(db,'users',c.user.uid),{name,username,role,active:true,groupIds:[],createdAt:serverTimestamp()});
    await signOut(a);
    $('made').textContent=`Created. Share privately: username ${username}, password ${pw}`;
    ['n','un','pw1'].forEach(i=>$(i).value='');
    load();
  }catch(e){$('err').textContent=e.code==='auth/email-already-in-use'?'That username already has a login. Use another username.':'Could not create account: '+(e.code||e.message)}
  finally{$('add').disabled=false;if(sec)deleteApp(sec)}
};

$('rows').onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  const u=users.find(x=>x.uid===b.dataset.u),ref=doc(db,'users',u.uid);
  try{
    if(b.dataset.a==='name'){const n=prompt('New name:',u.name);if(!n||n.trim().length<2)return;await updateDoc(ref,{name:n.trim()})}
    if(b.dataset.a==='active')await updateDoc(ref,{active:!u.active});
    if(b.dataset.a==='role'){if(!confirm(`Change ${u.name} to ${u.role==='admin'?'member':'administrator'}?`))return;await updateDoc(ref,{role:u.role==='admin'?'member':'admin'})}
    if(b.dataset.a==='del'){if(!confirm(`Remove ${u.name}? They lose all access. This cannot be undone.`))return;await deleteDoc(ref)}
    load();
  }catch(x){$('err').textContent='Action failed: '+x.code}
};

async function loadActs(){
  try{
    const gs=Object.fromEntries((await getDocs(collection(db,'groups'))).docs.map(d=>[d.id,d.data().name]));
    const l=(await getDocs(collection(db,'activity'))).docs.map(d=>d.data()).sort((a,b)=>(b.timestamp?.toMillis?.()||0)-(a.timestamp?.toMillis?.()||0)).slice(0,40);
    $('acts').innerHTML=l.map(a=>`<div class="row"><div class="grow">${esc(a.description)}<small>${esc(gs[a.groupId]||'Deleted group')} · ${a.timestamp?.toDate?.().toLocaleString('en-IN',{dateStyle:'medium',timeStyle:'short'})||''}</small></div></div>`).join('')||'<small style="color:var(--mute)">No activity yet.</small>';
  }catch(e){$('acts').textContent='Could not load activity.'}
}
