// Connected read-only rooms view. The publishable key is designed for browser use.
const SUPABASE_URL = 'https://howfxxrhirsuaiutcxty.supabase.co';
const SUPABASE_PUBLISHABLE_KEY = 'sb_publishable_AX2Gt-_79PtTRQT3YrgfWA_3KmHzZt7';
const KEY='yeshiva-demo-v1';
let state=JSON.parse(localStorage.getItem(KEY)||'null')||{leaves:[]};
let rooms=[];
const save=()=>localStorage.setItem(KEY,JSON.stringify(state));
const statusEl=document.getElementById('connectionStatus');
function setStatus(text,ok=false){statusEl.textContent=(ok?'● ':'● ')+text;statusEl.classList.toggle('connected',ok);}
async function loadRooms(){
  setStatus('מתחבר למסד הנתונים…');
  try{
    const res=await fetch(`${SUPABASE_URL}/rest/v1/rooms?select=id,name,capacity,occupied&order=id.asc`,{
      headers:{apikey:SUPABASE_PUBLISHABLE_KEY,Authorization:`Bearer ${SUPABASE_PUBLISHABLE_KEY}`}
    });
    if(!res.ok){const detail=await res.text();throw new Error(`${res.status}: ${detail}`)}
    rooms=await res.json();
    if(!Array.isArray(rooms)||rooms.length!==28) throw new Error(`ציפינו ל־28 חדרים וקיבלנו ${rooms.length}`);
    setStatus('מחובר ל־Supabase · צפייה בלבד',true);renderRooms();
  }catch(err){
    rooms=[];renderRooms();setStatus('החיבור נכשל – יש לבדוק הרשאות וטבלה');
    console.error('Supabase connection error:',err);
    document.getElementById('roomConnectionError').textContent='לא הצלחנו לקרוא את החדרים ממסד הנתונים. יש להריץ את קובץ ההרשאות המצורף ב־Supabase SQL Editor ואז לרענן את האתר.';
  }
}
function renderRooms(){
 const grid=document.getElementById('roomGrid');grid.innerHTML='';
 rooms.forEach(r=>{const el=document.createElement('div');el.className='room';const free=Number(r.capacity)-Number(r.occupied);el.innerHTML=`<div class="room-top"><span>${esc(r.name||`חדר ${r.id}`)}</span><span>${r.occupied}/${r.capacity}</span></div><div class="bar"><i style="width:${Number(r.occupied)/Number(r.capacity)*100}%"></i></div><small>${free} מקומות פנויים</small>`;grid.append(el)});
 const occ=rooms.reduce((s,r)=>s+Number(r.occupied),0),capacity=rooms.reduce((s,r)=>s+Number(r.capacity),0);
 document.getElementById('occupied').textContent=occ;document.getElementById('free').textContent=capacity-occ;
}
function activeCount(){const today=new Date().toISOString().slice(0,10);return state.leaves.filter(x=>x.from<=today&&x.to>=today).length}
function renderLeaves(){document.getElementById('away').textContent=`${activeCount()} / 30`;document.getElementById('leaveList').innerHTML=state.leaves.length?state.leaves.map((x,i)=>`<div class="leave-item"><b>${esc(x.name)}</b> · שיעור ${esc(x.grade)} · ${x.from} עד ${x.to} <button data-remove="${i}" class="light">ביטול</button></div>`).join(''):'<p>אין יציאות רשומות בהדגמה.</p>';document.querySelectorAll('[data-remove]').forEach(b=>b.onclick=()=>{state.leaves.splice(+b.dataset.remove,1);save();renderLeaves()})}
function esc(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
document.querySelectorAll('.tab').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tab').forEach(x=>x.classList.toggle('active',x===b));document.querySelectorAll('.panel').forEach(x=>x.classList.toggle('hidden',x.id!==b.dataset.tab))});
document.getElementById('refreshRooms').onclick=loadRooms;
document.getElementById('leaveForm').onsubmit=e=>{e.preventDefault();const x={name:document.getElementById('student').value.trim(),grade:document.getElementById('grade').value,from:document.getElementById('from').value,to:document.getElementById('to').value};const msg=document.getElementById('leaveMessage');if(x.to<x.from){msg.textContent='תאריך החזרה חייב להיות אחרי תאריך היציאה.';return}if(activeCount()>=30){msg.textContent='המכסה מלאה כרגע (30 תלמידים) לפי נתוני ההדגמה.';return}state.leaves.push(x);save();e.target.reset();msg.textContent='היציאה נשמרה בדפדפן הזה בלבד – עדיין לא במסד הנתונים המשותף.';renderLeaves()};
function addMsg(t,who){const d=document.createElement('div');d.className='bubble '+who;d.textContent=t;document.getElementById('messages').append(d);document.getElementById('messages').scrollTop=document.getElementById('messages').scrollHeight}
document.getElementById('chatForm').onsubmit=e=>{e.preventDefault();const input=document.getElementById('chatInput'),v=input.value.trim();if(!v)return;addMsg(v,'user');input.value='';const reply=/חדרים|חדר|מקום/.test(v)?`במסד הנתונים יש ${rooms.length} חדרים. אפשר לראות את התפוסה בלשונית חדרים.`:/יציאה|בחוץ/.test(v)?'כדי לתרגל דיווח יציאה, עבור ללשונית יציאות. כרגע הדיווח נשמר בדפדפן הזה בלבד.':'אפשר לכתוב: חדרים, יציאה או עזרה. זהו סימולטור בלבד.';setTimeout(()=>addMsg(reply,'bot'),250)};
renderLeaves();loadRooms();
