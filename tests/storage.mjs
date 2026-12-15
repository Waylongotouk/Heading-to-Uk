// Isolate the production persistence functions with an in-memory PostgREST double.
import vm from "node:vm";
import fs from "node:fs";
import assert from "node:assert/strict";
const src = fs.readFileSync("js/app.js", "utf8");
const rows = new Map();
const ctx = vm.createContext({
  clearTimeout,
  setTimeout,
  document: { addEventListener() {} },
  window: { addEventListener() {} },
  applyTheme() {},
  updateBadges() {},
  toast() {},
  fail: false,
  warnings: [],
  sb: {
    from(t) {
      assert.equal(t, "user_data");
      const q = {
        select() {
          return q;
        },
        eq(k, v) {
          q[k] = v;
          return q;
        },
        update(row) {
          q.row = row;
          return q;
        },
        insert(row) {
          q.row = row;
          q.user_id = row.user_id;
          return q;
        },
        maybeSingle() {
          return ctx.fail ? { error: Error() } : { data: rows.get(q.user_id) };
        },
        single() {
          if (rows.get(q.user_id)?.updated_at !== q.updated_at)
            return { error: Error("conflict") };
          rows.set(q.user_id, q.row);
          return { data: q.row };
        },
      };
      return q;
    },
  },
});
const run = (s) => vm.runInContext(s, ctx);
run(
  src.slice(src.indexOf("let user"), src.indexOf("function allQuestions")) +
    src.slice(
      src.indexOf("function localKey"),
      src.indexOf("function recordAttempt"),
    ) +
    "\nsaveWarning=msg=>warnings.push(msg)",
);
rows.set("A", {
  data: { wrongIds: ["jw-s1"], unknown: "kept" },
  updated_at: new Date().toISOString(),
});
await run("user={id:'A'};loadData()");
await run("data.academic.goal=7;saveData();flush()");
assert.equal(rows.get("A").data.unknown, "kept");
assert.equal(rows.get("A").data.wrongIds[0], "jw-s1");
assert.equal(rows.get("A").data.academic.goal, 7);
rows.get("A").updated_at = "newer";
await run("data.academic.goal=6.5;saveData();flush()");
assert.equal(rows.get("A").data.academic.goal, 7);
assert.equal(ctx.warnings.length, 1);
await run("user={id:'B'};loadData()");
await run("saveData();flush()");
assert.equal(rows.get("B").data.wrongIds.length, 0);
ctx.fail = true;
await run("user={id:'A'};loadData()");
await run("saveData();flush()");
assert.equal(rows.get("A").data.unknown, "kept");
assert.equal(ctx.warnings.length, 2);
console.log(
  "PASS: preserve old fields, reject stale writes, isolate new accounts, prevent writes on failed reads",
);
