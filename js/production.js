// Original prompts, model responses and teaching notes. No past-paper claims.
const writing = [
  [
    "柱图",
    "The chart compares the percentage of commuters who cycled in three towns in 2010 and 2025. Summarise the main features and make comparisons.",
    "North:12,32|East:20,24|West:30,18",
  ],
  [
    "折线图",
    "The graph shows the percentage of households using solar power in 2010, 2015 and 2020. Summarise trends and compare the regions.",
    "Coast:5,12,28|Inland:3,8,15",
  ],
  [
    "表格",
    "Compare the average minutes per day spent on activities by undergraduates and postgraduates.",
    "Reading:45,75|Sport:40,25|Travel:30,20",
  ],
  [
    "饼图",
    "Compare how two libraries allocated their annual budgets. Figures are percentages.",
    "Books:50,30|Staff:35,40|Digital:15,30",
  ],
  [
    "地图",
    "The plans show a waterfront before and after redevelopment. North is at the top. Describe the changes.",
    "2000|Factory,Car park,Shops,Road,Road,Road,Pier,Warehouse,Park|2025|Flats,Library,Shops,Cycleway,Cycleway,Cycleway,Pier,Market,Park",
  ],
  [
    "流程",
    "Describe how waste paper is recycled into new notebooks.",
    "Collection → Sorting → Shredding → Mixing with water → Filtering → Rolling → Drying → Binding",
  ],
  [
    "组合图",
    "Compare museum visits (thousands) and the percentage of visitors under 18 in 2018 and 2024.",
    "Visits (000s):40,65|Under 18 (%):25,20",
  ],
  [
    "观点",
    "Universities should offer all lectures online as well as in person. To what extent do you agree or disagree?",
  ],
  [
    "双边讨论",
    "Some people think public transport should be free. Others prefer spending on more frequent services. Discuss both views and give your opinion.",
  ],
  [
    "利弊权衡",
    "Increasing numbers of students take a year off before university. Do the advantages outweigh the disadvantages?",
  ],
  [
    "问题与对策",
    "Many cities struggle to provide affordable homes near jobs. What problems does this cause and how could they be addressed?",
  ],
  [
    "双问",
    "Fewer young people repair broken household goods. Why is this happening? What effects might this have on society?",
  ],
  [
    "正负发展",
    "Employers increasingly use automated tools to shortlist applicants. Is this a positive or negative development?",
  ],
  [
    "观点",
    "Public funds should support scientific research only when its practical uses are clear. To what extent do you agree?",
  ],
  [
    "双边讨论",
    "Some believe children learn best by competing, while others favour cooperation. Discuss both views and give your opinion.",
  ],
  [
    "利弊权衡",
    "More employees are moving away from cities to work remotely. Do the benefits outweigh the drawbacks?",
  ],
  [
    "双问",
    "Many university graduates start a career unrelated to their degree. Why is this? Should universities change their courses in response?",
  ],
];
const speaking = [
  [
    [
      "Study",
      "What do you enjoy most about your studies?",
      "I like figuring out why a program fails. Fixing a tiny bug can make a whole afternoon feel worthwhile.",
      "figure out · 找出原因",
    ],
    [
      "Home",
      "Where do you go to relax in your neighbourhood?",
      "There is a path along the river. I head there after dinner because the traffic dies down by then.",
      "die down · 逐渐减弱",
    ],
    [
      "Reading",
      "Do you prefer printed books?",
      "For long novels, yes. I find it easier to pick up where I left off on paper.",
      "pick up where I left off · 接着上次继续",
    ],
    [
      "Travel",
      "How do you get around on weekdays?",
      "I usually walk unless it is pouring. The bus gets stuck in traffic around eight.",
      "get stuck in traffic · 堵车",
    ],
    [
      "Food",
      "Have your eating habits changed recently?",
      "I cook in batches now. That saves me ordering takeaway when I get home late.",
      "in batches · 分批",
    ],
    [
      "Technology",
      "Which app do you use most for learning?",
      "I keep a voice diary on my phone. Playing it back helps me spot words I rush through.",
      "play back · 回放",
    ],
    [
      "Plans",
      "What would you like to study in the future?",
      "I am leaning towards data science because I like finding patterns in messy information.",
      "lean towards · 倾向于",
    ],
    [
      "Leisure",
      "Do you spend much time outdoors?",
      "I make a point of going for a walk at lunchtime, even in winter.",
      "make a point of · 特意做",
    ],
  ],
  [
    [
      "Learning",
      "Describe a difficult skill you learned. Say what it was, who helped, how you practised and why it mattered.",
      "I used to freeze during presentations. A classmate suggested recording just the opening minute. Hearing myself rush made me slow down. Within a month I could look up from my notes and actually speak to the audience.",
      "freeze up · 紧张得说不出话",
    ],
    [
      "Place",
      "Describe a quiet place you discovered. Say where it is, how you found it, what you do there and how it makes you feel.",
      "I stumbled across a tiny courtyard behind our library while looking for a shortcut. I now take my lunch there. Ten minutes away from screens makes the rest of the day feel manageable.",
      "stumble across · 偶然发现",
    ],
    [
      "People",
      "Describe someone who changed your mind. Explain who they are, what you disagreed about, what they said and what changed.",
      "My tutor asked me to explain a graph without numbers. I thought it was impossible until she covered the labels. Suddenly the overall trend stood out.",
      "stand out · 突显",
    ],
    [
      "Object",
      "Describe a useful gift. Say who gave it to you, when, how you use it and why you value it.",
      "My sister gave me a battered notebook before I left home. She wrote a family recipe on page one. Every time I add a recipe I think of her.",
      "battered · 用旧的",
    ],
    [
      "Event",
      "Describe a time you solved a problem with others. Say when, what went wrong, what you did and how it ended.",
      "Our exhibition space flooded overnight. We divided up the calls, found a cafe willing to help and hung the photos there by noon.",
      "divide up · 分配",
    ],
    [
      "Journey",
      "Describe a trip that did not go as planned. Include the destination, the problem, your response and the outcome.",
      "When our train was cancelled we hired bikes instead. We ended up finding a village market that turned out to be the highlight of the trip.",
      "end up doing · 最后竟然",
    ],
  ],
  [
    [
      "Learning",
      "Should employers pay for adults to learn new skills?",
      "When a course benefits the whole team, it seems fair to share the cost. Small firms might need a subsidy, though.",
      "share the cost · 分担费用",
    ],
    [
      "Place",
      "How can planners protect quiet spaces in dense cities?",
      "They could set aside small courtyards near busy streets. Access matters as much as size, particularly for older residents.",
      "set aside · 留出",
    ],
    [
      "People",
      "Why do some people distrust professional advice?",
      "Experts sometimes gloss over uncertainty. Explaining the limits of the evidence could make the advice more credible.",
      "gloss over · 一带而过",
    ],
    [
      "Object",
      "Should manufacturers be responsible for repairing their goods?",
      "A minimum repair period could discourage waste, provided spare parts remain affordable.",
      "provided · 条件是",
    ],
    [
      "Event",
      "How should schools assess teamwork?",
      "Peer feedback can reveal work that teachers miss, although it needs to be balanced against individual evidence.",
      "balance against · 权衡",
    ],
    [
      "Journey",
      "Can tourism benefit small communities without changing their character?",
      "Local ownership can keep revenue in the area. Visitor limits may still be necessary when housing is scarce.",
      "local ownership · 本地持有",
    ],
    [
      "Education",
      "Will overseas degrees remain attractive?",
      "That depends partly on cost. Living abroad builds independence, but a large debt can offset that advantage.",
      "offset · 抵消",
    ],
    [
      "Transport",
      "Why might cheaper public transport fail to reduce car use?",
      "If buses run only once an hour, a lower fare does little to help someone starting an early shift.",
      "do little to · 作用有限",
    ],
  ],
];
const models = [
  [
    `The chart shows how many people travelled to work by bike in three towns in 2010 and 2025, as a percentage of commuters in each town.

Overall, the figures went up in North and East but went down in West. North had the lowest figure at the start and it had the highest figure at the end.

In 2010, 12% of people in North cycled to work. The number was higher in East, at 20%. In West the percentage was 30%, so cycling was more popular there than in the other two places.

In 2025 the figure for North was 32%. This was an increase of 20 percentage points. East also saw a rise, but it was smaller, from 20% to 24%. The figure in West fell from 30% to 18%. This means that in 2025 West was six percentage points below East and fourteen points below North. The difference between the highest and lowest figures was smaller in 2025.`,
    `The chart compares the proportions of commuters travelling by bicycle in North, East and West in two years, fifteen years apart.

The most striking change was a reversal in the positions of North and West. While cycling became substantially more common in North, the only town to record a decline was West. East retained its middle position despite a modest increase.

In 2010, three in ten commuters in West travelled by bike, compared with just one in five in East. At 12%, the corresponding share in North was less than half that in West. By 2025, however, North had gained 20 percentage points to reach 32%, exceeding even the highest share recorded in the earlier year.

Over the same period, the proportion in West fell by two fifths to 18%. This left it six percentage points behind East, where the share edged up to 24%. Overall, the gap between the highest and lowest rates narrowed from 18 to 14 percentage points.`,
  ],
  [
    `Some people want universities to provide an online version of every lecture. I agree with this idea in most cases because students sometimes miss classes and recordings are also useful for revision. However, there are some situations where a recording would be a problem.

Firstly, students cannot always travel to university. For example, a student who is ill might have to stay at home for a week. If there is a video of each lecture, this student can study the same material as the rest of the class. This is better than asking friends for notes because friends may leave out some important details. It also means that students do not have to come to class when they are sick.

Secondly, watching lectures again can help students understand difficult ideas. When I study maths, I sometimes need more time to understand a calculation. In a lecture the teacher has to continue because there are many other students. With a video I can stop and try the calculation myself. I can also go back to a part that I did not understand.

On the other hand, some lectures include private information. For instance, a doctor might describe a patient to medical students. It would be wrong to share a video of this discussion without permission. In this situation the teacher could provide a summary instead.

In conclusion, I think universities should normally put lectures online as well as teach them in person. This would help students keep up with their courses and revise, although universities should make exceptions when people need privacy.`,
    `Whether a student can attend a lecture at a particular hour should rarely determine whether they can access its content. I would therefore make online access the default for university lectures, while allowing lecturers to withhold material when recording it would undermine the teaching itself.

The strongest argument for a second route into a lecture concerns continuity. A student caring for a relative may be able to devote several hours a day to study without being free at nine on a Tuesday. A recording lets that student follow the same sequence of examples as classmates. This matters particularly on courses where a missed demonstration leaves a gap that becomes apparent only several weeks later, when students are expected to apply the technique independently.

Even students who attend in person stand to gain. Consider a lecturer who derives a formula while explaining why an apparently simpler approach fails. Students intent on copying each line may miss the reasoning behind it. If they know they can retrieve the calculation later, they can concentrate on the argument and ask a useful question while the lecturer is still there.

A blanket requirement, however, could deprive both audiences of valuable material. A visiting clinician might be willing to discuss an anonymised case in a room of trainees but reluctant to leave a permanent digital record. Where that concern is justified, a written reconstruction using fictional details would preserve much of the educational value at considerably less risk.

Universities should consequently guarantee access to the substance of a lecture. In most circumstances a recording is the simplest way to honour that commitment, provided staff retain discretion over genuinely sensitive material.`,
  ],
];
