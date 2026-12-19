// Shared shell: navigation, group selector, sample data (Phase 1 only — replaced by Firestore in Phase 2+)
const I={dashboard:'<path d="M3 12l9-9 9 9M5 10v10h14V10"/>',expenses:'<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M3 10h18M7 15h3"/>',groups:'<circle cx="9" cy="8" r="3"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6M16 5a3 3 0 010 6M21 20c0-2.5-1.5-4.5-3.5-5.3"/>',events:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M8 3v4M16 3v4M3 11h18"/>',tasks:'<path d="M9 11l3 3 8-8M20 12v7a2 2 0 01-2 2H6a2 2 0 01-2-2V6a2 2 0 012-2h9"/>',settlements:'<path d="M4 8h14l-3-3M20 16H6l3 3"/>',reports:'<path d="M4 20V10M10 20V4M16 20v-8M22 20H2"/>',admin:'<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z"/>'};
const NAV=[['dashboard','Dashboard'],['expenses','Expenses'],['groups','Groups'],['events','Events'],['tasks','Tasks'],['settlements','Settle up'],['reports','Reports'],['admin','Admin']];
const MOBILE=['dashboard','expenses','events','settlements','groups'];
const GROUPS=['All groups','The Four Friends',"Armaan's Group"];
const ico=k=>`<svg viewBox="0 0 24 24">${I[k]}</svg>`;
const inr=n=>'₹'+n.toLocaleString('en-IN');
const page=document.body.dataset.page;
const titles={dashboard:['Dashboard','Your shared spending at a glance'],expenses:['Expenses','Every expense, split fairly'],groups:['Groups','Private spaces for each circle'],events:['Events','Plan and budget together'],tasks:['Tasks','Who is doing what'],settlements:['Settle up','Clear balances with fewer payments'],reports:['Reports','Weekly and monthly summaries'],admin:['Admin','Members, groups and activity']};
function shell(){
  const link=(k,n,c)=>`<a class="${c} ${k===page?'on':''}" href="${k}.html">${ico(k)}<span>${n}</span></a>`;
  document.getElementById('side').innerHTML=`<div class="brand"><span class="logo">S</span>SplitMate</div>`+NAV.map(([k,n])=>link(k,n,'nl')).join('')+`<div class="me"><span class="av">AB</span><div>Aarush Bansal<br><small style="color:var(--mute)">Administrator</small></div></div>`;
  document.getElementById('bottom').innerHTML=NAV.filter(([k])=>MOBILE.includes(k)).map(([k,n])=>link(k,n==='Settle up'?'Settle':n,'bn')).join('');
  const [t,s]=titles[page]||['SplitMate',''];
  document.getElementById('top').innerHTML=`<div><h1>${t}</h1><div class="sub">${s}</div></div><select id="grp" aria-label="Select group">${GROUPS.map(g=>`<option>${g}</option>`).join('')}</select>`;
}
shell();
if(page==='dashboard')dash();
function dash(){
  const m=[['Jul',2400],['Aug',3100],['Sep',1800],['Oct',4200],['Nov',3600],['Dec',2900]],mx=4200;
  document.getElementById('bars').innerHTML=m.map(([a,v])=>`<div><i style="height:${v/mx*100}%"></i>${a}</div>`).join('');
  const c=[['Food',38],['Party',24],['Travel',18],['Drinks',12],['Other',8]];
  document.getElementById('cats').innerHTML=c.map(([a,v])=>`<div class="cat"><div style="display:flex;justify-content:space-between"><span>${a}</span><span>${v}%</span></div><div class="t"><i style="width:${v}%"></i></div></div>`).join('');
  const tx=[['Pizza night','Himansh paid · Food',-1200],['Balloons & lights','Aarush paid · Decoration',-850],['Cab to venue','Chinmay paid · Travel',-420]];
  document.getElementById('recent').innerHTML=tx.map(([a,b,v])=>`<div class="row"><span class="av">${a[0]}</span><div class="grow">${a}<small>${b}</small></div><span class="amt out">${inr(-v)}</span></div>`).join('');
  document.getElementById('ev').innerHTML=`<div class="row"><div class="grow">New Year Party<small>31 Dec · Budget ${inr(8000)}</small></div><span class="chip p">Planning</span></div>`;
}

if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('service-worker.js').catch(()=>{}));
function off(){let b=document.getElementById('offb');
  if(!navigator.onLine&&!b){b=document.createElement('div');b.id='offb';b.textContent='You are offline. Changes need an internet connection.';b.style.cssText='position:fixed;top:0;left:0;right:0;z-index:50;background:#3a2f12;color:#ffc857;padding:8px;text-align:center;font-size:13px';document.body.prepend(b)}
  else if(navigator.onLine&&b)b.remove()}
addEventListener('online',off);addEventListener('offline',off);off();
