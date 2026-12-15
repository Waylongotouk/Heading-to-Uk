// Source text: Darwin, On the Origin of Species, ch. III (public domain).
// Prompts and teaching notes are original simulations.
const extraTypes = {
  ynng: "作者观点 Y/N/NG",
  feature: "特征匹配",
  summary: "摘要填空",
  note: "笔记填空",
  table: "表格填空",
  flow: "流程填空",
  diagram: "图示标注",
  short: "简答",
  sentence: "句子填空",
  wordlist: "摘要选词",
};
function textAnswer(q) {
  return [
    "fill",
    "summary",
    "note",
    "table",
    "flow",
    "diagram",
    "short",
    "sentence",
  ].includes(q.type);
}
const stance = ["Yes", "No", "Not Given"];
const species = ["Desert plant", "Mistletoe", "Elephant", "Wild horses"];
const darwinTasks = [
  [
    "ynng",
    "The author considers reproductive success central to his definition.",
    0,
    "which is more important",
    "success in leaving progeny → reproductive success",
    "括号里的比较级强调繁衍比个体存活更重要，题干的 central 与此一致。",
    stance,
  ],
  [
    "ynng",
    "The author believes that mistletoe and its host are straightforward examples of direct rivals.",
    1,
    "only in a far-fetched sense",
    "far-fetched → difficult to justify",
    "only 限制了适用范围。作者认为把依赖关系说成直接竞争很牵强，与 straightforward 相反。",
    stance,
  ],
  [
    "ynng",
    "In the author’s view, drought kills more plants than competition does.",
    2,
    "against the drought",
    "drought → lack of moisture",
    "作者用干旱解释依赖关系，没有比较两种死因的数量。提及双方不能推出大小关系。",
    stance,
  ],
  [
    "feature",
    "Which organism illustrates competition to attract a seed carrier?",
    1,
    "tempt birds to devour",
    "tempt → attract",
    "沿着 disseminated by birds 找主语。鸟吃果实传播种子，竞争者是吸引鸟的植物。",
    species,
  ],
  [
    "feature",
    "Which example gives a deliberately conservative breeding estimate?",
    2,
    "under the mark",
    "under the mark → conservative",
    "作者在估计大象繁殖年龄和数量时特意低估，避免夸大增长。",
    species,
  ],
  [
    "summary",
    "Summary • ONE WORD. A desert plant depends on ___ rather than literally fighting drought.",
    "moisture",
    "dependent on the moisture",
    "depends on → is dependent on",
    "rather than 后的字面表述被修正。需抄录介词 on 后的核心名词。",
  ],
  [
    "note",
    "Notes • ONE WORD. Seed dispersal agents for mistletoe: ___",
    "birds",
    "disseminated by birds",
    "disseminate → disperse",
    "找被动语态的施动者，by 后是复数名词。",
  ],
  [
    "table",
    "Table • ONE WORD or A NUMBER. Annual plant | seeds per plant: 2 | years to reach one million: ___",
    "twenty",
    "in twenty years there would be",
    "reach → there would be",
    "Linnæus 的假设中 two 是种子数量，时间单位 years 前为 twenty。",
    null,
    ["20"],
  ],
  [
    "flow",
    "Flow • ONE WORD. Favourable conditions → less ___ of young and old → rapid increase.",
    "destruction",
    "less destruction of the old",
    "lower mortality → less destruction",
    "定位 D 段末尾因果链。原文否认繁殖力突然增强，强调死亡减少。",
  ],
  [
    "diagram",
    "Label the life cycle • ONE WORD. Parent plant → 1,000 seeds → one reaches [ ___ ] → next generation.",
    "maturity",
    "only one comes to maturity",
    "reaches → comes to",
    "one 是成熟的数量，空格要求生长阶段，填 to 后面的名词。",
  ],
  [
    "short",
    "ONE WORD. Whose doctrine is extended beyond human populations?",
    "Malthus",
    "doctrine of Malthus",
    "extended → applied",
    "B 段 doctrine 后接人名，不要误选 C 段负责数量计算的人。",
  ],
  [
    "sentence",
    "ONE WORD. Dr Falconer describes plants brought to India from ___.",
    "America",
    "imported from America",
    "brought → imported",
    "India 是目的地；定位 from 引出的来源地。注意另一例 La Plata 的来源是 Europe。",
  ],
  [
    "wordlist",
    "Summary • Select a word. The author values observed cases above purely ___ projections.",
    1,
    "better evidence on this subject than mere theoretical",
    "projections → calculations",
    "better ... than 给出证据优先级，mere 修饰的 theoretical 表示理论预测。",
    ["seasonal", "theoretical", "historical", "geographical"],
  ],
  [
    "single",
    "Why does the writer discuss several examples of introduced species?",
    2,
    "there has consequently been less destruction",
    "survival → less destruction",
    "D 段依次排除生育力突然变化的解释，提出有利环境让更多个体存活并繁殖。",
    [
      "To date the discovery of new habitats",
      "To prove an increase in fertility",
      "To explain population growth through improved survival",
      "To show that all species grow equally fast",
    ],
  ],
];
function classic(paragraphs) {
  return {
    id: "ac-darwin",
    title: "The Struggle for Existence",
    topic: "科学史 · Darwin 1859 公版节选",
    level: "P3",
    paragraphs,
    questions: darwinTasks.map(
      (
        [type, stem, answer, locate, synonyms, explanation, options, accept],
        i,
      ) => ({
        id: "ac-darwin-" + (i + 1),
        type,
        stem,
        answer,
        locate,
        synonyms,
        explanation,
        options: options || [],
        accept: accept || [],
      }),
    ),
  };
}
const syntaxNotes = {
  "rd-hist-01": [
    "At the same time, publishing precise coordinates",
    "动名词短语 publishing precise coordinates 整体作主语。so 后才是研究者采取的措施。区分公开精确位置的风险与发布概略图的目的。",
  ],
  "rd-lin-01": [
    "The method has limits",
    "主干是 The method has limits。since 表原因，borrowing and parallel development 是并列主语。mimic 表示产生相似表象，并不能证明共同起源。",
  ],
  "rd-space-01": [
    "Free from the vibrations",
    "Free from… 作原因状语，主语是 LISA。逗号后的 events 是同位说明，too…for… 表明地面设备的局限。should 表预测。",
  ],
  "ac-darwin": [
    "Hence, as more individuals",
    "Hence 引出结论，as 引导原因，than can possibly survive 是省略了重复成分的比较从句。主干 there must … be a struggle，either … or 列举竞争的不同对象。",
  ],
};
Object.assign(syntaxNotes, {
  "ac-cc2-p3": [
    "The basal ganglia",
    "主语由两个脑区并列构成。括号补充时间范围，which 回指 micro-timing 的功能，切勿把它理解成新的计时机制。",
  ],
  "ac-cc3-p3": [
    "The widely accepted framework",
    "proposed by… 是过去分词短语修饰 framework。谓语是 establishes，冒号后各并列分句列举标准，must 表示必要条件。",
  ],
  "ac-cc4-p3": [
    "The subjective, internal",
    "破折号之间是同位说明。主干为 experience is so … that …。that 引出结果，第二个 it 仍指主观体验。",
  ],
  "ac-cc5-p3": [
    "For decades, classical",
    "主句是 biochemistry presupposed，that 从句交代过去的假设。rendering 引出假设的结果，不能当成作者的最终结论。",
  ],
  "ac-cc8-p3": [
    "The digital security",
    "主干 infrastructure relies on paradigms。that 引入定语从句，破折号间的 from … to … 给出应用范围，almost 表明程度有限制。",
  ],
});
