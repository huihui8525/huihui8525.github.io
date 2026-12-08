"use strict";

(() => {
  const examples = Object.freeze({
    "english1-2022": {
      year: "2022",
      title: "去听听肯定有好处",
      core: "面对非本专业讲座，一人认为无用，另一人愿意去听，突出跨领域学习和拓宽知识边界。",
      categoryCode: "A",
      categoryName: "个人品质／个人选择／学习成长",
      t: "learning beyond a single field",
      tCn: "超越单一领域进行学习",
      p: "thoughtful choices, sustained effort and consistent action",
      pCn: "审慎选择、持续努力和一致行动",
      g: "personal growth and long-term development",
      gCn: "个人成长与长期发展",
      chinese: "综合来看，上述分析既凸显了超越单一领域进行学习的重要性，也说明需要长期、切实地付诸行动。关键在于通过审慎选择、持续努力和一致行动把这种认识转化为实践。如此一来，与超越单一领域进行学习相关的积极益处才能随着时间得到更充分实现，并促进个人成长与长期发展。"
    },
    "english1-2021": {
      year: "2021",
      title: "你自己不是喜欢吗？那就足够了",
      core: "孩子因同学看法而犹豫，父亲鼓励她坚持自己真正喜欢的事，突出忠于真实兴趣。",
      categoryCode: "A",
      categoryName: "个人品质／个人选择／学习成长",
      t: "staying true to one's genuine interests",
      tCn: "忠于自己真正的兴趣",
      p: "thoughtful choices, sustained effort and consistent action",
      pCn: "审慎选择、持续努力和一致行动",
      g: "personal growth and long-term development",
      gCn: "个人成长与长期发展",
      chinese: "综合来看，上述分析既凸显了忠于自己真正的兴趣的重要性，也说明需要长期、切实地付诸行动。关键在于通过审慎选择、持续努力和一致行动把这种认识转化为实践。如此一来，与忠于自己真正的兴趣相关的积极益处才能随着时间得到更充分实现，并促进个人成长与长期发展。"
    },
    "english1-2020": {
      year: "2020",
      title: "习惯",
      core: "“尽早完成才放心”与“不到最后不动手”形成对比，强调自律、及时行动以及避免拖延。",
      categoryCode: "A",
      categoryName: "个人品质／个人选择／学习成长",
      t: "self-discipline and timely action",
      tCn: "自律与及时行动",
      p: "thoughtful choices, sustained effort and consistent action",
      pCn: "审慎选择、持续努力和一致行动",
      g: "personal growth and long-term development",
      gCn: "个人成长与长期发展",
      chinese: "综合来看，上述分析既凸显了自律与及时行动的重要性，也说明需要长期、切实地付诸行动。关键在于通过审慎选择、持续努力和一致行动把这种认识转化为实践。如此一来，与自律与及时行动相关的积极益处才能随着时间得到更充分实现，并促进个人成长与长期发展。"
    },
    "english1-2019": {
      year: "2019",
      title: "途中",
      core: "登山途中一人想放弃，另一人鼓励“休息一下再继续”，强调面对挫折时的坚持。",
      categoryCode: "A",
      categoryName: "个人品质／个人选择／学习成长",
      t: "perseverance in the face of setbacks",
      tCn: "面对挫折时的坚持",
      p: "thoughtful choices, sustained effort and consistent action",
      pCn: "审慎选择、持续努力和一致行动",
      g: "personal growth and long-term development",
      gCn: "个人成长与长期发展",
      chinese: "综合来看，上述分析既凸显了面对挫折时的坚持的重要性，也说明需要长期、切实地付诸行动。关键在于通过审慎选择、持续努力和一致行动把这种认识转化为实践。如此一来，与面对挫折时的坚持相关的积极益处才能随着时间得到更充分实现，并促进个人成长与长期发展。"
    },
    "english1-2018": {
      year: "2018",
      title: "选课进行时",
      core: "“知识新、重创新、有难度”与“给分高、易通过、作业少”形成对比，突出主动接受有价值挑战。",
      categoryCode: "A",
      categoryName: "个人品质／个人选择／学习成长",
      t: "embracing worthwhile challenges",
      tCn: "勇于接受有价值的挑战",
      p: "thoughtful choices, sustained effort and consistent action",
      pCn: "审慎选择、持续努力和一致行动",
      g: "personal growth and long-term development",
      gCn: "个人成长与长期发展",
      chinese: "综合来看，上述分析既凸显了勇于接受有价值的挑战的重要性，也说明需要长期、切实地付诸行动。关键在于通过审慎选择、持续努力和一致行动把这种认识转化为实践。如此一来，与勇于接受有价值的挑战相关的积极益处才能随着时间得到更充分实现，并促进个人成长与长期发展。"
    },
    "english1-2017": {
      year: "2017",
      title: "“有书”与“读书”",
      core: "拥有大量书籍与真正读书形成反差，强调不能停留在拥有或想法层面，而要把知识和想法落实为行动。",
      categoryCode: "A",
      categoryName: "个人品质／个人选择／学习成长",
      t: "turning knowledge and ideas into action",
      tCn: "把知识和想法转化为行动",
      p: "thoughtful choices, sustained effort and consistent action",
      pCn: "审慎选择、持续努力和一致行动",
      g: "personal growth and long-term development",
      gCn: "个人成长与长期发展",
      chinese: "综合来看，上述分析既凸显了把知识和想法转化为行动的重要性，也说明需要长期、切实地付诸行动。关键在于通过审慎选择、持续努力和一致行动把这种认识转化为实践。如此一来，与把知识和想法转化为行动相关的积极益处才能随着时间得到更充分实现，并促进个人成长与长期发展。"
    },
    "english1-2016": {
      year: "2016",
      title: "与其只提要求，不如做个榜样",
      core: "父母只要求孩子学习与父母亲自读书形成对比，突出积极家庭教育和父母榜样示范。",
      categoryCode: "D",
      categoryName: "父母子女／家庭教育",
      t: "positive family education and parental role modeling",
      tCn: "积极的家庭教育与父母榜样示范",
      p: "sustained care, responsible behavior and consistent action",
      pCn: "持续关爱、负责任的行为和一致行动",
      g: "family well-being and stronger family relationships",
      gCn: "家庭福祉与更稳固的家庭关系",
      chinese: "综合来看，上述分析既凸显了积极的家庭教育与父母榜样示范的重要性，也说明需要长期、切实地付诸行动。关键在于通过持续关爱、负责任的行为和一致行动把这种认识转化为实践。如此一来，与积极的家庭教育与父母榜样示范相关的积极益处才能随着时间得到更充分实现，并促进家庭福祉与更稳固的家庭关系。"
    },
    "english1-2015": {
      year: "2015",
      title: "手机时代的聚会",
      core: "聚会中的人都低头看手机，指向对智能手机的过度依赖以及平衡、负责使用技术的必要性。",
      categoryCode: "C",
      categoryName: "中性／网络／技术使用",
      t: "balanced and responsible use of smartphones",
      tCn: "平衡且负责任地使用智能手机",
      p: "balanced use, sensible limits and appropriate safeguards",
      pCn: "平衡使用、合理边界和适当保障",
      g: "human well-being and healthy social development",
      gCn: "人的福祉与健康的社会发展",
      chinese: "综合来看，上述分析既凸显了平衡且负责任地使用智能手机的重要性，也说明需要长期、切实地付诸行动。关键在于通过平衡使用、合理边界和适当保障把这种认识转化为实践。如此一来，与平衡且负责任地使用智能手机相关的积极益处才能随着时间得到更充分实现，并促进人的福祉与健康的社会发展。"
    },
    "english1-2014": {
      year: "2014",
      title: "相携",
      core: "三十年前母亲牵着孩子，三十年后孩子搀扶年迈母亲，强调家庭责任和孝亲关爱。",
      categoryCode: "D",
      categoryName: "父母子女／家庭教育",
      t: "family responsibility and care for older family members",
      tCn: "家庭责任以及对年长家庭成员的关爱",
      p: "sustained care, responsible behavior and consistent action",
      pCn: "持续关爱、负责任的行为和一致行动",
      g: "family well-being and stronger family relationships",
      gCn: "家庭福祉与更稳固的家庭关系",
      chinese: "综合来看，上述分析既凸显了家庭责任以及对年长家庭成员的关爱的重要性，也说明需要长期、切实地付诸行动。关键在于通过持续关爱、负责任的行为和一致行动把这种认识转化为实践。如此一来，与家庭责任以及对年长家庭成员的关爱相关的积极益处才能随着时间得到更充分实现，并促进家庭福祉与更稳固的家庭关系。"
    },
    "english1-2013": {
      year: "2013",
      title: "选择",
      core: "毕业生面对就业、考研、出国、创业等道路，强调人生重大转折点上的理性选择。",
      categoryCode: "A",
      categoryName: "个人品质／个人选择／学习成长",
      t: "making informed choices at major turning points",
      tCn: "在人生重大转折点作出明智选择",
      p: "thoughtful choices, sustained effort and consistent action",
      pCn: "审慎选择、持续努力和一致行动",
      g: "personal growth and long-term development",
      gCn: "个人成长与长期发展",
      chinese: "综合来看，上述分析既凸显了在人生重大转折点作出明智选择的重要性，也说明需要长期、切实地付诸行动。关键在于通过审慎选择、持续努力和一致行动把这种认识转化为实践。如此一来，与在人生重大转折点作出明智选择相关的积极益处才能随着时间得到更充分实现，并促进个人成长与长期发展。"
    },
    "english1-2012": {
      year: "2012",
      title: "掉落的瓶子",
      core: "面对同一意外，两个人分别看到“全完了”和“幸好还剩点儿”，突出逆境中的乐观心态。",
      categoryCode: "A",
      categoryName: "个人品质／个人选择／学习成长",
      t: "optimism in the face of adversity",
      tCn: "面对逆境时的乐观",
      p: "thoughtful choices, sustained effort and consistent action",
      pCn: "审慎选择、持续努力和一致行动",
      g: "personal growth and long-term development",
      gCn: "个人成长与长期发展",
      chinese: "综合来看，上述分析既凸显了面对逆境时的乐观的重要性，也说明需要长期、切实地付诸行动。关键在于通过审慎选择、持续努力和一致行动把这种认识转化为实践。如此一来，与面对逆境时的乐观相关的积极益处才能随着时间得到更充分实现，并促进个人成长与长期发展。"
    },
    "english1-2011": {
      year: "2011",
      title: "旅程之余",
      core: "游客留下大量垃圾，指向文明行为与环境保护责任。",
      categoryCode: "B",
      categoryName: "社会／文化／国家／环境",
      t: "civilized conduct and environmental protection",
      tCn: "文明行为与环境保护",
      p: "public participation, education and institutional support",
      pCn: "公众参与、教育和制度支持",
      g: "social progress and collective well-being",
      gCn: "社会进步与集体福祉",
      chinese: "综合来看，上述分析既凸显了文明行为与环境保护的重要性，也说明需要长期、切实地付诸行动。关键在于通过公众参与、教育和制度支持把这种认识转化为实践。如此一来，与文明行为与环境保护相关的积极益处才能随着时间得到更充分实现，并促进社会进步与集体福祉。"
    },
    "english1-2010": {
      year: "2010",
      title: "文化火锅",
      core: "文化元素汇聚于同一“火锅”之中，强调不同文化之间的交流、吸收与相互借鉴。",
      categoryCode: "B",
      categoryName: "社会／文化／国家／环境",
      t: "cultural exchange and mutual learning",
      tCn: "文化交流与相互借鉴",
      p: "public participation, education and institutional support",
      pCn: "公众参与、教育和制度支持",
      g: "social progress and collective well-being",
      gCn: "社会进步与集体福祉",
      chinese: "综合来看，上述分析既凸显了文化交流与相互借鉴的重要性，也说明需要长期、切实地付诸行动。关键在于通过公众参与、教育和制度支持把这种认识转化为实践。如此一来，与文化交流与相互借鉴相关的积极益处才能随着时间得到更充分实现，并促进社会进步与集体福祉。"
    }
  });

  const root = document.getElementById("cartoon-comment-exam-app");
  const key = document.body.dataset.commentExam;
  const item = examples[key];
  if (!root || !item) return;

  const escapeHtml = (value) => String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
  const h = escapeHtml;

  document.title = `英语一${item.year}年｜意义分析评论段套用`;
  root.innerHTML = `
    <a class="back" href="../?v=20260905-local57">返回意义分析评论段套真题</a>
    <section class="hero cartoon-comment-exam-hero">
      <span class="kicker">英语一 · ${h(item.year)}年</span>
      <h1>${h(item.title)}</h1>
    </section>

    <div class="content-stack cartoon-comment-exam-stack">
      <section class="content-card">
        <div class="content-head"><span>01</span><h2>真题核心</h2></div>
        <div class="content-body cartoon-comment-exam-body">
          <figure class="cartoon-comment-exam-figure">
            <img src="../../assets/comment-exams/english1-${h(item.year)}.jpg" alt="${h(item.year)}年英语一${h(item.title)}漫画" />
          </figure>
          <p class="cartoon-comment-exam-core">${h(item.core)}</p>
        </div>
      </section>

      <section class="content-card">
        <div class="content-head"><span>02</span><h2>框架归类</h2></div>
        <div class="content-body cartoon-comment-exam-body">
          <p class="cartoon-comment-exam-category"><b>${h(item.categoryCode)}</b><strong>${h(item.categoryName)}</strong><span>本题所有填空均直接从终版框架中选取</span></p>
          <div class="cartoon-comment-exam-tpg" aria-label="${h(item.year)}年英语一 T P G">
            <p class="cartoon-comment-exam-tpg-row is-t"><b>T</b><strong>${h(item.t)}</strong><span>${h(item.tCn)}</span></p>
            <p class="cartoon-comment-exam-tpg-row is-p"><b>P</b><strong>${h(item.p)}</strong><span>${h(item.pCn)}</span></p>
            <p class="cartoon-comment-exam-tpg-row is-g"><b>G</b><strong>${h(item.g)}</strong><span>${h(item.gCn)}</span></p>
          </div>
        </div>
      </section>

      <section class="content-card">
        <div class="content-head"><span>03</span><h2>完整套用后的英语第三段</h2></div>
        <div class="content-body cartoon-comment-exam-body">
          <p class="cartoon-comment-exam-english">Taken together, the discussion above highlights both the importance of <span class="cartoon-comment-fill-t">${h(item.t)}</span> and the need for sustained practical commitment. The key is to translate this recognition into practice through <span class="cartoon-comment-fill-p">${h(item.p)}</span>. In this way, the benefits associated with <span class="cartoon-comment-fill-t">${h(item.t)}</span> can be more fully realized over time and contribute to <span class="cartoon-comment-fill-g">${h(item.g)}</span>.</p>
        </div>
      </section>

      <section class="content-card">
        <div class="content-head"><span>04</span><h2>对应中文翻译</h2></div>
        <div class="content-body cartoon-comment-exam-body">
          <p class="cartoon-comment-exam-translation">${h(item.chinese)}</p>
        </div>
      </section>
    </div>
  `;
})();
