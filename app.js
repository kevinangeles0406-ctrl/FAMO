const K='famo-v2',PIN='1234',$=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const API='http://localhost:8000/api';
const fmt=t=>t?new Date(t).toLocaleString([], {dateStyle:'medium',timeStyle:'short'}):'—';
const today=()=>new Date().toISOString().slice(0,10);
const RL={student:'Student',faculty:'Faculty',admin:'Admin'};
const QL={student:{role:'student',name:'Joyce Barcelona',sid:'2024-00142-MG-0',dept:'DIT 3-1 / College of Education'},faculty:{role:'faculty',name:'Inst. Clifford S. Togonon',sid:'FAC-0089',dept:'Information Technology Faculty'},admin:{role:'admin',name:'Head of FAMO',sid:'ADM-001',dept:'Facility Management Office'}};
let U=null,S=load(),invQ='',invF='',rtype='inv',apiReady=false;
try{U=JSON.parse(sessionStorage.getItem('f2u'))}catch(e){}
function seed(){
  const items=[['FAMO-001','Multimedia Projector','Epson EB-X06 with HDMI and power cord','FAMO Storage Cabinet A',3,3,0],['FAMO-002','Wireless Microphone Set','Dual UHF handheld wireless microphones with receiver','AVR Control Booth',3,3,0],['FAMO-003','Heavy-Duty Extension Cord (20m)','4-gang universal outlet reel, 2500W capacity','FAMO Storage Rack B',8,6,0],['FAMO-004','Portable Sound System','15-inch trolley PA speaker with Bluetooth and tripod stand','Gymnasium Bodega',2,1,0],['FAMO-005','Monoblock Chairs','White heavy-duty plastic chairs for campus events','Gymnasium Bodega',100,100,0],['FAMO-006','Folding Banquet Table (6ft)','Steel frame foldable utility table','FAMO Hallway Annex',12,12,0],['FAMO-007','HDMI Cable (10 Meters)','Braided high-speed 4K HDMI cable','FAMO Storage Cabinet A',2,0,2],['FAMO-008','Megaphone (Rechargeable)','25W handheld bullhorn with detachable mic','FAMO Main Office',3,3,0]].map(([code,name,desc,loc,total,avail,repair])=>({code,name,desc,loc,total,avail,repair,arch:false}));
  const ab={name:'Abby P. Mendoza',sid:'2024-00188-MG-0',role:'student',dept:'DIT 3-1'},cl=QL.faculty,jo=QL.student;
  const L=(t,s,by,txt)=>({t:'2026-11-'+t,s,by,txt}),RM='R. Mendoza (Maintenance Staff)',HF='Head of FAMO',sub='Request submitted online';
  const reqs=[
    {id:'REQ-2026-101',...ab,code:'FAMO-005',qty:20,purpose:'Student Council General Assembly',from:'2026-11-25',to:'2026-11-25',status:'returned',relBy:RM,outcome:'Good Condition',log:[L('24T09:00','pending',ab.name,sub),L('24T14:00','approved',HF,'Approved by FAMO'),L('25T07:30','released',RM,'Released 20 unit(s) to borrower'),L('26T12:10','returned',HF,'Returned: Good Condition')]},
    {id:'REQ-2026-102',...cl,code:'FAMO-004',qty:1,purpose:'Faculty Extension Seminar',from:'2026-11-29',to:'2026-11-29',status:'released',relBy:RM,log:[L('28T10:00','pending',cl.name,sub),L('28T15:00','approved',HF,'Approved by FAMO'),L('29T08:45','released',RM,'Released 1 unit(s) to borrower')]},
    {id:'REQ-2026-103',...cl,code:'FAMO-002',qty:1,purpose:'IT Department Research Colloquium at AVR',from:'2026-11-30',to:'2026-11-30',status:'approved',log:[L('29T16:00','pending',cl.name,sub),L('30T08:10','approved',HF,'Approved by FAMO')]},
    {id:'REQ-2026-104',...jo,code:'FAMO-001',qty:1,purpose:'DIT 3 Thesis Proposal Defense at Room 202',from:'2026-11-30',to:'2026-11-30',status:'pending',log:[L('30T07:55','pending',jo.name,sub)]}];
  const T=(n,t,type,code,eff,ref,by,note)=>({id:'TX-'+String(n).padStart(4,'0'),t:'2026-11-'+t,type,code,eff,ref,by,note});
  const tx=[T(1,'20T10:00','Maintenance reported','FAMO-007','Available -2, under repair +2','MT-001',HF,'Damaged connectors'),T(2,'25T07:30','Release','FAMO-005','Available -20','REQ-2026-101',RM,'Released by '+RM),T(3,'26T12:10','Return: Good Condition','FAMO-005','Available +20','REQ-2026-101',HF,''),T(4,'29T08:45','Release','FAMO-004','Available -1','REQ-2026-102',RM,'Released by '+RM)];
  const mt=[{id:'MT-001',code:'FAMO-007',qty:2,issue:'Damaged connectors',source:'Manual report',status:'in repair',by:HF,tech:'FAMO maintenance team',rep:'2026-11-20T10:00'}];
  const res=[{id:'RES-2026-001',...cl,fcode:'FAC-AVR',date:'2026-12-02',from:'13:00',to:'16:00',att:60,purpose:'IT Department Research Colloquium',status:'approved',log:[L('29T09:00','pending',cl.name,'Reservation submitted online'),L('30T08:30','approved',HF,'Approved by FAMO')]},
    {id:'RES-2026-002',...jo,fcode:'FAC-GYM',date:'2026-12-05',from:'08:00',to:'12:00',att:120,purpose:'DIT 3 Thesis Presentation Day',status:'pending',log:[L('30T07:50','pending',jo.name,'Reservation submitted online')]}];
  return{items,reqs,audit:[],n:105,tx,mt,fac:seedFac(),res,rn:3};
}
function load(){try{const s=JSON.parse(localStorage.getItem(K));if(s&&s.items){s.tx=s.tx||[];if(!s.fac){s.fac=seedFac();s.res=[];s.rn=1}if(!s.mt){s.mt=[];s.items.forEach(i=>{if(i.repair>0)s.mt.push({id:'MT-'+String(s.mt.length+1).padStart(3,'0'),code:i.code,qty:i.repair,issue:'Existing under-repair stock',source:'Imported',status:'in repair',by:'System',rep:new Date().toISOString(),tech:''})})}return s}}catch(e){}return seed()}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function toast(m){const t=$('#toast');t.textContent=m;t.style.display='block';clearTimeout(toast.h);toast.h=setTimeout(()=>t.style.display='none',3500)}
const it=c=>S.items.find(i=>i.code===c),rq=id=>S.reqs.find(r=>r.id===id);
const istat=i=>i.avail>0?'available':i.repair>0?'under repair':'unavailable';
const isOver=r=>r.status==='released'&&r.to<today(),sLabel=r=>isOver(r)?'overdue':r.status;
const tag=s=>`<span class="tag t-${s.replace(/ /g,'-')}">${s}</span>`;
const pend=()=>S.reqs.filter(r=>r.status==='pending').length;
const lg=(r,s,by,txt)=>r.log.push({t:new Date().toISOString(),s,by,txt});
const aud=txt=>S.audit.push({t:new Date().toISOString(),by:U.name,txt});
const logTx=(type,code,eff,ref,note)=>S.tx.push({id:'TX-'+String(Math.max(0,...S.tx.map(t=>+t.id.slice(3)))+1).padStart(4,'0'),t:new Date().toISOString(),type,code,eff,ref,by:U.name,note:note||''});
const openMt=()=>S.mt.filter(m=>m.status==='reported'||m.status==='in repair').length;
const openD=h=>{$('#dlg').innerHTML=h;$('#dlg').showModal()},closeD=()=>$('#dlg').close();

async function syncState(silent=true){
  try{
    const res=await fetch(`${API}/state`);
    const data=await res.json();
    if(res.ok&&data.items){
      S=data;
      apiReady=true;
      save();
      go();
    }
  }catch(err){
    apiReady=false;
    if(!silent)toast('Could not reach Jython backend on port 8000; using local data.');
  }
}

async function postApi(path,body){
  const res=await fetch(`${API}${path}`,{
    method:'POST',
    headers:{'Content-Type':'application/json'},
    body:JSON.stringify(body),
  });
  const data=await res.json();
  if(!res.ok){
    throw new Error(data.error||'Request failed');
  }
  if(data.state){
    S=data.state;
    apiReady=true;
    save();
  }
  return data;
}

function go(){
  const R=$('#root');
  if(!U){R.innerHTML=loginV();return}
  const adm=U.role==='admin',tabs=adm?['dash','inv','reqs','fres','txn','mnt','rep']:['catalog','fac','history'];
  let v=location.hash.slice(1);if(!tabs.includes(v))v=tabs[0];
  R.innerHTML=hdr()+`<main>${adm?admView(v):stuView(v)}</main>`;
}
window.addEventListener('hashchange',go);
window.addEventListener('storage',e=>{if(e.key===K){const o=pend();S=load();if(U&&U.role==='admin'&&pend()>o)toast('New borrowing request received');go()}});

function hdr(){return`<header><div class="logo">PUP</div><div class="ht"><b>PUP Maragondon — FAMO</b><small>Inventory &amp; Equipment Borrowing System</small></div><div class="hr">${U.role==='admin'?`<button class="bell" onclick="location.hash='reqs'" aria-label="Pending requests">🔔${pend()?`<span class="bd">${pend()}</span>`:''}</button>`:''}<div class="chip2"><span class="rb">${RL[U.role].toUpperCase()}</span><b>${esc(U.name)}</b><small>${esc(U.sid)} • ${esc(U.dept)}</small></div><button class="b s lo" onclick="signOut()">Logout</button></div></header>`}

function loginV(){return`<div class="lw"><section class="lh"><div class="logo big">PUP</div><h1>PUP Maragondon — FAMO</h1><p>Web-Based Inventory and Equipment Borrowing System. Check real-time equipment availability, submit borrowing requests online, and track accountability logs.</p>
<div class="gdh">⚡ 1-CLICK QUICK DEMO LOGIN</div>${[['student','Joyce Barcelona','Student'],['faculty','Inst. Clifford S. Togonon','Faculty'],['admin','Head of FAMO','FAMO Admin']].map(([k,n,r])=>`<button class="qb" onclick="quickLogin('${k}')"><span class="rb">${r}</span><b>${n}</b><small>ID: ${QL[k].sid} • ${esc(QL[k].dept)}</small></button>`).join('')}
<small class="foot">PUP Maragondon Campus • DIT 3 Thesis Prototype (2026)</small></section>
<section class="lf"><h2>Sign in to FAMO Portal</h2><p class="mu">Select your campus role and enter your credentials to access inventory and borrowing tracking.</p>
<form onsubmit="return signIn(event)"><label>Select user role *</label><div class="roles"><button type="button" class="role sel" data-r="student" onclick="pickRole('student')"><span>🎓</span>Student</button><button type="button" class="role" data-r="faculty" onclick="pickRole('faculty')"><span>💼</span>Faculty / Staff</button><button type="button" class="role" data-r="admin" onclick="pickRole('admin')"><span>🛡️</span>FAMO Admin</button></div>
<div class="row"><div><label for="fn">Full name *</label><input id="fn" placeholder="e.g., Kyle Vincent G. Angeles" required></div><div><label for="fs">Student / employee ID *</label><input id="fs" placeholder="e.g., 2024-00145-MG-0" required></div></div>
<label for="fd">Course / department / office *</label><input id="fd" placeholder="e.g., DIT 3-1 / College of Education" required>
<div id="pinw" style="display:none"><label for="pin">Admin PIN * (demo: 1234)</label><input id="pin" type="password" autocomplete="off"></div>
<p id="pe" style="color:var(--er);margin:.5rem 0"></p><button class="b wide">Continue to portal</button></form></section></div>`}
function pickRole(r){window.role=r;document.querySelectorAll('.role').forEach(b=>b.classList.toggle('sel',b.dataset.r===r));$('#pinw').style.display=r==='admin'?'block':'none';$('#fd').placeholder=r==='student'?'e.g., DIT 3-1 / College of Education':r==='faculty'?'e.g., Information Technology Faculty':'e.g., Facility Management Office'}
function enter(u){U=u;try{sessionStorage.setItem('f2u',JSON.stringify(U))}catch(x){}location.hash='';go();toast('Signed in as '+U.name+' ('+RL[U.role]+')');if(U.role==='admin'&&pend())setTimeout(()=>toast(pend()+' pending request(s) waiting'),1800)}
function quickLogin(k){enter({...QL[k]})}
function signIn(e){e.preventDefault();const r=window.role||'student';
  if(r==='admin'&&$('#pin').value!==PIN){$('#pe').textContent='Incorrect admin PIN. Try again.';return false}
  enter({role:r,name:$('#fn').value.trim(),sid:$('#fs').value.trim(),dept:$('#fd').value.trim()});return false}
function signOut(){U=null;window.role='student';try{sessionStorage.removeItem('f2u')}catch(e){}location.hash='';go()}

function stuView(v){
  const m=S.reqs.filter(r=>r.sid===U.sid),n=l=>m.filter(r=>l.includes(r.status)).length;
  const sc=(l,c,ic)=>`<div class="card sc"><span>${l}</span><b>${c}</b><i>${ic}</i></div>`;
  return`<div class="ban"><span class="chip">${RL[U.role].toUpperCase()} PORTAL</span> <code>${esc(U.sid)} • ${esc(U.dept)}</code><h1>Welcome, ${esc(U.name)}!</h1><p>Browse available FAMO equipment, submit borrowing requests ahead of time, and track live status updates tied to your campus account.</p><a class="gb" href="#catalog">Request Equipment</a></div>
  <div class="stats3">${sc('My Pending Requests',n(['pending']),'⏳')}${sc('Approved / Currently Borrowed',n(['approved','released']),'📦')}${sc('Completed / Returned',n(['returned']),'✅')}</div>
  <div class="tabs"><a href="#catalog" class="${v==='catalog'?'on':''}">Available Equipment Catalog</a><a href="#fac" class="${v==='fac'?'on':''}">Facility Reservation</a><a href="#history" class="${v==='history'?'on':''}">My Borrowing History &amp; Live Tracking${n(['pending','approved','released'])?`<span class="bd">${n(['pending','approved','released'])}</span>`:''}</a></div>${v==='history'?hist(m):v==='fac'?facV():cat()}`}
function cat(){return`<div class="grid">${S.items.filter(i=>!i.arch).map(i=>`<div class="card"><span class="pill t-${i.avail?'available':'unavailable'}">${i.avail} of ${i.total} Available</span><code>${i.code}</code><h3 style="margin-top:.6rem">${esc(i.name)}</h3><p class="mu" style="margin:.2rem 0 .6rem">${esc(i.desc)}</p><div class="hb mu"><span class="grow">📍 ${esc(i.loc)}</span>${tag(istat(i))}</div><button class="b wide" ${i.avail?'':'disabled'} onclick="borrow('${i.code}')">Borrow Item</button></div>`).join('')}</div>`}
function hist(m){const ord=['pending','approved','released','returned'];
  return m.length?m.slice().reverse().map(r=>{const i=it(r.code),g=r.log;
    const tl=g.map(e=>`<li><span class="dot t-${e.s}"></span><div><b>${e.s==='pending'?'Submitted':e.s[0].toUpperCase()+e.s.slice(1)}</b> <span class="mu">${fmt(e.t)}</span><div class="mu">${esc(e.txt)} · by ${esc(e.by)}</div></div></li>`).join('');
    const stp=r.status==='rejected'?'':`<div class="steps">${ord.map(x=>`<span class="${g.some(e=>e.s===x)?'done':''}">${x}</span>`).join('')}</div>`;
    return`<div class="card" style="margin-bottom:.8rem"><div class="hb"><h3 class="grow">${r.id} · ${r.qty}× ${esc(i?i.name:r.code)}</h3>${tag(sLabel(r))}</div><div class="mu">${esc(r.purpose)}<br>Needed ${r.from}, return by ${r.to}</div>${stp}<ol class="tl">${tl}</ol></div>`}).join(''):'<div class="card">No borrowing requests yet. Open the equipment catalog to borrow an item.</div>'}
function borrow(c){const i=it(c);openD(`<h3>Borrow ${esc(i.name)}</h3><p class="mu">${i.avail} of ${i.total} available · ${esc(i.loc)}</p><form onsubmit="return sendReq(event,'${c}')"><div class="row"><div><label for="bq">Quantity</label><input id="bq" type="number" min="1" max="${i.avail}" value="1" required></div><div><label for="bf">Date needed</label><input id="bf" type="date" min="${today()}" value="${today()}" required></div><div><label for="bt">Return date</label><input id="bt" type="date" min="${today()}" value="${today()}" required></div></div><label for="bp">Purpose / event</label><textarea id="bp" rows="2" required></textarea><p class="mu">Requesting as ${esc(U.name)} (${esc(U.sid)}). FAMO is notified right away.</p><p><button class="b">Submit request</button> <button type="button" class="b s" onclick="closeD()">Cancel</button></p></form>`)}
async function sendReq(e,c){e.preventDefault();const i=it(c),q=+$('#bq').value,from=$('#bf').value,to=$('#bt').value,purpose=$('#bp').value.trim();
  if(q<1||q>i.avail){toast(`Only ${i.avail} available. Lower the quantity.`);return false}
  if(to<from){toast('Return date must be on or after the date needed.');return false}
  try{
    const resp=await postApi('/requests',{name:U.name,sid:U.sid,role:U.role,dept:U.dept,code:c,qty:q,purpose,from,to});
    closeD();location.hash='history';go();toast(`${resp.id||'Request'} submitted. FAMO has been notified.`);
  }catch(err){
    if(apiReady){toast(err.message);return false}
    const r={id:'REQ-2026-'+S.n++,name:U.name,sid:U.sid,role:U.role,dept:U.dept,code:c,qty:q,purpose,from,to,status:'pending',log:[]};
    lg(r,'pending',U.name,'Request submitted online');S.reqs.push(r);save();closeD();location.hash='history';go();toast(`${r.id} submitted. FAMO has been notified.`);
  }
  return false}

function admView(v){
  const tabs=[['dash','Dashboard Overview'],['inv','Equipment Inventory'],['reqs','Borrowing Requests'],['fres','Facility Reservations'],['txn','Transactions'],['mnt','Maintenance'],['rep','Reports']];
  return`<div class="tabs">${tabs.map(([k,l])=>`<a href="#${k}" class="${k===v?'on':''}">${l}${k==='reqs'&&pend()?`<span class="bd">${pend()}</span>`:''}${k==='mnt'&&openMt()?`<span class="bd">${openMt()}</span>`:''}${k==='fres'&&pendRes()?`<span class="bd">${pendRes()}</span>`:''}</a>`).join('')}</div>${{dash,inv,reqs,fres,txn,mnt,rep}[v]()}`}
function dash(){const u=S.items.filter(i=>!i.arch),sum=k=>u.reduce((a,i)=>a+i[k],0),out=S.reqs.filter(r=>r.status==='released').reduce((a,r)=>a+r.qty,0);
  const sc=(l,n,sub,c)=>`<div class="card sc"><span>${l}</span><b style="color:${c||'var(--ac)'}">${n}</b><small class="mu">${sub}</small></div>`;
  const au=[...S.reqs.flatMap(r=>r.log.map(e=>({t:e.t,by:e.by,txt:`${e.txt} · ${r.id} · ${r.name}`}))),...S.audit].sort((a,b)=>b.t.localeCompare(a.t)).slice(0,8);
  return`<div class="hb"><div class="grow"><h2>FAMO Operations Dashboard</h2><p class="mu">Centralized monitoring of PUP Maragondon equipment stock and Student/Faculty loans.</p></div><button class="b" onclick="itemD()">+ Add Equipment</button></div>
  <div class="stats4">${sc('Total Equipment Units',sum('total'),`Across ${u.length} active item types`)}${sc('Available',sum('avail'),'Ready for Student &amp; Faculty loans','var(--ok)')}${sc('Currently Borrowed',out,'Active released units on campus')}${sc('Overdue / Under Repair',S.reqs.filter(isOver).length+sum('repair'),'Requires immediate FAMO follow-up','var(--er)')}</div>
  <div class="card"><div class="hb"><h3 class="grow">Incoming Borrowing Requests</h3><a href="#reqs">Manage all</a></div>${reqT(S.reqs.filter(r=>r.status==='pending'),'No pending requests.')}</div>
  <div class="card" style="margin-top:1rem"><h3>Staff Handover &amp; Audit Trail</h3><p class="mu">Digital replacement for the manual logbook.</p>${au.map(e=>`<div class="au"><b>${fmt(e.t)}</b> · ${esc(e.by)}: ${esc(e.txt)}</div>`).join('')}</div>`}
function reqT(l,empty){return l.length?`<div class="tw"><table><tr><th>Request</th><th>Borrower</th><th>Item</th><th>Schedule</th><th>Status</th><th>Action</th></tr>${l.map(r=>{const i=it(r.code),rel=r.log.find(e=>e.s==='released');let a='<span class="mu">Closed</span>';
    if(r.status==='pending')a=`<button class="b sm ok" onclick="setS('${r.id}','approved')">Approve</button> <button class="b s sm" onclick="rejD('${r.id}')">Reject</button>`;
    else if(r.status==='approved')a=`<button class="b sm" onclick="relD('${r.id}')">Mark as Released</button>`;
    else if(r.status==='released')a=`<button class="b sm am" onclick="retD('${r.id}')">Mark as Returned</button>`;
    return`<tr><td><b>${r.id}</b></td><td>${esc(r.name)} <span class="tag rt">${RL[r.role]}</span><div class="mu">${esc(r.sid)} • ${esc(r.dept)}</div></td><td>${r.qty}× ${esc(i?i.name:r.code)}<div class="mu">${esc(r.purpose)}</div></td><td>${r.from}${r.to!==r.from?' to '+r.to:''}${r.relBy?`<div class="mu">Released by ${esc(r.relBy)}, ${fmt(rel&&rel.t)}</div>`:''}${r.outcome?`<div class="mu">Return: ${r.outcome}</div>`:''}</td><td>${tag(sLabel(r))}</td><td>${a}</td></tr>`}).join('')}</table></div>`:`<p class="mu">${empty||'No requests yet.'}</p>`}
function reqs(){return`<h2>Borrowing Requests Queue</h2><p class="mu">Approve or reject online requests, then log the release and return of each item.</p><div class="card">${reqT(S.reqs.slice().reverse())}</div>`}
async function setS(id,s,note){
  const act=s==='approved'?'approve':'reject';
  try{
    await postApi('/requests/action',{action:act,id,actor:U.name,note:note||''});
    toast(`${id} ${s}`);go();
  }catch(err){
    if(apiReady){toast(err.message);return}
    const r=rq(id);r.status=s;lg(r,s,U.name,s==='approved'?'Approved by FAMO':'Rejected'+(note?': '+note:''));save();toast(`${id} ${s}`);go();
  }
}
function rejD(id){openD(`<h3>Reject ${id}</h3><label for="rr">Reason (shown to the borrower)</label><input id="rr"><p><button class="b" onclick="setS('${id}','rejected',$('#rr').value.trim());closeD()">Reject request</button> <button class="b s" onclick="closeD()">Cancel</button></p>`)}
function relD(id){const r=rq(id),i=it(r.code);openD(`<h3>Release ${r.id}</h3><p class="mu">${r.qty}× ${esc(i?i.name:r.code)} to ${esc(r.name)}. ${i?i.avail:0} in stock. The release date and time are saved automatically.</p><label for="rb">Releasing staff</label><input id="rb" value="${esc(U.name)}"><p><button class="b" onclick="doRel('${id}')">Confirm release</button> <button class="b s" onclick="closeD()">Cancel</button></p>`)}
async function doRel(id){const r=rq(id),i=it(r.code),by=$('#rb').value.trim()||U.name;
  if(i&&i.avail<r.qty){toast('Not enough stock to release.');return}
  try{
    await postApi('/requests/action',{action:'release',id,actor:U.name,relBy:by});
    closeD();toast('Marked as released. Stock updated.');go();
  }catch(err){
    if(apiReady){toast(err.message);return}
    i.avail-=r.qty;r.status='released';r.relBy=by;logTx('Release',r.code,'Available -'+r.qty,r.id,'Released by '+by);lg(r,'released',by,`Released ${r.qty} unit(s) to borrower`);save();closeD();toast('Marked as released. Stock updated.');go();
  }
}
function retD(id){const r=rq(id);openD(`<h3>Process return for ${r.id}</h3><p class="mu">${r.qty}× ${esc((it(r.code)&&it(r.code).name)||r.code)} from ${esc(r.name)}.</p><label for="rc">Condition on return</label><select id="rc"><option value="good">Good Condition</option><option value="damaged">Damaged</option><option value="lost">Lost</option><option value="replaced">Replaced</option></select><label for="rn">Remarks (optional)</label><input id="rn"><p class="mu">Good and Replaced add to available stock, Damaged moves units to under repair, and Lost removes them from total units.</p><p><button class="b" onclick="doRet('${id}')">Save return</button> <button class="b s" onclick="closeD()">Cancel</button></p>`)}
async function doRet(id){const r=rq(id),i=it(r.code),o=$('#rc').value,lab={good:'Good Condition',damaged:'Damaged',lost:'Lost',replaced:'Replaced'}[o],rm=$('#rn').value.trim();
  try{
    await postApi('/requests/action',{action:'return',id,actor:U.name,outcome:o,remarks:rm});
    closeD();toast('Return recorded. Inventory updated.');go();
  }catch(err){
    if(apiReady){toast(err.message);return}
    if(o==='good'||o==='replaced')i.avail+=r.qty;else if(o==='damaged')i.repair+=r.qty;else i.total-=r.qty;
    logTx('Return: '+lab,r.code,{good:'Available +',replaced:'Available +',damaged:'Under repair +',lost:'Total -'}[o]+r.qty,r.id,rm);if(o==='damaged'){const m=newTicket(r.code,r.qty,rm||'Damaged on return','Return '+r.id);toast('Maintenance ticket '+m.id+' created')}
    r.outcome=lab;r.status='returned';lg(r,'returned',U.name,'Returned: '+lab+(rm?' ('+rm+')':''));save();closeD();toast('Return recorded. Inventory updated.');go();
  }
}

function inv(){return`<div class="hb"><div class="grow"><h2>Equipment Inventory Management</h2><p class="mu">Add, edit, monitor condition, or archive FAMO equipment records.</p></div><button class="b" onclick="itemD()">+ Add New Equipment</button></div>
<div class="fb"><div class="grow"><label for="iq">Search</label><input id="iq" value="${esc(invQ)}" placeholder="Search by item code, name, or location" oninput="invQ=this.value;il()"></div><div><label for="is">Status</label><select id="is" onchange="invF=this.value;il()">${[['','All Statuses'],['available','Available'],['under repair','Under repair'],['unavailable','Unavailable'],['archived','Archived']].map(([v,l])=>`<option value="${v}" ${v===invF?'selected':''}>${l}</option>`).join('')}</select></div></div><div class="card tw" id="it">${invT()}</div>`}
function il(){$('#it').innerHTML=invT()}
function invT(){const q=invQ.toLowerCase(),l=S.items.filter(i=>(invF==='archived'?i.arch:!i.arch&&(!invF||istat(i)===invF))&&(i.code+i.name+i.loc).toLowerCase().includes(q));
  return`<table><tr><th>Code</th><th>Equipment</th><th>Location</th><th>Available</th><th>Status</th><th></th></tr>${l.map(i=>`<tr><td><code>${i.code}</code></td><td><b>${esc(i.name)}</b><div class="mu">${esc(i.desc)}</div></td><td>${esc(i.loc)}</td><td><b>${i.avail}</b> / ${i.total}${i.repair?`<div class="mu">${i.repair} under repair</div>`:''}</td><td>${tag(i.arch?'archived':istat(i))}</td><td><button class="b s sm" onclick="itemD('${i.code}')">Edit</button> <button class="b s sm" onclick="arch('${i.code}')">${i.arch?'Restore':'Archive'}</button> <button class="b s sm" onclick="delD('${i.code}')">Delete</button></td></tr>`).join('')||'<tr><td colspan="6">No matching equipment.</td></tr>'}</table>`}
function itemD(c){const i=c?it(c):{name:'',desc:'',loc:'',total:1,avail:1,repair:0};
  openD(`<h3>${c?'Edit':'Add'} equipment</h3><div class="row"><div><label for="e1">Name</label><input id="e1" value="${esc(i.name)}"></div><div><label for="e2">Location</label><input id="e2" value="${esc(i.loc)}"></div></div><label for="e3">Description</label><input id="e3" value="${esc(i.desc)}"><div class="row"><div><label for="e4">Total units</label><input id="e4" type="number" min="0" value="${i.total}"></div><div><label for="e5">Available</label><input id="e5" type="number" min="0" value="${i.avail}"></div><div><label for="e6">Under repair</label><input id="e6" type="number" value="${i.repair}" disabled title="Managed in Maintenance"></div></div><p><button class="b" onclick="saveItem('${c||''}')">Save equipment</button> <button class="b s" onclick="closeD()">Cancel</button></p>`)}
async function saveItem(c){const v=k=>$('#'+k).value.trim(),d={code:c||'',name:v('e1'),loc:v('e2'),desc:v('e3'),total:+v('e4'),avail:+v('e5'),repair:+v('e6'),actor:U.name};
  if(!d.name||!d.loc){toast('Name and location are required.');return}
  if(d.avail+d.repair>d.total){toast('Available plus under repair cannot exceed total units.');return}
  try{
    await postApi('/items/save',d);
    closeD();toast('Equipment saved');go();
  }catch(err){
    if(apiReady){toast(err.message);return}
    if(c){Object.assign(it(c),d);aud('Updated '+d.name);logTx('Stock adjusted',c,`Total ${d.total}, available ${d.avail}`,'-',d.name)}else{const code='FAMO-'+String(Math.max(0,...S.items.map(x=>+x.code.slice(5)))+1).padStart(3,'0');S.items.push({code,...d,arch:false});aud(`Added ${d.name} (${code})`);logTx('Item added',code,`Total ${d.total}`,'-',d.name)}
    save();closeD();toast('Equipment saved');go();
  }
}
const hasHist=c=>S.reqs.some(r=>r.code===c)||S.mt.some(m=>m.code===c)||S.tx.some(t=>t.code===c&&!['Item added','Stock adjusted','Item archived','Item restored'].includes(t.type));
function delD(c){const i=it(c);
  if(hasHist(c)){openD(`<h3>Cannot delete ${esc(i.name)}</h3><p class="mu">This item has borrowing, transaction or maintenance records, and deleting it would break that history. Archive it instead to hide it from the catalog.</p><p><button class="b" ${i.arch?'disabled':''} onclick="closeD();arch('${c}')">Archive instead</button> <button class="b s" onclick="closeD()">Close</button></p>`);return}
  openD(`<h3>Delete ${esc(i.name)}?</h3><p class="mu">${c} has no borrowing or maintenance records, so it can be removed permanently. This cannot be undone.</p><p><button class="b" style="background:var(--er)" onclick="doDel('${c}')">Delete permanently</button> <button class="b s" onclick="closeD()">Cancel</button></p>`)}
function doDel(c){const i=it(c);if(hasHist(c)){closeD();return}S.items=S.items.filter(x=>x.code!==c);S.tx=S.tx.filter(t=>t.code!==c);aud(`Deleted ${i.name} (${c})`);logTx('Item deleted','-','Removed from inventory',c,i.name);save();closeD();toast(i.name+' deleted');go()}
function arch(c){const i=it(c);if(!i.arch&&S.reqs.some(r=>r.code===c&&['approved','released'].includes(r.status))){toast('Cannot archive: open requests use this item.');return}i.arch=!i.arch;aud((i.arch?'Archived ':'Restored ')+i.name);logTx(i.arch?'Item archived':'Item restored',c,'-','-',i.name);save();go()}

function seedFac(){return[{code:'FAC-GYM',name:'Gymnasium',desc:'Covered court for sports, assemblies and large campus events',loc:'Main Campus Grounds',cap:500},{code:'FAC-AVR',name:'Audio-Visual Room (AVR)',desc:'Air-conditioned room with projector, sound system and seating',loc:'Academic Building, 2nd Floor',cap:80},{code:'FAC-CONF',name:'Conference Room',desc:'Meeting room with whiteboard and conference table',loc:'Administration Building',cap:25}]}
const fac=c=>S.fac.find(f=>f.code===c),myRes=()=>S.res.filter(r=>r.sid===U.sid),pendRes=()=>S.res.filter(r=>r.status==='pending').length;
const rLab=r=>r.status==='approved'&&r.date<today()?'completed':r.status;
const clash=r=>S.res.find(x=>x.id!==r.id&&x.fcode===r.fcode&&x.status==='approved'&&x.date===r.date&&r.from<x.to&&x.from<r.to);
function facV(){const m=myRes().slice().reverse();
  return`<h2>Facility Reservation</h2><p class="mu">Reserve a campus facility ahead of time. FAMO reviews every reservation and checks for schedule conflicts.</p>
<div class="grid">${S.fac.map(f=>{const up=S.res.filter(r=>r.fcode===f.code&&r.status==='approved'&&r.date>=today()).sort((a,b)=>(a.date+a.from).localeCompare(b.date+b.from)).slice(0,3);
  return`<div class="card"><span class="pill t-available">Up to ${f.cap} people</span><code>${f.code}</code><h3 style="margin-top:.6rem">${esc(f.name)}</h3><p class="mu" style="margin:.2rem 0 .6rem">${esc(f.desc)}</p><div class="mu">📍 ${esc(f.loc)}</div><div class="mu" style="margin:.6rem 0">${up.length?'Booked: '+up.map(r=>r.date+' '+r.from+'-'+r.to).join('; '):'No upcoming bookings'}</div><button class="b wide" onclick="resD('${f.code}')">Reserve facility</button></div>`}).join('')}</div>
<h3 style="margin-top:1.4rem">My reservations</h3>${m.length?m.map(resCard).join(''):'<div class="card">You have no reservations yet.</div>'}`}
function resCard(r){const f=fac(r.fcode),tl=r.log.map(e=>`<li><span class="dot t-${e.s}"></span><div><b>${e.s==='pending'?'Submitted':e.s[0].toUpperCase()+e.s.slice(1)}</b> <span class="mu">${fmt(e.t)}</span><div class="mu">${esc(e.txt)} · by ${esc(e.by)}</div></div></li>`).join('');
  return`<div class="card" style="margin-bottom:.8rem"><div class="hb"><h3 class="grow">${r.id} · ${esc(f?f.name:r.fcode)}</h3>${tag(rLab(r))}</div><div class="mu">${r.date}, ${r.from} to ${r.to} · ${r.att} attendee(s)<br>${esc(r.purpose)}</div><ol class="tl">${tl}</ol>${['pending','approved'].includes(r.status)&&r.date>=today()?`<button class="b s sm" onclick="resCancel('${r.id}')">Cancel reservation</button>`:''}</div>`}
function resD(c){const f=fac(c);openD(`<h3>Reserve ${esc(f.name)}</h3><p class="mu">Capacity ${f.cap} · ${esc(f.loc)}</p><form onsubmit="return resSave(event,'${c}')"><div class="row"><div><label for="rd">Date</label><input id="rd" type="date" min="${today()}" value="${today()}" required></div><div><label for="r1">Start time</label><input id="r1" type="time" value="08:00" required></div><div><label for="r2">End time</label><input id="r2" type="time" value="12:00" required></div></div><label for="ra">Expected attendees</label><input id="ra" type="number" min="1" max="${f.cap}" value="10" required><label for="rp">Purpose / event</label><textarea id="rp" rows="2" required></textarea><p class="mu">Reserving as ${esc(U.name)} (${esc(U.sid)}).</p><p><button class="b">Submit reservation</button> <button type="button" class="b s" onclick="closeD()">Cancel</button></p></form>`)}
async function resSave(e,c){e.preventDefault();const f=fac(c),date=$('#rd').value,from=$('#r1').value,to=$('#r2').value,att=+$('#ra').value,purpose=$('#rp').value.trim();
  if(to<=from){toast('End time must be after the start time.');return false}
  if(att>f.cap){toast('Capacity is '+f.cap+' people.');return false}
  const tmp={id:'',fcode:c,date,from,to,status:'approved'};
  const k=clash(tmp);if(k){toast(`${f.name} is already booked ${k.from}-${k.to} on that date.`);return false}
  try{
    const resp=await postApi('/reservations',{fcode:c,name:U.name,sid:U.sid,role:U.role,dept:U.dept,date,from,to,att,purpose});
    closeD();toast((resp.id||'Reservation')+' submitted. FAMO has been notified.');go();
  }catch(err){
    if(apiReady){toast(err.message);return false}
    const r={id:'RES-2026-'+String(S.rn++).padStart(3,'0'),fcode:c,name:U.name,sid:U.sid,role:U.role,dept:U.dept,date,from,to,att,purpose,status:'pending',log:[]};
    lg(r,'pending',U.name,'Reservation submitted online');S.res.push(r);save();closeD();toast(r.id+' submitted. FAMO has been notified.');go();
  }
  return false}
async function resCancel(id){
  try{
    await postApi('/reservations/action',{id,status:'cancelled',actor:U.name,note:'Cancelled by requester'});
    toast(id+' cancelled');go();
  }catch(err){
    if(apiReady){toast(err.message);return}
    const r=S.res.find(x=>x.id===id);r.status='cancelled';lg(r,'cancelled',U.name,'Cancelled by requester');save();toast(id+' cancelled');go();
  }
}
function fres(){return`<h2>Facility Reservations</h2><p class="mu">Review reservations from students and faculty. Approving checks for schedule conflicts.</p><div class="card tw">${resT()}</div>`}
function resT(){const l=S.res.slice().reverse();return l.length?`<table><tr><th>Reservation</th><th>Requester</th><th>Facility</th><th>Schedule</th><th>Status</th><th>Action</th></tr>${l.map(r=>{const f=fac(r.fcode);let a='<span class="mu">Closed</span>';
    if(r.status==='pending')a=`<button class="b sm ok" onclick="resSet('${r.id}','approved')">Approve</button> <button class="b s sm" onclick="resRej('${r.id}')">Reject</button>`;
    else if(r.status==='approved'&&r.date>=today())a=`<button class="b s sm" onclick="resRej('${r.id}','c')">Cancel booking</button>`;
    return`<tr><td><b>${r.id}</b></td><td>${esc(r.name)} <span class="tag rt">${RL[r.role]}</span><div class="mu">${esc(r.sid)} • ${esc(r.dept)}</div></td><td>${esc(f?f.name:r.fcode)}<div class="mu">${esc(r.purpose)}</div></td><td>${r.date}<div class="mu">${r.from} to ${r.to} · ${r.att} attendee(s)</div></td><td>${tag(rLab(r))}</td><td>${a}</td></tr>`}).join('')}</table>`:'<p class="mu">No reservations yet.</p>'}
async function resSet(id,s,note){
  try{
    await postApi('/reservations/action',{id,status:s,actor:U.name,note:note||''});
    toast(id+' '+s);go();
  }catch(err){
    if(apiReady){toast(err.message);return}
    const r=S.res.find(x=>x.id===id);
    if(s==='approved'){const k=clash(r);if(k){toast(`Conflict: ${k.id} is already approved for ${k.from}-${k.to}.`);return}}
    r.status=s;lg(r,s,U.name,{approved:'Approved by FAMO',rejected:'Rejected',cancelled:'Booking cancelled by FAMO'}[s]+(note?': '+note:''));aud(s[0].toUpperCase()+s.slice(1)+' reservation '+id);save();toast(id+' '+s);go();
  }
}
function resRej(id,m){openD(`<h3>${m?'Cancel booking':'Reject reservation'} ${id}</h3><label for="rr2">Reason (shown to the requester)</label><input id="rr2"><p><button class="b" onclick="resSet('${id}','${m?'cancelled':'rejected'}',$('#rr2').value.trim());closeD()">${m?'Cancel booking':'Reject'}</button> <button class="b s" onclick="closeD()">Back</button></p>`)}
let txF='',txQ='';
function txn(){const types=[...new Set(S.tx.map(t=>t.type.split(':')[0]))];
  return`<div class="hb"><div class="grow"><h2>Transactions</h2><p class="mu">Every stock movement: releases, returns, repairs and inventory changes, newest first.</p></div></div>
<div class="fb"><div class="grow"><label for="tq">Search</label><input id="tq" value="${esc(txQ)}" placeholder="Reference, item, or staff" oninput="txQ=this.value;txU()"></div><div><label for="tf">Type</label><select id="tf" onchange="txF=this.value;txU()"><option value="">All types</option>${types.map(t=>`<option ${t===txF?'selected':''}>${t}</option>`).join('')}</select></div></div><div class="card tw" id="txt">${txT()}</div>`}
function txU(){$('#txt').innerHTML=txT()}
function txT(){const q=txQ.toLowerCase(),l=S.tx.filter(t=>(!txF||t.type.split(':')[0]===txF)&&(t.id+t.ref+t.by+t.type+t.code+(it(t.code)?it(t.code).name:'')).toLowerCase().includes(q)).slice().reverse();
  return`<table><tr><th>ID</th><th>Date and time</th><th>Type</th><th>Item</th><th>Stock effect</th><th>Reference</th><th>Processed by</th><th>Note</th></tr>${l.map(t=>`<tr><td><code>${t.id}</code></td><td>${fmt(t.t)}</td><td><b>${esc(t.type)}</b></td><td>${esc(it(t.code)?it(t.code).name:t.code)}</td><td>${esc(t.eff)}</td><td>${esc(t.ref)}</td><td>${esc(t.by)}</td><td class="mu">${esc(t.note)}</td></tr>`).join('')||'<tr><td colspan="8">No transactions found.</td></tr>'}</table>`}

function newTicket(code,qty,issue,source){const m={id:'MT-'+String(S.mt.length+1).padStart(3,'0'),code,qty,issue,source,status:'reported',by:U.name,rep:new Date().toISOString()};S.mt.push(m);return m}
function mnt(){const sum=s=>S.mt.filter(m=>m.status===s).reduce((a,m)=>a+m.qty,0),sc=(l,n,sub,c)=>`<div class="card sc"><span>${l}</span><b style="color:${c||'var(--ac)'}">${n}</b><small class="mu">${sub}</small></div>`;
  return`<div class="hb"><div class="grow"><h2>Maintenance Operations</h2><p class="mu">Report faulty equipment, send it to repair and return it to stock. Units under repair cannot be borrowed.</p></div><button class="b" onclick="mtD()">+ Report Issue</button></div>
<div class="stats4">${sc('Open tickets',openMt(),'Reported or in repair','var(--wn)')}${sc('Units under repair',S.items.filter(i=>!i.arch).reduce((a,i)=>a+i.repair,0),'Not available for loans')}${sc('Repaired',sum('repaired'),'Units returned to stock','var(--ok)')}${sc('Written off',sum('written-off'),'Units removed from inventory','var(--er)')}</div><div class="card tw">${mtT()}</div>`}
function mtT(){return S.mt.length?`<table><tr><th>Ticket</th><th>Equipment</th><th>Issue</th><th>Source</th><th>Reported</th><th>Status</th><th>Action</th></tr>${S.mt.slice().reverse().map(m=>{let a='<span class="mu">Closed</span>';
    if(m.status==='reported')a=`<button class="b sm" onclick="mtA('${m.id}','start')">Start repair</button>`;
    else if(m.status==='in repair')a=`<button class="b sm ok" onclick="mtA('${m.id}','repaired')">Mark repaired</button> <button class="b s sm" onclick="mtA('${m.id}','off')">Write off</button>`;
    return`<tr><td><b>${m.id}</b></td><td>${m.qty}× ${esc(it(m.code)?it(m.code).name:m.code)}</td><td>${esc(m.issue)}${m.note?`<div class="mu">${esc(m.note)}</div>`:''}</td><td>${esc(m.source)}</td><td>${fmt(m.rep)}<div class="mu">${esc(m.by)}</div></td><td>${tag(m.status)}${m.tech?`<div class="mu">${esc(m.tech)}</div>`:''}</td><td>${a}</td></tr>`}).join('')}</table>`:'<p class="mu">No maintenance tickets.</p>'}
function mtD(){const l=S.items.filter(i=>!i.arch&&i.avail>0);if(!l.length){toast('No available units to report.');return}
  openD(`<h3>Report equipment issue</h3><form onsubmit="return mtSave(event)"><label for="mi">Equipment</label><select id="mi">${l.map(i=>`<option value="${i.code}">${esc(i.name)} (${i.avail} available)</option>`).join('')}</select><label for="mq">Units affected</label><input id="mq" type="number" min="1" value="1" required><label for="mn">Issue description</label><textarea id="mn" rows="2" required></textarea><p class="mu">Reported units move to under repair and cannot be borrowed.</p><p><button class="b">Create maintenance ticket</button> <button type="button" class="b s" onclick="closeD()">Cancel</button></p></form>`)}
async function mtSave(e){e.preventDefault();const i=it($('#mi').value),q=+$('#mq').value,issue=$('#mn').value.trim();
  if(q<1||q>i.avail){toast(`Only ${i.avail} available.`);return false}
  try{
    const resp=await postApi('/maintenance/create',{code:i.code,qty:q,issue,actor:U.name});
    closeD();toast((resp.id||'Ticket')+' created');go();
  }catch(err){
    if(apiReady){toast(err.message);return false}
    i.avail-=q;i.repair+=q;const m=newTicket(i.code,q,issue,'Manual report');logTx('Maintenance reported',i.code,`Available -${q}, under repair +${q}`,m.id,m.issue);save();closeD();toast(m.id+' created');go();
  }
  return false}
function mtA(id,k){const m=S.mt.find(x=>x.id===id),T={start:['Start repair','Technician or repair shop','Start repair'],repaired:['Mark as repaired','Remarks (optional)','Return to stock'],off:['Write off','Reason','Write off']}[k];
  openD(`<h3>${T[0]} · ${m.id}</h3><p class="mu">${m.qty}× ${esc((it(m.code)&&it(m.code).name)||m.code)}: ${esc(m.issue)}</p><label for="ma">${T[1]}</label><input id="ma"><p class="mu">${k==='repaired'?'Units go back to available stock.':k==='off'?'Units are removed from total inventory.':'Units stay under repair until marked repaired.'}</p><p><button class="b" onclick="mtGo('${id}','${k}')">${T[2]}</button> <button class="b s" onclick="closeD()">Cancel</button></p>`)}
async function mtGo(id,k){const m=S.mt.find(x=>x.id===id),i=it(m.code),a=$('#ma').value.trim();
  if(k==='off'&&!a){toast('Enter a reason.');return}
  try{
    await postApi('/maintenance/action',{id,kind:k,value:a,actor:U.name});
    closeD();toast(m.id+' updated');go();
  }catch(err){
    if(apiReady){toast(err.message);return}
    if(k==='start'){m.status='in repair';m.tech=a||'FAMO maintenance team';logTx('Repair started',m.code,`${m.qty} unit(s) sent to repair`,m.id,m.tech)}
    else if(k==='repaired'){m.status='repaired';i.repair-=m.qty;i.avail+=m.qty;m.note=a;logTx('Repair completed',m.code,`Under repair -${m.qty}, available +${m.qty}`,m.id,a)}
    else{m.status='written-off';i.repair-=m.qty;i.total-=m.qty;m.note=a;logTx('Repair written off',m.code,`Under repair -${m.qty}, total -${m.qty}`,m.id,a)}
    save();closeD();toast(m.id+' updated');go();
  }
}

function repData(k){
  if(k==='tx')return[['ID','Date and time','Type','Item','Stock effect','Reference','Processed by','Note'],...S.tx.map(t=>[t.id,fmt(t.t),t.type,it(t.code)?it(t.code).name:t.code,t.eff,t.ref,t.by,t.note])];
  if(k==='res')return[['Reservation','Facility','Requester','ID','Role','Date','Start','End','Attendees','Purpose','Status'],...S.res.map(r=>[r.id,fac(r.fcode)?fac(r.fcode).name:r.fcode,r.name,r.sid,RL[r.role],r.date,r.from,r.to,r.att,r.purpose,rLab(r)])];
  if(k==='mt')return[['Ticket','Equipment','Qty','Issue','Source','Reported','Status','Technician','Remarks'],...S.mt.map(m=>[m.id,it(m.code)?it(m.code).name:m.code,m.qty,m.issue,m.source,fmt(m.rep),m.status,m.tech||'',m.note||''])];
  if(k==='inv')return[['Code','Equipment','Location','Total','Available','Under repair','Status'],...S.items.filter(i=>!i.arch).map(i=>[i.code,i.name,i.loc,i.total,i.avail,i.repair,istat(i)])];
  return[['Request','Borrower','ID','Role','Item','Qty','Needed','Return by','Released by','Released at','Status','Return outcome'],...S.reqs.map(r=>{const e=r.log.find(x=>x.s==='released');return[r.id,r.name,r.sid,RL[r.role],(it(r.code)&&it(r.code).name)||r.code,r.qty,r.from,r.to,r.relBy||'',e?fmt(e.t):'',sLabel(r),r.outcome||'']})]}
function repT(k){const d=repData(k);return`<p class="mu">Generated ${fmt(new Date())}</p><table><tr>${d[0].map(h=>`<th>${h}</th>`).join('')}</tr>${d.slice(1).map(r=>`<tr>${r.map(c=>`<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table>`}
function rep(){return`<h2>Reports</h2><div class="fb"><div><label for="rt">Report</label><select id="rt" onchange="rtype=this.value;$('#rb2').innerHTML=repT(rtype)"><option value="inv" ${rtype==='inv'?'selected':''}>Inventory report</option><option value="bor" ${rtype==='bor'?'selected':''}>Borrowing report</option><option value="tx" ${rtype==='tx'?'selected':''}>Transaction report</option><option value="mt" ${rtype==='mt'?'selected':''}>Maintenance report</option><option value="res" ${rtype==='res'?'selected':''}>Facility reservation report</option></select></div><button class="b s" onclick="window.print()">Print</button><button class="b s" onclick="copyCsv()">Copy as CSV</button></div><div class="card tw" id="rb2">${repT(rtype)}</div>`}
function copyCsv(){const t=repData(rtype).map(r=>r.map(c=>'"'+String(c).replace(/"/g,'""')+'"').join(',')).join('\n');
  (navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>toast('CSV copied to clipboard')).catch(()=>{const a=document.createElement('textarea');a.value=t;document.body.appendChild(a);a.select();try{document.execCommand('copy');toast('CSV copied to clipboard')}catch(e){toast('Copy failed')}a.remove()})}
go();
syncState(true);