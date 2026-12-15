"use strict";
// Keep this mode independent from data, saveData, rdDraft, translation and cloud backups.
const privateReading = (() => {
  const freq = { high: "高频", medium: "中频", low: "低频" };
  const database = "heading-private-atlas-v1";
  const $p = (sel) => document.querySelector("#app " + sel);
  let generation = 0,
    db,
    bank,
    account,
    review = {},
    draft,
    run,
    timer,
    urls = [];
  let filter = { stage: "", freq: "", status: "", query: "", page: 0 };
  function openStore() {
    return new Promise((resolve, reject) => {
      const req = indexedDB.open(database, 1);
      req.onupgradeneeded = () => req.result.createObjectStore("local");
      req.onerror = () => reject(req.error);
      req.onblocked = () => reject(Error("请关闭其他标签页再重试"));
      req.onsuccess = () => resolve(req.result);
    });
  }
  function access(keys, values) {
    const handle = db;
    const scope = account;
    return new Promise((resolve, reject) => {
      const tx = handle.transaction("local", values ? "readwrite" : "readonly");
      const store = tx.objectStore("local");
      const rows = keys.map((name, i) => {
        const key = [scope, name];
        if (!values) return store.get(key);
        return values[i] == null
          ? store.delete(key)
          : store.put(values[i], key);
      });
      tx.oncomplete = () => resolve(rows.map((r) => r.result));
      tx.onabort = () => reject(tx.error);
    });
  }
  function save(keys, values) {
    const g = generation;
    access(keys, values).catch(() => {
      if (g === generation) toast("本机保存失败，请检查浏览器存储空间");
    });
  }
  function stop() {
    clearInterval(timer);
    urls.forEach((u) => URL.revokeObjectURL(u));
    urls = [];
  }
  function leave() {
    generation++;
    stop();
    db?.close();
    db = null;
    bank = null;
    account = null;
    review = {};
    run = draft = null;
    filter = { stage: "", freq: "", status: "", query: "", page: 0 };
  }
  async function enter() {
    if (account) return;
    const g = ++generation;
    account = user.id;
    $("#app").innerHTML = "<p>正在读取本机私人题库…</p>";
    try {
      const handle = await openStore();
      if (g !== generation) {
        handle.close();
        return;
      }
      db = handle;
      const [zip, progress, resume] = await access([
        "archive",
        "review",
        "draft",
      ]);
      if (g !== generation) return;
      const parsed = zip ? await AtlasArchive.read(new Blob([zip])) : null;
      if (g !== generation) return;
      bank = parsed;
      review = progress || {};
      draft = resume || null;
      home();
    } catch (e) {
      if (g !== generation) return;
      if (db) {
        home();
        toast(e.message);
      } else
        $("#app").innerHTML =
          "<p>无法打开本机存储，请允许站点使用 IndexedDB 并重新进入。</p>";
    }
  }
  function home() {
    stop();
    run = null;
    $("#app").classList.remove("wide");
    $("#app").innerHTML =
      `<div class="row"><button class="btn small" onclick="setView('academic')">‹ 雅思中心</button><span class="tag">仅本机 · 当前账号</span></div>
 <section class="uk-hero"><small>PRIVATE LIBRARY　/　ATLAS</small><h1>ZYZ 私人阅读</h1>
 <p>${bank ? [1, 2, 3].map((n) => "P" + n + "　" + all().filter((d) => d.meta.category === "P" + n).length + " 篇").join("　 ·　 ") : "导入自己的 Atlas 网页版，练习阅读和整卷。"}</p>
 <small>社区整理 · 非官方认证 · 与站内 AI 模拟题分开</small></section>
 <section id="personal"></section>
 <details class="card" ${bank ? "" : "open"}><summary>${bank ? "管理私人题库" : "首次使用 · 从原发布页导入"}</summary>
 <p>仅导入你有权个人使用的材料。支持 Atlas v${AtlasArchive.version} 原版 ZIP（约 8.9 MB）。</p>
 <a class="btn" href="${AtlasArchive.url}" target="_blank" rel="noopener noreferrer">1　从维护者下载 ZIP ↗</a>
 <p>保留压缩包，无需解压。iPhone / iPad 可在「文件 → 下载项」中选择。</p>
 <label class="btn primary">2　选择 ZIP 导入<input id="atlas-file" type="file" hidden accept=".zip,application/zip"></label>
 <p role="status" id="import-info"></p>
 <p class="muted">文章、答案、作答和错题仅保存在此浏览器中，不上传或跨设备同步。清除网站数据或使用无痕窗口可能丢失记录。请使用私人设备。重复导入保留进度。</p>
 <a href="https://github.com/sallowayma-git/IELTS-practice/blob/v0.6.4/README.zh-CN.md" target="_blank" rel="noopener noreferrer">来源及使用声明 ↗</a>
 ${bank ? '<button class="btn small" id="atlas-remove">移除本机题库与私人记录</button>' : ""}</details>`;
    $p("#atlas-file").onchange = importZip;
    if (!bank) return;
    $p("#atlas-remove").onclick = async () => {
      if (
        !confirm("确定移除此账号在本浏览器里的私人题库、草稿和私人练习记录？")
      )
        return;
      const g = generation;
      try {
        await access(["archive", "review", "draft"], [null, null, null]);
        if (g === generation) {
          bank = draft = null;
          review = {};
          home();
        }
      } catch {
        toast("移除失败");
      }
    };
    const wrong = Object.values(review).reduce((n, r) => n + r.wrong.length, 0);
    $p("#personal").innerHTML =
      `<section class="card"><b>已练 ${Object.keys(review).length} / ${bank.papers.size} 篇　·　待复习 ${wrong} 题</b>
 <p>单篇 20 分钟。整卷按当前频率各抽 P1、P2、P3 一篇，共 40 题。分数按来源答案核对。</p>
 <div class="row">${draft ? '<button class="btn primary" id="atlas-resume">继续上次作答</button>' : ""}
 <button class="btn" id="atlas-mock">60 分钟整卷</button><button class="btn" id="atlas-wrong">私人错题</button></div></section>
 <div class="row filters">
 <select id="stage" aria-label="篇章"><option value="">所有篇章</option><option>P1</option><option>P2</option><option>P3</option></select>
 <select id="freq" aria-label="频率"><option value="">全部频率</option>${Object.entries(
   freq,
 )
   .map(([v, t]) => '<option value="' + v + '">' + t + "</option>")
   .join("")}</select>
 <select id="status" aria-label="进度"><option value="">所有进度</option><option value="new">未做</option><option value="done">已做</option><option value="wrong">有错题</option></select>
 <input type="search" id="query" placeholder="按中英文标题搜索" aria-label="搜索标题"></div>
 <div id="atlas-shelf"></div>`;
    for (const name of ["stage", "freq", "status", "query"]) {
      const el = $p("#" + name);
      el.value = filter[name];
      el.oninput = () => {
        filter[name] = el.value;
        filter.page = 0;
        shelf();
      };
    }
    $p("#atlas-mock").onclick = () => {
      const ids = [1, 2, 3].map(
        (k) =>
          shuffle(
            all().filter(
              (d) =>
                d.meta.category === "P" + k &&
                d.questionOrder.length === (k === 3 ? 14 : 13) &&
                (!filter.freq || filter.freq === d.meta.frequency),
            ),
          )[0]?.examId,
      );
      if (ids.includes(undefined)) return toast("该频率下不足以组卷");
      begin(ids);
    };
    $p("#atlas-wrong").onclick = () => {
      filter = { stage: "", freq: "", status: "wrong", query: "", page: 0 };
      home();
    };
    if (draft)
      $p("#atlas-resume").onclick = () => {
        run = draft;
        paper();
      };
    shelf();
  }
  function all() {
    return Array.from(bank.papers.values());
  }
  async function importZip(e) {
    const input = e.target,
      file = input.files[0],
      g = generation;
    if (!file) return;
    const info = $p("#import-info");
    input.disabled = true;
    info.textContent = "正在本机核对文件与题目…";
    try {
      const zip = file.slice(0, file.size, "application/zip");
      const parsed = await AtlasArchive.read(zip);
      if (g !== generation) return;
      const buffer = await zip.arrayBuffer();
      if (g !== generation) return;
      await access(["archive"], [buffer]);
      if (g !== generation) return;
      bank = parsed;
      home();
      toast("已导入 245 篇 · 244 份解析");
    } catch (error) {
      if (g === generation)
        info.textContent = error.message || "导入失败，请检查文件与可用空间";
    } finally {
      input.disabled = false;
      input.value = "";
    }
  }
  function shelf() {
    const list = all().filter(
      ({ examId: id, meta: m }) =>
        (!filter.stage || m.category === filter.stage) &&
        (!filter.freq || m.frequency === filter.freq) &&
        m.title.toLowerCase().includes(filter.query.trim().toLowerCase()) &&
        (!filter.status ||
          (filter.status === "new"
            ? !review[id]
            : filter.status === "wrong"
              ? review[id]?.wrong.length
              : review[id])),
    );
    const max = Math.max(1, Math.ceil(list.length / 12));
    filter.page = Math.min(max - 1, filter.page);
    $p("#atlas-shelf").innerHTML =
      `<p>${list.length} 篇 · 第 ${filter.page + 1} / ${max} 页</p>
 <div class="ac-grid">${list
   .slice(filter.page * 12, filter.page * 12 + 12)
   .map((d) => {
     const { examId: id, meta: m } = d,
       r = review[id];
     return `<section class="card"><span class="tag">${m.category} · ${freq[m.frequency]}</span> ${d.questionOrder.length} 题
 <h3>${esc(m.title)}</h3><div class="row"><button class="btn primary small" data-start="${id}">${r ? "再练" : "开始"}</button>
 ${r ? `<button class="btn small" data-see="${id}">复盘 ${r.score}/${r.total}</button>` : ""}
 ${r?.wrong.length ? `<button class="btn small" data-redo="${id}">重练 ${r.wrong.length} 道错题</button>` : ""}</div></section>`;
   })
   .join(
     "",
   )}</div><div class="row"><button class="btn" data-page="-1" ${filter.page === 0 ? "disabled" : ""}>上一页</button><button class="btn" data-page="1" ${filter.page + 1 === max ? "disabled" : ""}>下一页</button></div>`;
    $p("#atlas-shelf").onclick = (e) => {
      const { start, see, redo, page } = e.target.dataset;
      if (start) begin([start]);
      if (redo) begin([redo], review[redo].wrong);
      if (see) {
        run = {
          ids: [see],
          index: 0,
          answers: { [see]: review[see].answers },
          done: true,
        };
        paper();
      }
      if (page) {
        filter.page += +page;
        shelf();
        $p("#query").scrollIntoView({ block: "center" });
      }
    };
  }
  function begin(ids, wrong = null) {
    if (draft && !confirm("开始新练习会替换本机未交卷的草稿。继续吗？")) return;
    // Multi-select keys are a single unordered group. Retry the whole group together.
    if (wrong) {
      const retry = new Set(wrong);
      for (const g of bank.papers.get(ids[0]).questionGroups)
        if (isMulti(g) && g.questionIds.some((q) => retry.has(q)))
          g.questionIds.forEach((q) => retry.add(q));
      wrong = [...retry];
    }
    run = {
      ids,
      index: 0,
      answers: Object.fromEntries(ids.map((id) => [id, {}])),
      wrong,
      deadline: Date.now() + (wrong ? 0 : ids.length * 1200000),
    };
    if (wrong) run.deadline = null;
    remember();
    paper();
  }
  function remember() {
    draft = run;
    save(["draft"], [draft]);
  }
  function isMulti(group) {
    return /type=["']checkbox["']/i.test(group.bodyHtml);
  }
  function norm(s) {
    return String(s ?? "")
      .trim()
      .replace(/\s+/g, " ")
      .replace(/[’‘]/g, "'")
      .toLowerCase();
  }
  function accepted(key, answer) {
    return [key]
      .flat()
      .some((s) =>
        [s, s.replace(/\([^)]*\)\s*/g, ""), s.replace(/[()]/g, "")].some(
          (v) => norm(v) === norm(answer) && !!norm(answer),
        ),
      );
  }
  function grade(doc, answers) {
    const ok = {};
    for (const g of doc.questionGroups) {
      const ids = g.questionIds;
      if (!isMulti(g)) {
        for (const q of ids) ok[q] = accepted(doc.answerKey[q], answers[q]);
        continue;
      }
      const choices = new Set(
        ids.flatMap((q) => [doc.answerKey[q]].flat()).map(norm),
      );
      if (ids.length === 1) {
        const selected = new Set((answers[ids[0]] || "").split(",").map(norm));
        ok[ids[0]] =
          selected.size === choices.size &&
          [...selected].every((v) => choices.has(v));
      } else for (const q of ids) ok[q] = choices.delete(norm(answers[q]));
    }
    return ok;
  }
  function activeQs(d) {
    return run.wrong || d.questionOrder;
  }
  function tally() {
    let total = 0,
      answered = 0,
      hits = 0;
    for (const id of run.ids) {
      const d = bank.papers.get(id),
        a = run.answers[id],
        ok = grade(d, a);
      for (const q of activeQs(d)) {
        total++;
        if (norm(a[q])) answered++;
        if (ok[q]) hits++;
      }
    }
    return { total, answered, hits };
  }
  function finish(auto = false) {
    if (!run || run.done) return;
    const { total, answered } = tally();
    if (
      !auto &&
      !confirm(
        answered < total
          ? "还有 " + (total - answered) + " 题未答，确认交卷？"
          : "确认交卷？",
      )
    )
      return;
    for (const id of run.ids) {
      const d = bank.papers.get(id),
        answers = {
          ...(run.wrong ? review[id].answers : {}),
          ...run.answers[id],
        };
      const ok = grade(d, answers),
        wrong = d.questionOrder.filter((q) => !ok[q]);
      review[id] = {
        answers,
        wrong,
        score: d.questionOrder.length - wrong.length,
        total: d.questionOrder.length,
        ts: Date.now(),
      };
    }
    run.done = true;
    draft = null;
    save(["review", "draft"], [review, null]);
    paper();
    if (auto) toast("时间到，已在本机交卷");
  }
  function clock() {
    if (!run || run.done || !run.deadline) return;
    const sec = Math.ceil((run.deadline - Date.now()) / 1000);
    if (sec <= 0) return finish(true);
    $p("#atlas-clock").textContent = fmtTime(sec);
  }
  function pageChange(index) {
    run.index = index;
    run.tab = "text";
    if (!run.done) remember();
    paper();
  }
  function paper() {
    stop();
    const id = run.ids[run.index],
      doc = bank.papers.get(id),
      m = doc.meta,
      a = run.answers[id],
      done = run.done;
    const { total, answered, hits } = tally();
    const allowed = new Set(activeQs(doc)),
      ok = grade(doc, a);
    $("#app").classList.add("wide");
    $("#app").innerHTML =
      `<div class="row atlas-bar"><button class="btn small" id="atlas-back">${done ? "‹ 题库" : "保存并返回"}</button>
 ${run.ids.length > 1 ? run.ids.map((_, i) => `<button data-paper="${i}" class="btn small ${i === run.index ? "primary" : ""}">P${i + 1}</button>`).join("") : ""}
 <b id="atlas-clock"></b><span id="atlas-progress">${done ? "得分 " + hits : "已答 " + answered}/${total}</span>
 ${done ? "" : '<button class="btn primary small" id="atlas-finish">交卷</button>'}</div>
 <div class="row"><span class="tag">${m.category} · ${freq[m.frequency]}</span><strong>${esc(m.title)}</strong></div>
 <p class="muted fine">${done ? "答案及解析来自导入包，请自行核对。" : run.wrong ? "只需作答原题组中可编辑的题。" : "匹配题填写字母或罗马数字。保存并返回后倒计时继续。"} · 仅本机</p>
 <div class="rd-tabs"><button data-pane="text">文章</button><button data-pane="qs">题目</button></div>
 <div class="rd-layout"><article class="card rd-text atlas-doc"></article>
 <div class="rd-divider" id="rdDivider"><span></span></div>
 <section class="rd-qs atlas-doc"></section></div>`;
    const text = $p(".rd-text"),
      qs = $p(".rd-qs");
    function pane(key) {
      run.tab = key;
      text.classList.toggle("show", key === "text");
      qs.classList.toggle("show", key === "qs");
      document
        .querySelectorAll("[data-pane]")
        .forEach((b) => b.classList.toggle("active", b.dataset.pane === key));
    }
    pane(run.tab || "text");
    $p("#atlas-back").onclick = () => {
      if (!done) remember();
      home();
      window.scrollTo(0, 0);
    };
    document
      .querySelectorAll("[data-pane]")
      .forEach((b) => (b.onclick = () => pane(b.dataset.pane)));
    document
      .querySelectorAll("[data-paper]")
      .forEach((b) => (b.onclick = () => pageChange(+b.dataset.paper)));
    if (!done) $p("#atlas-finish").onclick = () => finish();
    const rendered = new Set();
    function update() {
      const t = tally();
      $p("#atlas-progress").textContent = "已答 " + t.answered + "/" + t.total;
      remember();
    }
    function field(q, type = "text", value = "", options = []) {
      if (!doc.questionOrder.includes(q)) return document.createTextNode("");
      rendered.add(q);
      const el = document.createElement(type === "select" ? "select" : "input");
      el.setAttribute("aria-label", "第 " + doc.questionDisplayMap[q] + " 题");
      el.dataset.atlasQ = q;
      el.autocomplete = "off";
      el.disabled = done || !allowed.has(q);
      el.spellcheck = false;
      if (type === "radio") {
        el.type = "radio";
        el.name = "atlas-" + q;
        el.value = value;
        el.checked = norm(a[q]) === norm(value);
      } else {
        if (type === "select")
          for (const [v, t] of options) el.add(new Option(t, v));
        else {
          el.type = "text";
          el.placeholder = "Q" + doc.questionDisplayMap[q];
        }
        el.value = a[q] || "";
      }
      el.oninput = () => {
        a[q] = el.value;
        for (const other of document.querySelectorAll(
          '[data-atlas-q="' + q + '"]',
        )) {
          if (other !== el && other.type !== "radio") other.value = el.value;
        }
        update();
      };
      return el;
    }
    function checkbox(g, value) {
      const ids = g.questionIds,
        limit = ids.flatMap((q) => [doc.answerKey[q]].flat()).length;
      const el = document.createElement("input");
      el.type = "checkbox";
      el.value = value;
      const selected = () =>
        ids.flatMap((q) => (a[q] || "").split(",")).filter(Boolean);
      el.checked = selected().includes(value);
      el.disabled = done || !ids.some((q) => allowed.has(q));
      ids.forEach((q) => rendered.add(q));
      el.onchange = () => {
        const values = new Set(selected());
        if (el.checked) values.add(value);
        else values.delete(value);
        if (values.size > limit) {
          el.checked = false;
          toast("最多选择 " + limit + " 项");
          return;
        }
        ids.forEach(
          (q, i) =>
            (a[q] =
              ids.length === 1 ? [...values].join(",") : [...values][i] || ""),
        );
        update();
      };
      return el;
    }
    // The source stays in inert template content. Create new allowed elements,
    // never attach original nodes, handlers, styles, forms or remote resources.
    function append(target, html, group) {
      if (!html) return;
      const template = document.createElement("template");
      template.innerHTML = html;
      function visit(node, to) {
        if (node.nodeType === 3) {
          to.append(node.data);
          return;
        }
        const tag = node.localName;
        if (!tag) return;
        if (tag === "input" || tag === "select") {
          const f =
            node.type === "checkbox" && group
              ? checkbox(group, node.value)
              : field(
                  node.name,
                  tag === "select"
                    ? "select"
                    : node.type === "radio"
                      ? "radio"
                      : "text",
                  node.value,
                  tag === "select"
                    ? [...node.options].map((o) => [o.value, o.text])
                    : [],
                );
          to.append(f);
          return;
        }
        if (tag === "img") {
          const blob = bank.images.get(node.getAttribute("src"));
          if (blob) {
            const src = URL.createObjectURL(blob);
            urls.push(src);
            const img = new Image();
            img.alt = node.alt;
            img.src = src;
            to.append(img);
          }
          return;
        }
        if (
          !/^(p|strong|b|i|em|u|small|sup|sub|div|span|label|a|br|hr|h[1-6]|li|ol|ul|table|thead|tbody|td|tr|th|caption|blockquote|section)$/.test(
            tag,
          )
        )
          return;
        const el = document.createElement(tag === "a" ? "span" : tag);
        if (tag === "ol" && node.type === "A") el.type = "A";
        if (tag === "th" || tag === "td") {
          el.rowSpan = node.rowSpan;
          el.colSpan = node.colSpan;
        }
        for (const child of node.childNodes) visit(child, el);
        const q = node.getAttribute("data-question");
        if (q && !rendered.has(q)) el.append(field(q));
        to.append(el);
      }
      for (const child of template.content.childNodes) visit(child, target);
    }
    for (const block of doc.passage.blocks)
      append(text, block.html || block.bodyHtml);
    const note = bank.notes.get(id);
    if (done && note?.passageNotes?.length) {
      const el = document.createElement("details");
      el.innerHTML =
        "<summary>原包段落笔记</summary>" +
        note.passageNotes
          .map((x) => "<p>" + esc(x.label) + " " + esc(x.text) + "</p>")
          .join("");
      text.append(el);
    }
    for (const group of doc.questionGroups) {
      if (!group.questionIds.some((q) => allowed.has(q))) continue;
      const card = document.createElement("section");
      card.className = "card";
      append(card, group.leadHtml, group);
      append(card, group.bodyHtml, group);
      for (const q of group.questionIds)
        if (!rendered.has(q)) {
          card.append("Q" + doc.questionDisplayMap[q] + " ", field(q));
        }
      if (done) {
        const multi = isMulti(group);
        const result = document.createElement("div");
        result.innerHTML = multi
          ? `<p>多选参考 · ${esc(group.questionIds.flatMap((q) => doc.answerKey[q]).join(" / "))}（顺序不限）</p>`
          : "";
        for (const q of group.questionIds.filter((q) => allowed.has(q))) {
          const expected = [doc.answerKey[q]].flat().join(" / ");
          result.innerHTML += `<div class="explain ${ok[q] ? "ok" : "bad"}">${ok[q] ? "✓" : "✗"} Q${esc(doc.questionDisplayMap[q])}　作答 ${esc(a[q] || "未答")} ${multi ? "" : " · 答案 " + esc(expected)}</div>`;
        }
        card.append(result);
      }
      qs.append(card);
    }
    if (done) {
      const notes = document.createElement("section");
      notes.className = "card";
      notes.innerHTML =
        "<h3>原包解析</h3>" +
          (note?.questionExplanations || [])
            .map(
              (g) =>
                `<details><summary>${esc(g.sectionTitle || "解析")}</summary><div class="lines">${esc(g.items?.length ? g.items.map((item) => item.text).join("\n\n") : g.text)}</div></details>`,
            )
            .join("") || "";
      if (!note?.questionExplanations?.length)
        notes.append("本篇没有配套题解，仅展示原包答案。");
      qs.append(notes);
    }
    bindRdDivider();
    window.scrollTo(0, 0);
    if (!done && run.deadline) {
      timer = setInterval(clock, 1000);
      clock();
    }
  }
  // Browser test hook
  return { enter, leave };
})();
