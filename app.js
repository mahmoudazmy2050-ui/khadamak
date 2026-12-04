/* خدامك واتساب - v1 (demo mode: data stays on this device; real AI + WhatsApp plug in via CONFIG) */
const CONFIG=Object.assign({SUPABASE_URL:'',SUPABASE_KEY:'',AI_ENDPOINT:'',TRIAL_DAYS:1,TRIAL_MESSAGES:25,PAYMENT_ENABLED:false,WA_NUMBER:''},window.KW_CONFIG||{});
const sb=(CONFIG.SUPABASE_URL&&window.supabase)?window.supabase.createClient(CONFIG.SUPABASE_URL,CONFIG.SUPABASE_KEY):null;
const $=(s,r=document)=>r.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const DB={get(){try{return JSON.parse(localStorage.getItem('kw')||'{}')}catch(e){return{}}},set(d){localStorage.setItem('kw',JSON.stringify(d))}};
let S=DB.get();S.items=S.items||[];S.chat=S.chat||[];S.used=S.used||0;
const save=()=>DB.set(S);
const A=document.getElementById('app');
const go=h=>{location.hash=h};
const route=()=>(location.hash||'#/').slice(1);

async function loadAll(){if(!sb)return;const {data:{session}}=await sb.auth.getSession();if(!session){S.user=null;return}
const uid=session.user.id;const [p,b,it]=await Promise.all([sb.from('profiles').select('*').eq('id',uid).maybeSingle(),sb.from('businesses').select('*').eq('user_id',uid).maybeSingle(),sb.from('items').select('*').eq('user_id',uid).order('created_at',{ascending:true})]);
if(p.data){S.user={name:p.data.name,email:session.user.email,phone:p.data.phone,city:p.data.city,trialStart:new Date(p.data.trial_start).getTime()};S.used=p.data.used;S.plan=p.data.plan;S.linked=!!p.data.wa_id;S.tgLinked=!!p.data.tg_id;S.chLinked={'ماسنجر':!!p.data.fb_id,'إنستجرام':!!p.data.ig_id};S.linkCode=p.data.link_code}else S.user={name:'',email:session.user.email,phone:'',city:'',trialStart:Date.now()};
S.biz=b.data?{name:b.data.name,kind:b.data.kind,what:b.data.what,who:b.data.who,offer:b.data.offer,wa:b.data.wa,tone:b.data.tone}:null;
S.items=(it.data||[]).map(x=>({id:x.id,kind:x.kind,text:x.text,status:x.status,at:new Date(x.created_at).getTime()}))}
/* ---------- Landing ---------- */
function landing(){A.innerHTML=`
<div class="wrap">
<nav class="nav"><a class="logo" href="#/"><i>خ</i> خدامك واتساب</a>
<div class="row"><a class="btn alt sm" href="#/login">دخول</a><a class="btn sm" href="#/signup">جرّبه ببلاش</a></div></nav>
<section class="hero"><div>
<span class="badge">للمشاريع الصغيرة في مصر</span>
<h1>موظف تسويق <em>في جيبك</em>، على كل قنواتك</h1>
<p>نفس المساعد بيرد عليك على واتساب وماسنجر وإنستجرام. قوله إيه اللي عايزه بالمصري، وهو يكتبلك البوست والإعلان والرد على العميل ويظبطلك خطة الأسبوع. ومفيش حاجة تتنشر أو تتبعت غير لما إنت توافق.</p>
<div class="row"><a class="btn" href="#/signup">ابدأ التجربة المجانية</a><a class="btn alt" href="#how">إزاي بيشتغل؟</a></div>
<div class="chs"><span>🟢 واتساب</span><span>🔵 ماسنجر</span><span>🟣 إنستجرام</span></div><p class="note">24 ساعة تجربة مجانية. من غير كارت ولا دفع.</p></div>
<div class="phone"><div class="top">خدامك 🟢</div><div class="body">
<div class="m u">عندي محل ورد في إسكندرية، عايز بوست للويك إند</div>
<div class="m b">حاضر يا فندم. دي مسودة:<br>«ورد طازة لنهاية أسبوعك 🌷 اطلب النهارده وتوصلك لحد الباب في إسكندرية.»<br><b>أنشرها؟ ✅ ✏️ ❌</b></div>
<div class="m u">عدّل: ضيف إن التوصيل ببلاش فوق 300 جنيه</div></div></div></section>
<section class="sec"><h2>بيعمل إيه خدامك؟</h2><p class="sub">كل ده من محادثة واحدة، على واتساب أو ماسنجر أو إنستجرام.</p>
<div class="grid">
<div class="card"><div class="ic">✍️</div><h3>يكتبلك المحتوى</h3><p>بوستات وكابشنز وإعلانات وعروض بأسلوب نشاطك وبالمصري.</p></div>
<div class="card"><div class="ic">💬</div><h3>يرد على العملاء</h3><p>ابعت رسالة العميل على أي قناة ويطلعلك رد مهذب ومقنع. إنت تراجع وتبعت.</p></div>
<div class="card"><div class="ic">📅</div><h3>يخطط أسبوعك</h3><p>خطة أسبوع كاملة: إيه تنشر وإمتى، مناسبة لنشاطك.</p></div>
<div class="card"><div class="ic">📊</div><h3>تقرير أسبوعي</h3><p>ملخص بسيط بإللي اتعمل وإيه اللي تعمله الأسبوع الجاي.</p></div>
<div class="card"><div class="ic">🧠</div><h3>يفتكر نشاطك</h3><p>اكتب عن نشاطك مرة واحدة، وكل حاجة بعدها تشبهك.</p></div>
<div class="card"><div class="ic">🔒</div><h3>إنت صاحب القرار</h3><p>كل مسودة بتستنى موافقتك: ✅ موافق، ✏️ عدّل، ❌ لغي.</p></div></div></section>
<section class="sec" id="how"><h2>ابدأ في 3 خطوات</h2><p class="sub">أقل من خمس دقايق.</p>
<div class="grid steps">
<div class="card"><h3>سجّل</h3><p>بإيميلك ورقمك. من غير كارت.</p></div>
<div class="card"><h3>عرّفه بنشاطك</h3><p>اسم المحل، بتبيع إيه، لمين، وإيه عروضك.</p></div>
<div class="card"><h3>اطلب أول حاجة</h3><p>اضغط «اكتبلي بوست» وخلاص.</p></div></div></section>
<section class="sec"><h2>الأسعار</h2><p class="sub">جرّب ببلاش الأول. وبعدها الباقة الشهرية بتتفعّل بتحويل إنستاباي.</p>
<div class="price">
<div class="card"><h3>تجربة مجانية</h3><div class="big">0 جنيه</div><ul><li>24 ساعة</li><li>${CONFIG.TRIAL_MESSAGES} طلب</li><li>كل المميزات</li></ul><a class="btn" href="#/signup">ابدأ</a></div>
<div class="card"><h3>الباقة الشهرية</h3><div class="big">350 جنيه / شهر</div><ul><li>استخدام أكتر</li><li>واتساب وماسنجر وإنستجرام</li><li>دعم مباشر</li></ul><p class="note">الدفع بتحويل إنستاباي، والتفعيل يدوي وغالبًا في نفس اليوم.</p><a class="btn" href="#/signup">ابدأ بالتجربة</a></div></div></section>
<section class="sec"><h2>أسئلة بتتسأل</h2>
<details><summary>هل بينشر من غير ما أوافق؟</summary><p>لأ. كل حاجة بتطلع مسودة وإنت اللي توافق أو تعدّل أو تلغي.</p></details>
<details><summary>هل بيشتغل بالمصري؟</summary><p>أيوه، بالمصري وبالعربي الفصيح وبالإنجليزي لو عايز.</p></details>
<details><summary>هل بيشتغل على أكتر من قناة؟</summary><p>أيوه. نفس المساعد بيرد على واتساب وماسنجر وإنستجرام، وبنفس حدود التجربة والباقة. اربط القنوات من صفحة «القنوات».</p></details>
<details><summary>هل بينشر على صفحتي لوحده؟</summary><p>في النسخة دي لأ. بيجهزلك المحتوى وإنت تنسخه وتنشره. النشر المباشر ممكن يتضاف بعدين.</p></details>
<details><summary>بياناتي فين؟</summary><p>في النسخة التجريبية بتفضل على جهازك إنت. مبنبعتهاش لأي حد.</p></details></section>
<footer>© 2026 خدامك واتساب. مشروع من نقش للحلول المتكاملة.</footer></div>`}

/* ---------- Auth ---------- */
function signup(){A.innerHTML=`<div class="wrap"><nav class="nav"><a class="logo" href="#/"><i>خ</i> خدامك واتساب</a></nav>
<form class="auth" id="f"><h2>سجّل وجرّب ببلاش</h2><p class="note">24 ساعة مجانًا. من غير كارت.</p>
<label>الاسم</label><input name="name" required>
<label>الإيميل</label><input name="email" type="email" required>
<label>كلمة السر (8 حروف على الأقل)</label><input name="password" type="password" minlength="8" required>
<label>رقم الواتساب</label><input name="phone" inputmode="tel" placeholder="01XXXXXXXXX" required>
<label>المحافظة</label><select name="city"><option>القاهرة</option><option>الإسكندرية</option><option>الجيزة</option><option>الدقهلية</option><option>الشرقية</option><option>أخرى</option></select>
<label style="display:flex;gap:8px;align-items:center;font-weight:400"><input type="checkbox" name="age" required style="width:auto"> عمري 18 سنة أو أكتر</label>
<div class="err" id="e"></div><button class="btn" style="width:100%;margin-top:8px">ابدأ التجربة</button>
<p class="note">عندك حساب؟ <a href="#/login">ادخل</a></p></form></div>`;
$('#f').onsubmit=async e=>{e.preventDefault();const d=Object.fromEntries(new FormData(e.target));
if(!/^01[0125]\d{8}$/.test(d.phone.replace(/\s/g,''))){$('#e').textContent='رقم الموبايل لازم يكون مصري صح (11 رقم).';return}
const ph=d.phone.replace(/\s/g,'');
if(sb){const btn=$('#f button');btn.disabled=true;$('#e').textContent='';
const {data,error}=await sb.auth.signUp({email:d.email,password:d.password});
if(error||!data.session){$('#e').textContent=error?(/registered|exists/i.test(error.message)?'الإيميل ده مسجل قبل كده. ادخل.':'مشكلة في التسجيل: '+error.message):'لازم تأكد الإيميل الأول. شوف بريدك.';btn.disabled=false;return}
const {error:e2}=await sb.from('profiles').insert({id:data.user.id,name:d.name,phone:ph,city:d.city});
if(e2){$('#e').textContent='مشكلة في حفظ البيانات: '+e2.message;btn.disabled=false;return}
await loadAll();go('#/onboard');return}
S.user={name:d.name,email:d.email,phone:ph,city:d.city,trialStart:Date.now()};save();go('#/onboard')}}
function login(){A.innerHTML=`<div class="wrap"><nav class="nav"><a class="logo" href="#/"><i>خ</i> خدامك واتساب</a></nav>
<form class="auth" id="f"><h2>دخول</h2><label>الإيميل</label><input name="email" type="email" required>
${sb?'<label>كلمة السر</label><input name="password" type="password" required>':''}
<div class="err" id="e"></div><button class="btn" style="width:100%">ادخل</button>
<p class="note">${sb?'':'في النسخة التجريبية الحساب محفوظ على الجهاز ده. '}<a href="#/signup">حساب جديد</a></p></form></div>`;
$('#f').onsubmit=async e=>{e.preventDefault();const fd=new FormData(e.target);const m=fd.get('email');
if(sb){const {error}=await sb.auth.signInWithPassword({email:m,password:fd.get('password')});if(error){$('#e').textContent='الإيميل أو كلمة السر غلط.';return}await loadAll();go(S.biz?'#/app':'#/onboard');return}
if(S.user&&S.user.email===m){go('#/app')}else $('#e').textContent='مفيش حساب بالإيميل ده على الجهاز ده. سجّل الأول.'}}

/* ---------- Onboarding ---------- */
function onboard(){if(!S.user)return go('#/signup');const b=S.biz||{};
A.innerHTML=`<div class="wrap"><nav class="nav"><a class="logo" href="#/"><i>خ</i> خدامك واتساب</a></nav>
<form class="auth" id="f" style="max-width:560px"><h2>عرّف خدامك بنشاطك</h2><p class="note">دقيقتين هنا، وكل حاجة بعدها هتشبهك.</p>
<label>اسم النشاط</label><input name="name" value="${esc(b.name)}" required>
<label>بتشتغل في إيه؟</label><select name="kind">${['مطعم / كافيه','محل ملابس','صالون / تجميل','عيادة / خدمات طبية','محل ورد / هدايا','خدمات صيانة وتوصيل','دروس / تعليم','عقارات','أخرى'].map(k=>`<option ${b.kind===k?'selected':''}>${k}</option>`).join('')}</select>
<label>بتبيع إيه بالظبط؟</label><textarea name="what" required placeholder="مثال: بوكيهات ورد وهدايا للمناسبات">${esc(b.what)}</textarea>
<label>العميل المثالي</label><input name="who" value="${esc(b.who)}" placeholder="مثال: بنات وشباب من 20 لـ 40 في إسكندرية">
<label>العروض والأسعار</label><textarea name="offer" placeholder="مثال: البوكيه من 250 جنيه، التوصيل ببلاش فوق 300">${esc(b.offer)}</textarea>
<label>رقم واتساب النشاط (للعملاء)</label><input name="wa" value="${esc(b.wa||S.user.phone)}">
<label>أسلوب الكلام</label><select name="tone">${['ودود ومرح','محترف ورسمي','فخم وهادي'].map(k=>`<option ${b.tone===k?'selected':''}>${k}</option>`).join('')}</select>
<button class="btn" style="width:100%;margin-top:14px">خلصنا، يلا نبدأ</button></form></div>`;
$('#f').onsubmit=async e=>{e.preventDefault();S.biz=Object.fromEntries(new FormData(e.target));
if(sb){const {data:{session}}=await sb.auth.getSession();const {error}=await sb.from('businesses').upsert({user_id:session.user.id,...S.biz,updated_at:new Date().toISOString()});if(error){alert('مشكلة في الحفظ: '+error.message);return}}
save();go('#/app')}}

/* ---------- Generators (template mode; swap with AI_ENDPOINT) ---------- */
const cta=b=>`للطلب أو الاستفسار واتساب ${b.wa}`;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const GEN={
post(b,u){const hook=pick([`${b.name}... ${b.what.split('\n')[0]} 👌`,`كل يوم جديد مع ${b.name} 🌟`,`سؤال: آخر مرة جربت ${b.what.split('\n')[0]}؟`]);
const tail=b.offer?`\n${b.offer}`:'';const extra=u?`\n${u}`:'';
const t=b.tone==='محترف ورسمي'?'نلتزم بالجودة وحسن الخدمة.':b.tone==='فخم وهادي'?'تجربة تستحق الاهتمام.':'وعلى طول معاك بإيدينا 😉';
return `${hook}${extra}${tail}\n${t}\n${cta(b)}\n#${b.kind.split(' ')[0].replace(/\W/g,'')} #${S.user.city.replace(/\s/g,'_')}`},
ad(b,u){return `🔥 عرض من ${b.name}\n${b.what.split('\n')[0]}\n${b.offer||'اسأل عن عرض الأسبوع'}\n${u?u+'\n':''}العرض لفترة محدودة، متفوتش الفرصة.\n👈 ${cta(b)}`},
reply(b,u){const msg=u||'عايز أعرف الأسعار';return `أهلًا بحضرتك 🌷 شكرًا إنك تواصلت مع ${b.name}.\n${b.offer?'بالنسبة للأسعار والعروض: '+b.offer+'\n':''}تحب نكمل على واتساب ${b.wa} ونحدد المطلوب؟\n(ده رد على: «${msg.slice(0,60)}»)`},
plan(b){const d=['السبت: بوست تعريفي عن '+b.what.split('\n')[0],'الأحد: صورة قبل وبعد أو من وراء الكواليس','الاتنين: عرض الأسبوع ('+(b.offer||'حدد عرض')+')','التلات: رأي عميل أو تقييم','الأربع: نصيحة مفيدة لعملائك','الخميس: بوست تفاعلي (سؤال أو تصويت)','الجمعة: تذكير بالعرض وآخر ميعاد للطلب'];return 'خطة أسبوع '+b.name+':\n'+d.map(x=>'• '+x).join('\n')},
report(b){const ap=S.items.filter(i=>i.status==='approved').length,dr=S.items.filter(i=>i.status==='draft').length,ca=S.items.filter(i=>i.status==='canceled').length;
return `تقرير الأسبوع لـ ${b.name}:\n• اتوافق على ${ap} حاجة\n• مسودات مستنية قرارك: ${dr}\n• اتلغى: ${ca}\nالأسبوع الجاي: ${ap<3?'انشر 3 بوستات على الأقل':'كمّل على نفس الإيقاع وجرّب عرض جديد'}.`}};
const KIND={post:'بوست',ad:'إعلان',reply:'رد على عميل',plan:'خطة أسبوع',report:'تقرير'};
async function generate(kind,u){if(sb){const {data:{session}}=await sb.auth.getSession();
const r=await fetch(CONFIG.SUPABASE_URL+'/functions/v1/ai',{method:'POST',headers:{'content-type':'application/json',authorization:'Bearer '+session.access_token,apikey:CONFIG.SUPABASE_KEY},body:JSON.stringify({kind,input:u})});
const j=await r.json().catch(()=>({}));if(r.status===402)return{over:true,text:j.text};if(!r.ok)throw new Error(j.error||'خطأ');return j}
if(CONFIG.AI_ENDPOINT){try{const r=await fetch(CONFIG.AI_ENDPOINT,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({kind,input:u,business:S.biz,user:{city:S.user.city}})});const j=await r.json();if(j.text)return j.text}catch(e){}}
return {text:GEN[kind](S.biz,u)}}

/* ---------- App shell ---------- */
function trialInfo(){const left=Math.max(0,Math.ceil((S.user.trialStart+CONFIG.TRIAL_DAYS*864e5-Date.now())/36e5));return{hours:left,msgs:Math.max(0,CONFIG.TRIAL_MESSAGES-S.used),over:S.plan==='paid'?false:(left<=0||S.used>=CONFIG.TRIAL_MESSAGES)}}
function shell(active,html){const t=trialInfo();const L=[['app','المحادثة'],['tasks','المهام والموافقات'],['library','المكتبة'],['report','التقرير'],['biz','نشاطي'],['wa','القنوات'],['plans','الباقات']];
A.innerHTML=`<div class="shell"><aside class="side"><a class="logo" href="#/"><i>خ</i> خدامك</a>${L.map(([k,n])=>`<a href="#/${k}" class="${k===active?'on':''}">${n}</a>`).join('')}
<div class="trial">تجربة مجانية<br><b>${t.hours} ساعة</b> و <b>${t.msgs} طلب</b> متبقيين</div></aside><main class="main">${html}</main></div>`}
function guard(){if(!S.user){go('#/signup');return false}if(!S.biz){go('#/onboard');return false}return true}

function pageChat(){if(!guard())return;
if(!S.chat.length)S.chat.push({r:'b',t:`أهلًا يا ${S.user.name.split(' ')[0]} 👋 أنا خدامك. اطلب مني بوست أو إعلان أو رد على عميل أو خطة أسبوع، وأنا أجهزلك مسودة تراجعها.`});
shell('app',`<h1>المحادثة</h1><p class="note">قول اللي عايزه بكلامك، أو اضغط على اختيار.</p>
<div class="chat"><div class="msgs" id="ms"></div>
<div class="chips">${Object.entries({post:'اكتبلي بوست',ad:'اعملّي إعلان',reply:'رد على عميل',plan:'خطة أسبوع',report:'تقرير الأسبوع'}).map(([k,n])=>`<button class="chip" data-k="${k}">${n}</button>`).join('')}</div>
<form class="send" id="sf"><input id="in" placeholder="اكتب طلبك... مثال: بوست عن عرض الجمعة" autocomplete="off"><button class="btn">ابعت</button></form></div>`);
const ms=$('#ms');
const draw=()=>{ms.innerHTML=S.chat.map((m,i)=>`<div class="m ${m.r==='u'?'u':'b'}">${esc(m.t)}${m.item!=null&&S.items[m.item]?itemCtl(m.item):''}</div>`).join('');ms.scrollTop=ms.scrollHeight;
ms.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act(+b.dataset.i,b.dataset.a,draw))};
draw();
const ask=async(kind,u)=>{if(trialInfo().over){S.chat.push({r:'b',t:'التجربة المجانية خلصت. الباقة الشهرية 350 جنيه: حوّل على إنستاباي لرقم 01274316731 وابعت صورة التحويل على واتساب لنفس الرقم، وبنفعّل حسابك يدويًا (غالبًا في نفس اليوم).'});save();return draw()}
if(u)S.chat.push({r:'u',t:u});else S.chat.push({r:'u',t:KIND[kind]});
S.chat.push({r:'b',t:'ثواني بكتبلك...'});draw();let g;
try{g=await generate(kind,u)}catch(err){S.chat.pop();S.chat.push({r:'b',t:'حصلت مشكلة وأنا بكتب. جرّب تاني كمان شوية.'});save();return draw()}
S.chat.pop();if(g.over){S.chat.push({r:'b',t:g.text});save();return draw()}
S.used++;const txt=g.text;
if(kind==='report'||kind==='plan'){S.chat.push({r:'b',t:txt})}
else{S.items.push({id:g.item_id,kind,text:txt,status:'draft',at:Date.now()});S.chat.push({r:'b',t:'دي المسودة. تحب أنشرها (أحفظها)؟',item:S.items.length-1})}
save();draw()};
document.querySelectorAll('.chip').forEach(c=>c.onclick=()=>ask(c.dataset.k,''));
$('#sf').onsubmit=e=>{e.preventDefault();const v=$('#in').value.trim();if(!v)return;$('#in').value='';
const kind=/إعلان|اعلان/.test(v)?'ad':/رد|عميل|رسالة|رسالة/.test(v)&&!/بوست/.test(v)?'reply':/خطة|خطه/.test(v)?'plan':/تقرير/.test(v)?'report':'post';ask(kind,v)}}
function itemCtl(i){const it=S.items[i];if(it.status!=='draft')return `<div><span class="tag ${it.status==='approved'?'ok':''}">${it.status==='approved'?'اتوافق عليه':'اتلغى'}</span></div>`;
return `<div class="draft"><b>${KIND[it.kind]}</b><textarea id="t${i}">${esc(it.text)}</textarea><div class="row"><button type="button" class="btn sm" data-a="ok" data-i="${i}">✅ موافق</button><button type="button" class="btn sm alt" data-a="edit" data-i="${i}">✏️ احفظ التعديل</button><button type="button" class="btn sm red" data-a="no" data-i="${i}">❌ لغي</button></div></div>`}
async function persist(it){if(sb&&it.id)await sb.from('items').update({text:it.text,status:it.status}).eq('id',it.id)}
function act(i,a,done){const it=S.items[i];const ta=document.getElementById('t'+i);if(ta)it.text=ta.value;
if(a==='ok'){it.status='approved';S.chat.push({r:'b',t:'تمام ✅ اتحفظت في المكتبة. انسخها وانشرها على صفحتك.'})}
if(a==='no'){it.status='canceled';S.chat.push({r:'b',t:'اتلغت. تحب أجهزلك نسخة تانية؟'})}
if(a==='edit'){S.chat.push({r:'b',t:'اتحفظ التعديل. اضغط موافق لما تخلص.'})}
save();persist(it);done()}
function pageTasks(){if(!guard())return;const d=S.items.map((x,i)=>[x,i]).filter(([x])=>x.status==='draft');
shell('tasks',`<h1>المهام والموافقات</h1><p class="note">المسودات اللي مستنية قرارك.</p>${d.length?d.map(([x,i])=>`<div class="item"><span class="tag">${KIND[x.kind]}</span><textarea id="t${i}" style="margin-top:8px">${esc(x.text)}</textarea><div class="row" style="margin-top:8px"><button class="btn sm" data-a="ok" data-i="${i}">✅ موافق</button><button class="btn sm red" data-a="no" data-i="${i}">❌ لغي</button></div></div>`).join(''):'<div class="item">مفيش حاجة مستنية. اطلب حاجة من <a href="#/app">المحادثة</a>.</div>'}`);
document.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>act(+b.dataset.i,b.dataset.a,pageTasks))}
function pageLib(){if(!guard())return;const d=S.items.filter(x=>x.status==='approved').reverse();
shell('library',`<h1>المكتبة</h1><p class="note">كل اللي وافقت عليه. انسخه وانشره.</p>${d.length?d.map(x=>`<div class="item"><span class="tag ok">${KIND[x.kind]}</span> <small>${new Date(x.at).toLocaleDateString('ar-EG')}</small><p style="white-space:pre-wrap;margin:8px 0">${esc(x.text)}</p><button class="btn sm alt" data-c="${esc(x.text).replace(/"/g,'&quot;')}">نسخ</button></div>`).join(''):'<div class="item">لسه مفيش حاجة موافق عليها.</div>'}`);
document.querySelectorAll('[data-c]').forEach(b=>b.onclick=()=>{const t=b.getAttribute('data-c');const tx=document.createElement('textarea');tx.value=new DOMParser().parseFromString(t,'text/html').body.textContent;document.body.appendChild(tx);tx.select();document.execCommand('copy');tx.remove();b.textContent='اتنسخ ✓'})}
function pageReport(){if(!guard())return;const ap=S.items.filter(i=>i.status==='approved').length,dr=S.items.filter(i=>i.status==='draft').length,ca=S.items.filter(i=>i.status==='canceled').length;
shell('report',`<h1>تقرير الأسبوع</h1><div class="kpis"><div class="kpi"><b>${ap}</b>موافق عليه</div><div class="kpi"><b>${dr}</b>مستني قرارك</div><div class="kpi"><b>${ca}</b>اتلغى</div><div class="kpi"><b>${S.used}</b>طلبات اتستخدمت</div></div><div class="item" style="white-space:pre-wrap">${esc(GEN.report(S.biz))}</div>`)}
function pageBiz(){if(!guard())return;const b=S.biz;shell('biz',`<h1>نشاطي</h1><div class="item"><b>${esc(b.name)}</b> <span class="tag">${esc(b.kind)}</span><p>${esc(b.what)}</p><p><small>العميل: ${esc(b.who||'-')} | الأسلوب: ${esc(b.tone)}</small></p><p><small>العروض: ${esc(b.offer||'-')}</small></p><a class="btn sm" href="#/onboard">تعديل</a></div>
<button class="btn sm red" id="rs">خروج ومسح بيانات الجهاز</button>`);$('#rs').onclick=async()=>{if(confirm('متأكد؟')){if(sb)await sb.auth.signOut();localStorage.removeItem('kw');S={items:[],chat:[],used:0};go('#/')}}}
const tgCard=()=>CONFIG.TG_BOT?`<div class="item"><b>تيليجرام</b><p>${S.tgLinked?'حسابك مربوط ✅. ابعت لخدامك على تيليجرام نفس الطلبات، وهيرد عليك بمسودة وأزرار موافقة.':'اضغط الزر وبعدين Start، وهيتربط حسابك تلقائي. أو ابعت للبوت: ربط '+esc(S.linkCode)}</p><a class="btn" target="_blank" rel="noopener" href="https://t.me/${esc(CONFIG.TG_BOT)}${S.tgLinked?'':'?start='+esc(S.linkCode)}">افتح تيليجرام</a></div>`:'';
const chCards=()=>{let h=CONFIG.TG_BOT?'':'';const L=(t,msg,url,btn)=>`<div class="item"><b>${t}</b><p>${S.chLinked&&S.chLinked[t]?'حسابك مربوط ✅. ابعت لخدامك نفس الطلبات، وهيرد عليك بمسودة وأزرار موافقة.':msg}</p><a class="btn" target="_blank" rel="noopener" href="${url}">${btn}</a></div>`;
if(CONFIG.MSG_PAGE)h+=L('ماسنجر','افتح المحادثة وابعت: <b style="direction:ltr;display:inline-block">ربط '+esc(S.linkCode)+'</b>','https://m.me/'+esc(CONFIG.MSG_PAGE),'افتح ماسنجر');
if(CONFIG.IG_USER)h+=L('إنستجرام','افتح المحادثة وابعت: <b style="direction:ltr;display:inline-block">ربط '+esc(S.linkCode)+'</b>','https://ig.me/m/'+esc(CONFIG.IG_USER),'افتح إنستجرام');return h};
function pageWA(){if(!guard())return;if(sb&&CONFIG.WA_NUMBER)return shell('wa',`<h1>القنوات</h1><p class="note">نفس المساعد على واتساب وماسنجر وإنستجرام. اربط اللي يناسبك.</p><div class="item"><b>واتساب</b><p>${S.linked?'رقمك مربوط ✅. ابعت لخدامك على واتساب نفس الطلبات، وهيرد عليك بمسودة وأزرار موافقة.':'اربط رقمك: ابعت الرسالة دي على رقم خدامك على واتساب:'}</p>${S.linked?'':`<p><b style="font-size:24px;direction:ltr;display:inline-block">ربط ${esc(S.linkCode)}</b></p>`}<a class="btn" target="_blank" rel="noopener" href="https://wa.me/${esc(CONFIG.WA_NUMBER)}${S.linked?'':'?text='+encodeURIComponent('ربط '+S.linkCode)}">افتح واتساب</a><p class="note">الرد بيكون في خلال 24 ساعة من آخر رسالة منك (بدون أي تكلفة).</p></div>${tgCard()}${chCards()}`);shell('wa',`<h1>واتساب</h1><div class="item"><p>ربط الرقم الرسمي (WhatsApp Business) بيتفعل في النسخة الجاية: بتبعت لخدامك على واتساب ويرد عليك بنفس المسودات والموافقات.</p><p><span class="tag">قريبًا</span></p><p class="note">لحد ما يتفعل، استخدم المحادثة هنا وانسخ النتيجة.</p></div>`)}
function pagePlans(){if(!guard())return;const t=trialInfo();const paid=S.plan==='paid';shell('plans',`<h1>الباقات</h1>${paid?'<div class="item"><b>الباقة الشهرية</b> <span class="tag ok">مفعّلة ✅</span><p>حسابك مفعّل. استمتع بخدامك.</p></div>':`<div class="item"><b>تجربة مجانية</b><p>متبقي ${t.hours} ساعة و ${t.msgs} طلب.</p></div>`}<div class="item"><b>الباقة الشهرية: 350 جنيه في الشهر</b><ol style="line-height:2"><li>حوّل 350 جنيه على إنستاباي. اضغط الزرار، أو امسح الـQR، أو حوّل على العنوان أو الرقم <b style="direction:ltr;display:inline-block">01274316731</b>.</li><li>ابعت صورة التحويل على واتساب لنفس الرقم، ومعاها الإيميل اللي سجلت بيه.</li><li>بنفعّل حسابك.</li></ol><div class="pay"><a class="btn" target="_blank" rel="noopener" href="https://ipn.eg/S/mahmoudazmy2050/instapay/94jp4j">ادفع 350 جنيه على إنستاباي</a><div class="handle"><span>أو حوّل على العنوان:</span><input readonly dir="ltr" id="ipa" value="mahmoudazmy2050@instapay" onclick="this.select()"><button class="btn alt sm" type="button" onclick="var i=document.getElementById('ipa');i.select();(navigator.clipboard?navigator.clipboard.writeText(i.value):Promise.reject()).catch(function(){document.execCommand('copy')});this.textContent='اتنسخ ✅'">انسخ</button></div><img class="qr" src="qr.jpg" width="486" height="510" alt="QR إنستاباي لتحويل 350 جنيه إلى mahmoudazmy2050@instapay"><p class="note">افتح تطبيق إنستاباي وامسح الكود.</p></div><p class="note">التفعيل يدوي، وغالبًا بيتم في نفس اليوم. مفيش أي خصم تلقائي ولا بيانات كارت على الموقع.</p><a class="btn" target="_blank" rel="noopener" href="https://wa.me/201274316731?text=${encodeURIComponent('عملت تحويل إنستاباي للباقة الشهرية. الإيميل: '+(S.user.email||''))}">ابعت صورة التحويل على واتساب</a></div>`)}

const R={'/':landing,'/signup':signup,'/login':login,'/onboard':onboard,'/app':pageChat,'/tasks':pageTasks,'/library':pageLib,'/report':pageReport,'/biz':pageBiz,'/wa':pageWA,'/plans':pagePlans};
function render(){const r=route();if(r==='how'){return}(R[r]||landing)();window.scrollTo(0,0)}
addEventListener('hashchange',render);(async()=>{await loadAll();render()})();
