import {auth,db,configured,toEmail} from './firebase.js';
import {signInWithEmailAndPassword,updatePassword,reauthenticateWithCredential,EmailAuthProvider,signOut,onAuthStateChanged,setPersistence,browserSessionPersistence} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import {doc,getDoc} from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const isLogin=location.pathname.endsWith('login.html');
const MSG={'auth/invalid-credential':'Wrong username or password.','auth/too-many-requests':'Too many attempts. Wait a few minutes and try again.','auth/network-request-failed':'You are offline. Connect to the internet and try again.'};
export const session={user:null};
let _res;export const ready=new Promise(r=>_res=r);

async function loadProfile(uid){
  const s=await getDoc(doc(db,'users',uid));
  return s.exists()?{uid,...s.data()}:null;
}
export async function login(username,password){
  await setPersistence(auth,browserSessionPersistence); // signed out when the tab closes (safe on shared devices)
  const c=await signInWithEmailAndPassword(auth,toEmail(username),password);
  const p=await loadProfile(c.user.uid);
  if(!p||p.active===false){await signOut(auth);throw {code:'app/no-access',message:'This account is not active. Ask your administrator.'};}
  return p;
}
export const logout=()=>signOut(auth).then(()=>location.href='login.html');

async function changePw(){
  const cur=prompt('Current password:');if(!cur)return;
  const nw=prompt('New password (at least 8 characters):');
  if(!nw||nw.length<8){alert('Password must be at least 8 characters.');return}
  try{const u=auth.currentUser;await reauthenticateWithCredential(u,EmailAuthProvider.credential(u.email,cur));await updatePassword(u,nw);alert('Password changed.')}
  catch(x){alert(MSG[x.code]||'Could not change password. Check your current password.')}
}
function banner(t){const b=document.createElement('div');b.style.cssText='background:#3a2f12;color:#ffc857;padding:10px 16px;font-size:13px;text-align:center';b.textContent=t;document.body.prepend(b)}

if(isLogin){
  const go=document.getElementById('go'),e=document.getElementById('e');
  if(!configured)e.textContent='Firebase is not connected yet. Add your config in js/firebase.js (see SETUP.md).';
  const submit=async()=>{
    if(!configured)return;
    const u=document.getElementById('u').value,p=document.getElementById('p').value;
    if(!u.trim()||!p){e.textContent='Enter your username and password.';return}
    go.disabled=true;e.textContent='';
    try{await login(u,p);location.href='dashboard.html'}
    catch(x){e.textContent=MSG[x.code]||x.message||'Could not sign in.';go.disabled=false}
  };
  go.onclick=submit;
  document.getElementById('p').addEventListener('keydown',k=>{if(k.key==='Enter')submit()});
}else if(!configured){
  banner('Preview mode: Firebase is not connected, so you see sample data. See SETUP.md.');
}else{
  document.body.style.visibility='hidden';
  onAuthStateChanged(auth,async u=>{
    if(!u){location.href='login.html';return}
    const p=await loadProfile(u.uid).catch(()=>null);
    if(!p||p.active===false){await signOut(auth);location.href='login.html';return}
    session.user=p;window.SM=session;
    const init=p.name.split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
    const me=document.querySelector('.me');
    if(me)me.innerHTML=`<span class="av">${init}</span><div style="flex:1">${p.name}<br><small style="color:var(--mute)">${p.role==='admin'?'Administrator':'Member'}</small></div><button class="btn ghost" id="pw" style="padding:6px 10px;min-height:32px">Password</button><button class="btn ghost" id="out" style="padding:6px 10px;min-height:32px">Sign out</button>`;
    document.getElementById('out')?.addEventListener('click',logout);
    if(p.role!=='admin')document.querySelectorAll('a[href="admin.html"]').forEach(a=>a.remove()); // convenience only; rules enforce access
    document.getElementById('pw')?.addEventListener('click',changePw);
    document.body.style.visibility='visible';
    _res(p);
  });
}
