"use strict";
// The only accepted input is the unmodified runtime ZIP published by Atlas.
// Never run an imported script. Only decode JSON literals, plus four local diagrams.
const AtlasArchive = (() => {
  const version = "0.6.4";
  const url =
    "https://github.com/sallowayma-git/IELTS-practice/releases/download/v0.6.4/ielts-practice-0.6.4.zip";
  const hash =
    "13a77225b8ca667e3e6a969d3730e52330b4b2c338f21b58567d4f1a4d6d223a";
  const invalid = () => {
    throw Error(
      "请使用上方链接下载的原版 Atlas v0.6.4 ZIP，不要解压或重新打包。",
    );
  };
  const decode = new TextDecoder("utf-8", { fatal: true });
  async function read(file) {
    if (file.size !== 8849574) invalid();
    if (!window.crypto?.subtle || !window.DecompressionStream)
      throw Error("请使用新版 Safari、Chrome 或 Edge，通过 HTTPS 打开网站。");
    const bytes = await file.arrayBuffer();
    const digest = await crypto.subtle.digest("SHA-256", bytes);
    if (
      Array.from(new Uint8Array(digest), (n) =>
        n.toString(16).padStart(2, "0"),
      ).join("") !== hash
    )
      invalid();
    // Classic ZIP directory layout is fixed by the hash above.
    const buf = new DataView(bytes);
    const u16 = (n) => buf.getUint16(n, true),
      u32 = (n) => buf.getUint32(n, true);
    const end = bytes.byteLength - 22;
    if (u32(end) !== 0x06054b50) invalid();
    const papers = new Map(),
      notes = new Map(),
      images = new Map();
    let cursor = u32(end + 16);
    for (let i = 0; i < u16(end + 10); i++) {
      if (u32(cursor) !== 0x02014b50) invalid();
      const length = u16(cursor + 28),
        size = u32(cursor + 20),
        method = u16(cursor + 10),
        header = u32(cursor + 42);
      const name = decode.decode(new Uint8Array(bytes, cursor + 46, length));
      cursor += 46 + length + u16(cursor + 30) + u16(cursor + 32);
      const entry = name.match(
        /^assets\/generated\/reading-(exams|explanations)\/(p[123]-(?:high|medium|low)-\d+)\.js$/,
      );
      const img = name.match(
        /^assets\/generated\/reading-exams\/(media\/[\w-]+\.(png|avif))$/,
      );
      if (!entry && !img) continue;
      const start = header + 30 + u16(header + 26) + u16(header + 28);
      let block = bytes.slice(start, start + size);
      if (method === 8) {
        let stream;
        try {
          stream = new DecompressionStream("deflate-raw");
        } catch {
          throw Error("浏览器缺少 ZIP 解压支持，请更新系统或浏览器。");
        }
        block = await new Response(
          new Blob([block]).stream().pipeThrough(stream),
        ).arrayBuffer();
      } else if (method !== 0) invalid();
      if (img) {
        images.set(img[1], new Blob([block], { type: "image/" + img[2] }));
        continue;
      }
      const source = decode.decode(block);
      const match = source.match(
        /\.register\("[^"]+",\s*(\{[\s\S]*\})\s*\);\s*\}\)/,
      );
      if (!match) invalid();
      const doc = JSON.parse(match[1]);
      if (doc.examId !== entry[2]) invalid();
      if (entry[1] === "explanations") {
        notes.set(doc.examId, doc);
        continue;
      }
      const keys = new Set(doc.questionGroups.flatMap((g) => g.questionIds));
      if (
        doc.schemaVersion !== "ReadingExamSourceV1" ||
        papers.has(doc.examId) ||
        keys.size !== doc.questionOrder.length ||
        !doc.questionOrder.every(
          (q) => keys.has(q) && doc.answerKey[q] && /^q\d+$/.test(q),
        )
      )
        invalid();
      papers.set(doc.examId, doc);
    }
    if (papers.size !== 245 || notes.size !== 244 || images.size !== 4)
      invalid();
    return { papers, notes, images };
  }
  return { read, url, version };
})();
