"use strict";
let openPapers = [],
  classicText,
  audioBank = [],
  catalogue = [],
  activity = null,
  panel = "概览",
  mic = null,
  recordUrl = null,
  studyTimer,
  loading;
const officialPage =
  "https://ielts.org/take-a-test/preparation-resources/sample-test-questions/academic-test";
const sectionNames = ["概览", "听力", "写作", "口语", "报告", "资料"];
function bootBanks() {
  if (!loading)
    loading = Promise.all(
      ["darwin", "listening", "official", "open"].map(async (file) => {
        const res = await fetch("ielts/" + file + ".json");
        if (!res.ok) throw Error(file);
        return res.json();
      }),
    )
      .then(([paras, sections, links, cc]) => {
        openPapers = cc.papers;
        writing.push(
          ["能源折线 · CC", cc.tasks[0], "line"],
          ["数字支付 · CC", cc.tasks[1]],
          [
            "能源柱图 · CC",
            cc.tasks[2],
            "Iceland:20,35,55|Norway:15,25,40|Sweden:8,18,32|Finland:5,12,20",
          ],
          ["交通 · CC", cc.tasks[3]],
        );
        classicText = classic(paras);
        audioBank = sections.concat(cc.audio);
        catalogue = links;
        Object.assign(RD_TYPE, extraTypes);
      })
      .catch((err) => {
        loading = null;
        throw err;
      });
  return loading;
}
function credit() {
  return '<small>模拟题改编 · <a target="_blank" rel="noopener" href="https://github.com/LuchoBazz/ielts-ai-dataset/tree/78f7ebf2b430114998aae6806cb92c1a4a475594">LuchoBazz</a> · <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener">CC BY 4.0</a> · 78f7ebf</small>';
}
function study() {
  const a = (data.academic ??= {});
  a.log ??= [];
  a.mastered ??= {};
  a.synonyms ??= [];
  a.portfolio ??= [];
  a.goal ??= 6.5;
  a.drafts ??= {};
  return a;
}
function logStudy(skill, seconds, score = null, total = null, title = "") {
  study().log.push({
    ts: Date.now(),
    skill,
    seconds: Math.round(seconds),
    score,
    total,
    title,
  });
  saveData();
}
function mastery(id, ok) {
  if (ok && data.wrongIds.includes(id)) study().mastered[id] = Date.now();
  if (!ok) delete study().mastered[id];
}
function allowLeave(next) {
  if (view === "reading" && rd.phase === "doing" && next !== "reading") {
    if (!confirm("离开会结束本次作答，未提交的答案不会计分。继续吗？"))
      return false;
    clearInterval(rd.timer);
    rd.phase = "list";
    rd.mock = null;
    rd.subset = null;
  }
  if (
    activity &&
    !activity.done &&
    !confirm("结束本次训练？未提交的作答不会计分，录音请先下载。")
  )
    return false;
  return true;
}
function leaveAcademic() {
  clearInterval(studyTimer);
  document.onselectionchange = null;
  const player = $("#track");
  if (player) {
    player.onended = null;
    player.pause();
    player.removeAttribute("src");
    player.load();
  }
  activity = null;
  if (mic) {
    mic.onstop = null;
    mic.stream.getTracks().forEach((t) => t.stop());
    mic = null;
  }
  if (recordUrl) URL.revokeObjectURL(recordUrl);
  recordUrl = null;
}
function openPanel(name) {
  if (!allowLeave(name)) return;
  leaveAcademic();
  panel = name;
  renderAcademic();
  window.scrollTo(0, 0);
}
function startReading() {
  rd.phase = "list";
  rd.mock = null;
  rd.subset = null;
  setView("reading");
}
const btn = (label, action, primary = false) =>
  `<button class="btn ${primary ? "primary" : ""}" onclick="${action}">${esc(label)}</button>`;
function renderAcademic() {
  if (!classicText) {
    $("#app").innerHTML = "<p>载入训练资料…</p>";
    bootBanks()
      .then(() => {
        if (view === "academic") renderAcademic();
      })
      .catch(() => {
        if (view === "academic")
          $("#app").innerHTML = btn("加载失败，重试", "renderAcademic()");
      });
    return;
  }
  if (activity) return;
  $("#app").innerHTML =
    `<div class="ac-nav row">${sectionNames.map((n) => btn(n, "openPanel('" + n + "')", n === panel)).join("")}${btn("模拟阅读", "startReading()")}${btn("ZYZ 私人阅读", "setView('privateReading')")}</div>
 <div id="studio"></div><p class="muted fine">Academic · v1　站内为模拟训练，新增题目与示例由 AI 编写。考试年份不适用。分数均为练习参考。<br>${credit()}</p>`;
  $("#studio").innerHTML = {
    概览: overview,
    听力: listeningList,
    写作: writingList,
    口语: speakingList,
    报告: reports,
    资料: resources,
  }[panel]();
}
function overview() {
  const a = study();
  return `<section class="uk-hero"><small>2028　/　ACADEMIC</small><h1>目标 Band ${a.goal.toFixed(1)}</h1><p>${plan()}</p><div class="row">${[6.5, 7, 7.5].map((n) => btn(n.toFixed(1), "study().goal=" + n + ";saveData();renderAcademic()")).join("")}</div></section>
 <div class="ac-grid">${[
   ["Reading", "模拟阅读", "28 篇 · 20 / 60 分钟", "startReading()"],
   ["Listening", "听力", "12 段 · 三套模拟", "openPanel('听力')"],
   ["Writing", "写作", "20 题 · 结构与改稿", "openPanel('写作')"],
   ["Speaking", "口语", "22 题 · 计时录音", "openPanel('口语')"],
 ]
   .map(
     ([en, cn, desc, action], i) =>
       `<button class="card ac-tile" onclick="${action}"><small>0${i + 1}　/　${en}</small><h2>${cn} ↗</h2>${desc}</button>`,
   )
   .join("")}</div>
 <section class="card"><h2>听读错题专项</h2><p>保留原错题记录，重练答对后在报告内标记掌握。</p>${redoButtons()}</section>
 <section class="card"><h2>备考资料</h2><p>${catalogue.length} 个官方样题、答案及解析相关链接</p>${btn("查看来源与授权", "openPanel('资料')")}</section>`;
}
function redoButtons() {
  return (
    [
      ...passages().map((p, i) =>
        data.wrongIds.some((id) => p.questions.some((q) => q.id === id))
          ? btn(p.topic, "redoReading(" + i + ")")
          : "",
      ),
      ...audioBank.map((s, i) =>
        s.items.some((q) => data.wrongIds.includes(q.id))
          ? btn("Section " + (i + 1), "listen(" + i + ",true)")
          : "",
      ),
    ].join("") || "暂无听读错题"
  );
}
function redoReading(i) {
  const p = passages()[i];
  startReading();
  startPassage(p.id, data.wrongIds.slice());
}
function readingControls() {
  return `<section class="card"><h2>全卷 · 60 分钟 / 40 题</h2><p>随机 P1 + P2 + 达尔文 P3，统一交卷。各篇可独立练习。</p>
 ${btn("开始全卷", "fullReading()", true)}
 <h3>更多模拟卷 · 60 分钟</h3><p>${credit()}<br>五套练习，自动提取的定位句仅供复核，未经过官方审校。</p><div class="row">${[2, 3, 4, 5, 8].map((n, i) => btn("卷 " + (i + 1), "ccReading(" + n + ")")).join("")}</div>
 <hr><h3>专项训练</h3><div class="row"><select id="level"><option value="">所有篇章</option>${["P1", "P2", "P3"].map((x) => "<option>" + x + "</option>").join("")}</select>
 <select id="kind"><option value="">所有题型</option>${Object.entries(RD_TYPE)
   .map(([k, v]) => `<option value="${k}">${v}</option>`)
   .join(
     "",
   )}</select></div><p id="matching"></p>${btn("随机专项", "drill()")} ${btn("P3 精读", "focusP3()")}</section>`;
}
function matchesDrill() {
  return passages().filter(
    (p) =>
      (!$("#level").value || p.level === $("#level").value) &&
      p.questions.some(matchType),
  );
}
function matchType(q) {
  return !$("#kind").value || q.type === $("#kind").value;
}
function bindReadingControls() {
  const refresh = () =>
    ($("#matching").textContent =
      matchesDrill().reduce(
        (n, p) => n + p.questions.filter(matchType).length,
        0,
      ) + " 题可练 · 每次抽取一篇");
  $("#level").onchange = $("#kind").onchange = refresh;
  refresh();
}
function focusP3() {
  $("#level").value = "P3";
  $("#kind").value = "";
  drill();
}
function drill() {
  const p = shuffle(matchesDrill())[0];
  if (!p) return toast("请调整筛选条件");
  startPassage(
    p.id,
    $("#kind").value ? p.questions.filter(matchType).map((q) => q.id) : null,
  );
}
function ccReading(source) {
  const ids = openPapers.filter((p) => p.source === source).map((p) => p.id);
  startPassage(ids[0], null, ids);
}
function fullReading() {
  const ids = ["P1", "P2"]
    .map(
      (l) =>
        shuffle(passages().filter((p) => !p.source && p.level === l))[0].id,
    )
    .concat("ac-darwin");
  startPassage(ids[0], null, ids);
}
function paperOffset() {
  return rd.mock
    ? rd.mock
        .slice(0, rd.mock.indexOf(rd.pid))
        .reduce((n, id) => n + passageById(id).questions.length, 0)
    : 0;
}
function paperTabs() {
  return (
    rd.mock
      ?.map((id, i) =>
        btn("P" + (i + 1), "switchPaper(" + i + ")", rd.pid === id),
      )
      .join("") || ""
  );
}
function switchPaper(i) {
  rd.pid = rd.mock[i];
  rd.flashLocate = "";
  render();
  $(".rd-qs").scrollTop = $(".rd-text").scrollTop = 0;
}
function readingTools(p, doing) {
  const sentence = syntaxNotes[p.id];
  return `<div class="row find"><input id="keyword" placeholder="标记原文关键词" aria-label="关键词">${btn("查找", "markWord()")}
 <details><summary>题号导航</summary><div class="row">${p.questions.map((q, i) => btn(paperOffset() + i + 1, "jump(" + i + ")", !!answeredReading(q))).join("")}</div></details></div>
 ${
   sentence && (!doing || !rd.mock)
     ? `<details class="note"><summary>P3 长难句 · 拆分主干</summary><p>${esc(
         p.paragraphs
           .find((x) => x.includes(sentence[0]))
           .split(/(?<=[.!?]) /)
           .find((x) => x.includes(sentence[0])),
       )}</p>${sentence[1]}</details>`
     : ""
 }`;
}
function jump(i) {
  rd.tab = "qs";
  render();
  document.querySelectorAll(".rd-q")[i].scrollIntoView({ block: "center" });
}
function markWord() {
  const word = $("#keyword").value.trim();
  if (!word) return;
  rd.tab = "text";
  rd.flashLocate = "";
  render();
  $("#keyword").value = word;
  for (const para of document.querySelectorAll(".rd-para")) {
    const walker = document.createTreeWalker(para, NodeFilter.SHOW_TEXT),
      nodes = [];
    while (walker.nextNode())
      if (!walker.currentNode.parentElement.closest(".rd-letter"))
        nodes.push(walker.currentNode);
    for (const node of nodes) {
      const parts = node.data.split(
        new RegExp(
          "(" + word.replace(/[.*+?^$\x7b\x7d()|[\]\\]/g, "\\$&") + ")",
          "gi",
        ),
      );
      node.replaceWith(
        ...parts.map((s, i) =>
          i % 2
            ? Object.assign(document.createElement("mark"), { textContent: s })
            : s,
        ),
      );
    }
  }
  const el = $(".rd-para mark:not(.hl)");
  el ? el.scrollIntoView({ block: "center" }) : toast("没有找到关键词");
}
function bindReadingTools(p) {
  document.querySelectorAll("[data-syn]").forEach(
    (el) =>
      (el.onclick = () => {
        const s = p.questions.find((q) => q.id === el.dataset.syn).synonyms;
        if (!study().synonyms.includes(s)) study().synonyms.push(s);
        saveData();
        toast("已加入报告中的表达库");
      }),
  );
}
function resources() {
  const links = [
    ["IELTS Academic 官方入口", officialPage],
    [
      "British Council 免费练习",
      "https://takeielts.britishcouncil.org/take-ielts/prepare/free-ielts-practice-tests",
    ],
    [
      "写作评分描述",
      "https://ielts.org/cdn/ielts-guides/ielts-writing-band-descriptors.pdf",
    ],
    [
      "口语评分描述",
      "https://ielts.org/cdn/ielts-guides/ielts-speaking-band-descriptors.pdf",
    ],
    [
      "ZYZ 关联 · Atlas / EVO",
      "https://github.com/sallowayma-git/IELTS-practice",
    ],
    [
      "ZYZ 关联 · PDF 转换项目",
      "https://github.com/Ronchy2000/ZYZ-IELTS-Reading-Pdf2Html",
    ],
    ["公版阅读 · Darwin III", "https://www.gutenberg.org/ebooks/1228"],
    ["来源核查记录", "https://github.com/Waylongotouk/Heading-to-Uk/blob/main/SOURCES.md"],
  ];
  const link = (t, u) =>
    `<a target="_blank" rel="noopener noreferrer" href="${esc(u)}">${esc(t)} ↗</a>`;
  return (
    `<h1>资料与授权</h1><div class="card sources">${credit()}官方样题仅外链，社区回忆资料未经官方验证。版本见来源记录。站内听力使用 Flite 合成。${links.map((x) => link(...x)).join("")}</div>` +
    ["Reading", "Listening", "Writing", "Speaking"]
      .map(
        (k) =>
          `<details class="card sources"><summary>官方样题 · ${k}</summary>${catalogue
            .filter((x) => x.skill === k)
            .map((x) => link(x.title, x.url))
            .join("")}</details>`,
      )
      .join("")
  );
}

function listeningQuestion(id) {
  for (const s of audioBank) {
    const q = s.items.find((x) => x.id === id);
    if (q)
      return {
        ...q,
        listen: true,
        passageId: "audio",
        subject: "ielts",
        answer: q.accept[0],
        explanation: q.why,
      };
  }
}
function listeningList() {
  return (
    `<h1>Academic Listening</h1><div class="card"><h2>四段连续模拟 · 40 题</h2><p>压缩版约 9 分钟 · 美音及英音合成 · 每空一词或数字。整卷只能播放一次，末尾留 2 分钟检查。请先确认音量。</p>
 ${btn("开始连续模考", "listen(-1)", true)} ${btn("试听", "previewAudio()")}<div id="preview"></div></div>` +
    audioBank
      .map(
        (s, i) =>
          `${i && i % 4 === 0 ? '<div class="card"><h2>开放模拟卷 ' + i / 4 + "</h2>" + credit() + "<p>前四段及第二卷首段需要连接 GitHub 音频。其余为本地合成。填空按原文作答，选择题填字母。缺图题改编为文字方位。</p>" + btn("开始四段连考", "listen(-1,false," + i + ")", true) + "</div>" : ""}<div class="card"><small>SECTION 0${(i % 4) + 1}　/　${s.kind}</small><h2>${s.title}</h2>${btn(s.src ? "分段听力" : "精听与听写", "listen(" + i + ")")}</div>`,
      )
      .join("")
  );
}
function previewAudio() {
  $("#preview").innerHTML = '<audio controls src="ielts/s1.mp3"></audio>';
}
function elapsed() {
  return (Date.now() - activity.start) / 1000;
}
function listen(i, wrong = false, base = 0) {
  const mock = i === -1;
  const items = (mock ? audioBank.slice(base, base + 4) : [audioBank[i]])
    .flatMap((s) => s.items)
    .filter((q) => !wrong || data.wrongIds.includes(q.id));
  const a = (activity = {
    start: Date.now(),
    mock,
    items,
    index: mock ? base : i,
  });
  $("#studio").innerHTML =
    `<div class="card player"><b id="now"></b><audio id="track" ${mock ? "" : "controls"} preload="metadata"></audio>
 ${mock ? '<span id="checkTime"> 连续播放 · 禁用回放</span>' : '<div class="row"><select aria-label="语速" id="speed">' + [0.6, 0.8, 1, 1.25, 1.5].map((n) => "<option " + (n === 1 ? "selected" : "") + ' value="' + n + '">' + n + "×</option>").join("") + "</select>" + btn("解除循环", "activity.loop=null") + "</div>"}
 <button id="recover" class="btn" hidden>继续播放</button></div>
 <p>${items[0].cues ? "每空一词或数字" : "选项填字母，其余填原文词组或数字"} · ${items.length} 题</p>
 ${!mock && audioBank[i].transcript ? '<details><summary>对照原文</summary><p class="lines">' + esc(audioBank[i].transcript) + "</p></details>" : ""}
 ${items
   .map(
     (
       q,
       n,
     ) => `<section class="card" id="listen-${q.id}"><label>${n + 1}. <span class="lines">${esc(q.stem)}</span><input autocomplete="off" id="ans-${q.id}"></label>
 ${mock || !q.cues ? "" : `<details><summary>精听 / 听写</summary>${q.cues.map(([time, line], j) => `<div class="dict">${btn("↻ 第 " + (j + 1) + " 句", "loopCue(" + n + "," + j + ")")}<input placeholder="听写后展开核对" aria-label="听写"><details><summary>对照原句</summary>${esc(line)}</details></div>`).join("")}</details>`}
 <div id="why-${q.id}"></div></section>`,
   )
   .join("")}
 <button class="btn primary" id="submitAudio">交卷</button>`;
  const player = $("#track");
  function recover() {
    if (activity === a && !a.done) $("#recover").hidden = false;
  }
  function play() {
    $("#recover").hidden = true;
    player.play().catch(recover);
  }
  function section() {
    const s = audioBank[a.index];
    $("#now").textContent = "Section " + ((a.index % 4) + 1) + " · " + s.title;
    player.preload = mock ? "auto" : "metadata";
    player.src = s.src || "ielts/s" + (a.index + 1) + ".mp3";
    player.onpause = () => {
      if (mock && !player.ended && player.currentTime > 0) recover();
    };
    if (mock) {
      player.load();
      $("#listen-" + s.items[0].id).scrollIntoView({ block: "center" });
      play();
    }
  }
  $("#recover").onclick = () => {
    if (player.error) player.load();
    play();
  };
  player.onerror = () => {
    recover();
    toast("音频无法加载，请检查网络");
  };
  if (mock) {
    player.onratechange = () => {
      if (player.playbackRate !== 1) player.playbackRate = 1;
    };
    player.onended = () => {
      if (a.index < base + 3) {
        a.index++;
        section();
        return;
      }
      a.deadline = Date.now() + 120000;
      studyTimer = setInterval(() => {
        const left = Math.ceil((a.deadline - Date.now()) / 1000);
        $("#checkTime").textContent = " 检查答案 " + left + " 秒";
        if (left <= 0) finish(true);
      }, 500);
    };
  } else {
    $("#speed").onchange = (e) => (player.playbackRate = +e.target.value);
    player.ontimeupdate = () => {
      if (a.loop && player.currentTime >= a.loop[1])
        player.currentTime = a.loop[0];
    };
  }
  section();
  function finish(auto) {
    if (
      a.done ||
      (!auto &&
        items.some((q) => !$("#ans-" + q.id).value.trim()) &&
        !confirm("仍有未答题，确认交卷？"))
    )
      return;
    a.done = true;
    a.loop = null;
    clearInterval(studyTimer);
    player.onended = player.onpause = null;
    player.pause();
    $("#recover").hidden = true;
    let hits = 0;
    for (const q of items) {
      const input = $("#ans-" + q.id);
      input.disabled = true;
      const ok = q.accept.some(
        (v) => input.value.trim().toLowerCase() === v.toLowerCase(),
      );
      if (ok) hits++;
      recordAttempt({ id: q.id, subject: "ielts" }, ok);
      mastery(q.id, ok);
      $("#why-" + q.id).innerHTML =
        `<div class="explain ${ok ? "ok" : "bad"}">${ok ? "✓" : "✗"} ${q.accept.join(" / ")} · ${q.why}<p>${esc(q.cues?.map((c) => c[1]).join(" ") || "")}</p></div>`;
    }
    logStudy(
      "听力",
      elapsed(),
      hits,
      items.length,
      mock ? "四段模拟" : "Section " + (i + 1),
    );
    if (mock && base)
      $("#submitAudio").insertAdjacentHTML(
        "beforebegin",
        audioBank
          .slice(base, base + 4)
          .map(
            (s) =>
              '<details class="card"><summary>' +
              esc(s.title) +
              ' · 原文</summary><p class="lines">' +
              esc(s.transcript) +
              "</p></details>",
          )
          .join(""),
      );
    $("#submitAudio").remove();
    $(".player").innerHTML =
      `<h2>${hits} / ${items.length}　${mock ? "参考 Band " + bandEstimate(hits, 40).band : ""}</h2>${btn("再练习", "openPanel('听力')")}`;
    window.scrollTo(0, 0);
  }
  $("#submitAudio").onclick = () => finish(false);
}
function loopCue(n, j) {
  const q = activity.items[n],
    start = q.cues[j][0],
    player = $("#track");
  activity.loop = [start, q.cues[j + 1]?.[0] ?? q.end - 1.5];
  player.currentTime = start;
  player.play().catch(() => toast("请点播放"));
}

const rubricW = [
  "任务完成 / 回应 · 概括主要差异或回应所有问题，用具体例子支持观点",
  "连贯与衔接 · 每段围绕一个中心，检查指代和逻辑关系",
  "词汇资源 · 复查搭配、改写及拼写",
  "语法多样性与准确性 · 对照检查主谓一致、时态与从句",
];
const rubricS = [
  "流利与连贯 · 先给答案再补细节，回听无意义停顿",
  "词汇资源 · 试着换一种说法解释陌生概念",
  "语法多样性与准确性 · 用过去经历、比较或假设拓展",
  "发音 · 标记重音、断句与容易混淆的音",
];
function rubric(lines) {
  return `<div class="card"><h3>四项自查 · 不自动评分</h3>${lines.map((x) => `<p><label><input type="checkbox"> ${x}</label></p>`).join("")}</div>`;
}
function writingList() {
  return (
    "<h1>Academic Writing</h1>" +
    [1, 2]
      .map(
        (n) =>
          `<div class="card"><h2>Task ${n} · ${n * 20} 分钟</h2><div class="row">${writing.map(([kind], i) => ((i < 7 || i === 16 || i === 18 ? 1 : 2) === n ? btn(kind + (study().drafts[i] ? " •" : ""), "writeTask(" + i + ")") : "")).join("")}</div></div>`,
      )
      .join("") +
    historyCards()
  );
}
function graphic(i, raw) {
  if (!raw) return "";
  if (i === 16)
    return (
      '<p>2000 / 2005 / 2010 / 2015 / 2020 · %（按来源描述重绘，折线中间点为插值，数据为虚构）</p><svg viewBox="0 0 330 130">' +
      ["Europe", "S. America", "N. America", "Asia"]
        .map(
          (name, k) =>
            '<polyline stroke="' +
            ["#178878", "#cc7233", "#9a5689", "#6879ca"][k] +
            '" stroke-width="2" fill="none" points="' +
            [
              "10,80 115,60 220,20",
              "10,40 115,50 220,30",
              "10,90 115,90 220,70",
              "10,100 168,90 220,80",
            ][k] +
            '"/><text fill="currentColor" font-size="10" x="225" y="' +
            [18, 33, 67, 84][k] +
            '">' +
            name +
            "</text>",
        )
        .join("") +
      "</svg><p>Europe 15 → 25 → 45 · South America 35 → 30 → 40 · North America 10 → 10 → 20 (2000 / 2010 / 2020) · Asia 5 → 10 → 15 (2000 / 2015 / 2020)</p>"
    );
  if (i === 4) {
    const [a, b, c, d] = raw.split("|");
    return [
      [a, b],
      [c, d],
    ]
      .map(
        ([year, grid]) =>
          `<b>${year} ↑ N</b><div class="map">${grid
            .split(",")
            .map((x) => "<span>" + x + "</span>")
            .join("")}</div>`,
      )
      .join("");
  }
  if (i === 5) return '<div class="note">' + raw + "</div>";
  const keys =
    i === 18
      ? ["2010", "2015", "2020"]
      : [
          ["2010", "2025"],
          ["2010", "2015", "2020"],
          ["Undergrad", "Postgrad"],
          ["Library A", "Library B"],
          ,
          ,
          ["2018", "2024"],
        ][i];
  const rows = raw.split("|").map((x) => x.split(/[:,]/));
  const chart =
    i === 1
      ? `<svg viewBox="0 0 300 120" aria-label="Solar adoption"><path d="M20 5V110H285" fill="none" stroke="currentColor"/>${rows.map(([name, ...v], j) => `<polyline stroke="${j ? "#cb783c" : "#168679"}" fill="none" stroke-width="3" points="${v.map((y, k) => 25 + 115 * k + "," + (110 - y * 3)).join(" ")}"/><text x="250" y="${110 - v[2] * 3}" font-size="12" fill="currentColor">${name}</text>`).join("")}</svg>`
      : i === 3
        ? '<div class="row">' +
          keys
            .map(
              (k, j) =>
                `<div><div class="pie" style="background:conic-gradient(#198579 0 ${rows[0][j + 1]}%,#bd7240 0 ${100 - rows[2][j + 1]}%,#8394bc 0)"></div>${k}</div>`,
            )
            .join("") +
          "<p>🟢 Books · 🟠 Staff · 🔵 Digital</p></div>"
        : "";
  return (
    chart +
    `<table><tr><th></th>${keys.map((x) => "<th>" + x + "</th>").join("")}</tr>${rows.map(([name, ...values]) => `<tr><th>${name}</th>${values.map((v) => `<td>${v}${[0, 6, 18].includes(i) ? '<div class="bar" style="width:' + v + '%"></div>' : ""}</td>`).join("")}</tr>`).join("")}</table>`
  );
}
function writeTask(i) {
  const [kind, prompt, raw] = writing[i],
    n = i < 7 || i === 16 || i === 18 ? 1 : 2;
  const a = (activity = { start: Date.now() });
  $("#studio").innerHTML =
    `<section class="card"><small>TASK ${n} / ${kind}</small><h2>${prompt}</h2>${graphic(i, raw)}</section>
 <div class="row player"><b id="count"></b><span id="clock"></span>${btn("保存习作", "finishWriting(" + i + ")", true)}</div>
 <textarea id="essay" rows="14" placeholder="草稿自动保存" lang="en" spellcheck="false">${esc(study().drafts[i] || "")}</textarea>
 <p>${n === 1 ? "改写题目 → 总览（主要变化）→ 分组比较 → 补充数据或方位" : "明确立场 → 理由与例证 → 另一角度与回应 → 回扣题目"}</p>
 ${rubric(rubricW)}
 <label>语法错因与改写<textarea id="grammar"></textarea></label>
 <label>值得复用的表达<textarea id="phrases"></textarea></label>
 <details class="card"><summary>Task ${n} 示范 · ${n === 1 ? "第 1 题柱图" : "第 1 题线上讲座"}（示意水平，无官方评分）</summary><p>${writing[n === 1 ? 0 : 7][1]}</p>${graphic(n === 1 ? 0 : 7, writing[n === 1 ? 0 : 7][2])}${models[n - 1].map((m, k) => `<h3>${k ? "约 7+ 训练 · 重组比较与论证" : "约 6 训练 · 基础衔接"}</h3><p class="lines">${m}</p>`).join("")}</details>`;
  const count = () =>
    ($("#count").textContent =
      ($("#essay").value.match(/\S+/g) || []).length +
      " / " +
      (n === 1 ? 150 : 250) +
      " 词");
  $("#essay").oninput = () => {
    count();
    study().drafts[i] = $("#essay").value;
    saveData();
  };
  count();
  const tick = () => {
    $("#clock").textContent = fmtTime(n * 1200 - elapsed());
    if (elapsed() >= n * 1200) {
      clearInterval(studyTimer);
      toast("建议时间已到，请保存习作");
    }
  };
  tick();
  studyTimer = setInterval(tick, 1000);
}
function finishWriting(i) {
  const body = $("#essay").value.trim();
  if (!body) return toast("请先写下内容");
  study().portfolio.push({
    ts: Date.now(),
    title: writing[i][1],
    body,
    grammar: $("#grammar").value,
    phrases: $("#phrases").value,
  });
  delete study().drafts[i];
  logStudy("写作", elapsed(), null, null, writing[i][0]);
  activity.done = true;
  openPanel("写作");
}
function historyCards() {
  return study()
    .portfolio.slice()
    .reverse()
    .map(
      (x) =>
        `<details class="card"><summary>${new Date(x.ts).toLocaleDateString()} · ${esc(x.title)}</summary><p class="lines">${esc(x.body)}</p>语法 · ${esc(x.grammar)}<p>表达 · ${esc(x.phrases)}</p></details>`,
    )
    .join("");
}
function speakingList() {
  return (
    `<h1>Speaking</h1><div class="card"><p>三段模拟 · 4 分钟问答、1 分钟准备、2 分钟陈述、4 分钟讨论。录音只在设备上处理，离开前请下载。</p>${btn("随机模拟", "speak()", true)}</div>` +
    speaking
      .map(
        (part, k) =>
          `<div class="card"><h2>Part ${k + 1}</h2><div class="row">${part.map(([name], i) => btn(name, "speak(" + k + "," + i + ")")).join("")}</div></div>`,
      )
      .join("")
  );
}
function speak(k, i) {
  const mock = k === undefined;
  const pick = mock ? Math.floor(Math.random() * speaking[1].length) : i;
  const stages = mock
    ? [
        [0, 240, shuffle(speaking[0]).slice(0, 5)],
        [1, 60, [speaking[1][pick]], true],
        [1, 120, [speaking[1][pick]]],
        [
          2,
          240,
          [
            speaking[2][pick],
            ...shuffle(speaking[2].filter((_, j) => j !== pick)).slice(0, 2),
          ],
        ],
      ]
    : k === 1
      ? [
          [1, 60, [speaking[1][i]], true],
          [1, 120, [speaking[1][i]]],
        ]
      : [[k, k === 0 ? 45 : 90, [speaking[k][i]]]];
  const a = (activity = { start: Date.now(), step: -1 });
  $("#studio").innerHTML =
    `<div class="card" id="cue"></div><section class="card"><button id="record" class="btn">开始录音</button> <span id="recState">仅本机 · 离开前下载</span><div id="clips"></div></section>${rubric(rubricS)}`;
  $("#record").onclick = toggleMic;
  function advance() {
    clearInterval(studyTimer);
    const stage = stages[++a.step];
    if (!stage) {
      if (mic?.state === "recording") toggleMic();
      a.done = true;
      logStudy(
        "口语",
        elapsed(),
        null,
        null,
        mock ? "三段模拟" : "Part " + (k + 1),
      );
      $("#cue").innerHTML =
        "<h2>练习结束 · 参考片段</h2>" +
        stages
          .filter((s) => !s[3])
          .flatMap((s) => s[2])
          .map(
            (q) => "<b>" + q[1] + "</b><p>" + q[2] + "</p><p>" + q[3] + "</p>",
          )
          .join("");
      return;
    }
    const [part, limit, qs, prep] = stage;
    $("#cue").innerHTML =
      `<b>Part ${part + 1} · ${prep ? "准备" : "作答"} <span id="clock"></span></b>${qs.map((q) => "<h2>" + q[1] + "</h2>").join("")}<button class="btn primary" id="advance">${prep ? "开始陈述" : "完成本段"}</button>`;
    $("#advance").onclick = advance;
    const until = Date.now() + limit * 1000;
    $("#clock").textContent = fmtTime(limit);
    studyTimer = setInterval(() => {
      const left = (until - Date.now()) / 1000;
      $("#clock").textContent = fmtTime(left);
      if (left <= 0) advance();
    }, 400);
  }
  advance();
}
async function toggleMic() {
  if (mic?.state === "recording") {
    mic.stop();
    return;
  }
  const a = activity,
    button = $("#record");
  button.disabled = true;
  let stream;
  try {
    if (!window.MediaRecorder) throw Error();
    stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    if (activity !== a) {
      stream.getTracks().forEach((t) => t.stop());
      return;
    }
    const recorder = (mic = new MediaRecorder(stream)),
      parts = [];
    recorder.ondataavailable = (e) => parts.push(e.data);
    recorder.onstop = () => {
      stream.getTracks().forEach((t) => t.stop());
      if (a !== activity) return;
      if (recordUrl) URL.revokeObjectURL(recordUrl);
      recordUrl = URL.createObjectURL(
        new Blob(parts, { type: recorder.mimeType }),
      );
      $("#clips").innerHTML =
        `<audio controls src="${recordUrl}"></audio><a href="${recordUrl}" download="practice.${recorder.mimeType.includes("mp4") ? "m4a" : "webm"}">下载本次录音</a>`;
      button.textContent = "重新录音（替换当前）";
      mic = null;
    };
    recorder.start();
    button.textContent = "停止录音 ●";
  } catch {
    stream?.getTracks().forEach((t) => t.stop());
    toast("录音不可用，请使用 HTTPS 并允许麦克风");
  } finally {
    button.disabled = false;
  }
}
function weaknesses() {
  const map = new Map(
    passages().flatMap((p) => p.questions.map((q) => [q.id, q.type])),
  );
  const types = {};
  for (const row of data.attempts
    .filter((x) => x.subject === "ielts")
    .slice(-300)) {
    const type =
      map.get(row.qid) ||
      (String(row.qid).startsWith("ac-l")
        ? "听力 S" + (((Number(row.qid.split("-")[1].slice(1)) - 1) % 4) + 1)
        : "散题");
    const stats = (types[type] ??= { n: 0, bad: 0, type });
    stats.n++;
    if (!row.correct) stats.bad++;
  }
  return Object.values(types).sort((a, b) => b.bad / b.n - a.bad / a.n);
}
function plan() {
  const a = study(),
    weak = weaknesses().find((x) => x.bad);
  const target = a.goal === 6.5 ? 27 : a.goal === 7 ? 30 : 33;
  const recent = new Set(
    a.log.filter((x) => Date.now() - x.ts < 7 * 86400000).map((x) => x.skill),
  );
  const next = ["阅读", "听力", "写作", "口语"].find((x) => !recent.has(x));
  return (
    (weak
      ? "今天先练 " +
        (RD_TYPE[weak.type] || weak.type) +
        "（错 " +
        weak.bad +
        "/" +
        weak.n +
        "），隔天重做。"
      : "先完成一套阅读或听力，记录基线。") +
    (next
      ? "本周补上" + next + "训练。"
      : "本周已覆盖四科，再做一次限时自测。") +
    " 听读参考目标 " +
    target +
    "/40。"
  );
}
function reports() {
  const a = study();
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const week = new Date(today);
  week.setDate(week.getDate() - ((week.getDay() + 6) % 7));
  const recent = a.log.slice(-20).reverse();
  function period(name, d) {
    const entries = a.log.filter((x) => x.ts >= d);
    return `<div class="card"><h2>${name} · ${fmtTime(entries.reduce((n, x) => n + x.seconds, 0))}</h2>${[
      "阅读",
      "听力",
      "写作",
      "口语",
    ]
      .map((skill) => {
        const list = entries.filter((x) => x.skill === skill),
          n = list.reduce((s, x) => s + x.total, 0),
          hits = list.reduce((s, x) => s + x.score, 0);
        return (
          "<p>" +
          skill +
          "　" +
          list.length +
          " 次 · " +
          fmtTime(list.reduce((s, x) => s + x.seconds, 0)) +
          (n
            ? " · " +
              hits +
              "/" +
              n +
              " (" +
              Math.round((hits / n) * 100) +
              "%)"
            : "") +
          "</p>"
        );
      })
      .join("")}</div>`;
  }
  const ids = data.wrongIds.filter(
    (id) => passageQuestion(id) || listeningQuestion(id),
  );
  return `<h1>学习报告</h1><section class="note">${plan()} 仅统计已提交训练的用时，周一开始。写作与口语按训练时长追踪。</section>
 <div class="ac-grid">${period("今天", today)}${period("本周", week)}</div>
 <section class="card"><h2>近十次趋势 · 从左至右</h2>
 ${["阅读", "听力", "写作", "口语"]
   .map((skill) => {
     const list = a.log.filter((x) => x.skill === skill).slice(-10);
     const full = list.filter((x) => x.total === 40).at(-1);
     const max = Math.max(1, ...list.map((x) => x.seconds));
     return (
       "<h3>" +
       skill +
       (full
         ? " · 最近整卷参考 Band " + bandEstimate(full.score, 40).band
         : "") +
       "</h3>" +
       (list.length
         ? '<div class="trend">' +
           list
             .map(
               (x) =>
                 `<span title="${esc(x.title)}" style="--h:${100 * (x.total ? x.score / x.total : x.seconds / max)}%">${x.total ? Math.round((x.score / x.total) * 100) + "%" : Math.round(x.seconds / 60) + "分"}</span>`,
             )
             .join("") +
           "</div>"
         : "尚无记录")
     );
   })
   .join("")}</section>
 <div class="card"><h2>听读错题 · 重练答对 ${ids.filter((id) => a.mastered[id]).length} / ${ids.length}</h2>${redoButtons()}
 <h3>近 300 道雅思答题 · 按错误率排序</h3>${weaknesses()
   .map(
     (x) =>
       `<p>${esc(RD_TYPE[x.type] || x.type)} · 错 ${x.bad}/${x.n} ${RD_TYPE[x.type] ? btn("专项", "startReading();$('#kind').value='" + x.type + "';drill()") : ""}</p>`,
   )
   .join("")}</div>
 <details class="card"><summary>积累 · ${data.vocab.length} 个生词 / ${a.synonyms.length} 组同义替换</summary>${[...data.vocab.map((w) => w.word), ...a.synonyms, ...a.portfolio.map((x) => x.phrases).filter(Boolean)].map((s) => "<p>" + esc(s) + "</p>").join("")}</details>
 <details class="card"><summary>最近 20 次训练</summary>${recent.map((x) => "<p>" + new Date(x.ts).toLocaleString() + " " + esc(x.skill + " · " + x.title) + " " + fmtTime(x.seconds) + (x.total ? " " + x.score + "/" + x.total : "") + "</p>").join("")}</details>`;
}
