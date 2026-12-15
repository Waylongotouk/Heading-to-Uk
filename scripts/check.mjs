import fs from "node:fs";
import vm from "node:vm";
import assert from "node:assert/strict";
const json = (name) => JSON.parse(fs.readFileSync("ielts/" + name + ".json"));
const ctx = vm.createContext({ window: {} });
for (const name of [
  "data",
  "passages1",
  "passages2",
  "passages3",
  "passages4",
  "academic-bank",
  "production",
]) {
  vm.runInContext(fs.readFileSync("js/" + name + ".js", "utf8"), ctx);
}
const { QUESTION_BANK: base, PASSAGES: passages } = ctx.window;
passages.push(ctx.classic(json("darwin")));
const ids = new Set();
function unique(id) {
  assert(id && !ids.has(id), id);
  ids.add(id);
}
function check(q) {
  unique(q.id);
  assert(q.explanation && q.stem, q.id);
  if (ctx.textAnswer(q)) assert.equal(typeof q.answer, "string");
  else
    for (const n of [q.answer].flat())
      assert(Number.isInteger(n) && q.options[n], q.id);
}
base.forEach(check);
for (const p of passages) {
  unique(p.id);
  assert(new Set(p.questions.map((q) => q.stem)).size === p.questions.length);
  for (const q of p.questions) {
    check(q);
    assert(
      q.synonyms && q.locate && p.paragraphs.some((t) => t.includes(q.locate)),
      q.id,
    );
    if (p.id === "ac-darwin" && ctx.textAnswer(q))
      assert(p.paragraphs.join(" ").includes(q.answer));
  }
}
const sections = json("listening");
assert.equal(sections.length, 4);
sections.forEach(({ items }, i) => {
  assert(fs.statSync("ielts/s" + (i + 1) + ".mp3").size > 100000);
  assert.equal(items.length, 10);
  let prev = -1;
  for (const q of items) {
    unique(q.id);
    assert(q.cues[0][0] >= prev && q.end > q.cues.at(-1)[0]);
    prev = q.end;
    assert(
      q.cues
        .map((c) => c[1])
        .join(" ")
        .toLowerCase()
        .includes(q.accept[0].toLowerCase()),
      q.id,
    );
  }
});
for (const s of vm.runInContext("[...writing,...speaking.flat()]", ctx))
  unique(s[1]);
console.log(
  "Validated",
  base.length,
  "bank questions,",
  passages.reduce((n, p) => n + p.questions.length, 0),
  "reading, 40 listening, writing/speaking prompts",
);
const cc = json("open");
assert.equal(cc.papers.length, 15);
assert.equal(cc.audio.length, 8);
assert.equal(cc.tasks.length, 4);
for (const p of cc.papers) {
  unique(p.id);
  assert.equal(p.questions.length, p.level === "P2" ? 14 : 13);
  for (const q of p.questions) {
    check(q);
    assert(
      q.options.length <= 9 &&
        !q.stem.includes("{{") &&
        p.paragraphs.some((s) => s.includes(q.locate)),
      q.id,
    );
  }
}
for (const s of cc.audio) {
  assert.equal(s.items.length, 10);
  assert(
    s.src.startsWith(
      "https://raw.githubusercontent.com/LuchoBazz/ielts-ai-dataset/",
    ) || fs.existsSync(s.src),
  );
  for (const q of s.items) {
    unique(q.id);
    assert(q.accept[0] && q.stem);
  }
}
const notes = vm.runInContext("syntaxNotes", ctx);
for (const p of passages.concat(cc.papers).filter((p) => p.level === "P3")) {
  assert(
    p.paragraphs.some((s) => s.includes(notes[p.id][0])),
    p.id,
  );
}
console.log(
  "CC BY additions verified: 200 reading, 80 listening and 4 writing tasks",
);
