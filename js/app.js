"use strict";
/* 学习网站：GitHub Pages + Supabase（未配置时降级 localStorage 本地模式） */
const $ = (s, el=document) => el.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const LETTERS = "ABCDEFGHI";
const TYPE_NAME = {single:"单项选择", judge:"判断题", fill:"填空题"};

const configured = window.SUPABASE_URL && !window.SUPABASE_URL.includes("YOUR_")
  && window.SUPABASE_ANON_KEY && !window.SUPABASE_ANON_KEY.includes("YOUR_");
const sb = (configured && window.supabase) ? window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY) : null;

let user = null;            // {id,email}
let view = "home";
let data = freshData();     // 学习记录
let saveTimer = null;

function freshData(){ return {academic:{},attempts:[], exams:[], wrongIds:[], favorites:[], imported:[], settings:{}, passageResults:{}, errorTags:{}, vocab:[], highlights:{}}; }
function allQuestions(){ return [...(window.QUESTION_BANK||[]), ...data.imported]; }
function subjects(){
  const base = [...(window.SUBJECTS||[])];
  for (const q of data.imported) if (!base.find(s=>s.id===q.subject))
    base.push({id:q.subject, name:q.subjectName||q.subject, desc:"导入的题库", icon:"📦"});
  return base;
}
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.hidden=false; clearTimeout(t._h); t._h=setTimeout(()=>t.hidden=true,2600); }

/* ---------- 存储层 ---------- */
function localKey(){ return "xuexi-data-" + (user ? user.email : "guest"); }
// Keep old JSON fields, including unknown fields from newer clients.
// A failed read must never be followed by an empty upsert.
let owner=null, revision=null, writable=false, pending=false, writes=Promise.resolve()
async function loadData(){
  owner=user?.id||null; writable=false; pending=false; revision=null
  data=freshData()
  try {
    if(sb && user){
      const {data:row,error}=await sb.from("user_data").select("data,updated_at").eq("user_id",owner).maybeSingle()
      if(error) throw error
      if(row){revision=row.updated_at; Object.assign(data,row.data)}
    } else Object.assign(data,JSON.parse(localStorage.getItem(localKey())||'{}'))
    writable=true
  } catch { saveWarning('读取失败，已禁止写入。请刷新重试。') }
  applyTheme(); updateBadges()
}
function saveWarning(msg){
  let el=document.getElementById('saveWarning')
  if(!el){ el=document.createElement('aside');el.id='saveWarning';el.className='note';document.querySelector('header').after(el) }
  el.textContent=msg
}
function flush(){
  clearTimeout(saveTimer)
  if(!pending||!writable||owner!==(user?.id||null))return writes
  pending=false
  const payload=JSON.stringify(data),id=owner,key=localKey()
  if(!sb||!user){
    try{localStorage.setItem(key,payload)}catch{saveWarning('本机空间不足，请导出备份。')}
    return writes
  }
  writes=writes.then(async()=>{
    if(!writable||owner!==id)return
    const row={data:JSON.parse(payload),updated_at:new Date(Math.max(Date.now(), Date.parse(revision||'1970-01-01')+1)).toISOString()}
    const table=sb.from('user_data')
    const req=revision?table.update(row).eq('user_id',id).eq('updated_at',revision):table.insert({...row,user_id:id})
    const result=await req.select('updated_at').single()
    if(result.error||!result.data)throw Error()
    revision=result.data.updated_at
  }).catch(()=>{writable=false; saveWarning('同步失败或其他设备已更新。已停止写入以保护云端数据，请先在题库页导出备份再刷新。')})
  return writes
}
function saveData(){
  pending=true; clearTimeout(saveTimer); saveTimer=setTimeout(flush,400)
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush()})
window.addEventListener('pagehide',flush)
function recordAttempt(q, correct){
  data.attempts.push({qid:q.id, subject:q.subject, correct, ts:Date.now()});
  // Keep existing attempt history intact, including older non-IELTS records.
  const i = data.wrongIds.indexOf(q.id);
  if (!correct && i < 0) data.wrongIds.push(q.id);
  if (correct && i >= 0 && practice.fromWrong) { /* 错题重练答对后保留，由用户手动移出 */ }
  updateBadges(); saveData();
}
function updateBadges(){
  const b = $("#wrongBadge");
  b.hidden = !data.wrongIds.length; b.textContent = data.wrongIds.length;
}

/* ---------- 主题 ---------- */
function applyTheme(){
  const dark = data.settings.theme === "dark" ||
    (!data.settings.theme && matchMedia("(prefers-color-scheme: dark)").matches);
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  $("#themeBtn").textContent = dark ? "☀️" : "🌙";
}
$("#themeBtn").onclick = () => {
  data.settings.theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(); saveData();
};

/* ---------- 认证 ---------- */
let changes=Promise.resolve()
function changeAccount(next){
  changes=changes.then(async()=>{
    if(writable && owner===(next?.id||null))return
    await flush()
    privateReading.leave();leaveAcademic();selInfo=null
    clearInterval(exam.timer); clearInterval(rd.timer)
    Object.assign(exam,{phase:'setup',answers:{},list:[],result:null})
    Object.assign(rd,{phase:'list',answers:{},result:null,pid:null,mock:null,subset:null})
    practice.list=[]; practice.judged=null; practice.subject='javaweb';practice.type='all'
    $('#saveWarning')?.remove()
    view='home';user=next;$('#app').textContent='正在加载…'
    panel="概览";
    await loadData();render()
  })
  return changes
}
async function initAuth(){
  $("#modeBadge").textContent=sb?"云端模式":"本地模式"
  if(sb){
    sb.auth.onAuthStateChange((event,session)=>{
      // Never await a database request inside the Supabase auth lock.
      setTimeout(()=>changeAccount(session?{id:session.user.id,email:session.user.email}:null),0)
    })
  }else{
    let session=null
    try{session=JSON.parse(localStorage.getItem("xuexi-local-session"))}catch{}
    await changeAccount(session)
  }
}
function localUsers(){ try{ return JSON.parse(localStorage.getItem("xuexi-local-users")||"{}"); }catch(e){ return {}; } }
function hashPw(s){ let h=0; for (const c of s) h=(h*31 + c.charCodeAt(0))|0; return "h"+h; }

async function doAuth(mode, email, password){
  if (!email || !password) return toast("请填写邮箱和密码");
  if (sb){
    const fn = mode==="up" ? sb.auth.signUp({email,password}) : sb.auth.signInWithPassword({email,password});
    const {data:res, error} = await fn;
    if (error) return toast(error.message);
    if (mode==="up" && !res.session) toast("注册成功，请到邮箱点确认链接后再登录（或在 Supabase 关闭邮箱确认）");
    else toast(mode==="up" ? "注册并登录成功" : "登录成功");
  } else {
    const users = localUsers();
    if (mode==="up"){
      if (users[email]) return toast("该邮箱已注册，请直接登录");
      users[email] = hashPw(password);
      localStorage.setItem("xuexi-local-users", JSON.stringify(users));
    } else if (users[email] !== hashPw(password)) return toast("邮箱或密码不对（本地模式账号只存在这台设备）");
    const local = {id:"local-"+email, email};
    localStorage.setItem("xuexi-local-session", JSON.stringify(local));
    await changeAccount(local); toast("登录成功（本地模式）");
  }
}
async function doLogout(){
  await flush(); if (sb) await sb.auth.signOut();
  else { localStorage.removeItem("xuexi-local-session"); await changeAccount(null); }
}

/* ---------- 通用渲染 ---------- */
function setView(v){
  if(!user&&!['auth','home'].includes(v)) v='auth'
  if(!allowLeave(v))return
  if(view==="privateReading")privateReading.leave()
  leaveAcademic()
  view=v; render(); window.scrollTo(0,0); }
document.querySelectorAll("#tabbar button").forEach(b => b.onclick = () => {
  if (!user && b.dataset.view !== "home"){ toast("请先登录"); setView("auth"); return; }
  setView(b.dataset.view);
});
function render(){
  $("#app").classList.toggle("private-library",view==="privateReading")
  $("#app").classList.toggle("wide",view==="reading"&&rd.phase!=="list")
  $("#app").classList.toggle("academic",view==="academic")
  document.querySelectorAll("#tabbar button").forEach(b=>b.classList.toggle("active", b.dataset.view===(["reading","privateReading"].includes(view)?"academic":view)));
  $("#userArea").innerHTML = user
    ? `<span class="muted" style="font-size:13px">${esc(user.email)}</span> <button class="btn small" id="logoutBtn">退出</button>`
    : `<button class="btn small primary" id="loginBtn">登录 / 注册</button>`;
  const lb=$("#loginBtn"); if (lb) lb.onclick=()=>setView("auth");
  const lo=$("#logoutBtn"); if (lo) lo.onclick=doLogout;
  ({home:renderHome, academic:renderAcademic,privateReading:privateReading.enter, auth:renderAuth, practice:renderPractice, exam:renderExam,
    wrong:renderWrong, bank:renderBank, reading:renderReading}[view] || renderHome)();
}
function stats(){
  const a=data.attempts, right=a.filter(x=>x.correct).length;
  const today=new Date().toDateString();
  return {total:a.length, right, rate:a.length?Math.round(right/a.length*100):0,
    today:a.filter(x=>new Date(x.ts).toDateString()===today).length,
    wrong:data.wrongIds.length, exams:data.exams.length};
}

function renderHome(){
  const s=stats();
  $("#app").innerHTML = `
    <section class="uk-hero"><small>UK MASTERS　 /　 2028</small><h2>IELTS Academic</h2>
    <p>听、说、读、写 · 从 6.5 到 7.5</p>
    <div class="row"><button class="btn" id="homeReading">进入雅思学习中心 →</button>
    ${user?`<button class="btn" onclick="setView('privateReading')">ZYZ 私人阅读</button>`:""}</div></section>
    ${!sb?`<div class="note">⚠️ 还没配置 Supabase，正在用本地模式。部署者把 js/config.js 里的占位符换成自己项目的值后，即可多设备同步。</div>`:""}
    ${user?`<div class="card" style="display:grid;grid-template-columns:repeat(4,1fr);gap:8px;text-align:center;padding:16px 8px">
      <div><b style="font-size:24px;display:block">${s.today}</b><span class="muted">今日已答</span></div>
      <div><b style="font-size:24px;display:block">${s.rate}%</b><span class="muted">正确率 ${s.right}/${s.total}</span></div>
      <div><b style="font-size:24px;display:block">${s.wrong}</b><span class="muted">待复习错题</span></div>
      <div><b style="font-size:24px;display:block">${s.exams}</b><span class="muted">完成考试</span></div>
    </div>`:`<div class="card"><h2>先登录，再开始刷题</h2><p class="muted">注册一个账号，你的错题、成绩和导入的题库都会按账号保存，换 iPad、电脑登录同一账号接着刷。</p>
      <button class="btn primary" onclick="setView('auth')">登录 / 注册</button></div>`}
    <h2 style="margin-top:22px">学科练习</h2>
    <div class="grid">${subjects().map(sub=>{
      const n=allQuestions().filter(q=>q.subject===sub.id).length;
      return `<button class="card subject-card" data-sub="${esc(sub.id)}">
        <div class="icon">${sub.icon||"📘"}</div><h3>${esc(sub.name)}</h3>
        <p class="muted">${esc(sub.desc||"")}</p><span class="tag">${n} 题</span></button>`;
    }).join("")}</div>
    ${data.exams.length?`<div class="card"><h2>最近考试</h2><table>
      <tr><th>时间</th><th>学科</th><th>得分</th><th>用时</th></tr>
      ${data.exams.slice(-5).reverse().map(e=>`<tr><td>${new Date(e.ts).toLocaleString()}</td>
        <td>${esc(subjectName(e.subject))}</td><td>${e.score}/${e.total}</td><td>${fmtTime(e.seconds)}</td></tr>`).join("")}
      </table></div>`:""}`;
  const hr=$("#homeReading"); if(hr) hr.onclick=()=>{ if(!user){toast("请先登录");setView("auth");return;} setView("academic"); };
  document.querySelectorAll("[data-sub]").forEach(b=>b.onclick=()=>{
    if(!user){ toast("请先登录"); setView("auth"); return; }
    practice.subject=b.dataset.sub; practice.reset(); setView("practice");
  });
}
function subjectName(id){ const s=subjects().find(x=>x.id===id); return s?s.name:id; }
function fmtTime(sec){ sec=Math.max(0,Math.round(sec)); return Math.floor(sec/60)+"分"+String(sec%60).padStart(2,"0")+"秒"; }

function renderAuth(){
  $("#app").innerHTML = `<div class="card auth-box">
    <h2>登录 / 注册</h2>
    <p class="muted">${sb?"账号由 Supabase Auth 管理，记录云端同步。":"本地模式：账号只保存在这台设备的浏览器里。"}</p>
    <label>邮箱</label><input id="authEmail" type="email" autocomplete="email" placeholder="you@example.com">
    <label>密码</label><input id="authPw" type="password" autocomplete="current-password" placeholder="至少 6 位">
    <div class="row" style="margin-top:16px">
      <button class="btn primary" id="doLogin">登录</button>
      <button class="btn" id="doSignup">注册新账号</button>
    </div></div>`;
  $("#doLogin").onclick=()=>doAuth("in", $("#authEmail").value.trim(), $("#authPw").value);
  $("#doSignup").onclick=()=>doAuth("up", $("#authEmail").value.trim(), $("#authPw").value);
  $("#authPw").onkeydown=e=>{ if(e.key==="Enter") $("#doLogin").click(); };
}

/* ---------- 练习：点选即判 ---------- */
const practice = {subject:"javaweb", type:"all", list:[], idx:0, judged:null, fromWrong:false,
  reset(){ this.list=filterQuestions(this.subject,this.type); this.idx=0; this.judged=null; this.fromWrong=false; }};
function filterQuestions(subject,type){
  return allQuestions().filter(q=>(subject==="all"||q.subject===subject)&&(type==="all"||q.type===type));
}
function shuffle(a){ a=[...a]; for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a; }

function questionCard(q, opts={}){
  const fav = data.favorites.includes(q.id);
  return `<div class="row" style="justify-content:space-between">
      <div><span class="tag">${esc(TYPE_NAME[q.type]||q.type)}</span>${(q.tags||[]).map(t=>`<span class="tag gray">${esc(t)}</span>`).join("")}</div>
      <button class="btn small" id="favBtn">${fav?"★ 已收藏":"☆ 收藏"}</button></div>
    ${q.note?`<div class="note">📌 ${esc(q.note)}</div>`:""}
    <div class="stem">${esc(q.stem)}</div>
    <div id="optArea"></div><div id="explainArea"></div>`;
}
function bindFav(q){
  const b=$("#favBtn"); if(!b) return;
  b.onclick=()=>{ const i=data.favorites.indexOf(q.id);
    i>=0?data.favorites.splice(i,1):data.favorites.push(q.id); saveData(); render(); };
}
function judgeFill(q, val){
  const norm=s=>String(s).trim().toLowerCase().replace(/\s+/g,"").replace(/（/g,"(").replace(/）/g,")");
  return [q.answer, ...(q.accept||[])].some(a=>norm(a)===norm(val));
}
function explainHtml(q, correct, your){
  return `<div class="explain ${correct?"ok":"bad"}">
    <b>${correct?"✅ 回答正确":"❌ 回答错误"}</b>
    ${correct?"":`<div>正确答案：<b>${esc(q.type==="fill"?q.answer:LETTERS[q.answer]+". "+q.options[q.answer])}</b>${your?`　你的答案：${esc(your)}`:""}</div>`}
    <div style="margin-top:6px">${esc(q.explanation||"")}</div></div>`;
}

function renderPractice(){
  if (!practice.list.length) practice.reset();
  const list=practice.list, q=list[practice.idx];
  const done=practice.judged!==null;
  $("#app").innerHTML = `
    <div class="filters">
      <select id="pSubject"><option value="all">全部学科</option>
        ${subjects().map(s=>`<option value="${esc(s.id)}" ${practice.subject===s.id?"selected":""}>${esc(s.name)}</option>`).join("")}</select>
      <select id="pType"><option value="all">全部题型</option>
        ${Object.entries(TYPE_NAME).map(([k,v])=>`<option value="${k}" ${practice.type===k?"selected":""}>${v}</option>`).join("")}</select>
      <button class="btn small" id="pShuffle">🔀 随机顺序</button>
    </div>
    ${practice.fromWrong?`<div class="note">正在重练错题本（共 ${list.length} 题）</div>`:""}
    ${!q?`<div class="card">这个筛选下没有题。</div>`:`
    <div class="card">
      <div class="row" style="justify-content:space-between"><span class="muted">第 ${practice.idx+1} / ${list.length} 题</span>
      <span class="muted">${esc(subjectName(q.subject))}</span></div>
      <div class="progress"><i style="width:${(practice.idx+(done?1:0))/list.length*100}%"></i></div>
      ${questionCard(q)}
      <div class="row" style="justify-content:space-between;margin-top:8px">
        <button class="btn" id="pPrev" ${practice.idx===0?"disabled":""}>‹ 上一题</button>
        <span class="row">
          ${done?`<button class="btn" id="pRedo">重做本题</button>`:""}
          <button class="btn primary" id="pNext">${practice.idx===list.length-1?"完成":"下一题 ›"}</button>
        </span>
      </div>
    </div>`}`;
  $("#pSubject").onchange=e=>{practice.subject=e.target.value;practice.reset();render();};
  $("#pType").onchange=e=>{practice.type=e.target.value;practice.reset();render();};
  $("#pShuffle").onclick=()=>{practice.list=shuffle(practice.list);practice.idx=0;practice.judged=null;render();};
  if (!q) return;
  bindFav(q);
  const area=$("#optArea");
  if (q.type==="fill"){
    area.innerHTML=`<div class="row"><input id="fillInput" placeholder="输入答案，回车判分" style="flex:1" ${done?"disabled":""}>
      <button class="btn primary" id="fillBtn" ${done?"disabled":""}>判分</button></div>`;
    const submit=()=>{ const v=$("#fillInput").value.trim(); if(!v) return toast("先填答案");
      practice.judged={correct:judgeFill(q,v), your:v}; recordAttempt(q,practice.judged.correct); render(); };
    $("#fillBtn").onclick=submit;
    $("#fillInput").onkeydown=e=>{ if(e.key==="Enter") submit(); };
    if (done){ $("#fillInput").value=practice.judged.your||"";
      $("#explainArea").innerHTML=explainHtml(q,practice.judged.correct,practice.judged.your); }
    else setTimeout(()=>$("#fillInput")?.focus(),50);
  } else {
    area.innerHTML=q.options.map((o,i)=>{
      let cls="",mark="";
      if (done){
        if (i===q.answer){cls="right";mark="✓";}
        else if (i===practice.judged.picked){cls="wrong";mark="✗";}
      }
      return `<button class="opt ${cls}" data-i="${i}" ${done?"disabled":""}>
        <span class="letter">${LETTERS[i]}</span><span>${esc(o)}</span>
        ${mark?`<span class="mark">${mark}</span>`:""}</button>`;
    }).join("");
    area.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{
      const picked=+b.dataset.i, correct=picked===q.answer;
      practice.judged={correct,picked}; recordAttempt(q,correct); render();
    });
    if (done) $("#explainArea").innerHTML=explainHtml(q,practice.judged.correct);
  }
  $("#pPrev").onclick=()=>{practice.idx--;practice.judged=null;render();};
  const redo=$("#pRedo"); if(redo) redo.onclick=()=>{practice.judged=null;render();};
  $("#pNext").onclick=()=>{
    if (practice.idx===list.length-1){ toast("这一轮刷完了 🎉"); setView("home"); }
    else { practice.idx++; practice.judged=null; render(); }
  };
}
document.addEventListener("keydown",e=>{
  if (view!=="practice" || practice.judged!==null) return;
  if (/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||"")) return;
  const q=practice.list[practice.idx]; if(!q||q.type==="fill") return;
  const i="1234".indexOf(e.key);
  if (i>=0 && i<q.options.length) document.querySelectorAll(".opt")[i]?.click();
});

/* ---------- 模拟考试 ---------- */
const exam = {phase:"setup", list:[], answers:{}, idx:0, deadline:0, timer:null, subject:"javaweb", startedAt:0};
function renderExam(){
  if (exam.phase==="setup"){
    $("#app").innerHTML=`<div class="card"><h2>模拟考试</h2>
      <label class="muted">学科</label>
      <select id="eSubject">${subjects().map(s=>`<option value="${esc(s.id)}">${esc(s.name)}（${allQuestions().filter(q=>q.subject===s.id).length} 题）</option>`).join("")}</select>
      <div class="grid" style="margin-top:12px">
        <div><label class="muted">题量</label><input id="eCount" type="number" value="54" min="1" max="200"></div>
        <div><label class="muted">限时（分钟，0=不限时）</label><input id="eMinutes" type="number" value="60" min="0" max="300"></div>
      </div>
      <p class="muted">随机抽题组卷，交卷后出成绩单和逐题解析。</p>
      <button class="btn primary" id="eStart">开始考试</button></div>`;
    $("#eStart").onclick=()=>{
      exam.subject=$("#eSubject").value;
      const pool=shuffle(filterQuestions(exam.subject,"all"));
      const count=Math.min(pool.length, Math.max(1,+$("#eCount").value||10));
      exam.list=pool.slice(0,count); exam.answers={}; exam.idx=0;
      const mins=+$("#eMinutes").value||0;
      exam.deadline=mins?Date.now()+mins*60000:0; exam.startedAt=Date.now();
      exam.phase="doing"; render(); startTimer();
    };
  } else if (exam.phase==="doing"){
    const q=exam.list[exam.idx], answered=Object.keys(exam.answers).length;
    $("#app").innerHTML=`<div class="card">
      <div class="row" style="justify-content:space-between">
        <span class="muted">第 ${exam.idx+1} / ${exam.list.length} 题 · 已答 ${answered}</span>
        ${exam.deadline?`<span class="timer" id="timer"></span>`:""}</div>
      <div class="progress"><i style="width:${answered/exam.list.length*100}%"></i></div>
      ${questionCard(q)}
      <div class="row" style="justify-content:space-between">
        <button class="btn" id="ePrev" ${exam.idx===0?"disabled":""}>‹ 上一题</button>
        <button class="btn" id="eNext" ${exam.idx===exam.list.length-1?"disabled":""}>下一题 ›</button>
        <button class="btn primary" id="eSubmit">交卷</button></div>
      <h3>答题卡</h3><div class="sheet">
        ${exam.list.map((_,i)=>`<button data-i="${i}" class="${exam.answers[i]!==undefined?"done":""} ${i===exam.idx?"cur":""}">${i+1}</button>`).join("")}
      </div></div>`;
    bindFav(q);
    const area=$("#optArea");
    if (q.type==="fill"){
      area.innerHTML=`<input id="eFill" placeholder="输入答案" value="${esc(exam.answers[exam.idx]||"")}">`;
      $("#eFill").oninput=e=>{ const v=e.target.value.trim();
        if(v) exam.answers[exam.idx]=v; else delete exam.answers[exam.idx]; };
    } else {
      area.innerHTML=q.options.map((o,i)=>`<button class="opt ${exam.answers[exam.idx]===i?"picked":""}" data-i="${i}">
        <span class="letter">${LETTERS[i]}</span><span>${esc(o)}</span></button>`).join("");
      area.querySelectorAll(".opt").forEach(b=>b.onclick=()=>{ exam.answers[exam.idx]=+b.dataset.i; render(); });
    }
    $("#ePrev").onclick=()=>{exam.idx--;render();};
    $("#eNext").onclick=()=>{exam.idx++;render();};
    document.querySelectorAll(".sheet button").forEach(b=>b.onclick=()=>{exam.idx=+b.dataset.i;render();});
    $("#eSubmit").onclick=()=>{
      const un=exam.list.length-Object.keys(exam.answers).length;
      if (un && !confirm(`还有 ${un} 题没答，确定交卷吗？`)) return;
      finishExam();
    };
    tickTimer();
  } else { // result
    const r=exam.result;
    $("#app").innerHTML=`<div class="card" style="text-align:center">
      <h2>成绩单</h2><div style="font-size:44px;font-weight:800">${r.score} / ${r.total}</div>
      <p class="muted">${esc(subjectName(exam.subject))} · 正确率 ${Math.round(r.score/r.total*100)}% · 用时 ${fmtTime(r.seconds)}</p>
      <div class="row" style="justify-content:center">
        <button class="btn primary" id="eAgain">再考一次</button>
        <button class="btn" id="eWrong">去错题本</button></div></div>
      ${exam.list.map((q,i)=>{
        const your=exam.answers[i], correct=isCorrect(q,your);
        return `<div class="card"><div class="muted">第 ${i+1} 题 · ${TYPE_NAME[q.type]}</div>
          <div class="stem">${esc(q.stem)}</div>
          ${explainHtml(q,correct, your===undefined?"（未答）":q.type==="fill"?your:LETTERS[your]+". "+q.options[your])}
        </div>`;}).join("")}`;
    $("#eAgain").onclick=()=>{exam.phase="setup";render();};
    $("#eWrong").onclick=()=>setView("wrong");
  }
}
function isCorrect(q, ans){
  if (ans===undefined) return false;
  return q.type==="fill" ? judgeFill(q,ans) : ans===q.answer;
}
function startTimer(){ clearInterval(exam.timer); exam.timer=setInterval(tickTimer,1000); }
function tickTimer(){
  const el=$("#timer"); if(!el||!exam.deadline) return;
  const left=Math.max(0,Math.round((exam.deadline-Date.now())/1000));
  el.textContent="⏱ "+Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
  el.classList.toggle("low", left<300);
  if (left<=0){ toast("时间到，自动交卷"); finishExam(); }
}
function finishExam(){
  clearInterval(exam.timer);
  let score=0;
  exam.list.forEach((q,i)=>{ const c=isCorrect(q,exam.answers[i]); if(c)score++; recordAttempt(q,c); });
  const seconds=(Date.now()-exam.startedAt)/1000;
  exam.result={score,total:exam.list.length,seconds};
  data.exams.push({subject:exam.subject,score,total:exam.list.length,seconds,ts:Date.now()});
  saveData(); exam.phase="result"; render(); window.scrollTo(0,0);
}

/* ---------- 错题本 ---------- */
function renderWrong(){
  if(!classicText && data.wrongIds.some(x=>String(x).startsWith('ac-'))){
    $("#app").textContent="正在查找错题…"
    bootBanks().then(()=>{if(view==="wrong")render()}).catch(()=>{if(view==="wrong")$("#app").textContent="题库加载失败，请重试"})
    return
  }
  const qs=data.wrongIds.map(id=>allQuestions().find(q=>q.id===id)||passageQuestion(id)||listeningQuestion(id)).filter(Boolean);
  $("#app").innerHTML=`<div class="card"><h2>错题本（${qs.length}）</h2>
    ${qs.length?`<div class="row"><button class="btn primary" id="wPractice">重练普通错题</button>
      <button class="btn" onclick="setView('academic')">听读错题专项</button><button class="btn" id="wClear">清空错题本</button></div>
      ${qs.map(q=>`<div style="border-top:1px solid var(--line);padding:12px 0">
        <span class="tag">${q.listen?"雅思听力":q.passageId?"雅思阅读":esc(subjectName(q.subject))}</span>${(data.errorTags||{})[q.id]?`<span class="tag">错因 ${esc((data.errorTags)[q.id])}</span>`:""}${(q.tags||[]).map(t=>`<span class="tag gray">${esc(t)}</span>`).join("")}
        <div class="stem" style="font-size:16px;margin:8px 0">${esc(q.stem)}</div>
        <div class="muted">答案：${esc(q.listen?q.answer:q.passageId?rdAnswerText(q):q.type==="fill"?q.answer:LETTERS[q.answer]+". "+q.options[q.answer])}</div>
        <div class="muted">${esc(q.explanation||"")}</div>
        <button class="btn small" data-remove="${esc(q.id)}" style="margin-top:6px">已掌握，移出</button></div>`).join("")}`
    :`<p class="muted">还没有错题。去练习或考试，答错的题会自动收进来。</p>
       <button class="btn primary" onclick="setView('practice')">去练习</button>`}
  </div>`;
  const p=$("#wPractice"); if(p) p.onclick=()=>{
    const redo=qs.filter(q=>!q.passageId); if(!redo.length) return toast("请进入听读错题专项"); practice.list=shuffle(redo); practice.idx=0; practice.judged=null; practice.fromWrong=true; setView("practice"); };
  const c=$("#wClear"); if(c) c.onclick=()=>{ if(confirm("清空全部错题？")){data.wrongIds=[];updateBadges();saveData();render();} };
  document.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{
    data.wrongIds=data.wrongIds.filter(id=>id!==b.dataset.remove); updateBadges(); saveData(); render(); });
}

/* ---------- 题库 / 导入导出 ---------- */
function normalizeImported(raw){
  let arr = Array.isArray(raw) ? raw
    : raw.questions || raw.data?.imported || raw.imported || raw.items || [];
  if (!Array.isArray(arr)) arr=[];
  return arr.map((r,i)=>{
    const options=r.options||r.choices||[];
    let answer=r.answer;
    if (typeof answer==="string" && options.length && /^[A-Ha-h]$/.test(answer.trim()))
      answer=LETTERS.indexOf(answer.trim().toUpperCase());
    else if (typeof answer==="string" && options.length && options.includes(answer))
      answer=options.indexOf(answer);
    const type=r.type||(options.length?(options.length===2?"judge":"single"):"fill");
    return {id:r.id||("imp-"+Date.now()+"-"+i), subject:r.subject||"imported",
      subjectName:r.subjectName||(r.subject?"": "导入题库"), type,
      stem:r.stem||r.question||r.title||"", options,
      answer, accept:r.accept||(type==="fill"&&typeof answer==="string"?[answer]:[]),
      explanation:r.explanation||r.analysis||"", tags:r.tags||(r.tag?[r.tag]:["导入"])};
  }).filter(q=>Object.hasOwn(TYPE_NAME,q.type) && q.stem && (q.type==="fill" ? typeof q.answer==="string"
      : Number.isInteger(q.answer) && q.answer>=0 && q.answer<q.options.length));
}
function renderBank(){
  const qs=allQuestions();
  $("#app").innerHTML=`
  <div class="card"><h2>题库总览</h2>
    ${subjects().map(s=>{const list=qs.filter(q=>q.subject===s.id);
      return `<p>${s.icon||"📘"} <b>${esc(s.name)}</b>：${list.length} 题
      <span class="muted">（单选 ${list.filter(q=>q.type==="single").length} · 判断 ${list.filter(q=>q.type==="judge").length} · 填空 ${list.filter(q=>q.type==="fill").length}）</span></p>`;}).join("")}
    <p class="muted">已导入题目 ${data.imported.length} 道，收藏 ${data.favorites.length} 道。</p></div>
  <div class="card"><h2>导入 JSON 题库</h2>
    <p class="muted">支持题目数组，或 {"questions":[...]}、Muse 学习站导出的备份。每题字段：stem、options、answer（下标或字母）、explanation、subject、type、tags。</p>
    <textarea id="impText" placeholder='[{"stem":"1+1=?","options":["1","2"],"answer":1,"explanation":"...","subject":"math"}]'></textarea>
    <div class="row" style="margin-top:10px">
      <button class="btn primary" id="impBtn">粘贴导入</button>
      <label class="btn">选择 JSON 文件<input type="file" id="impFile" accept=".json,application/json" hidden></label>
    </div></div>
  <div class="card"><h2>备份</h2>
    <p class="muted">导出你的学习记录与导入题库（JSON），换设备或备份用。</p>
    <button class="btn" id="expBtn">导出备份 JSON</button>
    ${data.imported.length?`<button class="btn" id="clearImp">删除全部导入题</button>`:""}
  </div>`;
  const doImport=text=>{
    try{
      const list=normalizeImported(JSON.parse(text));
      if(!list.length) return toast("没解析出有效题目，检查一下格式");
      const ids=new Set([...allQuestions(),...passages().flatMap(p=>p.questions)].map(q=>q.id));
      const fresh=list.filter(q=>!String(q.id).startsWith("ac-")&&!ids.has(q.id)&&ids.add(q.id));
      data.imported.push(...fresh); saveData(); practice.reset();
      toast(`导入成功 ${fresh.length} 题`); render();
    }catch(e){ toast("JSON 解析失败：" + e.message); }
  };
  $("#impBtn").onclick=()=>doImport($("#impText").value);
  $("#impFile").onchange=e=>{ const f=e.target.files[0]; if(f) f.text().then(doImport); };
  $("#expBtn").onclick=()=>{
    const blob=new Blob([JSON.stringify({exportedAt:new Date().toISOString(),data},null,2)],{type:"application/json"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
    a.download="xuexi-backup.json"; a.click(); URL.revokeObjectURL(a.href);
  };
  const ci=$("#clearImp"); if(ci) ci.onclick=()=>{ if(confirm("删除全部导入题？")){
    data.imported=[]; saveData(); practice.reset(); render(); } };
}

window.setView=setView;
initAuth();
