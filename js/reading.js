"use strict";
/* 雅思篇章阅读模块：原创篇章，分屏练习、限时、判分、L/P/V、划线、生词本。
   数据存 user_data JSON：passageResults / errorTags / vocab / highlights，随账号同步。 */
const RD_TYPE = {tfng:"判断 True/False/Not Given", heading:"段落标题匹配", para:"段落信息匹配",
  ending:"句子结尾匹配", single:"单项选择", multi:"多选（选两项）", fill:"填空"};
const rd = {pid:null, phase:"list", answers:{}, deadline:0, timer:null, paused:false, remain:0, pausedAt:0, pausedTotal:0, tab:"qs",
  startedAt:0, result:null, flashLocate:"", timed:true};

/* ---------- 草稿自动保存（防无意退出） ---------- */
function saveRdDraft(){
  if(rd.phase!=="doing"||!rd.pid) return;
  const remain=rd.deadline?(rd.paused?rd.remain:Math.max(0,Math.round((rd.deadline-Date.now())/1000))):0;
  data.rdDraft={pid:rd.pid,answers:rd.answers,mock:rd.mock||null,subset:rd.subset||null,
    remain,paused:true,elapsed:Math.round((Date.now()-rd.startedAt-rd.pausedTotal)/1000),ts:Date.now()};
  try{localStorage.setItem("rdDraft",JSON.stringify(data.rdDraft));}catch(e){}
  saveData();
}
function clearRdDraft(){ delete data.rdDraft; try{localStorage.removeItem("rdDraft");}catch(e){} saveData(); }
function getRdDraft(){
  if(data.rdDraft) return data.rdDraft;
  try{const d=JSON.parse(localStorage.getItem("rdDraft")||"null"); if(d){data.rdDraft=d; return d;}}catch(e){}
  return null;
}
function resumeRdDraft(){
  const d=getRdDraft(); if(!d) return;
  rd.mock=d.mock; rd.subset=d.subset; rd.pid=d.pid; rd.answers=d.answers||{};
  rd.phase="doing"; rd.tab="qs"; rd.flashLocate="";
  rd.startedAt=Date.now()-(d.elapsed||0)*1000; rd.pausedTotal=0;
  rd.remain=d.remain||0; rd.paused=!!d.remain; rd.pausedAt=Date.now();
  rd.deadline=d.remain?Date.now()+d.remain*1000:0;
  render(); window.scrollTo(0,0);
  clearInterval(rd.timer); rd.timer=setInterval(rdTick,1000); rdTick();
  toast("已恢复草稿，计时暂停中，点「开始计时」继续");
}
window.addEventListener("pagehide",()=>{ if(rd.phase==="doing") saveRdDraft(); });

function passages(){ return [...window.PASSAGES,...openPapers,...(classicText?[classicText]:[])]; }
function passageById(id){
 const p=passages().find(p=>p.id===id)
 return p&&rd.subset&&rd.pid===id?{...p,questions:p.questions.filter(q=>rd.subset.includes(q.id))}:p
}
function passageQuestion(id){
  for (const p of passages()){ const q=p.questions.find(x=>x.id===id); if(q) return {...q, passageId:p.id, passageTitle:p.title, subject:"ielts"}; }
  return null;
}
function rdWordCount(p){ return p.paragraphs.join(" ").split(/\s+/).filter(Boolean).length; }
function rdAnswerText(q){
  if (textAnswer(q)) return q.answer;
  if (q.type==="multi") return q.answer.map(i=>LETTERS[i]+". "+q.options[i]).join("；");
  return LETTERS[q.answer]+". "+q.options[q.answer];
}
function rdYourText(q, ans){
  if (ans===undefined || ans==="" || (Array.isArray(ans)&&!ans.length)) return "（未答）";
  if (textAnswer(q)) return ans;
  if (q.type==="multi") return ans.map(i=>LETTERS[i]+". "+q.options[i]).join("；");
  return LETTERS[ans]+". "+q.options[ans];
}
function rdCorrect(q, ans){
  if (ans===undefined || ans==="") return false;
  if (textAnswer(q)) return judgeFill(q, ans);
  if (q.type==="multi"){
    if (!Array.isArray(ans) || ans.length!==q.answer.length) return false;
    return [...ans].sort().join() === [...q.answer].sort().join();
  }
  return ans===q.answer;
}
function bandEstimate(score, total){
  const s40 = Math.round(score/total*40);
  const table=[[39,9],[37,8.5],[35,8],[33,7.5],[30,7],[27,6.5],[23,6],[19,5.5],[15,5],[10,4.5],[6,4],[0,3.5]];
  const band = table.find(([t])=>s40>=t)[1];
  return {s40, band};
}

/* ---------- 篇章列表 ---------- */
function renderReading(){
  if (rd.phase==="doing" || rd.phase==="result") return renderPassage();
  const results = data.passageResults||{};
  const done = passages().filter(p=>results[p.id]).length;
  $("#app").classList.remove("wide");
  $("#app").innerHTML = `
    <button class="btn" onclick="setView('academic')">‹ 学习中心</button>
    <h1>Academic Reading · 模拟题</h1><button class="btn" onclick="setView('privateReading')">ZYZ 私人阅读 ↗</button>
    <p>模拟题 · ${passages().length} 篇 · 已完成 ${done} 篇 · 估分仅供参考</p>
    ${(()=>{const d=getRdDraft(); if(!d) return ""; const dp=passages().find(x=>x.id===d.pid); if(!dp) return "";
      const n=Object.values(d.answers||{}).filter(v=>v!==undefined&&v!==""&&!(Array.isArray(v)&&!v.length)).length;
      return `<div class="card row" style="justify-content:space-between;border-color:var(--accent,#0a7)">
        <span>📝 有未交卷草稿：<b>${esc(dp.title)}</b> · 已答 ${n} 题 · ${new Date(d.ts).toLocaleString()}</span>
        <span class="row"><button class="btn primary small" id="rdResume">继续做</button>
        <button class="btn small" id="rdDropDraft">删除草稿</button></span></div>`;})()}
    ${readingControls()}
    <div class="card row" style="justify-content:space-between">
      <label class="row" style="gap:6px"><input type="checkbox" id="rdTimed" ${rd.timed?"checked":""} style="width:auto"> 单篇限时 20 分钟</label>
      <span class="muted">分数估算对照：30/40≈7.0 · 27–29/40≈6.5</span>
    </div>
    <div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr))">
    ${passages().map(p=>{
      const r=results[p.id];
      return `<div class="card" style="margin:0">
        <div class="row" style="justify-content:space-between">
          <span><span class="tag">${esc(p.level)}</span><span class="tag gray">${esc(p.topic)}</span></span>
          ${r?`<span class="tag">已做 ${r.score}/${r.total}</span>`:`<span class="tag gray">未做</span>`}
        </div>
        <h3 style="margin:10px 0 4px">${esc(p.title)}</h3>
        <p class="muted">${rdWordCount(p)} 词 · ${p.questions.length} 题${r?" · "+new Date(r.ts).toLocaleDateString():""}</p>
        <button class="btn primary small" data-start="${esc(p.id)}">${r?"再做一次":"开始练习"}</button>
        ${r?`<button class="btn small" data-review="${esc(p.id)}">看复盘</button>`:""}
      </div>`;}).join("")}
    </div>
    ${renderVocab()}`;
  $("#rdTimed").onchange=e=>{ rd.timed=e.target.checked; };
  document.querySelectorAll("[data-start]").forEach(b=>b.onclick=()=>startPassage(b.dataset.start));
  document.querySelectorAll("[data-review]").forEach(b=>b.onclick=()=>{
    const p=passageById(b.dataset.review), r=results[p.id];
    rd.mock=null;rd.subset=null;rd.pid=p.id; rd.answers=r.answers||{}; rd.result={score:r.score,total:r.total,seconds:r.seconds||0};
    rd.phase="result"; rd.flashLocate=""; render(); window.scrollTo(0,0);
  });
  const rs=$("#rdResume"); if(rs) rs.onclick=resumeRdDraft;
  const dd=$("#rdDropDraft"); if(dd) dd.onclick=()=>{ if(confirm("删除这份草稿？")){clearRdDraft(); render();} };
  bindVocab();bindReadingControls();
}
function renderVocab(){
  const v=data.vocab||[];
  return `<div class="card" style="margin-top:14px"><h2>生词本（${v.length}）</h2>
    ${v.length?`<div class="row"><button class="btn small" id="vocabExport">导出文本</button></div>
      ${v.slice().reverse().map((w,i)=>`<div style="border-top:1px solid var(--line);padding:10px 0">
        <b>${esc(w.word)}</b> <span class="muted">${esc(w.sentence||"")}</span>
        <button class="btn small" data-vdel="${v.length-1-i}" style="float:right">删除</button></div>`).join("")}`
    :`<p class="muted">做篇章时选中单词，点「加生词」就会收进来，随账号同步。</p>`}
  </div>`;
}
function bindVocab(){
  const ex=$("#vocabExport");
  if (ex) ex.onclick=()=>{
    const text=(data.vocab||[]).map(w=>w.word+(w.sentence?" — "+w.sentence:"")).join("\n");
    const blob=new Blob([text],{type:"text/plain"});
    const a=document.createElement("a"); a.href=URL.createObjectURL(blob);
    a.download="vocab.txt"; a.click(); URL.revokeObjectURL(a.href);
  };
  document.querySelectorAll("[data-vdel]").forEach(b=>b.onclick=()=>{
    data.vocab.splice(+b.dataset.vdel,1); saveData(); render(); });
}

/* ---------- 单篇练习 / 复盘 ---------- */
function startPassage(pid,subset=null,mock=null){
  rd.mock=mock;rd.subset=subset;
  rd.pid=pid; rd.answers={}; rd.phase="doing"; rd.tab="qs"; rd.flashLocate="";
  rd.startedAt=Date.now();
  rd.paused=false; rd.remain=0; rd.pausedTotal=0;
  rd.deadline = mock ? Date.now()+3600000 : rd.timed ? Date.now()+20*60000 : 0;
  render(); window.scrollTo(0,0);
  clearInterval(rd.timer); rd.timer=setInterval(rdTick,1000);
  saveRdDraft();
}
function rdTick(){
  const el=$("#rdTimer"); if(!el||!rd.deadline) return;
  const left=rd.paused?rd.remain:Math.max(0,Math.round((rd.deadline-Date.now())/1000));
  el.textContent="⏱ "+Math.floor(left/60)+":"+String(left%60).padStart(2,"0");
  el.classList.toggle("low", left<180);
  if (!rd.paused && left<=0 && rd.phase==="doing"){ toast("时间到，自动交卷"); submitPassage(true); }
}
function submitPassage(auto){
  const papers=rd.mock?rd.mock.map(passageById):[passageById(rd.pid)]
  const qs=papers.flatMap(p=>p.questions)
  const un=qs.filter(q=>!answeredReading(q)).length
  if(!auto && un&&!confirm(`还有 ${un} 题没答，确定交卷吗？`))return
  clearInterval(rd.timer); clearRdDraft();
  const seconds=(Date.now()-rd.startedAt-rd.pausedTotal-(rd.paused?Date.now()-rd.pausedAt:0))/1000
  let score=0
  for(const p of papers){
    let hits=0
    for(const q of p.questions){
      const ok=rdCorrect(q,rd.answers[q.id])
      if(ok)hits++
      recordAttempt({id:q.id,subject:"ielts"},ok)
      mastery(q.id,ok)
    }
    score+=hits
    if(!rd.subset){
      const answers=Object.fromEntries(p.questions.map(q=>[q.id,rd.answers[q.id]]))
      const old=data.passageResults[p.id]
      if(old){
        const history=study().readingHistory??=[]
        history.push({pid:p.id,result:old})
      }
      data.passageResults[p.id]={score:hits,total:p.questions.length,answers,seconds:rd.mock?0:seconds,ts:Date.now()}
    }
  }
  rd.result={score,total:qs.length,seconds}
  logStudy('阅读',seconds,score,qs.length,rd.mock?'整卷':rd.subset?'专项':papers[0].title)
  rd.phase="result";rd.tab="qs";render();window.scrollTo(0,0)
}
function answeredReading(q){
 const a=rd.answers[q.id]
 return q.type==='multi'?a?.length===q.answer.length:a!==undefined&&a!==""
}

function paragraphHtml(p, para, idx){
  const marks=(data.highlights||{})[p.id]||[];
  const spans=marks.filter(m=>m.para===idx).sort((a,b)=>a.start-b.start);
  let html="", pos=0;
  for (const m of spans){
    if (m.start<pos) continue;
    html+=esc(para.slice(pos,m.start))+"<mark class=\"hl\">"+esc(para.slice(m.start,m.end))+"</mark>";
    pos=m.end;
  }
  html+=esc(para.slice(pos));
  if (rd.flashLocate && para.includes(rd.flashLocate)){
    if(para===rd.flashLocate)return `<p class="rd-para" data-para="${idx}"><span class="rd-letter">${LETTERS[idx]}</span><mark class="flash">${html}</mark></p>`;
    const f=esc(rd.flashLocate);
    html=html.replace(f, `<mark class="flash">${f}</mark>`);
  }
  return `<p class="rd-para" data-para="${idx}"><span class="rd-letter">${LETTERS[idx]}</span>${html}</p>`;
}

function renderPassage(){
  const p=passageById(rd.pid); if(!p){ rd.phase="list"; return renderReading(); }
  const scroll=[$(".rd-text")?.scrollTop||0,$(".rd-qs")?.scrollTop||0];
  const doing = rd.phase==="doing";
  const answered=p.questions.filter(q=>answeredReading(q)).length;
  const est = rd.result?bandEstimate(rd.result.score, rd.result.total):null;
  $("#app").classList.add("wide");
  $("#app").innerHTML=`
  <div class="row" style="justify-content:space-between">
    <button class="btn small" id="rdBack">‹ 篇章列表</button> ${paperTabs()}
    <span class="row">
      ${doing&&rd.deadline?`<span class="timer" id="rdTimer"></span><button ${rd.mock?"hidden":""} class="btn small" id="rdPauseTimer">${rd.paused?"开始计时":"暂停计时"}</button>`:""}
      ${doing?`<span class="muted" id="rdCount">本篇已答 ${answered}/${p.questions.length}</span>
      <button class="btn primary small" id="rdSubmit">交卷</button>`:""}
    </span>
  </div>
  ${!doing?`<div class="card" style="text-align:center;margin-top:12px">
    <h2>${esc(p.title)}</h2>
    <div style="font-size:40px;font-weight:800">${rd.result.score} / ${rd.result.total}</div>
    <p class="muted">折算约 ${est.s40}/40 · 雅思阅读估算约 <b>${est.band}</b> 分（估算对照：30/40≈7.0，27–29/40≈6.5）· 用时 ${fmtTime(rd.result.seconds)}</p>
    <div class="row" style="justify-content:center">
      <button class="btn primary" id="rdAgain">再做一次</button>
      <button class="btn" onclick="setView('wrong')">去错题本</button>
    </div></div>`:""}
  <div class="rd-tabs">
    <button data-rdtab="text" class="${rd.tab==="text"?"active":""}">文章</button>
    <button data-rdtab="qs" class="${rd.tab==="qs"?"active":""}">题目（${answered}/${p.questions.length}）</button>
  </div>
  ${readingTools(p,doing)}
  <div class="rd-layout">
    <section class="card rd-text ${rd.tab==="text"?"show":""}" id="rdText">
      <h2>${esc(p.title)}</h2>
      <p class="muted"><span class="tag">${esc(p.level)}</span><span class="tag gray">${esc(p.topic)}</span> ${p.source?credit():''} ${rdWordCount(p)} 词 · 选中文字可划线 / 加生词</p>
      ${p.paragraphs.map((para,i)=>paragraphHtml(p,para,i)).join("")}
    </section>
    <div class="rd-divider" id="rdDivider" title="拖动调整左右宽度，双击恢复一半"><span></span></div>
    <section class="rd-qs ${rd.tab==="qs"?"show":""}">
      ${p.questions.map((q,i)=>rdQuestionHtml(p,q,i,doing)).join("")}
      ${doing?`<button class="btn primary" id="rdSubmit2" style="width:100%">交卷（已答 ${answered}/${p.questions.length}）</button>`:""}
    </section>
  </div>
  <div id="selBar" class="sel-bar" hidden>
    <button id="selHl">🖍 划线</button><button id="selTrans">🌐 翻译</button><button id="selVocab">＋ 生词</button><span id="selTransOut" class="sel-trans"></span>
  </div>`;
  $("#rdBack").onclick=()=>{ saveRdDraft(); if(!allowLeave("list"))return;clearInterval(rd.timer); rd.phase="list";rd.mock=null;rd.subset=null; render(); };
  const sub=()=>submitPassage(false);
  const s1=$("#rdSubmit"); if(s1) s1.onclick=sub;
  const s2=$("#rdSubmit2"); if(s2) s2.onclick=sub;
  const nt=$("#rdPauseTimer"); if(nt) nt.onclick=()=>{
    if(!rd.paused){ rd.remain=Math.max(0,Math.round((rd.deadline-Date.now())/1000)); rd.paused=true; rd.pausedAt=Date.now(); }
    else { rd.deadline=Date.now()+rd.remain*1000; rd.pausedTotal+=Date.now()-rd.pausedAt; rd.paused=false; }
    saveRdDraft(); render(); rdTick();
  };
  const ag=$("#rdAgain"); if(ag) ag.onclick=()=>startPassage(rd.mock?.[0]||p.id,rd.subset,rd.mock);
  document.querySelectorAll("[data-rdtab]").forEach(b=>b.onclick=()=>{ rd.tab=b.dataset.rdtab; render(); });
  bindRdDivider();
  bindRdQuestions(p, doing);
  bindSelection(p); bindReadingTools(p);
  rdTick();
  $(".rd-text").scrollTop=scroll[0]; $(".rd-qs").scrollTop=scroll[1];
  const flash=document.querySelector("mark.flash");
  if (flash) flash.scrollIntoView({block:"center", behavior:"smooth"});
}

function rdQuestionHtml(p,q,i,doing){
  const ans=rd.answers[q.id];
  const correct=!doing && rdCorrect(q,ans);
  let body="";
  if (textAnswer(q)){
    body=`<input data-fill="${q.id}" placeholder="填入答案（注意词数限制）" value="${esc(ans||"")}" ${doing?"":"disabled"}>`;
  } else {
    body=q.options.map((o,oi)=>{
      const picked = q.type==="multi" ? (Array.isArray(ans)&&ans.includes(oi)) : ans===oi;
      let cls=picked?"picked":"", mark="";
      if (!doing){
        const isAns = q.type==="multi" ? q.answer.includes(oi) : q.answer===oi;
        if (isAns){cls="right";mark="✓";}
        else if (picked){cls="wrong";mark="✗";}
      }
      return `<button class="opt ${cls}" data-q="${q.id}" data-i="${oi}" ${doing?"":"disabled"}>
        <span class="letter">${LETTERS[oi]}</span><span>${esc(o)}</span>${mark?`<span class="mark">${mark}</span>`:""}</button>`;
    }).join("");
  }
  let review="";
  if (!doing){
    const tag=(data.errorTags||{})[q.id]||"";
    review=`<div class="explain ${correct?"ok":"bad"}">
      <b>${correct?"✅ 正确":"❌ 错误"}</b>
      ${correct?"":`<div>正确答案：<b>${esc(rdAnswerText(q))}</b>　你的答案：${esc(rdYourText(q,ans))}</div>`}
      <div style="margin-top:6px">${esc(q.explanation||"")}</div>
      ${q.keywords?'候选定位词 · '+esc(q.keywords):''}
      ${q.synonyms?`<div class="muted" style="margin-top:6px">同义替换：${esc(q.synonyms)} <button class="btn small" data-syn="${q.id}">积累</button></div>`:""}
      <div class="row" style="margin-top:8px">
        <button class="btn small" data-locate="${esc(q.id)}">📍 ${p.source?"候选句":"定位原文"}</button>
        ${correct?"":`<span class="muted">错因：</span>${["L","P","V"].map(t=>
          `<button class="btn small ${tag===t?"primary":""}" data-tag="${q.id}:${t}" title="${{L:"定位找错",P:"同义替换没认出/题目没读透",V:"生词"}[t]}">${t}</button>`).join("")}
          <span class="muted">L定位 P同替 V生词</span>`}
      </div></div>`;
  }
  return `<div class="card rd-q" id="item-${q.id}">
    <div class="row" style="justify-content:space-between">
      <b>第 ${paperOffset()+i+1} 题</b><span class="tag gray">${RD_TYPE[q.type]||q.type}</span></div>
    <div class="stem" style="font-size:16px">${esc(q.stem)}</div>
    ${body}${review}</div>`;
}
function bindRdQuestions(p, doing){
  if (doing){
    document.querySelectorAll("[data-q]").forEach(b=>b.onclick=()=>{
      const q=p.questions.find(x=>x.id===b.dataset.q), oi=+b.dataset.i;
      if (q.type==="multi"){
        let cur=Array.isArray(rd.answers[q.id])?[...rd.answers[q.id]]:[];
        if (cur.includes(oi)) cur=cur.filter(x=>x!==oi);
        else { if (cur.length>=2) return toast("只能选两项，先取消一项"); cur.push(oi); }
        rd.answers[q.id]=cur;
      } else rd.answers[q.id]=oi;
      saveRdDraft(); render();
    });
    document.querySelectorAll("[data-fill]").forEach(inp=>{
      inp.oninput=()=>{ rd.answers[inp.dataset.fill]=inp.value.trim(); saveRdDraft(); };
      inp.addEventListener("input",()=>{ const n=p.questions.filter(answeredReading).length;
        $("#rdCount").textContent="本篇已答 "+n+"/"+p.questions.length;
        $('[data-rdtab="qs"]').textContent="题目（"+n+"/"+p.questions.length+"）"; $("#rdSubmit2").textContent="交卷（本篇已答 "+n+"/"+p.questions.length+"）"; });
    });
  } else {
    document.querySelectorAll("[data-locate]").forEach(b=>b.onclick=()=>{
      const q=p.questions.find(x=>x.id===b.dataset.locate);
      rd.flashLocate=q.locate||""; rd.tab="text"; render();
    });
    document.querySelectorAll("[data-tag]").forEach(b=>b.onclick=()=>{
      const [qid,t]=b.dataset.tag.split(":");
      data.errorTags=data.errorTags||{};
      if (data.errorTags[qid]===t) delete data.errorTags[qid]; else data.errorTags[qid]=t;
      saveData(); render();
    });
  }
}

/* ---------- 划线 / 生词 ---------- */
let selInfo=null;
function bindSelection(p){
  const textEl=$("#rdText"), bar=$("#selBar");
  const check=()=>{
    const sel=window.getSelection();
    if (!sel || sel.isCollapsed || !sel.rangeCount){ bar.hidden=true; return; }
    const range=sel.getRangeAt(0);
    const paraEl=range.startContainer.parentElement?.closest?.(".rd-para");
    if (!paraEl || !textEl.contains(paraEl) || range.endContainer.parentElement?.closest?.(".rd-para")!==paraEl){
      bar.hidden=true; return;
    }
    const pre=document.createRange();
    pre.selectNodeContents(paraEl); pre.setEnd(range.startContainer, range.startOffset);
    const letterLen=1; // 段落字母占 1 字符
    const start=pre.toString().length-letterLen;
    const text=sel.toString();
    if (!text.trim()){ bar.hidden=true; return; }
    selInfo={para:+paraEl.dataset.para, start, end:start+text.length, text};
    const _o=$("#selTransOut"); if(_o) _o.textContent=""; bar.dataset.pin="";
    const rect=range.getBoundingClientRect();
    bar.style.left=Math.max(8, rect.left+rect.width/2-90)+"px";
    bar.style.top=Math.max(8, rect.top-52)+"px";
    bar.hidden=false;
    translateSel();
  };
  textEl.addEventListener("mouseup", ()=>setTimeout(check,10));
  textEl.addEventListener("touchend", ()=>setTimeout(check,350));
  bar.addEventListener("mousedown",e=>e.preventDefault());
  document.onselectionchange=()=>{
    const sel=window.getSelection();
    if ((!sel || sel.isCollapsed) && !bar.dataset.pin) bar.hidden=true;
  };
  $("#selHl").onclick=()=>{
    if (!selInfo) return;
    data.highlights=data.highlights||{};
    data.highlights[p.id]=data.highlights[p.id]||[];
    data.highlights[p.id].push({para:selInfo.para,start:selInfo.start,end:selInfo.end});
    saveData(); bar.hidden=true; window.getSelection().removeAllRanges(); render();
    toast("已划线保存");
  };
  const translateSel=async()=>{
    if(!selInfo) return;
    const out=$("#selTransOut"); const word=selInfo.text.trim();
    const cacheKey="tr:"+word.toLowerCase();
    const cached=localStorage.getItem(cacheKey);
    if(cached){ out.textContent=word+"："+cached; selInfo.translation=cached; bar.dataset.pin="1"; bar.hidden=false; return; }
    out.textContent="翻译中…"; bar.dataset.pin="1"; bar.hidden=false;
    const withTimeout=(pr,ms)=>Promise.race([pr,new Promise((_,rej)=>setTimeout(rej,ms))]);
    const google=withTimeout(fetch("https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=zh-CN&dt=t&dt=bd&q="+encodeURIComponent(word)).then(r=>r.json()).then(j=>{
      let t=(j[0]||[]).map(x=>x[0]).join("");
      const senses=(j[1]||[]).flatMap(d=>(d[2]||[]).map(e=>e[0])).filter((v,i,a)=>v&&a.indexOf(v)===i).slice(0,4);
      if(senses.length>1) t=senses.join("；");
      if(!t) throw 0; return t;
    }),6000);
    const mymemory=withTimeout(fetch("https://api.mymemory.translated.net/get?q="+encodeURIComponent(word)+"&langpair=en|zh-CN").then(r=>r.json()).then(j=>{
      const m=j?.responseData?.translatedText||"";
      if(!m||/MYMEMORY WARNING/i.test(m)) throw 0; return m;
    }),6000);
    let t="";
    try{ t=await Promise.any([google,mymemory]); }catch(e){}
    if(selInfo.text.trim()!==word) return;
    out.textContent=t&&t.toLowerCase()!==word.toLowerCase()?word+"："+t:"没查到翻译，稍后再试";
    if(t) try{localStorage.setItem(cacheKey,t);}catch(e){}
    selInfo.translation=t; bar.hidden=false;
  };
  $("#selTrans").onclick=translateSel;
  $("#selVocab").onclick=()=>{
    if (!selInfo) return;
    const word=selInfo.text.trim();
    const para=p.paragraphs[selInfo.para]||"";
    const sentence=(para.match(/[^.!?]+[.!?]+/g)||[para]).find(s=>s.includes(word))||"";
    data.vocab=data.vocab||[];
    if (!data.vocab.some(w=>w.word.toLowerCase()===word.toLowerCase())){
      data.vocab.push({word, translation:selInfo.translation||"", sentence:sentence.trim(), pid:p.id, ts:Date.now()});
      saveData(); toast("已加入生词本：" + word);
    } else toast("生词本里已有这个词");
    bar.hidden=true; window.getSelection().removeAllRanges();
  };
}

// 左右分界线拖动（iPad/桌面分屏时调整文章与题目宽度，比例记住）
function bindRdDivider(){
  const layout=document.querySelector(".rd-layout"), div=document.getElementById("rdDivider");
  if(!layout||!div) return;
  const saved=parseFloat(localStorage.getItem("rdRatio")||"50");
  layout.style.setProperty("--rd-left", Math.min(75,Math.max(25,saved))+"%");
  let dragging=false;
  const move=e=>{
    if(!dragging) return;
    const r=layout.getBoundingClientRect();
    const x=(e.touches?e.touches[0].clientX:e.clientX);
    const pct=Math.min(75,Math.max(25,(x-r.left)/r.width*100));
    layout.style.setProperty("--rd-left", pct+"%");
    localStorage.setItem("rdRatio", pct.toFixed(1));
    e.preventDefault();
  };
  const stop=()=>{ dragging=false; document.body.style.userSelect=""; };
  div.addEventListener("pointerdown",e=>{ dragging=true; document.body.style.userSelect="none"; div.setPointerCapture&&div.setPointerCapture(e.pointerId); e.preventDefault(); });
  div.addEventListener("pointermove",move);
  div.addEventListener("pointerup",stop);
  div.addEventListener("pointercancel",stop);
  div.addEventListener("dblclick",()=>{ layout.style.setProperty("--rd-left","50%"); localStorage.setItem("rdRatio","50"); });
}
