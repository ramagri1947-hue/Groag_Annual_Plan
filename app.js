const nz=s=>String(s||'').toLowerCase().replace(/ltr|litre|lit\b/g,'l').replace(/[^a-z0-9]/g,'');
let PL=[],PI={},PM={},pnext=0,unsubP;
const DEF=window.PRODUCTS.map((p,i)=>({id:i,n:p[0],p:p[1],u:p[3]}));
function setP(list,nx){list=list||DEF;PL=list.map(x=>[x.n,+x.p,1,x.u,x.id]);PM={};PI={};PL.forEach(p=>{PM[p[4]]=p;PI[nz(p[0])]=p[4]});if(PI[nz('SOLERICO 10:40:10')]!==undefined)PI[nz('SOLIRECO 10:40:10')]=PI[nz('SOLERICO 10:40:10')];pnext=Math.max(nx||0,...list.map(x=>x.id+1))}
setP(null);
firebase.initializeApp(firebaseConfig);
const auth=firebase.auth(),db=firebase.firestore(),$=id=>document.getElementById(id);
const M=['Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar'];
const fmt=n=>Math.round(n).toLocaleString('en-IN');
let user,admin=false,S={fy:'2027-28',open:false,closesAt:null},cur={},dealers=[],dsel='all',plans=[],users=[],sel='all',unsub,loaded='';
const isOpen=()=>S.open&&(!S.closesAt||S.closesAt.toDate()>new Date());
const nm=e=>(window.NAMES||{})[e.toLowerCase()]||(e.split('@')[0][0].toUpperCase()+e.split('@')[0].slice(1));
const msg=(t,bad)=>{$('msg').textContent=t;$('msg').style.color=bad?'#c62828':'inherit'};
// full keys "dealer_product_month"; slice -> "product_month"
const slice=(q,d)=>{const o={};for(const k in q){const[a,p,m]=k.split('_');if(d=='all'||a==d)o[p+'_'+m]=(o[p+'_'+m]||0)+q[k]}return o};
const add=(o,x)=>{for(const k in x)o[k]=(o[k]||0)+x[k];return o};
const val=o=>{let s=0;for(const k in o){const p=PM[k.split('_')[0]];if(p)s+=o[k]*p[1]}return s};
const lit=o=>{let s=0;for(const k in o){const p=PM[k.split('_')[0]];if(p&&p[3]=='L')s+=o[k]}return s};
const kgs=o=>{let s=0;for(const k in o){const p=PM[k.split('_')[0]];if(p&&p[3]=='kg')s+=o[k]}return s};
const dh='<tr><th>Dealer</th><th>Total litres</th><th>Total kg</th><th>Total value ₹</th></tr>';
const drow=(n,s)=>`<tr><td>${n}</td><td>${fmt(lit(s))}</td><td>${fmt(kgs(s))}</td><td>${fmt(val(s))}</td></tr>`;
const dtab=(ds,q)=>{const t={};const r=ds.map((d,i)=>{const s=slice(q,String(i));add(t,s);return drow(d,s)}).join('');return dh+r+drow('Total',t).replace(/td/g,'th')};
const dall=()=>{const t={};const r=plans.map(p=>(p.dealers||[]).map((d,i)=>{const s=slice(p.q,String(i));add(t,s);return drow(`${d} <small>(${p.name})</small>`,s)}).join('')).join('');
 return '<tr><th>Dealer (member)</th><th>Total litres</th><th>Total kg</th><th>Total value ₹</th></tr>'+r+drow('Total',t).replace(/td/g,'th')};
const adminQ=()=>(sel=='all'?plans:plans.filter(p=>p.uid==sel)).reduce((o,p)=>add(o,slice(p.q,dsel)),{});
const opts=l=>'<option value="all">All dealers (total)</option>'+l.map((d,i)=>`<option value="${i}">${d}</option>`).join('');

$('login').onsubmit=e=>{e.preventDefault();$('lerr').textContent='';
 auth.signInWithEmailAndPassword($('em').value.trim(),$('pw').value).catch(()=>$('lerr').textContent='Wrong email or password')};
$('out').onclick=()=>auth.signOut();
auth.onAuthStateChanged(u=>{
 user=u;$('login').hidden=!!u;$('app').hidden=!u;
 if(unsub){unsub();unsub=null}loaded='';
 if(!u)return;
 admin=u.email.toLowerCase()===ADMIN_EMAIL.toLowerCase();
 $('who').textContent=admin?'Admin':nm(u.email);$('adm').hidden=!admin;$('mdsum').hidden=admin;
 ['save','addd','rend','upd','upn','upw','deld'].forEach(i=>$(i).hidden=admin);
 if(!admin)db.doc('users/'+u.uid).set({uid:u.uid,email:u.email,name:nm(u.email)}).catch(()=>{});
 unsub=db.doc('config/settings').onSnapshot(s=>{if(s.exists)S=Object.assign(S,s.data());status();load()},()=>{});
 if(unsubP){unsubP();unsubP=null}
 unsubP=db.doc('config/products').onSnapshot(s=>{const x=s.exists?s.data():{};setP(s.exists?x.list:null,x.nextId);if(loaded)(admin?drawAdmin:drawMember)();if(admin)drawProd()},()=>{});
});
function status(){const o=isOpen();
 $('st').textContent=o?'Editing OPEN'+(S.closesAt?' until '+S.closesAt.toDate().toLocaleDateString('en-IN'):''):'Editing CLOSED';
 $('st').className=o?'on':'off';
 document.querySelectorAll('#grid input').forEach(i=>i.disabled=!o);['save','addd','rend','upd','upn','upw','deld'].forEach(i=>$(i).disabled=!o)}
async function load(){
 if(loaded===S.fy)return;loaded=S.fy;$('fy').textContent=S.fy;
 if(admin){const[r,u]=await Promise.all([db.collection('plans').where('fy','==',S.fy).get(),db.collection('users').get()]);
  plans=r.docs.map(d=>d.data());users=u.docs.map(d=>d.data());drawAdmin()}
 else{const d=await db.doc(`plans/${S.fy}_${user.uid}`).get(),x=d.exists?d.data():{};
  cur=x.q||{};dealers=x.dealers||[];dsel=dealers.length?'0':'all';drawMember()}
}
function build(ed){
 let h='<table><thead><tr><th>Product</th><th>Price ₹</th>'+M.map(m=>`<th>${m}</th>`).join('')+'<th>Total</th><th>Value ₹</th></tr></thead><tbody>';
 PL.forEach(p=>{const i=p[4];h+=`<tr><td>${p[0]} <small>(${p[3]})</small></td><td>${p[1]}</td>`;
  for(let m=0;m<12;m++)h+=ed?`<td><input type="number" min="0" step="any" data-k="${i}_${m}"></td>`:`<td id="c${i}_${m}"></td>`;
  h+=`<td id="t${i}"></td><td id="v${i}"></td></tr>`});
 $('grid').innerHTML=h+'</tbody><tfoot><tr><td colspan="2">Total litres</td>'+M.map((_,m)=>`<td id="ml${m}"></td>`).join('')+'<td id="gl"></td><td></td></tr><tr><td colspan="2">Total kg</td>'+M.map((_,m)=>`<td id="mk${m}"></td>`).join('')+'<td id="gk"></td><td></td></tr><tr><td colspan="2">Monthly value ₹</td>'+M.map((_,m)=>`<td id="mv${m}"></td>`).join('')+'<td></td><td id="gv"></td></tr></tfoot></table>';
}
function fill(q){const mv=Array(12).fill(0),ml=Array(12).fill(0),mk=Array(12).fill(0);let g=0;
 PL.forEach(p=>{const i=p[4];let t=0;
  for(let m=0;m<12;m++){const v=+q[i+'_'+m]||0;t+=v;mv[m]+=v*p[1];if(p[3]=='L')ml[m]+=v;else if(p[3]=='kg')mk[m]+=v;const c=$('c'+i+'_'+m);if(c)c.textContent=v||''}
  const x=t*p[1];g+=x;$('t'+i).textContent=t||'';$('v'+i).textContent=x?fmt(x):''});
 mv.forEach((v,m)=>$('mv'+m).textContent=v?fmt(v):'');ml.forEach((v,m)=>$('ml'+m).textContent=v?fmt(v):'');$('gl').textContent=fmt(ml.reduce((a,b)=>a+b,0));mk.forEach((v,m)=>$('mk'+m).textContent=v?fmt(v):'');$('gk').textContent=fmt(mk.reduce((a,b)=>a+b,0));$('gv').textContent=fmt(g)}
function drawMember(){$('dsel').innerHTML=opts(dealers);$('dsel').value=dsel;
 const ed=dsel!='all';build(ed);
 if(ed)document.querySelectorAll('#grid input').forEach(i=>i.value=cur[dsel+'_'+i.dataset.k]||'');
 fill(slice(cur,dsel));drawMSum();status();
 if(!dealers.length)msg('Click "Add dealer" to start')}
$('dsel').onchange=e=>{dsel=e.target.value;msg('');admin?showAdmin():drawMember()};
$('addd').onclick=()=>{const n=prompt('Dealer name');if(!n||!n.trim())return;dealers.push(n.trim());dsel=String(dealers.length-1);drawMember();msg('Press Save to keep the new dealer')};
$('rend').onclick=()=>{if(dsel=='all')return;const n=prompt('New name',dealers[dsel]);if(n&&n.trim()){dealers[dsel]=n.trim();drawMember();msg('Press Save to keep the new name')}};
$('grid').oninput=e=>{const k=e.target.dataset.k;if(k===undefined)return;cur[dsel+'_'+k]=+e.target.value||0;fill(slice(cur,dsel));drawMSum();msg('')};
$('save').onclick=async()=>{const q={};for(const k in cur)if(cur[k]>0)q[k]=cur[k];
 try{await db.doc(`plans/${S.fy}_${user.uid}`).set({fy:S.fy,uid:user.uid,name:nm(user.email),dealers,q,updated:firebase.firestore.FieldValue.serverTimestamp()});msg('Saved ✓')}
 catch(e){msg('Not saved — editing is closed or you are offline',1)}};
function drawAdmin(){
 $('sfy').value=S.fy;$('sdate').value=S.closesAt?S.closesAt.toDate().toISOString().slice(0,10):'';
 if(!plans.find(p=>p.uid==sel))sel='all';
 $('sel').innerHTML='<option value="all">All members (annual total)</option>'+plans.map(p=>`<option value="${p.uid}">${p.name}</option>`).join('');$('sel').value=sel;
 $('impm').innerHTML=users.map(u=>`<option value="${u.uid}">${u.name} (${u.email})</option>`).join('');
 $('sum').innerHTML='<tr><th>Member</th><th>Total litres</th><th>Total kg</th><th>Total value ₹</th><th>Last saved</th></tr>'+
  plans.map(p=>{const s=slice(p.q,'all');return `<tr><td>${p.name}</td><td>${fmt(lit(s))}</td><td>${fmt(kgs(s))}</td><td>${fmt(val(s))}</td><td>${p.updated?p.updated.toDate().toLocaleDateString('en-IN'):''}</td></tr>`}).join('')+
  `<tr><th>Total</th><th>${fmt(plans.reduce((s,p)=>s+lit(slice(p.q,'all')),0))}</th><th>${fmt(plans.reduce((s,p)=>s+kgs(slice(p.q,'all')),0))}</th><th>${fmt(plans.reduce((s,p)=>s+val(slice(p.q,'all')),0))}</th><th></th></tr>`;
 showAdmin()}
function showAdmin(){const p=sel=='all'?null:plans.find(x=>x.uid==sel);
 $('dsel').innerHTML=opts(p?p.dealers||[]:[]);if(!$('dsel').querySelector(`[value="${dsel}"]`))dsel='all';$('dsel').value=dsel;
 $('dsum').innerHTML=p?dtab(p.dealers||[],p.q):dall();
 build(false);fill(adminQ())}
$('sel').onchange=e=>{sel=e.target.value;dsel='all';showAdmin()};
$('imp').onchange=async e=>{const f=e.target.files[0],u=$('impm').value,m=users.find(x=>x.uid==u);
 if(!f||!m){alert('Choose the member first. They must have logged in once.');e.target.value='';return}
 try{const j=JSON.parse(await f.text());
  if(!confirm(`Replace ${m.name}'s plan for ${S.fy} with this file?`)){e.target.value='';return}
  await db.doc(`plans/${S.fy}_${u}`).set({fy:S.fy,uid:u,name:m.name,dealers:j.dealers,q:j.q,updated:firebase.firestore.FieldValue.serverTimestamp()});
  sel=u;dsel='all';loaded='';load()}catch(x){alert('Import failed: '+x.message)}e.target.value=''};
async function setS(open){const d=$('sdate').value;
 try{await db.doc('config/settings').set({fy:$('sfy').value.trim(),open,closesAt:d?firebase.firestore.Timestamp.fromDate(new Date(d+'T23:59:59')):null});loaded=''}
 catch(e){alert('Could not save settings — check admin email in firestore.rules')}}
$('open').onclick=()=>setS(true);$('close').onclick=()=>setS(false);$('ref').onclick=()=>{loaded='';load()};
$('csv').onclick=()=>{const q=admin?adminQ():slice(cur,dsel),r=[['Product','Unit','Price',...M,'Total qty','Value']];
 PL.forEach(p=>{const i=p[4],a=M.map((_,m)=>+q[i+'_'+m]||0),t=a.reduce((x,y)=>x+y,0);r.push([p[0],p[3],p[1],...a,t,Math.round(t*p[1])])});
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([r.map(x=>x.map(c=>`"${c}"`).join(',')).join('\n')],{type:'text/csv'}));a.download=`plan_${S.fy}.csv`;a.click()};

let upNew=false;
function fillDealer(d,rows,skip){for(const k in cur)if(k.split('_')[0]==d)delete cur[k];let c=0;
 rows.slice(1).forEach(r=>{const t=r[0];if(!t||/^total$/i.test(String(t).trim()))return;const i=PI[nz(t)];
  if(i===undefined){skip.push(t);return}
  for(let m=0;m<12;m++){const v=parseFloat(r[2+m]);if(v>0){cur[`${d}_${i}_${m}`]=v;c++}}});return c}
const rowsOf=ws=>XLSX.utils.sheet_to_json(ws,{header:1});
$('upd').onclick=()=>{if(dsel=='all')return alert('Pick a dealer first, or use "Upload for new dealer"');upNew=false;$('upf').click()};
$('upn').onclick=()=>{upNew=true;$('upf').click()};
$('upw').onclick=()=>$('upwf').click();
$('upf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;let d=dsel;
 if(upNew){const n=prompt('Dealer name for this file');if(!n||!n.trim())return;dealers.push(n.trim());d=String(dealers.length-1)}
 else if(!confirm(`Replace ${dealers[d]}'s numbers with this file?`))return;
 try{const wb=XLSX.read(await f.arrayBuffer()),skip=[],c=fillDealer(d,rowsOf(wb.Sheets[wb.SheetNames[0]]),skip);
  dsel=d;drawMember();msg(`Loaded ${c} entries${skip.length?'; not recognised: '+skip.join(', '):''}. Press Save to keep.`)}
 catch(x){msg('Could not read the file: '+x.message,1)}};
$('upwf').onchange=async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
 try{const wb=XLSX.read(await f.arrayBuffer()),sh=wb.SheetNames.filter(s=>!/^(instructions|summary)$/i.test(s));
  if(!confirm(`Load ${sh.length} dealer sheets? Numbers for matching dealers will be replaced.`))return;
  let c=0,made=0;const skip=[];
  sh.forEach(sn=>{const ws=wb.Sheets[sn],full=ws.R1&&ws.Q1&&/dealer/i.test(ws.Q1.v)?String(ws.R1.v).trim():sn;
   let d=dealers.findIndex(x=>nz(x)==nz(full));if(d<0){dealers.push(full);d=dealers.length-1;made++}
   c+=fillDealer(d,rowsOf(ws),skip)});
  dsel='all';drawMember();msg(`Loaded ${c} entries into ${sh.length} dealers${made?' ('+made+' new)':''}${skip.length?'; not recognised: '+[...new Set(skip)].join(', '):''}. Press Save to keep.`)}
 catch(x){msg('Could not read the file: '+x.message,1)}};

$('deld').onclick=()=>{if(dsel=='all')return alert('Pick a dealer first');const d=+dsel;
 if(!confirm(`Delete ${dealers[d]} and all its numbers?`))return;
 const n={};for(const k in cur){const[x,p,m]=k.split('_');if(+x==d)continue;n[(+x>d?+x-1:+x)+'_'+p+'_'+m]=cur[k]}
 cur=n;dealers.splice(d,1);dsel=dealers.length?'0':'all';drawMember();msg('Press Save to keep the change')};
$('tpl').onclick=()=>{const y=+S.fy.slice(0,4),rows=[['Product Name','Price per Litre / Kg (₹)',...M.map((m,i)=>m+' '+(i<9?y:y+1))]];
 PL.forEach(p=>rows.push([p[0],p[1]]));const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,XLSX.utils.aoa_to_sheet(rows),'Plan');XLSX.writeFile(wb,'Dealer_Plan_Template.xlsx')};
// admin: product editor
let PW=[];
function drawProd(){PW=PL.map(p=>({id:p[4],n:p[0],p:p[1],u:p[3]}));renderProd()}
function renderProd(){$('ptab').innerHTML='<tr><th>Product</th><th>Price ₹ per L / kg</th><th>Unit</th><th></th></tr>'+PW.map((x,i)=>
 `<tr><td><input data-i="${i}" data-f="n" value="${String(x.n).replace(/"/g,'&quot;')}" style="width:220px"></td><td><input type="number" min="0" step="any" data-i="${i}" data-f="p" value="${x.p}" style="width:90px"></td><td><select data-i="${i}" data-f="u"><option${x.u=='L'?' selected':''}>L</option><option${x.u=='kg'?' selected':''}>kg</option></select></td><td><button data-del="${i}" style="background:#c62828">Delete</button></td></tr>`).join('')}
$('ptab').oninput=$('ptab').onchange=e=>{const i=e.target.dataset.i,f=e.target.dataset.f;if(i===undefined)return;PW[i][f]=f=='p'?+e.target.value:e.target.value};
$('ptab').onclick=e=>{const i=e.target.dataset.del;if(i===undefined)return;
 if(!confirm(`Delete ${PW[i].n}? Numbers already entered for it will no longer be counted.`))return;PW.splice(i,1);renderProd()};
$('padd').onclick=()=>{const id=Math.max(pnext,...PW.map(x=>x.id+1));pnext=id+1;PW.push({id,n:'New product',p:0,u:'L'});renderProd()};
$('psave').onclick=async()=>{const seen=new Set();
 for(const x of PW){x.n=String(x.n).trim();if(!x.n||seen.has(nz(x.n))){$('pmsg').textContent='Each product needs a unique name';return}seen.add(nz(x.n))}
 try{await db.doc('config/products').set({list:PW,nextId:pnext});$('pmsg').textContent='Saved ✓'}catch(e){$('pmsg').textContent='Could not save — publish the new rules in Firebase'}};

$('tpl2').onclick=$('tpl').onclick;

function drawMSum(){$('mdsum').innerHTML=dealers.length?dtab(dealers,cur):''}
