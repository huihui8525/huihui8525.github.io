(() => {
  "use strict";

  const ROOT = "/baoge/reading-review/writing-templates/chart-cause-analysis/";
  const app = document.querySelector("#reason-app");
  const pageId = document.body.dataset.reasonPage || "";

  const escapeHtml = (value) =>
    String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#039;");

  const card = (number, title, body, extraClass = "") => `
    <section class="content-card ${extraClass}">
      <div class="content-head">
        <span>${escapeHtml(number)}</span>
        <h2>${escapeHtml(title)}</h2>
      </div>
      <div class="content-body">${body}</div>
    </section>`;

  const renderPage = ({ backHref, backLabel, kicker, title, titleAction = "", intro, content }) => `
    <a class="back" href="${escapeHtml(backHref)}">${escapeHtml(backLabel)}</a>
    <section class="hero">
      <span class="kicker">${escapeHtml(kicker)}</span>
      ${
        titleAction
          ? `<div class="hero-title-row"><h1>${escapeHtml(title)}</h1>${titleAction}</div>`
          : `<h1>${escapeHtml(title)}</h1>`
      }
      <p>${escapeHtml(intro)}</p>
    </section>
    <div class="content-stack">${content}</div>`;

  const renderWords = (words) => `
    <div class="word-grid">
      ${words
        .map(
          (word, index) => `
            <article class="word-card ${word.memory ? "" : "no-memory"}">
              <div>
                <h4><span class="word-index">${index + 1}.</span> ${escapeHtml(word.word)} <span class="phonetic">${escapeHtml(word.phonetic)}</span> ${escapeHtml(word.meaning)}</h4>
                ${word.memory ? `<p class="memory"><strong>记忆方法：</strong>${escapeHtml(word.memory)}</p>` : ""}
              </div>
            </article>`,
        )
        .join("")}
    </div>`;

  const renderSourceRows = (rows) => `
    <div class="reason-source-table">
      ${rows
        .map(
          ([key, value]) => `
            <div class="reason-source-row">
              <div class="reason-source-key">${escapeHtml(key)}</div>
              <div class="reason-source-value">${escapeHtml(value)}</div>
            </div>`,
        )
        .join("")}
    </div>`;

  const renderDirectory = (items) => `
    <div class="reason-directory-list">
      ${items
        .map(
          (item) => `
            <article class="reason-directory-card">
              <div class="reason-directory-copy">
                <h2>${escapeHtml(item.title)}</h2>
                ${item.note ? `<p>${escapeHtml(item.note)}</p>` : ""}
              </div>
              <a class="reason-library-button" href="${escapeHtml(item.href)}">进入</a>
            </article>`,
        )
        .join("")}
    </div>`;

  const overviewWords = [
    { word: "force", phonetic: "/fɔːs/", meaning: "n./v. 力量；推动因素；迫使", memory: "force 力量 → force 推动因素：能把一件事情往前推的一股“力”，在原因分析里就是推动因素 → 力量；推动因素。" },
    { word: "drive", phonetic: "/draɪv/", meaning: "v./n. 驱动；推动；驱动力", memory: "drive 驾驶：开车就是让车动起来，一件事被 drive，就是被推动起来 → 驱动；推动。" },
    { word: "trend", phonetic: "/trend/", meaning: "n. 趋势；走向", memory: "tr 联想 train 火车 + end 终点：火车一路开到终点，它整体往哪个方向走，就是趋势 → 趋势；走向。" },
    { word: "factors", phonetic: "/ˈfæktəz/", meaning: "n. 因素", memory: "fact 事实 + or 或者：这个 fact，或者另一个 fact，都可能影响结果，都是因素 → 因素。" },
    { word: "account for", phonetic: "/əˈkaʊnt fɔː/", meaning: "占；占据（比例）", memory: "account 账户；账目：把各项数据都记到账上，看其中这一项占了多少 → 占；占据（比例）。" },
    { word: "pattern", phonetic: "/ˈpætən/", meaning: "n. 模式；规律；格局", memory: "Pa 啪 + tter 嗒声 + n：啪嗒啪嗒反复出现固定节奏，就形成了一种规律 → 模式；规律；格局。" },
  ];

  const overviewExams = [
    {
      title: "2026年英语一｜无时间变化，接受度内容",
      image: "image4.jpg",
      caption: "养老机器人的消费者接受度和首要关注点调查",
      english: "Several factors may account for this pattern.",
      chinese: "有多种因素可以解释这一数据格局。",
    },
    {
      title: "2025年英语一｜有时间变化",
      image: "image5.png",
      caption: "全国居民平均每百户年末主要耐用消费品拥有量",
      english: "Several forces have probably driven this trend.",
      chinese: "有多种力量可能共同推动了这一趋势。",
    },
    {
      title: "2024年英语一｜有时间变化",
      image: "image7.jpg",
      caption: "某市近三年公园数量与居民评价",
      english: "Several forces have probably driven this trend.",
      chinese: "有多种力量可能共同推动了这一趋势。",
    },
    {
      title: "2026年英语二｜无时间变化，户外活动作用",
      image: "image1.jpg",
      caption: "儿童户外活动看法调查",
      english: "Several factors may account for these findings.",
      chinese: "有多种因素可以解释这些调查结果。",
    },
    {
      title: "2025年英语二｜无时间变化，休闲活动内容",
      image: "image2.jpg",
      caption: "某社区老年人主要日常休闲活动调查",
      english: "Several factors may account for this pattern.",
      chinese: "有多种因素可以解释这一数据格局。",
    },
    {
      title: "2024年英语二｜无时间变化，实践课作用",
      image: "image3.jpg",
      caption: "某高校学生劳动实践课主要收获调查",
      english: "Several factors may account for these findings.",
      chinese: "有多种因素可以解释这些调查结果。",
    },
  ];

  const benefitWords = [
    { word: "explain", phonetic: "/ɪkˈspleɪn/", meaning: "v. 解释；说明", memory: "plain 清楚的；明白的：把一件事情说得 plain、说清楚，就是 explain → 解释；说明。" },
    { word: "tangible", phonetic: "/ˈtændʒəbl/", meaning: "adj. 切实的；有形的", memory: "tang “烫” + ible 能……的：能“烫”到手、能真切感受到，说明不是虚的 → 切实的；有形的。" },
    { word: "benefit", phonetic: "/ˈbenɪfɪt/", meaning: "n. 益处；好处", memory: "Be 变 + ne 能 + fit，重点抓 fit 健康的；合适的：能让你变得更 fit，就是一种 benefit → 益处；好处。" },
    { word: "deliver", phonetic: "/dɪˈlɪvə/", meaning: "v. 带来；提供；递送", memory: "De 递送 + live 生活：把产品和服务“送进”你的 live 生活里，给你带来实际价值 → 带来；提供；递送。" },
    { word: "rapid", phonetic: "/ˈræpɪd/", meaning: "adj. 快速的；迅速的", memory: "rap 说唱：rap 的节奏通常特别快 → 快速的；迅速的。" },
    { word: "steady", phonetic: "/ˈstedi/", meaning: "adj. 稳定的；持续的", memory: "ready 准备好的：准备得越充分，状态越稳 → 稳定的；持续的。" },
    { word: "popularity", phonetic: "/ˌpɒpjuˈlærəti/", meaning: "n. 流行；受欢迎程度", memory: "popular 受欢迎的 + ity 名词后缀：一个东西有多 popular，就是它的 popularity → 流行；受欢迎程度。" },
    { word: "preference", phonetic: "/ˈprefrəns/", meaning: "n. 偏好；偏爱", memory: "prefer 更喜欢 + ence 名词尾巴：你更喜欢什么，你对什么就有 preference → 偏好；偏爱。" },
    { word: "proportion", phonetic: "/prəˈpɔːʃn/", meaning: "n. 比例；占比", memory: "portion 部分；份额：看每一个 portion 部分到底占多少，就是看 proportion → 比例；占比。" },
    { word: "respondent", phonetic: "/rɪˈspɒndənt/", meaning: "n. 受访者；回答者", memory: "respond 回答；回应 + ent 人：负责 respond、作出回答的那个人，就是 respondent → 受访者；回答者。" },
    { word: "generally", phonetic: "/ˈdʒenrəli/", meaning: "adv. 总体上；通常", memory: "gene 基因 + rally 集会：把各种 gene 都 rally 聚到一起，从整体来看 → 总体上；通常。" },
    { word: "positive", phonetic: "/ˈpɒzətɪv/", meaning: "adj. 积极的；正面的", memory: "po + sit 坐 + ive：sit 坐得端正，心态也摆正，给出正面的评价 → 积极的；正面的。" },
  ];

  const applications = [
  {
    "id": "application-english1-2025",
    "title": "2025年英语一",
    "note": "耐用消费品拥有量",
    "image": "image5.png",
    "caption": "耐用消费品拥有量",
    "features": [
      [
        "第一档",
        "this pattern",
        "上述数据所呈现的格局或现象"
      ],
      [
        "第二档",
        "the increase",
        "上述增长"
      ],
      [
        "第三档",
        "the increase in household-appliance ownership",
        "家用电器拥有量的增长"
      ]
    ],
    "abc": [
      [
        "A",
        "saving time and effort",
        "节省时间和精力"
      ],
      [
        "B",
        "reducing household burdens",
        "减轻家务负担"
      ],
      [
        "C",
        "making daily life more convenient",
        "便利日常生活"
      ]
    ],
    "versions": [
      {
        "english": "First and foremost, this pattern can partly be explained by the tangible benefits, including saving time and effort, reducing household burdens and making daily life more convenient.",
        "chinese": "首先，上述数据格局在一定程度上可以由相关的切实好处来解释，包括节省时间和精力、减轻家务负担以及便利日常生活。",
        "sourceIndex": 20
      },
      {
        "english": "First and foremost, the increase can partly be explained by the tangible benefits, including saving time and effort, reducing household burdens and making daily life more convenient.",
        "chinese": "首先，上述增长在一定程度上可以由相关的切实好处来解释，包括节省时间和精力、减轻家务负担以及便利日常生活。",
        "sourceIndex": 25
      },
      {
        "english": "First and foremost, the increase in household-appliance ownership can partly be explained by the tangible benefits, including saving time and effort, reducing household burdens and making daily life more convenient.",
        "chinese": "首先，家用电器拥有量的增长在一定程度上可以由相关的切实好处来解释，包括节省时间和精力、减轻家务负担以及便利日常生活。",
        "sourceIndex": 30
      }
    ]
  },
  {
    "id": "application-english1-2024",
    "title": "2024年英语一",
    "note": "城市公园数量增长",
    "image": "image7.jpg",
    "caption": "城市公园数量增长",
    "features": [
      [
        "第一档",
        "this pattern",
        "上述数据所呈现的格局或现象"
      ],
      [
        "第二档",
        "the increase",
        "上述增长"
      ],
      [
        "第三档",
        "the increase in the number of public parks",
        "公共公园数量的增长"
      ]
    ],
    "abc": [
      [
        "A",
        "offering easier access to exercise",
        "方便公众参加锻炼"
      ],
      [
        "B",
        "improving public health",
        "改善公众健康"
      ],
      [
        "C",
        "making daily life more convenient",
        "让日常生活更加便捷"
      ]
    ],
    "versions": [
      {
        "english": "First and foremost, this pattern can partly be explained by the tangible benefits, including offering easier access to exercise, improving public health and making daily life more convenient.",
        "chinese": "首先，上述数据格局在一定程度上可以由相关的切实好处来解释，包括方便公众参加锻炼、改善公众健康以及让生活更加便捷。",
        "sourceIndex": 51
      },
      {
        "english": "First and foremost, the increase can partly be explained by the tangible benefits, including offering easier access to exercise, improving public health and making daily life more convenient.",
        "chinese": "首先，上述增长在一定程度上可以由相关的切实好处来解释，包括方便公众参加锻炼、改善公众健康以及让生活更加便捷。",
        "sourceIndex": 56
      },
      {
        "english": "First and foremost, the increase in the number of public parks can partly be explained by the tangible benefits, including offering easier access to exercise, improving public health and making daily life more convenient.",
        "chinese": "首先，公共公园数量的增长在一定程度上可以由相关的切实好处来解释，包括方便公众参加锻炼、改善公众健康以及让生活更加便捷。",
        "sourceIndex": 61
      }
    ]
  },
  {
    "id": "application-english2-2026",
    "title": "2026年英语二",
    "note": "儿童户外活动的价值",
    "image": "image1.jpg",
    "caption": "儿童户外活动的价值",
    "features": [
      [
        "第一档",
        "this pattern",
        "上述数据所呈现的格局或现象"
      ],
      [
        "第二档",
        "respondents' generally positive views",
        "受访者总体积极的看法"
      ],
      [
        "第三档",
        "respondents' generally positive views of children's outdoor activities",
        "受访者对儿童户外活动总体积极的看法"
      ]
    ],
    "abc": [
      [
        "A",
        "enriching children's lives",
        "丰富儿童的生活"
      ],
      [
        "B",
        "improving their cognitive skills",
        "提升他们的认知能力"
      ],
      [
        "C",
        "broadening their horizons",
        "开阔他们的视野"
      ]
    ],
    "versions": [
      {
        "english": "First and foremost, this pattern can partly be explained by the tangible benefits, including enriching children's lives, improving their cognitive skills and broadening their horizons.",
        "chinese": "首先，上述数据格局在一定程度上可以由相关的切实好处来解释，包括丰富儿童的生活、提升他们的认知能力以及开阔他们的视野。",
        "sourceIndex": 78
      },
      {
        "english": "First and foremost, respondents' generally positive views can partly be explained by the tangible benefits, including enriching children's lives, improving their cognitive skills and broadening their horizons.",
        "chinese": "首先，受访者总体积极的看法在一定程度上可以由相关的切实好处来解释，包括丰富儿童的生活、提升他们的认知能力以及开阔他们的视野。",
        "sourceIndex": 83
      },
      {
        "english": "First and foremost, respondents' generally positive views of children's outdoor activities can partly be explained by the tangible benefits, including enriching children's lives, improving their cognitive skills and broadening their horizons.",
        "chinese": "首先，受访者对儿童户外活动总体积极的看法在一定程度上可以由相关的切实好处来解释，包括丰富儿童的生活、提升他们的认知能力以及开阔他们的视野。",
        "sourceIndex": 88
      }
    ]
  },
  {
    "id": "application-english2-2025",
    "title": "2025年英语二",
    "note": "社区老人日常休闲活动",
    "image": "image2.jpg",
    "caption": "社区老人日常休闲活动",
    "features": [
      [
        "第一档",
        "this pattern",
        "上述数据所呈现的格局或现象"
      ],
      [
        "第二档",
        "the high proportion",
        "上述较高的比例"
      ],
      [
        "第三档",
        "the high proportion of elderly people who choose to watch TV",
        "选择看电视的老年人所占的较高比例"
      ]
    ],
    "abc": [
      [
        "A",
        "making daily life more convenient",
        "让生活更加便捷"
      ],
      [
        "B",
        "relieving stress",
        "缓解压力"
      ],
      [
        "C",
        "offering easy access to useful information",
        "方便获取有用信息"
      ]
    ],
    "versions": [
      {
        "english": "First and foremost, this pattern can partly be explained by the tangible benefits, including making daily life more convenient, relieving stress and offering easy access to useful information.",
        "chinese": "首先，上述数据格局在一定程度上可以由相关的切实好处来解释，包括让日常生活更加便捷、缓解压力以及方便获取有用信息。",
        "sourceIndex": 109
      },
      {
        "english": "First and foremost, the high proportion can partly be explained by the tangible benefits, including making daily life more convenient, relieving stress and offering easy access to useful information.",
        "chinese": "首先，上述较高的比例在一定程度上可以由相关的切实好处来解释，包括让日常生活更加便捷、缓解压力以及方便获取有用信息。",
        "sourceIndex": 114
      },
      {
        "english": "First and foremost, the high proportion of elderly people who choose to watch TV can partly be explained by the tangible benefits, including making daily life more convenient, relieving stress and offering easy access to useful information.",
        "chinese": "首先，选择看电视的老年人所占的较高比例在一定程度上可以由相关的切实好处来解释，包括让日常生活更加便捷、缓解压力以及方便获取有用信息。",
        "sourceIndex": 118
      }
    ]
  },
  {
    "id": "application-english2-2024",
    "title": "2024年英语二",
    "note": "劳动实践课主要收获",
    "image": "image3.jpg",
    "caption": "劳动实践课主要收获",
    "features": [
      [
        "第一档",
        "this pattern",
        "上述数据所呈现的格局或现象"
      ],
      [
        "第二档",
        "respondents' generally positive views",
        "受访者总体积极的看法"
      ],
      [
        "第三档",
        "respondents' generally positive views of labor-practice courses",
        "受访者对劳动实践课程总体积极的看法"
      ]
    ],
    "abc": [
      [
        "A",
        "improving students' practical skills",
        "提升学生的实践能力"
      ],
      [
        "B",
        "broadening their horizons",
        "开阔他们的视野"
      ],
      [
        "C",
        "enriching their campus life",
        "丰富他们的校园生活"
      ]
    ],
    "versions": [
      {
        "english": "First and foremost, this pattern can partly be explained by the tangible benefits, including improving students' practical skills, broadening their horizons and enriching their campus life.",
        "chinese": "首先，上述数据格局在一定程度上可以由相关的切实好处来解释，包括提升学生的实践能力、开阔他们的视野以及丰富他们的校园生活。",
        "sourceIndex": 136
      },
      {
        "english": "First and foremost, respondents' generally positive views can partly be explained by the tangible benefits, including improving students' practical skills, broadening their horizons and enriching their campus life.",
        "chinese": "首先，受访者总体积极的看法在一定程度上可以由相关的切实好处来解释，包括提升学生的实践能力、开阔他们的视野以及丰富他们的校园生活。",
        "sourceIndex": 141
      },
      {
        "english": "First and foremost, respondents' generally positive views of labor-practice courses can partly be explained by the tangible benefits, including improving students' practical skills, broadening their horizons and enriching their campus life.",
        "chinese": "首先，受访者对劳动实践课程总体积极的看法在一定程度上可以由相关的切实好处来解释，包括提升学生的实践能力、开阔他们的视野以及丰富他们的校园生活。",
        "sourceIndex": 146
      }
    ]
  },
  {
    "id": "application-english1-2026",
    "title": "2026年英语一",
    "note": "养老机器人接受度及关注点",
    "image": "image4.jpg",
    "caption": "养老机器人接受度及关注点",
    "features": [
      [
        "第一档",
        "this pattern",
        "上述数据所呈现的格局或现象"
      ],
      [
        "第二档",
        "respondents' generally positive views",
        "受访者总体积极的看法，此处指接受倾向"
      ],
      [
        "第三档",
        "the relatively high proportion of consumers who fully or partly accept elderly-care robots",
        "完全或部分接受养老机器人的消费者所占的相对较高比例"
      ]
    ],
    "abc": [
      [
        "A",
        "saving time and labor",
        "节省时间和人力"
      ],
      [
        "B",
        "improving care efficiency",
        "提高照护效率"
      ],
      [
        "C",
        "making older people's lives more convenient",
        "便利老年人的生活"
      ]
    ],
    "versions": [
      {
        "english": "First and foremost, this pattern can partly be explained by the tangible benefits, including saving time and labor, improving care efficiency and making older people's lives more convenient.",
        "chinese": "首先，上述数据格局在一定程度上可以由相关的切实好处来解释，包括节省时间和人力、提高照护效率以及便利老年人的生活。",
        "sourceIndex": 164
      },
      {
        "english": "First and foremost, respondents' generally positive views can partly be explained by the tangible benefits, including saving time and labor, improving care efficiency and making older people's lives more convenient.",
        "chinese": "首先，受访者总体积极的看法在一定程度上可以由相关的切实好处来解释，包括节省时间和人力、提高照护效率以及便利老年人的生活。",
        "sourceIndex": 169
      },
      {
        "english": "First and foremost, the relatively high proportion of consumers who fully or partly accept elderly-care robots can partly be explained by the tangible benefits, including saving time and labor, improving care efficiency and making older people's lives more convenient.",
        "chinese": "首先，完全或部分接受养老机器人的消费者所占的相对较高比例在一定程度上可以由相关的切实好处来解释，包括节省时间和人力、提高照护效率以及便利老年人的生活。",
        "sourceIndex": 173
      }
    ]
  }
];

  const benefitFeatures = [
  {
    "title": "动态图｜解释增长",
    "rows": [
      [
        "第一档",
        "this pattern",
        "上述数据格局"
      ],
      [
        "第二档",
        "the increase",
        "上述增长"
      ],
      [
        "第三档",
        "the increase in X",
        "X 的增长"
      ]
    ]
  },
  {
    "title": "静态图｜图表主题内容，解释单个高比例",
    "rows": [
      [
        "第一档",
        "this pattern",
        "上述数据格局"
      ],
      [
        "第二档",
        "the high proportion",
        "上述较高比例"
      ],
      [
        "第三档",
        "the high proportion of people who choose to do X",
        "选择做 X 的人所占的较高比例"
      ]
    ]
  },
  {
    "title": "静态图｜图表主题作用，概括正面看法",
    "rows": [
      [
        "第一档",
        "this pattern",
        "上述数据格局"
      ],
      [
        "第二档",
        "respondents' generally positive views",
        "受访者总体积极的看法"
      ],
      [
        "第三档",
        "respondents' generally positive views of X",
        "受访者对 X 总体积极的看法"
      ]
    ]
  }
];

  const smilebarData = {
  "english1": [
    {
      "letter": "S",
      "items": [
        {
          "en": "strengthening X",
          "cn": "增强 X",
          "options": [
            {
              "en": "competitiveness",
              "cn": "竞争力"
            },
            {
              "en": "social ties",
              "cn": "社会联系"
            },
            {
              "en": "family bonds",
              "cn": "家庭感情"
            },
            {
              "en": "physical fitness",
              "cn": "体质"
            },
            {
              "en": "social interaction",
              "cn": "社交互动"
            },
            {
              "en": "cultural confidence",
              "cn": "文化自信"
            },
            {
              "en": "national cohesion",
              "cn": "民族凝聚力"
            }
          ],
          "note": ""
        },
        {
          "en": "saving time/money/effort/labor",
          "cn": "节省时间／金钱／精力／劳力",
          "options": [],
          "note": ""
        }
      ]
    },
    {
      "letter": "M",
      "items": [
        {
          "en": "making X more convenient",
          "cn": "使 X 更便捷",
          "options": [
            {
              "en": "daily life",
              "cn": "日常生活"
            },
            {
              "en": "shopping",
              "cn": "购物"
            },
            {
              "en": "travel",
              "cn": "出行"
            },
            {
              "en": "exercise",
              "cn": "锻炼"
            },
            {
              "en": "public services",
              "cn": "公共服务"
            }
          ],
          "note": ""
        },
        {
          "en": "meeting diverse consumer needs",
          "cn": "满足多样化消费需求",
          "options": [],
          "note": ""
        },
        {
          "en": "making full use of spare(fragmented) time to study/to do exercises",
          "cn": "充分利用空闲（碎片）时间学习／锻炼",
          "options": [],
          "note": ""
        }
      ]
    },
    {
      "letter": "I",
      "items": [
        {
          "en": "improving X",
          "cn": "提升／改善 X",
          "options": [
            {
              "en": "their prospects for personal and professional success",
              "cn": "个人与职业成功的前景"
            },
            {
              "en": "study or work efficiency",
              "cn": "学习或工作效率"
            },
            {
              "en": "practical skills",
              "cn": "实践技能"
            },
            {
              "en": "quality of life",
              "cn": "生活质量"
            },
            {
              "en": "living conditions",
              "cn": "生活条件"
            },
            {
              "en": "physical health",
              "cn": "身体健康"
            },
            {
              "en": "career readiness",
              "cn": "职业准备"
            },
            {
              "en": "consumer experience",
              "cn": "消费体验"
            },
            {
              "en": "cognitive skills",
              "cn": "认知能力"
            }
          ],
          "note": "幸福感：enhance people’s sense of well-being（独立表达，不直接填入 X）"
        }
      ]
    },
    {
      "letter": "L",
      "items": [
        {
          "en": "lowering resource consumption",
          "cn": "降低资源消耗",
          "options": [],
          "note": ""
        },
        {
          "en": "leading a low-carbon lifestyle",
          "cn": "过低碳生活",
          "options": [],
          "note": ""
        },
        {
          "en": "leaving a favorable impression on others",
          "cn": "给他人留下良好印象",
          "options": [],
          "note": ""
        }
      ]
    },
    {
      "letter": "E",
      "items": [
        {
          "en": "expressing love/respect/gratitude for others(our country)",
          "cn": "向他人（我们的国家）表达爱／尊重／感激",
          "options": [],
          "note": ""
        },
        {
          "en": "enriching X",
          "cn": "丰富 X",
          "options": [
            {
              "en": "spiritual lives",
              "cn": "精神生活"
            },
            {
              "en": "campus life",
              "cn": "校园生活"
            },
            {
              "en": "cultural diversity",
              "cn": "文化多样性"
            }
          ],
          "note": ""
        }
      ]
    },
    {
      "letter": "B",
      "items": [
        {
          "en": "broadening horizons",
          "cn": "开阔视野",
          "options": [],
          "note": ""
        },
        {
          "en": "building a positive social atmosphere",
          "cn": "营造积极的社会氛围",
          "options": [],
          "note": ""
        },
        {
          "en": "promoting sustainable development",
          "cn": "促进可持续发展",
          "options": [],
          "note": ""
        }
      ]
    },
    {
      "letter": "A",
      "items": [
        {
          "en": "allowing greater flexibility in X",
          "cn": "为 X 提供更大的灵活性",
          "options": [],
          "note": ""
        },
        {
          "en": "offering easier access to X",
          "cn": "让人们更容易获得／使用 X",
          "options": [
            {
              "en": "personalized support",
              "cn": "个性化支持"
            },
            {
              "en": "high-quality public services",
              "cn": "优质公共服务"
            },
            {
              "en": "high-quality educational resources",
              "cn": "优质教育资源"
            },
            {
              "en": "high-quality healthcare services",
              "cn": "优质医疗服务"
            },
            {
              "en": "more job opportunities",
              "cn": "更多就业机会"
            },
            {
              "en": "cost-effective products",
              "cn": "高性价比产品"
            },
            {
              "en": "unique experience",
              "cn": "独特体验"
            },
            {
              "en": "reliable information",
              "cn": "可靠信息"
            }
          ],
          "note": ""
        },
        {
          "en": "acquiring X",
          "cn": "获得 X",
          "options": [
            {
              "en": "new knowledge and skills",
              "cn": "新的知识和技能"
            },
            {
              "en": "new knowledge and perspectives",
              "cn": "新知识、新视角"
            },
            {
              "en": "work experience",
              "cn": "工作经验"
            },
            {
              "en": "practical experience",
              "cn": "实践经验"
            },
            {
              "en": "practical knowledge",
              "cn": "实践知识"
            }
          ],
          "note": ""
        }
      ]
    },
    {
      "letter": "R",
      "items": [
        {
          "en": "reducing X",
          "cn": "减少 X",
          "options": [
            {
              "en": "workload",
              "cn": "工作量"
            },
            {
              "en": "burden",
              "cn": "负担"
            },
            {
              "en": "carbon emissions",
              "cn": "碳排放"
            },
            {
              "en": "regional gaps",
              "cn": "地区差距"
            },
            {
              "en": "health risks",
              "cn": "健康风险"
            },
            {
              "en": "conflicts",
              "cn": "冲突"
            },
            {
              "en": "unnecessary consumption",
              "cn": "不必要的消耗"
            },
            {
              "en": "environmental pollution",
              "cn": "环境污染"
            }
          ],
          "note": ""
        },
        {
          "en": "realizing one’s full potential",
          "cn": "充分发挥潜能",
          "options": [],
          "note": ""
        },
        {
          "en": "relieving stress",
          "cn": "缓解压力",
          "options": [],
          "note": ""
        }
      ]
    }
  ],
  "english2": [
    {
      "letter": "S",
      "items": [
        {
          "en": "strengthening X",
          "cn": "增强 X",
          "options": [
            {
              "en": "competitiveness",
              "cn": "竞争力"
            },
            {
              "en": "social ties",
              "cn": "社会联系"
            },
            {
              "en": "family bonds",
              "cn": "家庭感情"
            },
            {
              "en": "physical fitness",
              "cn": "体质"
            },
            {
              "en": "social interaction",
              "cn": "社交互动"
            }
          ],
          "note": ""
        },
        {
          "en": "saving time/money/effort/labor",
          "cn": "节省时间／金钱／精力／劳力",
          "options": [],
          "note": ""
        }
      ]
    },
    {
      "letter": "M",
      "items": [
        {
          "en": "making X more convenient",
          "cn": "使 X 更便捷",
          "options": [
            {
              "en": "daily life",
              "cn": "日常生活"
            },
            {
              "en": "shopping",
              "cn": "购物"
            },
            {
              "en": "travel",
              "cn": "出行"
            },
            {
              "en": "exercise",
              "cn": "锻炼"
            },
            {
              "en": "public services",
              "cn": "公共服务"
            }
          ],
          "note": ""
        },
        {
          "en": "meeting diverse consumer needs",
          "cn": "满足多样化消费需求",
          "options": [],
          "note": ""
        },
        {
          "en": "making full use of spare(fragmented) time to study/to do exercises",
          "cn": "充分利用空闲（碎片）时间学习／锻炼",
          "options": [],
          "note": ""
        }
      ]
    },
    {
      "letter": "I",
      "items": [
        {
          "en": "improving X",
          "cn": "提升／改善 X",
          "options": [
            {
              "en": "their prospects for personal and professional success",
              "cn": "个人与职业成功的前景"
            },
            {
              "en": "study or work efficiency",
              "cn": "学习或工作效率"
            },
            {
              "en": "practical skills",
              "cn": "实践技能"
            },
            {
              "en": "quality of life",
              "cn": "生活质量"
            },
            {
              "en": "living conditions",
              "cn": "生活条件"
            },
            {
              "en": "physical health",
              "cn": "身体健康"
            },
            {
              "en": "career readiness",
              "cn": "职业准备"
            },
            {
              "en": "consumer experience",
              "cn": "消费体验"
            },
            {
              "en": "cognitive skills",
              "cn": "认知能力"
            }
          ],
          "note": "幸福感：enhance people’s sense of well-being（独立表达，不直接填入 X）"
        }
      ]
    },
    {
      "letter": "L",
      "items": [
        {
          "en": "lowering consumption of resources",
          "cn": "降低资源消耗",
          "options": [],
          "note": ""
        },
        {
          "en": "leading a low-carbon lifestyle",
          "cn": "过低碳生活",
          "options": [],
          "note": ""
        }
      ]
    },
    {
      "letter": "E",
      "items": [
        {
          "en": "expressing love/respect/gratitude for others(our country)",
          "cn": "向他人（我们的国家）表达爱／尊重／感激",
          "options": [],
          "note": ""
        },
        {
          "en": "enriching X",
          "cn": "丰富 X",
          "options": [
            {
              "en": "spiritual lives",
              "cn": "精神生活"
            },
            {
              "en": "campus life",
              "cn": "校园生活"
            },
            {
              "en": "cultural diversity",
              "cn": "文化多样性"
            }
          ],
          "note": ""
        }
      ]
    },
    {
      "letter": "B",
      "items": [
        {
          "en": "broadening horizons",
          "cn": "开阔视野",
          "options": [],
          "note": ""
        },
        {
          "en": "building a positive social atmosphere",
          "cn": "营造积极的社会氛围",
          "options": [],
          "note": ""
        }
      ]
    },
    {
      "letter": "A",
      "items": [
        {
          "en": "allowing greater flexibility in X",
          "cn": "为 X 提供更大的灵活性",
          "options": [],
          "note": ""
        },
        {
          "en": "offering easier access to X",
          "cn": "让人们更容易获得／使用 X",
          "options": [
            {
              "en": "personalized support",
              "cn": "个性化支持"
            },
            {
              "en": "high-quality public services",
              "cn": "优质公共服务"
            },
            {
              "en": "high-quality educational resources",
              "cn": "优质教育资源"
            },
            {
              "en": "high-quality healthcare services",
              "cn": "优质医疗服务"
            },
            {
              "en": "more job opportunities",
              "cn": "更多就业机会"
            },
            {
              "en": "cost-effective products",
              "cn": "高性价比产品"
            },
            {
              "en": "unique experience",
              "cn": "独特体验"
            },
            {
              "en": "reliable information",
              "cn": "可靠信息"
            }
          ],
          "note": ""
        },
        {
          "en": "acquiring X",
          "cn": "获得 X",
          "options": [
            {
              "en": "new knowledge and skills",
              "cn": "新的知识和技能"
            },
            {
              "en": "new knowledge and perspectives",
              "cn": "新知识、新视角"
            },
            {
              "en": "work experience",
              "cn": "工作经验"
            },
            {
              "en": "practical experience",
              "cn": "实践经验"
            },
            {
              "en": "practical knowledge",
              "cn": "实践知识"
            }
          ],
          "note": ""
        }
      ]
    },
    {
      "letter": "R",
      "items": [
        {
          "en": "reducing X",
          "cn": "减少 X",
          "options": [
            {
              "en": "workload",
              "cn": "工作量"
            },
            {
              "en": "burden",
              "cn": "负担"
            },
            {
              "en": "carbon emissions",
              "cn": "碳排放"
            },
            {
              "en": "regional gaps",
              "cn": "地区差距"
            },
            {
              "en": "health risks",
              "cn": "健康风险"
            },
            {
              "en": "unnecessary consumption",
              "cn": "不必要的消耗"
            },
            {
              "en": "environmental pollution",
              "cn": "环境污染"
            }
          ],
          "note": ""
        },
        {
          "en": "realizing one’s full potential",
          "cn": "充分发挥潜能",
          "options": [],
          "note": ""
        },
        {
          "en": "relieving stress",
          "cn": "缓解压力",
          "options": [],
          "note": ""
        }
      ]
    }
  ]
};

  const combinations = [
    {
      id: "combination-a",
      button: "A 公共建设",
      title: "组合 A｜公共建设类",
      topics: "公园 / 体育 / 交通 / 医疗",
      examScope: "英语一：2024；英语二：2014、2017、2022",
      reason2: "政府投资与政策支持",
      reason3: "发展模式转变",
      english: "Several forces have probably driven this trend. First and foremost, 【动态数值特征】 can largely be explained by the tangible benefits that X can deliver, including A, B and C. At the institutional level, supportive policies and sustained public investment have created favorable conditions for the expansion of X. More broadly, the trend reflects a shift from a model of development measured mainly by economic output to one evaluated increasingly in terms of 【宏观 X】.",
      chinese: "有多种力量可能共同推动了这一趋势。首先，【动态数值特征】在很大程度上可以由 X 所带来的实际益处解释，包括 A、B 和 C。在制度层面，支持性政策和持续的公共投入为 X 的扩展创造了有利条件。更广泛地说，这一趋势反映出发展模式正在从主要以经济产出来衡量，转向越来越以【宏观 X】来评价。",
    },
    {
      id: "combination-b",
      button: "B 消费科技",
      title: "组合 B｜消费与科技增长类",
      topics: "家电 / 智能设备 / 新能源",
      examScope: "英语一：2025；英语二：2010、2022、2016、2020",
      reason2: "收入提升",
      reason3: "技术进步与行业发展",
      english: "Several forces have probably driven this trend. First and foremost, 【动态数值特征】 can largely be explained by the tangible benefits that X can deliver, including A, B and C. Beyond these immediate benefits, rising household incomes have enabled more families to afford X that once seemed optional or beyond their reach. On the supply side, technological advances have fueled growth and innovation in the X industry, making its products 【形容词 1】, 【形容词 2】 and 【形容词 3】.",
      chinese: "有多种力量可能共同推动了这一趋势。首先，【动态数值特征】在很大程度上可以由 X 所带来的实际益处解释，包括 A、B 和 C。除了这些直接益处之外，家庭收入的提高使更多家庭有能力购买那些曾经看似可有可无或难以负担的 X。在供给端，技术进步推动了 X 行业的增长与创新，使其产品更加【形容词 1】、【形容词 2】和【形容词 3】。",
    },
    {
      id: "combination-c",
      button: "C 接受担忧",
      title: "组合 C｜接受度＋担忧类",
      topics: "AI / 机器人 / 无人驾驶",
      examScope: "英语一：2026",
      reason2: "技术进步与行业发展",
      reason3: "负面原因：担忧、障碍与限制条件",
      english: "Several factors may account for these findings. First and foremost, 【静态接受度特征】 can largely be explained by the tangible benefits that X can deliver, including A, B and C. On the supply side, technological advances have fueled growth and innovation in the X industry, making its products 【形容词 1】, 【形容词 2】 and 【形容词 3】. Nevertheless, the fact that 【首要担忧】 ranks first among consumers' concerns suggests that wider adoption remains conditional on A, B and C.",
      chinese: "有多种因素可以解释这些调查结果。首先，【静态接受度特征】在很大程度上可以由 X 所带来的实际益处解释，包括 A、B 和 C。在供给端，技术进步推动了 X 行业的增长与创新，使其产品更加【形容词 1】、【形容词 2】和【形容词 3】。不过，【首要担忧】位居消费者担忧之首这一事实表明，更广泛的采用仍取决于 A、B 和 C。",
    },
    {
      id: "combination-d",
      button: "D 需求与观念",
      title: "组合 D1｜社会需求与观念类",
      topics: "教育 / 就业 / 健康 / 儿童 / 学习 / 休闲",
      examScope: "英语一：2024、2025；英语二：2013、2016、2017、2018、2019、2020、2021、2022、2023、2024、2026（核心）",
      reason2: "现实需求变化",
      reason3: "现代观念转变",
      english: "Several factors may account for these findings. First and foremost, 【数据特征】 can largely be explained by the tangible benefits that X can deliver, including A, B and C. At a deeper level, 【social change】 has generated a growing need for X. Equally important, changing attitudes and priorities regarding 【主题】 have led 【主体】 to place greater emphasis on 【X】.",
      chinese: "有多种因素可以解释这些调查结果。首先，【数据特征】在很大程度上可以由 X 所带来的实际益处解释，包括 A、B 和 C。在更深层次上，【社会变化】催生了对 X 日益增长的需求。同样重要的是，围绕【主题】的态度和关注重点发生变化，使【主体】越来越重视【X】。",
    },
    {
      id: "combination-e",
      button: "E 群体选择",
      title: "组合 E｜群体选择类",
      topics: "老人 / 年龄差异 / 满意度 / 活动方式 / 休闲选择",
      examScope: "英语二：2012、2013、2015、2016、2018、2019、2020、2021、2025",
      reason2: "群体特征与人生阶段",
      reason3: "现实门槛与选择条件",
      english: "Several factors may account for this pattern. First and foremost, 【数据特征】 can largely be explained by the tangible benefits that X can deliver, including A, B and C. At the individual level, personal characteristics and life stage often shape 【主体】's needs, priorities and choices. From a practical perspective, cost, accessibility, available time and convenience often influence 【主体】's final choices.",
      chinese: "有多种因素可以解释这一数据格局。首先，【数据特征】在很大程度上可以由 X 所带来的实际益处解释，包括 A、B 和 C。在个人层面，个人特征和人生阶段往往会塑造【主体】的需求、优先事项和选择。从现实角度来看，成本、可及性、可支配时间和便利性往往会影响【主体】的最终选择。",
    },
  ];

  const combinationD2 = {
    id: "combination-d2",
    button: "D2 政策与观念",
    title: "组合 D2｜政府政策与观念类",
    topics: "教育 / 就业 / 健康 / 儿童 / 学习 / 休闲",
    examScope: "英语二：2023、2026",
    reason2: "政府投资与政策支持",
    reason3: "现代观念转变",
    english: "Several factors may account for these findings. First and foremost, 【数据特征】 can largely be explained by the tangible benefits that X can deliver, including A, B and C. At the institutional level, supportive policies and sustained public investment have created favorable conditions for the expansion of X. Equally important, changing attitudes and priorities regarding 【主题】 have led 【主体】 to place greater emphasis on 【X】.",
    chinese: "有多种因素可以解释这些调查结果。首先，【数据特征】在很大程度上可以由 X 所带来的实际益处解释，包括 A、B 和 C。在制度层面，支持性政策和持续的公共投入为 X 的扩展创造了有利条件。同样重要的是，围绕【主题】的态度和关注重点发生变化，使【主体】越来越重视【X】。",
  };

  const allCombinations = [...combinations, combinationD2];

  const combinationAApplications = [
    {
      examKey: "english1-2024",
      year: "2024年英语一",
      title: "城市公园建设",
      englishHtml: `Several forces have probably driven this trend. First and foremost, <span class="combo-fill-data">the steady increase in the number of public parks</span> can largely be explained by the tangible benefits that these parks can deliver, including <span class="combo-fill-benefit">making daily life more convenient</span>, <span class="combo-fill-benefit">improving physical and mental well-being</span>, and <span class="combo-fill-benefit">strengthening social interaction and community ties</span>. At the institutional level, supportive policies and sustained public investment have created favorable conditions for the expansion of <span class="combo-fill-expansion">public fitness facilities</span>. More broadly, the trend reflects a shift from a model of development measured mainly by economic output to one evaluated increasingly in terms of <span class="combo-fill-macro">people's quality of life</span>.`,
      chinese: "有多种力量可能共同推动了这一趋势。首先，公共公园数量的稳步增长，在很大程度上可以由这些公园所带来的切实益处来解释，包括让日常生活更加便利、改善身心健康，以及加强社会交往与社区联系。在制度层面，支持性政策和持续的公共投入为公共健身设施的扩展创造了有利条件。更广泛地说，这一趋势反映出发展模式正在从主要以经济产出来衡量，转向越来越以人们的生活质量来评价。",
    },
    {
      examKey: "english2-2017",
      year: "2017年英语二",
      title: "2013—2015年我国博物馆数量与参观人数",
      englishHtml: `Several forces have probably driven this trend. First and foremost, <span class="combo-fill-data">the steady growth in museum visits</span> can largely be explained by the tangible benefits that museums can deliver, including <span class="combo-fill-benefit">enriching people's spiritual lives</span>, <span class="combo-fill-benefit">improving cultural confidence</span>, and <span class="combo-fill-benefit">broadening horizons</span>. At the institutional level, supportive policies and sustained public investment have created favorable conditions for the expansion of <span class="combo-fill-expansion">cultural facilities and programs</span>. More broadly, the trend reflects a shift from a model of development measured mainly by economic output to one evaluated increasingly in terms of <span class="combo-fill-macro">cultural vitality and public participation</span>.`,
      chinese: "有多种力量可能共同推动了这一趋势。首先，博物馆参观人次的稳步增长，在很大程度上可以由博物馆所带来的切实益处来解释，包括丰富人们的精神生活、增强文化自信，以及开阔视野。在制度层面，支持性政策和持续的公共投入为文化设施与项目的发展创造了有利条件。更广泛地说，这一趋势反映出发展模式正在从主要以经济产出来衡量，转向越来越以文化活力和公众参与度来评价。",
    },
  ];

  const combinationBApplications = [
    {
      examKey: "english1-2025",
      year: "2025年英语一",
      title: "居民主要耐用消费品拥有量",
      englishHtml: `Several forces have probably driven this trend. First and foremost, <span class="combo-fill-data">the increase in household-appliance ownership</span> can largely be explained by the tangible benefits that such products can deliver, including <span class="combo-fill-benefit">saving time and energy</span>, <span class="combo-fill-benefit">making daily life more convenient</span>, <span class="combo-fill-benefit">reduce household burdens</span>. Beyond these immediate benefits, rising household incomes have enabled more families to afford <span class="combo-fill-cause2">goods that once seemed optional or beyond their reach</span>. On the supply side, technological advances have fueled growth and innovation in the <span class="combo-fill-cause3">home-appliance industry</span>, making its products <span class="combo-fill-extra">more reliable, durable, and affordable</span>.`,
      chinese: "有多种力量可能共同推动了这一趋势。首先，家用电器拥有量的增加，在很大程度上可以由此类产品带来的切实益处来解释，包括节省时间和精力、让日常生活更加便利、减轻家庭负担。除了这些直接益处之外，家庭收入的提高使更多家庭能够负担那些曾经看似可有可无或超出其承受范围的商品。在供给端，技术进步推动了家电行业的增长与创新，使其产品更加可靠、耐用且价格更可负担。",
    },
    {
      examKey: "english2-2011",
      year: "2011年英语二",
      title: "国产汽车品牌市场份额",
      englishHtml: `Several forces have probably driven this trend. First and foremost, <span class="combo-fill-data">the growing share of domestic car brands</span> can largely be explained by the tangible benefits that such products can deliver, including <span class="combo-fill-benefit">shortening commuting time</span>, <span class="combo-fill-benefit">improving travel safety</span>, and <span class="combo-fill-benefit">making daily travel more convenient</span>. Beyond these immediate benefits, rising household incomes have enabled more families to afford <span class="combo-fill-cause2">cars that once seemed optional or beyond their reach</span>. On the supply side, technological advances have fueled growth and innovation in the <span class="combo-fill-cause3">automobile industry</span>, making its products <span class="combo-fill-extra">more reliable, practical and affordable</span>.`,
      chinese: "有多种力量可能共同推动了这一趋势。首先，国产汽车品牌市场份额的增长，在很大程度上可以由此类产品带来的切实益处来解释，包括缩短通勤时间、提高出行安全以及让日常出行更加便利。除了这些直接益处之外，家庭收入的提高使更多家庭有能力购买那些曾经看似可有可无或难以负担的汽车。在供给端，技术进步推动了汽车行业的增长与创新，使其产品更加可靠、实用且价格更可负担。",
    },
    {
      examKey: "english2-2020",
      year: "2020年英语二",
      title: "手机阅读学习偏好",
      englishHtml: `Several factors may account for this pattern. First and foremost, <span class="combo-fill-data">the strong preference for learning through mobile reading</span> can largely be explained by the tangible benefits that mobile reading can deliver, including <span class="combo-fill-benefit">acquiring knowledge</span>, <span class="combo-fill-benefit">broadening horizons</span>, and <span class="combo-fill-benefit">making life more convenient</span>. Beyond these immediate benefits, rising household incomes have enabled more people to gain access to <span class="combo-fill-cause2">higher-quality digital services</span>. On the supply side, technological advances have fueled growth and innovation in the <span class="combo-fill-cause3">digital-service industry</span>, making its products and services <span class="combo-fill-extra">more efficient, reliable and affordable</span>.`,
      chinese: "有多种因素可以解释这一数据格局。首先，人们对通过手机阅读进行学习的明显偏好，在很大程度上可以由手机阅读带来的切实益处来解释，包括获取知识、开阔视野以及让生活更加便利。除了这些直接益处之外，家庭收入的提高使更多人能够获得更高质量的数字服务。在供给端，技术进步推动了数字服务行业的增长与创新，使其产品和服务更加高效、可靠且价格更可负担。",
    },
  ];

  const combinationCApplications = [
    {
      examKey: "english1-2026",
      year: "2026年英语一",
      title: "养老机器人：消费者接受度与首要关注点",
      englishHtml: `Several factors may account for these findings. First and foremost, <span class="combo-fill-data">the relatively high proportion of consumers who choose to accept elderly-care robots</span> can largely be explained by the tangible benefits that such products can deliver, including <span class="combo-fill-benefit">saving time and labor</span>, <span class="combo-fill-benefit">improving care efficiency</span>, and <span class="combo-fill-benefit">making people's lives more convenient</span>. On the supply side, technological advances have fueled growth and innovation in the <span class="combo-fill-cause2">robotics industry</span>, making its products <span class="combo-fill-cause3">more reliable, durable, and affordable</span>. Nevertheless, <span class="combo-fill-extra">unresolved concerns about safety, price and convenience</span> may discourage people from embracing elderly-care robots and thereby limit its wider adoption.`,
      chinese: "有多种因素可以解释这些调查结果。首先，选择接受养老机器人的消费者比例相对较高，在很大程度上可以由此类产品带来的切实益处来解释，包括节省时间和人力、提高照护效率，以及让人们的生活更加便利。在供给端，技术进步推动了机器人行业的增长与创新，使其产品更加可靠、耐用且价格更可负担。然而，围绕安全、价格和便利性的尚未解决的担忧，可能会阻碍人们接受养老机器人，从而限制其更广泛的采用。",
    },
  ];

  const combinationD1Applications = [
    {
      examKey: "english2-2026",
      year: "2026年英语二",
      title: "儿童户外活动：社会需求与育儿观念",
      englishHtml: `Several factors may account for this pattern. First and foremost, <span class="combo-fill-data">respondents' generally positive views of outdoor activities</span> can largely be explained by the tangible benefits that such activities can deliver, including <span class="combo-fill-benefit">broadening horizons</span>, <span class="combo-fill-benefit">strengthening social interaction</span> and <span class="combo-fill-benefit">improving practical skills</span>. At a deeper level, <span class="combo-fill-cause2">increasing screen exposure</span> has generated a growing need for <span class="combo-fill-cause2">outdoor activities and real-world experiences</span>. Equally important, changing attitudes and priorities regarding <span class="combo-fill-cause3">parenting</span> have led <span class="combo-fill-cause3">parents</span> to place greater emphasis on <span class="combo-fill-extra">children's experience, exploration and all-round development</span>.`,
      chinese: "有多种因素可以解释这一数据格局。首先，受访者对户外活动总体持积极看法，在很大程度上可以由此类活动带来的切实益处来解释，包括开阔视野、加强社会交往以及提升实践能力。在更深层次上，屏幕接触时间的增加催生了对户外活动和现实世界体验日益增长的需求。同样重要的是，围绕育儿的态度和关注重点发生变化，使家长更加重视孩子的体验、探索和全面发展。",
    },
    {
      examKey: "english2-2024",
      year: "2024年英语二",
      title: "劳动实践课程：现实需求与教育观念",
      englishHtml: `Several factors may account for these findings. First and foremost, <span class="combo-fill-data">respondents' generally positive views of labor-practice courses</span> can largely be explained by the tangible benefits that such courses can deliver, including <span class="combo-fill-benefit">improving competitiveness</span>, <span class="combo-fill-benefit">broadening their horizons</span> and <span class="combo-fill-benefit">enriching their campus lives</span>. At a deeper level, <span class="combo-fill-cause2">employment pressure</span> has generated a growing need for <span class="combo-fill-cause2">practical education and skills training</span>. Equally important, changing attitudes and priorities regarding <span class="combo-fill-cause3">education</span> have led <span class="combo-fill-cause3">students</span> to place greater emphasis on <span class="combo-fill-extra">practical skills and all-round development</span>.`,
      chinese: "有多种因素可以解释这些调查结果。首先，受访者对劳动实践课程总体持积极看法，在很大程度上可以由此类课程带来的切实益处来解释，包括提升竞争力、开阔视野以及丰富校园生活。在更深层次上，就业压力催生了对实践教育和技能训练日益增长的需求。同样重要的是，围绕教育的态度和关注重点发生变化，使学生更加重视实践能力和全面发展。",
    },
  ];

  const combinationD2Applications = [
    {
      examKey: "english2-2023",
      year: "2023年英语二",
      title: "健康素养：公众教育与健康观念",
      englishHtml: `Several forces have probably driven this trend. First and foremost, <span class="combo-fill-data">the steady increase in health literacy</span> can largely be explained by the tangible benefits that reliable health information can deliver, including <span class="combo-fill-benefit">improving quality of life</span>, <span class="combo-fill-benefit">leading a healthy lifestyle</span> and <span class="combo-fill-benefit">making better health decisions</span>. At the institutional level, <span class="combo-fill-cause2">sustained public education and wider access to reliable information</span> have improved people's understanding of healthy living and encouraged corresponding changes in behavior. Equally important, changing attitudes and priorities regarding <span class="combo-fill-cause3">health</span> have led <span class="combo-fill-cause3">residents</span> to place greater emphasis on <span class="combo-fill-extra">health and well-being</span>.`,
      chinese: "有多种力量可能共同推动了这一趋势。首先，健康素养的稳步提升，在很大程度上可以由可靠健康信息带来的切实益处来解释，包括提高生活质量、养成健康的生活方式以及作出更好的健康决策。在制度层面，持续的公众教育以及更便捷地获取可靠信息，提高了人们对健康生活的认识，并推动了相应的行为改变。同样重要的是，围绕健康的态度和关注重点发生变化，使居民更加重视健康与福祉。",
    },
    {
      examKey: "english2-2026",
      year: "2026年英语二",
      title: "儿童户外活动：政府政策与育儿观念",
      englishHtml: `Several factors may account for these findings. First and foremost, <span class="combo-fill-data">respondents' generally positive views of outdoor activities</span> can largely be explained by the tangible benefits that such activities can deliver, including <span class="combo-fill-benefit">enriching children's lives</span>, <span class="combo-fill-benefit">improving cognitive skills</span> and <span class="combo-fill-benefit">broadening their horizons</span>. At the institutional level, supportive policies and sustained public investment have created favorable conditions for the expansion of <span class="combo-fill-cause2">public fitness facilities and outdoor activity programs</span>. Equally important, changing attitudes and priorities regarding <span class="combo-fill-cause3">parenting</span> have led <span class="combo-fill-cause3">parents</span> to place greater emphasis on <span class="combo-fill-extra">children's experience, exploration and all-round development</span>.`,
      chinese: "有多种因素可以解释这些调查结果。首先，受访者对户外活动总体持积极看法，在很大程度上可以由此类活动带来的切实益处来解释，包括丰富儿童生活、提升认知能力以及开阔视野。在制度层面，支持性政策和持续的公共投入为公共健身设施和户外活动项目的发展创造了有利条件。同样重要的是，围绕育儿的态度和关注重点发生变化，使家长更加重视孩子的体验、探索和全面发展。",
    },
  ];

  const combinationEApplications = [
    {
      examKey: "english2-2025",
      year: "2025年英语二",
      title: "老年人日常休闲活动选择",
      englishHtml: `Several factors may account for this pattern. First and foremost, <span class="combo-fill-data">the strong preference for simple daily leisure activities among older people</span> can largely be explained by the tangible benefits that such activities can deliver, including <span class="combo-fill-benefit">enriching spiritual life</span>, <span class="combo-fill-benefit">saving time, money and effort</span>, and <span class="combo-fill-benefit">making daily life more convenient</span>. At the individual level, <span class="combo-fill-cause2">personal characteristics and life stage</span> often shape <span class="combo-fill-cause2">people's needs, priorities and choices</span>. From a practical perspective, <span class="combo-fill-cause3">cost, accessibility, available time and convenience</span> often influence <span class="combo-fill-extra">elderly people's final choices</span>.`,
      chinese: "有多种因素可以解释这一数据格局。首先，老年人对简单日常休闲活动的明显偏好，在很大程度上可以由此类活动带来的切实益处来解释，包括丰富精神生活、节省时间、金钱和精力，以及让日常生活更加便利。在个人层面，个人特征和人生阶段往往会塑造人们的需求、优先事项和选择。从现实角度来看，成本、可及性、可支配时间和便利性往往会影响老年人的最终选择。",
    },
  ];

  const combinationApplicationMap = {
    "combination-a": combinationAApplications,
    "combination-b": combinationBApplications,
    "combination-c": combinationCApplications,
    "combination-d": combinationD1Applications,
    "combination-d2": combinationD2Applications,
    "combination-e": combinationEApplications,
  };

  const examCharts = {
    "english1-2024": { src: "english1-2024.jpg", caption: "某市近三年公园数量与居民评价" },
    "english1-2025": { src: "english1-2025.jpg", caption: "全国居民平均每百户年末主要耐用消费品拥有量" },
    "english1-2026": { src: "english1-2026.jpg", caption: "养老机器人的消费者接受度和首要关注点调查" },
    "english2-2010": { src: "english2-2010.jpg", caption: "发展中国家与发达国家手机订阅量" },
    "english2-2011": { src: "english2-2011.jpg", caption: "国内轿车市场部分品牌市场份额" },
    "english2-2012": { src: "english2-2012.jpg", caption: "某公司员工工作满意度年龄差异" },
    "english2-2013": { src: "english2-2013.jpg", caption: "某高校不同年级学生兼职比例" },
    "english2-2017": { src: "english2-2017.jpg", caption: "我国博物馆数量和参观人数" },
    "english2-2019": { src: "english2-2019.jpg", caption: "某高校本科毕业生去向" },
    "english2-2020": { src: "english2-2020.jpg", caption: "某高校学生手机阅读目的" },
    "english2-2021": { src: "english2-2021.jpg", caption: "某市居民锻炼方式" },
    "english2-2022": { src: "english2-2022.jpg", caption: "我国快递业务量变动" },
    "english2-2023": { src: "english2-2023.jpg", caption: "我国居民健康素养水平" },
    "english2-2024": { src: "english2-2024.jpg", caption: "某高校劳动实践课学生主要收获" },
    "english2-2025": { src: "english2-2025.jpg", caption: "某社区老年人主要日常休闲活动" },
    "english2-2026": { src: "english2-2026.jpg", caption: "关于儿童户外活动看法的调查" },
  };

  const reasonExamApplications = {
    "reason-1": [
      {
        examKey: "english1-2025",
        year: "2025年英语一",
        title: "每百户主要耐用消费品拥有量增长",
        templateEnglish: "Beyond these immediate benefits, rising household incomes have enabled more people to afford X that once seemed optional or beyond their reach.",
        templateEnglishHtml: `Beyond these immediate benefits, rising household incomes have enabled <span class="reason-fill">more people</span> to afford <span class="reason-fill-secondary">X</span> that once seemed optional or beyond their reach.`,
        templateChinese: "除了这些直接益处之外，家庭收入的提升使更多人有能力购买那些过去看似可有可无或难以负担的 X。",
        fields: [["主体", "更多家庭", "more families"], ["X", "家用电器", "household appliances"]],
        finalEnglishHtml: `Beyond these immediate benefits, rising household incomes have enabled <span class="reason-fill">more families</span> to afford <span class="reason-fill-secondary">household appliances</span> that once seemed optional or beyond their reach.`,
        finalChinese: "除了这些直接益处之外，家庭收入的提升使更多家庭有能力购买那些过去看似可有可无或难以负担的家用电器。",
      },
      {
        examKey: "english2-2010",
        year: "2010年英语二",
        title: "手机订阅量快速增长",
        templateEnglish: "Beyond these immediate benefits, rising household incomes have enabled more people to afford X that once seemed optional or beyond their reach.",
        templateEnglishHtml: `Beyond these immediate benefits, rising household incomes have enabled <span class="reason-fill">more people</span> to afford <span class="reason-fill-secondary">X</span> that once seemed optional or beyond their reach.`,
        templateChinese: "除了这些直接益处之外，家庭收入的提升使更多人有能力购买那些过去看似可有可无或难以负担的 X。",
        fields: [["主体", "更多人", "more people"], ["X", "手机", "mobile phones"]],
        finalEnglishHtml: `Beyond these immediate benefits, rising household incomes have enabled <span class="reason-fill">more people</span> to afford <span class="reason-fill-secondary">mobile phones</span> that once seemed optional or beyond their reach.`,
        finalChinese: "除了这些直接益处之外，家庭收入的提升使更多人有能力购买那些过去看似可有可无或难以负担的手机。",
      },
      {
        examKey: "english2-2019",
        year: "2019年英语二",
        title: "本科毕业生去向：升学比例上升",
        templateEnglish: "Beyond these immediate benefits, rising household incomes have enabled more people to devote more time and resources to X.",
        templateEnglishHtml: `Beyond these immediate benefits, rising household incomes have enabled <span class="reason-fill">more people</span> to devote more time and resources to <span class="reason-fill-secondary">X</span>.`,
        templateChinese: "除了这些直接益处之外，家庭收入的提升使更多人能够投入更多时间和资源用于 X。",
        fields: [["主体", "更多毕业生", "more graduates"], ["X", "继续深造", "further study"]],
        finalEnglishHtml: `Beyond these immediate benefits, rising household incomes have enabled <span class="reason-fill">more graduates</span> to devote more time and resources to <span class="reason-fill-secondary">further study</span>.`,
        finalChinese: "除了这些直接益处之外，家庭收入的提升使更多毕业生能够投入更多时间和资源继续深造。",
      },
    ],
    "reason-2": [
      {
        examKey: "english1-2026",
        year: "2026年英语一",
        title: "养老机器人接受度与担忧",
        variant: "2A｜技术进步与行业发展",
        templateEnglish: "On the supply side, technological advances have fueled growth and innovation in the X industry / sector, making its products and services more efficient, reliable and affordable.",
        templateChinese: "在供给端，技术进步推动了 X 行业/领域的增长与创新，使其产品和服务更加高效、可靠且价格更可负担。",
        fields: [["X 行业", "机器人行业", "robotics industry"], ["产品特点", "更可靠、实用且价格可负担", "more reliable, practical and affordable"]],
        finalEnglishHtml: `On the supply side, technological advances have fueled growth and innovation in the <span class="reason-fill">robotics industry</span>, making its products <span class="reason-fill-secondary">more reliable, practical and affordable</span>.`,
        finalChinese: "在供给端，技术进步推动了机器人行业的增长与创新，使其产品更加可靠、实用且价格更可负担。",
      },
      {
        examKey: "english1-2025",
        year: "2025年英语一",
        title: "耐用消费品拥有量增长",
        variant: "2A｜技术进步与行业发展",
        templateEnglish: "On the supply side, technological advances have fueled growth and innovation in the X industry / sector, making its products and services more efficient, reliable and affordable.",
        templateChinese: "在供给端，技术进步推动了 X 行业/领域的增长与创新，使其产品和服务更加高效、可靠且价格更可负担。",
        fields: [["X 行业", "家电行业", "home-appliance industry"], ["产品特点", "更可靠、耐用且价格可负担", "more reliable, durable and affordable"]],
        finalEnglishHtml: `On the supply side, technological advances have fueled growth and innovation in the <span class="reason-fill">home-appliance industry</span>, making its products <span class="reason-fill-secondary">more reliable, durable and affordable</span>.`,
        finalChinese: "在供给端，技术进步推动了家电行业的增长与创新，使其产品更加可靠、耐用且价格更可负担。",
      },
      {
        examKey: "english2-2022",
        year: "2022年英语二",
        title: "快递业务量快速增长",
        variant: "2A｜技术进步与行业发展",
        templateEnglish: "On the supply side, technological advances have fueled growth and innovation in the X industry / sector, making its products and services more efficient, reliable and affordable.",
        templateChinese: "在供给端，技术进步推动了 X 行业/领域的增长与创新，使其产品和服务更加高效、可靠且价格更可负担。",
        fields: [["X 领域", "物流领域", "logistics sector"], ["服务特点", "更加高效、可靠且更容易获得", "more efficient, reliable and widely available"]],
        finalEnglishHtml: `On the supply side, technological advances have fueled growth and innovation in the <span class="reason-fill">logistics sector</span>, making its services <span class="reason-fill-secondary">more efficient, reliable and widely available</span>.`,
        finalChinese: "在供给端，技术进步推动了物流领域的增长与创新，使其服务更加高效、可靠且更容易获得。",
      },
    ],
    "reason-3": [
      {
        examKey: "english1-2024",
        year: "2024年英语一",
        title: "城市公园数量增长",
        variant: "3A｜政府投资与政策支持",
        templateEnglish: "At the institutional level, supportive policies and sustained public investment have created favorable conditions for the expansion of X.",
        templateChinese: "在制度层面，支持性政策和持续的公共投入为 X 的扩展创造了有利条件。",
        fields: [["X", "公共健身设施", "public fitness facilities"]],
        finalEnglishHtml: `At the institutional level, supportive policies and sustained public investment have created favorable conditions for the expansion of <span class="reason-fill">public fitness facilities</span>.`,
        finalChinese: "在制度层面，支持性政策和持续的公共投入为公共健身设施的扩展创造了有利条件。",
      },
      {
        examKey: "english2-2024",
        year: "2024年英语二",
        title: "劳动实践课学生主要收获",
        variant: "3A｜政府投资与政策支持",
        templateEnglish: "At the institutional level, supportive policies and sustained public investment have created favorable conditions for the expansion of X.",
        templateChinese: "在制度层面，支持性政策和持续的公共投入为 X 的扩展创造了有利条件。",
        fields: [["X", "教育资源", "educational resources"]],
        finalEnglishHtml: `At the institutional level, supportive policies and sustained public investment have created favorable conditions for the expansion of <span class="reason-fill">educational resources</span>.`,
        finalChinese: "在制度层面，支持性政策和持续的公共投入为教育资源的扩展创造了有利条件。",
      },
      {
        examKey: "english2-2023",
        year: "2023年英语二",
        title: "居民健康素养水平持续上升",
        variant: "3B｜宣传教育与可靠信息",
        templateEnglish: "At the institutional level, sustained public education and wider access to reliable information have improved people's understanding of X and encouraged corresponding changes in behavior.",
        templateChinese: "在制度层面，持续的公众教育以及更便捷地获取可靠信息，提高了人们对 X 的认识，并推动了相应的行为改变。",
        fields: [["X", "健康生活方式", "healthy living"]],
        finalEnglishHtml: `At the institutional level, sustained public education and wider access to reliable information have improved people's understanding of <span class="reason-fill">healthy living</span> and encouraged corresponding changes in behavior.`,
        finalChinese: "在制度层面，持续的公众教育以及更便捷地获取可靠信息，提高了人们对健康生活方式的认识，并推动了相应的行为改变。",
      },
    ],
    "reason-4": [
      {
        examKey: "english1-2024",
        year: "2024年英语一",
        title: "城市公园数量增长",
        variant: "4.1｜宏观发展转变",
        templateEnglish: "More broadly, this pattern reflects a shift from a model of development measured mainly by economic output to one evaluated increasingly in terms of X.",
        templateChinese: "更广泛地说，这一数据格局反映出发展评价标准正在从主要看经济产出，转向越来越重视 X。",
        fields: [["图表指代", "这一趋势", "this trend"], ["X", "生活质量", "quality of life"]],
        finalEnglishHtml: `More broadly, <span class="reason-fill">this trend</span> reflects a shift from a model of development measured mainly by economic output to one evaluated increasingly in terms of <span class="reason-fill-secondary">quality of life</span>.`,
        finalChinese: "更广泛地说，这一趋势反映出发展评价标准正在从主要看经济产出，转向越来越重视生活质量。",
      },
      {
        examKey: "english2-2026",
        year: "2026年英语二",
        title: "儿童户外活动价值调查",
        variant: "4.2｜人本发展转变",
        templateEnglish: "More broadly, this pattern reflects a shift from a narrow focus on immediate or material outcomes to a broader emphasis on X.",
        templateChinese: "从更广泛的角度来看，这一现象反映了关注重点的转变，即从注重眼前或物质层面的结果，转向更加重视 X。",
        fields: [["图表指代", "这些调查结果", "these findings"], ["X", "儿童的体验、探索和全面发展", "children's experience, exploration and all-round development"]],
        finalEnglishHtml: `More broadly, <span class="reason-fill">these findings</span> reflect a shift from a narrow focus on immediate or material outcomes to a broader emphasis on <span class="reason-fill-secondary">children's experience, exploration and all-round development</span>.`,
        finalChinese: "从更广泛的角度来看，这些调查结果反映了关注重点的转变，即从注重眼前或物质层面的结果，转向更加重视儿童的体验、探索和全面发展。",
      },
      {
        examKey: "english2-2024",
        year: "2024年英语二",
        title: "劳动实践课学生主要收获",
        variant: "4.2｜人本发展转变",
        templateEnglish: "More broadly, this pattern reflects a shift from a narrow focus on immediate or material outcomes to a broader emphasis on X.",
        templateChinese: "从更广泛的角度来看，这一现象反映了关注重点的转变，即从注重眼前或物质层面的结果，转向更加重视 X。",
        fields: [["图表指代", "这些调查结果", "these findings"], ["X", "实践能力和全面发展", "practical skills and all-round development"]],
        finalEnglishHtml: `More broadly, <span class="reason-fill">these findings</span> reflect a shift from a narrow focus on immediate or material outcomes to a broader emphasis on <span class="reason-fill-secondary">practical skills and all-round development</span>.`,
        finalChinese: "从更广泛的角度来看，这些调查结果反映了关注重点的转变，即从注重眼前或物质层面的结果，转向更加重视实践能力和全面发展。",
      },
    ],
    "reason-5": [
      {
        examKey: "english1-2026",
        year: "2026年英语一",
        title: "养老机器人接受度与担忧",
        variant: "句型二｜未解决的担忧",
        templateEnglish: "Nevertheless, unresolved concerns about A, B and C may discourage people from embracing X and thereby limit its wider adoption.",
        templateChinese: "不过，围绕 A、B 和 C 尚未解决的担忧，可能会降低人们接受 X 的意愿，从而限制其进一步普及。",
        fields: [["A", "安全", "safety"], ["B", "价格", "price"], ["C", "便利性", "convenience"], ["X", "养老机器人", "elderly-care robots"]],
        finalEnglishHtml: `Nevertheless, unresolved concerns about <span class="reason-fill">safety</span>, <span class="reason-fill-secondary">price</span> and <span class="reason-fill-tertiary">convenience</span> may discourage people from embracing <span class="reason-fill-quaternary">elderly-care robots</span> and thereby limit its wider adoption.`,
        finalChinese: "不过，围绕安全、价格和便利性尚未解决的担忧，可能会降低人们接受养老机器人的意愿，从而限制其进一步普及。",
      },
    ],
    "reason-6": [
      {
        examKey: "english1-2026",
        year: "2026年英语一",
        title: "养老机器人接受度与担忧",
        templateEnglish: "At a deeper level, 【social change】 has / have generated a growing need for X.",
        templateChinese: "在更深层次上，【社会变化】催生了对 X 日益增长的需求。",
        fields: [["社会变化", "人口老龄化", "population aging"], ["X", "养老服务和辅助技术", "elderly-care services and assistive technologies"]],
        finalEnglishHtml: `At a deeper level, <span class="reason-fill">population aging</span> has generated a growing need for <span class="reason-fill-secondary">elderly-care services and assistive technologies</span>.`,
        finalChinese: "在更深层次上，人口老龄化催生了对养老服务和辅助技术日益增长的需求。",
      },
      {
        examKey: "english2-2026",
        year: "2026年英语二",
        title: "儿童户外活动价值调查",
        templateEnglish: "At a deeper level, 【social change】 has / have generated a growing need for X.",
        templateChinese: "在更深层次上，【社会变化】催生了对 X 日益增长的需求。",
        fields: [["社会变化", "日益增加的屏幕接触", "increasing screen exposure"], ["X", "户外活动和真实世界体验", "outdoor activities and real-world experiences"]],
        finalEnglishHtml: `At a deeper level, <span class="reason-fill">increasing screen exposure</span> has generated a growing need for <span class="reason-fill-secondary">outdoor activities and real-world experiences</span>.`,
        finalChinese: "在更深层次上，日益增加的屏幕接触催生了对户外活动和真实世界体验日益增长的需求。",
      },
      {
        examKey: "english2-2024",
        year: "2024年英语二",
        title: "劳动实践课学生主要收获",
        templateEnglish: "At a deeper level, 【social change】 has / have generated a growing need for X.",
        templateChinese: "在更深层次上，【社会变化】催生了对 X 日益增长的需求。",
        fields: [["社会变化", "就业压力", "employment pressure"], ["X", "实践教育和技能培训", "practical education and skills training"]],
        finalEnglishHtml: `At a deeper level, <span class="reason-fill">employment pressure</span> has generated a growing need for <span class="reason-fill-secondary">practical education and skills training</span>.`,
        finalChinese: "在更深层次上，就业压力催生了对实践教育和技能培训日益增长的需求。",
      },
      {
        examKey: "english2-2023",
        year: "2023年英语二",
        title: "居民健康素养水平上升",
        templateEnglish: "At a deeper level, 【social change】 has / have generated a growing need for X.",
        templateChinese: "在更深层次上，【社会变化】催生了对 X 日益增长的需求。",
        fields: [["社会变化", "不断增强的健康意识", "rising health awareness"], ["X", "健康信息", "health information"]],
        finalEnglishHtml: `At a deeper level, <span class="reason-fill">rising health awareness</span> has generated a growing need for <span class="reason-fill-secondary">health information</span>.`,
        finalChinese: "在更深层次上，不断增强的健康意识催生了对健康信息日益增长的需求。",
      },
      {
        examKey: "english2-2022",
        year: "2022年英语二",
        title: "快递业务量快速增长",
        templateEnglish: "At a deeper level, 【social change】 has / have generated a growing need for X.",
        templateChinese: "在更深层次上，【社会变化】催生了对 X 日益增长的需求。",
        fields: [["社会变化", "更快的生活节奏", "a faster pace of life"], ["X", "节省时间的产品和数字服务", "time-saving products and digital services"]],
        finalEnglishHtml: `At a deeper level, <span class="reason-fill">a faster pace of life</span> has generated a growing need for <span class="reason-fill-secondary">time-saving products and digital services</span>.`,
        finalChinese: "在更深层次上，更快的生活节奏催生了对节省时间的产品和数字服务日益增长的需求。",
      },
      {
        examKey: "english2-2021",
        year: "2021年英语二",
        title: "居民锻炼方式调查",
        templateEnglish: "At a deeper level, 【social change】 has / have generated a growing need for X.",
        templateChinese: "在更深层次上，【社会变化】催生了对 X 日益增长的需求。",
        fields: [["社会变化", "不断增强的健康意识", "rising health awareness"], ["X", "健身设施和预防性医疗", "fitness facilities and preventive healthcare"]],
        finalEnglishHtml: `At a deeper level, <span class="reason-fill">rising health awareness</span> has generated a growing need for <span class="reason-fill-secondary">fitness facilities and preventive healthcare</span>.`,
        finalChinese: "在更深层次上，不断增强的健康意识催生了对健身设施和预防性医疗日益增长的需求。",
      },
    ],
    "reason-7": [
      {
        examKey: "english2-2026",
        year: "2026年英语二",
        title: "儿童户外活动价值调查",
        templateEnglish: "Equally important, changing attitudes and priorities regarding 【topic】 have led 【subject】 to place greater emphasis on X.",
        templateChinese: "同样重要的是，围绕【话题】的态度和关注重点发生变化，使【主体】越来越重视 X。",
        fields: [["话题", "育儿", "parenting"], ["主体", "父母", "parents"], ["X", "儿童的体验、探索和全面发展", "children's experience, exploration and all-round development"]],
        finalEnglishHtml: `Equally important, changing attitudes and priorities regarding <span class="reason-fill">parenting</span> have led <span class="reason-fill-secondary">parents</span> to place greater emphasis on <span class="reason-fill-tertiary">children's experience, exploration and all-round development</span>.`,
        finalChinese: "同样重要的是，围绕育儿的态度和关注重点发生变化，使父母越来越重视儿童的体验、探索和全面发展。",
      },
      {
        examKey: "english1-2025",
        year: "2025年英语一",
        title: "耐用消费品拥有量增长",
        templateEnglish: "Equally important, changing attitudes and priorities regarding 【topic】 have led 【subject】 to place greater emphasis on X.",
        templateChinese: "同样重要的是，围绕【话题】的态度和关注重点发生变化，使【主体】越来越重视 X。",
        fields: [["话题", "消费", "consumption"], ["主体", "消费者", "consumers"], ["X", "品质和消费体验", "quality and consumer experience"]],
        finalEnglishHtml: `Equally important, changing attitudes and priorities regarding <span class="reason-fill">consumption</span> have led <span class="reason-fill-secondary">consumers</span> to place greater emphasis on <span class="reason-fill-tertiary">quality and consumer experience</span>.`,
        finalChinese: "同样重要的是，围绕消费的态度和关注重点发生变化，使消费者越来越重视品质和消费体验。",
      },
      {
        examKey: "english2-2024",
        year: "2024年英语二",
        title: "劳动实践课学生主要收获",
        templateEnglish: "Equally important, changing attitudes and priorities regarding 【topic】 have led 【subject】 to place greater emphasis on X.",
        templateChinese: "同样重要的是，围绕【话题】的态度和关注重点发生变化，使【主体】越来越重视 X。",
        fields: [["话题", "教育", "education"], ["主体", "学生", "students"], ["X", "实践能力和全面发展", "practical skills and all-round development"]],
        finalEnglishHtml: `Equally important, changing attitudes and priorities regarding <span class="reason-fill">education</span> have led <span class="reason-fill-secondary">students</span> to place greater emphasis on <span class="reason-fill-tertiary">practical skills and all-round development</span>.`,
        finalChinese: "同样重要的是，围绕教育的态度和关注重点发生变化，使学生越来越重视实践能力和全面发展。",
      },
    ],
    "reason-8": [
      {
        examKey: "english2-2025",
        year: "2025年英语二",
        title: "社区老年人日常休闲活动",
        templateEnglish: "At the individual level, personal characteristics and life stage often shape people's needs, priorities and choices.",
        templateChinese: "在个人层面，个人特征和人生阶段往往会影响人们的需求、优先事项和选择。",
        fields: [["主体", "老年人", "older people"]],
        finalEnglishHtml: `At the individual level, personal characteristics and life stage often shape <span class="reason-fill">older people's</span> needs, priorities and choices.`,
        finalChinese: "在个人层面，个人特征和人生阶段往往会影响老年人的需求、优先事项和选择。",
      },
      {
        examKey: "english2-2013",
        year: "2013年英语二",
        title: "不同年级大学生兼职比例",
        templateEnglish: "At the individual level, personal characteristics and life stage often shape people's needs, priorities and choices.",
        templateChinese: "在个人层面，个人特征和人生阶段往往会影响人们的需求、优先事项和选择。",
        fields: [["主体", "学生", "students"]],
        finalEnglishHtml: `At the individual level, personal characteristics and life stage often shape <span class="reason-fill">students'</span> needs, priorities and choices.`,
        finalChinese: "在个人层面，个人特征和人生阶段往往会影响学生的需求、优先事项和选择。",
      },
      {
        examKey: "english2-2012",
        year: "2012年英语二",
        title: "不同年龄员工工作满意度",
        templateEnglish: "At the individual level, personal characteristics and life stage often shape people's needs, priorities and choices.",
        templateChinese: "在个人层面，个人特征和人生阶段往往会影响人们的需求、优先事项和选择。",
        fields: [["主体", "员工", "employees"]],
        finalEnglishHtml: `At the individual level, personal characteristics and life stage often shape <span class="reason-fill">employees'</span> needs, priorities and choices.`,
        finalChinese: "在个人层面，个人特征和人生阶段往往会影响员工的需求、优先事项和选择。",
      },
    ],
    "reason-9": [
      {
        examKey: "english1-2026",
        year: "2026年英语一",
        title: "养老机器人接受度与担忧",
        templateEnglish: "From a practical perspective, cost, accessibility, available time and convenience often influence people's final choices.",
        templateChinese: "从现实角度来看，成本、可获得性、可支配时间和便利性往往会影响人们最终的选择。",
        fields: [["主体", "消费者", "consumers"]],
        finalEnglishHtml: `From a practical perspective, cost, accessibility, available time and convenience often influence <span class="reason-fill">consumers'</span> final choices.`,
        finalChinese: "从现实角度来看，成本、可获得性、可支配时间和便利性往往会影响消费者最终的选择。",
      },
      {
        examKey: "english2-2025",
        year: "2025年英语二",
        title: "社区老年人日常休闲活动",
        templateEnglish: "From a practical perspective, cost, accessibility, available time and convenience often influence people's final choices.",
        templateChinese: "从现实角度来看，成本、可获得性、可支配时间和便利性往往会影响人们最终的选择。",
        fields: [["主体", "老年人", "older people"]],
        finalEnglishHtml: `From a practical perspective, cost, accessibility, available time and convenience often influence <span class="reason-fill">older people's</span> final choices.`,
        finalChinese: "从现实角度来看，成本、可获得性、可支配时间和便利性往往会影响老年人最终的选择。",
      },
      {
        examKey: "english2-2021",
        year: "2021年英语二",
        title: "居民锻炼方式调查",
        templateEnglish: "From a practical perspective, cost, accessibility, available time and convenience often influence people's final choices.",
        templateChinese: "从现实角度来看，成本、可获得性、可支配时间和便利性往往会影响人们最终的选择。",
        fields: [["主体", "居民", "residents"]],
        finalEnglishHtml: `From a practical perspective, cost, accessibility, available time and convenience often influence <span class="reason-fill">residents'</span> final choices.`,
        finalChinese: "从现实角度来看，成本、可获得性、可支配时间和便利性往往会影响居民最终的选择。",
      },
    ],
  };

  const reasonWords = {
    "reason-1": [
      { word: "immediate", phonetic: "/ɪˈmiːdiət/", meaning: "adj. 立即的；直接的；眼前的", memory: "Im 没有 + media 媒体/媒介：中间没有媒介的，就是立即的、直接的。" },
      { word: "household", phonetic: "/ˈhaʊshəʊld/", meaning: "n./adj. 家庭；家庭的", memory: "house 房子 + hold 容纳；装着：一所 house 里 hold 着一家人 → 家庭；家庭的。" },
      { word: "income", phonetic: "/ˈɪnkʌm/", meaning: "n. 收入", memory: "in 进来 + come 来：钱 come in，进到你口袋里 → 收入。" },
      { word: "afford", phonetic: "/əˈfɔːd/", meaning: "v. 买得起；承担得起", memory: "Ford 福特汽车：有钱能买得起 Ford，你就能 afford 它 → 买得起；承担得起。" },
      { word: "optional", phonetic: "/ˈɒpʃənl/", meaning: "adj. 可选择的；非强制的", memory: "option 选择 + al 形容词尾巴：有 option、可以自己选，就不是强制的 → 可选择的；非强制的。" },
      { word: "access", phonetic: "/ˈækses/", meaning: "n. 使用权；获取机会；接触渠道" },
      { word: "devote", phonetic: "/dɪˈvəʊt/", meaning: "v. 投入；奉献", memory: "vote 投票：把自己这一票 vote 给某件事，也把时间和精力全部投给它 → 投入；奉献。" },
      { word: "resource", phonetic: "/rɪˈzɔːs/", meaning: "n. 资源", memory: "re 再 + source 来源；源头：可以不断从 source 源头拿来使用的东西，就是 resource → 资源。" },
    ],
    "reason-2": [
      { word: "supply", phonetic: "/səˈplaɪ/", meaning: "n./v. 供应；供给", memory: "su “输” + ply “铺”：把货物输出来，再铺到市场上给大家使用 → 供应；供给。" },
      { word: "technological", phonetic: "/ˌteknəˈlɒdʒɪkl/", meaning: "adj. 技术的；科技的", memory: "tech 技术 + no + log 日志 + ical 形容词尾巴：技术人员天天写 tech log，里面全是技术内容 → 技术的；科技的。" },
      { word: "advance", phonetic: "/ədˈvɑːns/", meaning: "n./v. 进步；进展；推进" },
      { word: "fuel", phonetic: "/ˈfjuːəl/", meaning: "v. 推动；刺激；促进", memory: "fuel 燃料：给机器加燃料，机器才能继续向前；给行业“加燃料”就是推动它发展。" },
      { word: "innovation", phonetic: "/ˌɪnəˈveɪʃn/", meaning: "n. 创新", memory: "nov = new 新 + ation 名词后缀：核心就是出现 new 新东西 → 创新。" },
      { word: "sector", phonetic: "/ˈsektə/", meaning: "n. 行业；部门", memory: "sect 分开；切分（词根）+ or：把整个经济切分成不同部分，每一部分就是一个 sector → 行业；部门。" },
      { word: "efficient", phonetic: "/ɪˈfɪʃnt/", meaning: "adj. 高效的；效率高的" },
      { word: "reliable", phonetic: "/rɪˈlaɪəbl/", meaning: "adj. 可靠的；可信赖的", memory: "rely 依赖；信赖 → reliable 可靠的。" },
      { word: "affordable", phonetic: "/əˈfɔːdəbl/", meaning: "adj. 买得起的；价格可承受的", memory: "Ford 福特汽车 + able 能够的：价格低到你能够买得起 Ford。" },
    ],
    "reason-3": [
      { word: "institutional", phonetic: "/ˌɪnstɪˈtjuːʃənl/", meaning: "adj. 制度的；机构的", memory: "institution 机构；制度 + al 形容词后缀：和 institution 有关 → 制度的；机构的。" },
      { word: "policy", phonetic: "/ˈpɒləsi/", meaning: "n. 政策", memory: "police 警察 → policy 政策：police 警察执行各种政策和规定 → 政策。" },
      { word: "sustained", phonetic: "/səˈsteɪnd/", meaning: "adj. 持续的；持久的", memory: "sustain 维持；保持 + ed：一直 sustain、一直维持下去 → 持续的；持久的。" },
      { word: "favorable", phonetic: "/ˈfeɪvərəbl/", meaning: "adj. 有利的；赞成的", memory: "favor 支持；喜爱 + able：大家都 favor、都支持，说明条件是 favorable → 有利的；赞成的。" },
      { word: "expansion", phonetic: "/ɪkˈspænʃn/", meaning: "n. 扩张；扩大", memory: "expand 扩大；扩张：expand 是动作，expansion 就是扩大这一过程 → 扩张；扩大。" },
      { word: "corresponding", phonetic: "/ˌkɒrəˈspɒndɪŋ/", meaning: "adj. 相应的；对应的", memory: "respond 回应 → corresponding 相应的；对应的：这边发生一个变化，那边 respond、出现一个对应变化。" },
      { word: "behavior", phonetic: "/bɪˈheɪvjə/", meaning: "n. 行为；表现", memory: "behave 表现；举止：你怎么 behave，体现出来的就是你的 behavior → 行为；表现。" },
    ],
    "reason-4": [
      { word: "broadly", phonetic: "/ˈbrɔːdli/", meaning: "adv. 广泛地；总体上", memory: "b 八条 + road 路：八条 road 一起铺开，范围特别广 → 广泛地；总体上。" },
      { word: "reflect", phonetic: "/rɪˈflekt/", meaning: "v. 反映；体现；反射", memory: "re 回 + flect 弯（词根）：光线弯回来是“反射”，信息映回来就是“反映” → 反映；体现；反射。" },
      { word: "shift", phonetic: "/ʃɪft/", meaning: "n./v. 转变；转换；转移", memory: "Shift 切换键：键盘按一下 Shift，输入状态马上发生变化 → 转变；转换；转移。" },
      { word: "model", phonetic: "/ˈmɒdl/", meaning: "n. 模式；模型", memory: "model 模特；样板：模特就是一个展示“样板”，样板进一步就是一种 model → 模式；模型。" },
      { word: "output", phonetic: "/ˈaʊtpʊt/", meaning: "n. 产出；输出", memory: "out 出去 + put 放：把东西 put out、放出去，出来的成果就是 output → 产出；输出。" },
      { word: "evaluate", phonetic: "/ɪˈvæljueɪt/", meaning: "v. 评估；评价", memory: "e “出” + valu 价值 + ate：把一个东西的 value 价值“评出来” → 评估；评价。" },
      { word: "in terms of", phonetic: "/ɪn ˈtɜːmz əv/", meaning: "就……而言；在……方面" },
      { word: "immediate", phonetic: "/ɪˈmiːdiət/", meaning: "adj. 立即的；眼前的；直接的", memory: "medi 中间：中间没有任何间隔，直接就到 → 立即的；眼前的；直接的。" },
      { word: "material", phonetic: "/məˈtɪəriəl/", meaning: "adj. 物质的；实质的 n. 材料" },
      { word: "outcome", phonetic: "/ˈaʊtkʌm/", meaning: "n. 结果；成果", memory: "out 出来 + come 来：一件事情最后“出来”的东西，就是 outcome → 结果；成果。" },
      { word: "emphasis", phonetic: "/ˈemfəsɪs/", meaning: "n. 强调；重视；重点", memory: "em + pha + sis ≈“俺发誓”：“俺发誓，这一点最重要！”自然就是在强调它 → 强调；重视；重点。" },
    ],
    "reason-5": [
      { word: "nevertheless", phonetic: "/ˌnevəðəˈles/", meaning: "adv. 然而；尽管如此", memory: "never 从不 + the + less 更少：前面即使有困难，也绝不能因此少做，后面继续说另一面 → 然而；尽管如此。" },
      { word: "rank", phonetic: "/ræŋk/", meaning: "v./n. 排名；名次；等级", memory: "bank 银行 → rank 排名；等级：bank 银行会按照信用给客户排 rank。" },
      { word: "adoption", phonetic: "/əˈdɒpʃn/", meaning: "n. 采用；采纳", memory: "adopt 采用；采纳 + ion 名词后缀：把一种技术 adopt 了，就是完成了 adoption → 采用；采纳。" },
      { word: "conditional", phonetic: "/kənˈdɪʃənl/", meaning: "adj. 有条件的", memory: "condition 条件 + al 形容词后缀：必须满足 condition 才能实现 → 有条件的。" },
      { word: "unresolved", phonetic: "/ˌʌnrɪˈzɒlvd/", meaning: "adj. 未解决的；悬而未决的", memory: "resolve 解决 + un 不 + ed：还没有被 resolve、没有解决 → 未解决的；悬而未决的。" },
      { word: "discourage", phonetic: "/dɪsˈkʌrɪdʒ/", meaning: "v. 阻止；使泄气", memory: "courage 勇气 + dis 去掉；相反：把一个人的 courage 打掉了，他就不想继续做了 → 阻止；使泄气。" },
      { word: "embrace", phonetic: "/ɪmˈbreɪs/", meaning: "v. 拥抱；接受；欣然接受", memory: "brace 支撑；箍住：两只手臂像 brace 一样把人环住是拥抱；进一步就是主动接受 → 拥抱；接受；欣然接受。" },
      { word: "thereby", phonetic: "/ˌðeəˈbaɪ/", meaning: "adv. 从而；因此", memory: "there 那里 + by 通过；凭借：通过前面那件事，由此产生后面的结果 → 从而；因此。" },
    ],
    "reason-7": [
      { word: "equally", phonetic: "/ˈiːkwəli/", meaning: "adv. 同样地；同等地", memory: "equal 相等的；同等的 + ly：两边 equal、一样重要 → 同样地；同等地。" },
      { word: "attitude", phonetic: "/ˈætɪtjuːd/", meaning: "n. 态度；看法", memory: "at 爱 + ti 踢 + tu 兔 + de 的：一个人的态度是“爱踢兔子的”。" },
      { word: "priority", phonetic: "/praɪˈɒrəti/", meaning: "n. 优先事项；优先级", memory: "prior 在先的；优先的 + ity 名词后缀：必须 prior、先处理的事情，就是 priority → 优先事项；优先级。" },
      { word: "regarding", phonetic: "/rɪˈɡɑːdɪŋ/", meaning: "prep. 关于；就……而言", memory: "regard 关注；看待 → regarding 关于：你正在 regard、关注哪个话题，你说的内容就是 regarding 它。" },
      { word: "led", phonetic: "/led/", meaning: "v. 导致了；引领了", memory: "lead 导致；引领：led 就是 lead 的过去式 → 导致了；引领了。" },
      { word: "place greater emphasis on", phonetic: "/pleɪs ˌɡreɪtər ˈemfəsɪs ɒn/", meaning: "phr. 更加重视", memory: "place 放置 + greater 更大的 + emphasis 强调 + on 在……上：把更大的“强调”放到某件事上 → 更加重视。" },
    ],
    "reason-8": [
      { word: "characteristics", phonetic: "/ˌkærəktəˈrɪstɪks/", meaning: "n. 特征；特点", memory: "character 人物；性格 + i + stick 棍子：不同 character 拿着不同 stick，一眼就能看出各自特点 → 特征；特点。" },
      { word: "shape", phonetic: "/ʃeɪp/", meaning: "v. 塑造；影响", memory: "shape 形状：把一团东西做成某种 shape，就是在塑造它；因素也可以塑造人的选择 → 塑造；影响。" },
      { word: "priority", phonetic: "/praɪˈɒrəti/", meaning: "n. 优先事项；优先级", memory: "prior 在先的；优先的 + ity 名词后缀：必须 prior、优先处理的，就是 priority → 优先事项；优先级。" },
    ],
    "reason-9": [
      { word: "perspective", phonetic: "/pəˈspektɪv/", meaning: "n. 视角；观点", memory: "per 每个 + spect 看（词根）+ ive：看遍事情每个角度，就是你的 perspective → 视角；观点。" },
      { word: "accessibility", phonetic: "/əkˌsesəˈbɪləti/", meaning: "n. 可及性；可获得程度", memory: "access 使用权；获取机会 + ibility ……的性质：一个东西越容易 access、越容易获得，它的 accessibility 就越高 → 可及性；可获得程度。" },
      { word: "available", phonetic: "/əˈveɪləbl/", meaning: "adj. 可获得的；可用的", memory: "avail 有用；帮助 + able 能够的：能够拿来派上用场，就是 available → 可获得的；可用的。" },
      { word: "convenience", phonetic: "/kənˈviːniəns/", meaning: "n. 便利；方便", memory: "convenient 是“方便的”，对应的名词就是 convenience → 便利；方便。" },
    ],
  };

  const reasons = [
    {
      id: "reason-1",
      number: "1",
      title: "收入提升：购买力、时间与资源",
      topics: "产品 / 消费品 / 服务 / 资源 / 活动 / 体验",
      sections: [
        {
          title: "原因句主干",
          english: "Beyond these immediate benefits, rising household incomes have enabled more people...",
          chinese: "除了这些直接益处之外，家庭收入的提升使更多人有能力……",
        },
      ],
      framework: [
        ["产品/消费品", "to afford X that once seemed optional or beyond their reach. ｜ 有能力购买那些曾经看似可有可无或难以负担的 X。"],
        ["服务/资源", "to gain access to higher-quality X. ｜ 获得更高质量的 X。"],
        ["活动/体验", "to devote more time and resources to X. ｜ 投入更多时间和资源用于 X。"],
      ],
      examples: [
        ["产品", "household appliances 家用电器 / smart devices 智能设备 / electric vehicles 电动汽车 / green products 绿色产品"],
        ["服务", "healthcare services 医疗服务 / elderly-care services 老人护理服务 / educational services 教育服务 / cultural and recreational services 文化娱乐服务 / fitness programs 健身活动"],
        ["活动", "physical exercise 身体锻炼 / cultural activities 文化活动 / travel 旅游 / lifelong learning 终身学习 / leisure and recreation 休闲娱乐"],
      ],
    },
    {
      id: "reason-2",
      number: "2",
      title: "技术进步与行业发展",
      topics: "家电 / 人工智能 / 养老机器人 / 数字服务 / 医疗科技 / 新能源车 / 绿色能源 / 教育科技 / 旅游文化 / 品牌份额 / 产品偏好 / 消费者选择 / 服务竞争 / 消费升级",
      sections: [
        {
          title: "技术进步与行业发展（供给端）",
          english: "On the supply side, technological advances have fueled growth and innovation in the X industry / sector, making its products and services more efficient, reliable and affordable.",
          chinese: "在供给端，技术进步推动了 X 行业/领域的增长与创新，使其产品和服务更加高效、可靠且价格更可负担。",
        },
      ],
      framework: [
        ["家电", "home-appliance industry"], ["人工智能", "AI sector"], ["养老机器人", "robotics industry"],
        ["数字服务", "digital-service industry"], ["医疗科技", "medical-technology sector"], ["新能源车", "new-energy vehicle industry"],
        ["绿色能源", "green-energy sector"], ["教育科技", "education-technology sector"], ["旅游文化", "cultural & tourism industry"],
        ["性能/质量", "reliable 可靠的 / practical 实用的 / durable 耐用的"],
        ["使用体验", "convenient 方便的 / user-friendly 用户友好的 / widely available 可获得的"],
        ["价格/成本", "affordable 可负担的"], ["安全/环保", "safer 更安全 / environmentally friendly 环保的"],
      ],
    },
    {
      id: "reason-3",
      number: "3",
      title: "政府投资与政策支持",
      topics: "公共建设 / 医疗健康 / 养老 / 交通 / 环境 / 数字化 / 教育 / 文化 / 乡村振兴 / 健康素养 / 环保意识 / 网络安全 / 隐私保护 / 科学素养 / 公共文明 / 安全教育",
      sections: [
        {
          title: "3A｜政府投资与政策支持（制度端）",
          english: "At the institutional level, supportive policies and sustained public investment have created favorable conditions for the expansion of X.",
          chinese: "在制度层面，支持性政策和持续的公共投入为 X 的扩展创造了有利条件。",
        },
        {
          title: "3B｜宣传教育与可靠信息（制度端）",
          english: "At the institutional level, sustained public education and wider access to reliable information have improved people's understanding of X and encouraged corresponding changes in behavior.",
          chinese: "在制度层面，持续的公众教育以及更便捷地获取可靠信息，提高了人们对 X 的认识，并推动了相应的行为改变。",
        },
      ],
      framework: [
        ["全民健身", "public fitness facilities"], ["医疗健康", "healthcare services"], ["养老", "elderly-care services"],
        ["交通", "public transportation"], ["环境", "green infrastructure"], ["数字化", "digital infrastructure"],
        ["教育", "educational resources"], ["文化", "cultural facilities & programs"], ["乡村振兴", "rural public services"],
        ["健康素养", "healthy living 健康生活方式"], ["环保低碳", "environmental protection / low-carbon living 环境保护 / 低碳生活"],
        ["网络安全/隐私", "cybersecurity / privacy protection 网络安全 / 隐私保护"], ["科学素养", "scientific knowledge 科学知识"],
        ["公共文明", "civic responsibility 公民责任"], ["食品/交通/防诈骗", "food safety / road safety / online risks and fraud prevention 食品安全 / 交通安全 / 网络风险与防诈骗"],
      ],
    },
    {
      id: "reason-4",
      number: "4",
      title: "发展模式转变",
      topics: "国家 / 社会 / 行业 / 城乡 / 基础设施 / 科技 / 公共服务 / 学生 / 儿童 / 老人 / 居民生活 / 教育 / 健康 / 个人发展",
      sections: [
        {
          title: "4.1｜宏观发展转变：经济产出 → 更高发展目标",
          english: "More broadly, this pattern reflects a shift from a model of development measured mainly by economic output to one evaluated increasingly in terms of X.",
          chinese: "更广泛地说，这一数据格局反映出发展评价标准正在从主要看经济产出，转向越来越重视 X。",
        },
        {
          title: "4.2｜人本发展转变：眼前/物质结果 → 人的全面发展",
          english: "More broadly, this pattern reflects a shift from a narrow focus on immediate or material outcomes to a broader emphasis on X.",
          chinese: "从更广泛的角度来看，这一现象反映了人们关注重点的转变，即从注重眼前或物质层面的结果，转向更加重视 X。",
        },
      ],
      framework: [
        ["万能填法", "X = the benefits it delivers to ordinary people（发展给普通人带来的实际益处）"],
        ["文：文化活力", "cultural vitality and public participation"], ["科：科技惠民", "the benefits of technology for ordinary people"],
        ["生：生活质量", "quality of life"], ["均：均衡发展", "balanced development and equal access to opportunities"],
        ["会：获得机会", "access to essential services and opportunities"], ["健：健康福祉", "health and well-being"],
        ["体：消费体验", "quality of consumption and consumer experience"],
      ],
    },
    {
      id: "reason-5",
      number: "5",
      title: "负面原因：担忧、障碍与限制条件",
      topics: "养老机器人 / 智能产品 / 人工智能 / 数字平台 / 无人驾驶 / 医疗科技 / 绿色产品 / 新能源 / 在线教育 / 智能服务",
      sections: [
        {
          title: "句型一｜首要担忧",
          english: "Nevertheless, the fact that X ranks first among consumers' concerns suggests that wider adoption remains conditional on A, B and C.",
          chinese: "不过，X 位居消费者首要担忧之首这一事实表明，更广泛的采用仍取决于 A、B 和 C。",
        },
        {
          title: "句型二｜未解决的担忧",
          english: "Nevertheless, unresolved concerns about A, B and C may discourage people from embracing X and thereby limit its wider adoption.",
          chinese: "不过，围绕 A、B 和 C 尚未解决的担忧，可能会降低人们接受 X 的意愿，从而限制其进一步普及。",
        },
      ],
      framework: [
        ["安全性能", "safety 安全 / reliability 可靠"], ["使用体验", "convenience 便利性 / user-friendliness 易用性"],
        ["伦理监管", "ethical risks 伦理风险 / transparency 透明度"], ["环境影响", "energy consumption 能源消耗 / environmental costs 环境成本"],
        ["价格可及", "price 价格 / affordability 可负担性 / accessibility 可获得性"], ["数据隐私", "privacy protection 隐私保护 / data security 数据安全"],
        ["对象一", "elderly-care robots / smart products 养老机器人 / 智能产品"], ["对象二", "artificial intelligence / digital platforms 人工智能 / 数字平台"],
        ["对象三", "autonomous driving / medical technology 无人驾驶 / 医疗科技"], ["对象四", "green products / new energy 绿色产品 / 新能源"],
        ["对象五", "online education / smart services 在线教育 / 智能服务"],
      ],
    },
    {
      id: "reason-6",
      number: "6",
      title: "现实需求变化",
      topics: "人口老龄化 / 家庭结构改变 / 生活节奏加快 / 健康或文化意识提升 / 环境压力 / 就业压力 / 快速城市化 / 数字化转型 / 消费升级 / 屏幕接触增加",
      sections: [
        {
          title: "原因句",
          english: "At a deeper level, 【social change】 has/have generated a growing need for X.",
          chinese: "在更深层次上，【社会变化】催生了对 X 日益增长的需求。",
        },
      ],
      framework: [
        ["人口老龄化", "population aging → elderly-care services and assistive technologies 养老服务和辅助技术"],
        ["家庭结构改变", "changes in family structure → professional care services 专业护理服务"],
        ["更快的生活节奏", "a faster pace of life → time-saving products / digital services / stress relief / recreational activities"],
        ["健康/文化意识", "rising health/cultural awareness → fitness facilities / preventive healthcare / health information / cultural services"],
        ["环境压力", "growing environmental pressure → clean energy and green products"],
        ["就业压力", "employment pressure → practical education and skills training"],
        ["快速城市化", "rapid urbanization → public infrastructure and community services"],
        ["数字化转型", "digital transformation → intelligent products and online services/learning"],
        ["消费升级", "consumption upgrading → high-quality and personalized services"],
        ["屏幕接触增加", "increasing screen exposure → outdoor activities and real-world experiences"],
      ],
    },
    {
      id: "reason-7",
      number: "7",
      title: "现代观念转变",
      topics: "消费 / 健康 / 教育 / 就业 / 儿童 / 休闲",
      sections: [
        {
          title: "原因句",
          english: "Equally important, changing attitudes and priorities regarding 【话题】 have led 【people/consumers/students】 to place greater emphasis on X.",
          chinese: "同样重要的是，围绕【话题】的态度和关注重点发生变化，使【主体】越来越重视 X。",
        },
      ],
      framework: [
        ["消费", "regarding consumption；consumers → X = quality and consumer experience 品质和消费体验"],
        ["健康", "regarding health；people / residents → X = health and well-being 健康和福祉"],
        ["教育", "regarding education；students → X = practical skills and all-round development 实践能力和全面发展"],
        ["就业", "regarding employment；graduates → X = long-term competitiveness and career development 长期竞争力和职业发展"],
        ["儿童", "regarding parenting；parents → X = children's experience, exploration and all-round development 体验、探索和全面发展"],
        ["休闲", "regarding leisure；people / students → X = personal growth and emotional well-being 个人成长和身心福祉"],
      ],
    },
    {
      id: "reason-8",
      number: "8",
      title: "群体特征与人生阶段",
      topics: "不同年龄 / 不同年级 / 不同职业阶段 / 老人 / 儿童 / 不同群体选择",
      sections: [
        {
          title: "原因句",
          english: "At the individual level, personal characteristics and life stage often shape people's needs, priorities and choices.",
          chinese: "在个人层面，个人特征和人生阶段往往会影响人们的需求、优先事项和选择。",
        },
      ],
      framework: [["可替换位置", "At the individual level, personal characteristics and life stage often shape 【主体】's needs, priorities and choices."]],
    },
    {
      id: "reason-9",
      number: "9",
      title: "现实门槛与选择条件",
      topics: "活动方式 / 服务选择 / 产品使用 / 交通方式 / 消费行为 / 休闲活动 / 养老服务 / 在线学习 / 健身方式",
      sections: [
        {
          title: "原因句",
          english: "From a practical perspective, cost, accessibility, available time and convenience often influence people's final choices.",
          chinese: "从现实角度来看，成本、可获得性、可支配时间和便利性往往会影响人们最终的选择。",
        },
      ],
      framework: [["可替换位置", "From a practical perspective, cost, accessibility, available time and convenience often influence 【主体】's final choices."]],
    },
  ];

  const reasonMenuTitles = {
    "reason-1": "收入提升",
    "reason-2": "技术进步与行业发展",
    "reason-3": "政府投资与政策支持",
    "reason-4": "发展模式转变",
    "reason-5": "负面原因",
    "reason-6": "现实需求",
    "reason-7": "现代观念",
    "reason-8": "群体特征",
    "reason-9": "现实门槛",
  };

  const buildOverviewPage = () =>
    renderPage({
      backHref: `${ROOT}?v=20260917-reason-home3#paragraph-two`,
      backLabel: "返回图表原因分析",
      kicker: "第二段 · 原因分析",
      title: "原因总论",
      intro: "先看是否有时间变化，再区分图表主题的内容与作用，选择对应的原因总论句。",
      content:
        card(
          "01",
          "有时间变化 → trend",
          `<p class="template-en">Several forces have probably driven this trend.</p>
           <p class="translation"><strong>译：</strong>有多种力量可能共同推动了这一趋势。</p>
           <p class="reason-applicability"><strong>适用真题：</strong><br><strong>英语二：</strong>2010、2011、2014、2017、2019、2022、2023<br><strong>英语一：</strong>2024、2025</p>`,
        ) +
        card(
          "02",
          "无时间变化 → pattern",
          `<p class="overview-rule"><strong>图表主题的内容：</strong>“有什么”</p>
           <p class="template-en">Several factors may account for this pattern.</p>
           <p class="translation"><strong>译：</strong>有多种因素可以解释这一数据格局。</p>
           <p class="reason-applicability"><strong>适用真题：</strong><br><strong>英语二：</strong>2013、2015、2016、2018、2020、2021、2025<br><strong>英语一：</strong>2026</p>
           <div class="overview-example"><p><strong>例如：老年人休闲活动调查</strong></p><p class="overview-example-options"><span>A1＝看电视</span><span>A2＝散步</span><span>A3＝养花</span></p><p class="overview-example-note">A1、A2、A3 是休闲活动的内容。</p></div>`,
        ) +
        card(
          "03",
          "无时间变化 → findings",
          `<p class="overview-rule"><strong>图表主题的作用：</strong>“正向看法”</p>
           <p class="template-en">Several factors may account for these findings.</p>
           <p class="translation"><strong>译：</strong>有多种因素可以解释这些调查结果。</p>
           <p class="reason-applicability"><strong>适用真题：</strong><br><strong>英语二：</strong>2012、2024、2026<br><strong>英语一：</strong>—</p>
           <div class="overview-example"><p><strong>例如：儿童户外活动看法调查</strong></p><p class="overview-example-options"><span>A1＝满足好奇心</span><span>A2＝促进观察力</span><span>A3＝强身健体</span></p><p class="overview-example-note">A1、A2、A3 是儿童户外活动的作用。</p></div>`,
        ) +
        card("04", "单词详解", renderWords(overviewWords)),
    });

  const buildOverviewExamsPage = () =>
    renderPage({
      backHref: `${ROOT}?v=20260917-reason-home3#paragraph-two`,
      backLabel: "返回图表原因分析",
      kicker: "原因总论 · 套真题",
      title: "原因总论｜六题连续练习",
      intro: "按英语一、英语二的年份顺序，对照图表选择 trend、pattern 或 findings。",
      content: `<div class="overview-exam-list">
        ${overviewExams
          .map(
            (item, index) => `
              <section class="overview-exam-card">
                <div class="overview-exam-head">
                  <span>${String(index + 1).padStart(2, "0")}</span>
                  <h2>${escapeHtml(item.title)}</h2>
                </div>
                <figure class="overview-exam-figure">
                  <img src="${ROOT}assets/exams/${escapeHtml(item.image)}" alt="${escapeHtml(item.caption)}" ${index ? 'loading="lazy"' : ""} />
                </figure>
                <div class="overview-exam-sentence">
                  <p class="template-en">${escapeHtml(item.english)}</p>
                  <p class="translation"><strong>译：</strong>${escapeHtml(item.chinese)}</p>
                </div>
              </section>`,
          )
          .join("")}
      </div>`,
    });

  const benefitVersion = "20260917-benefit2";
  const benefitTemplate = "First and foremost, 【数据特征】 can be partly explained by the tangible benefits, including A, B and C.";
  const benefitTranslation = "首先，【数据特征】在一定程度上可以用切实的益处来解释，包括 A、B 和 C。";
  if (pageId === "benefit-cause" || pageId === "overall-applications" || pageId.startsWith("application-") || pageId.startsWith("smilebar")) {
    const style = document.createElement("style");
    style.id = "benefit-step3-style";
    style.textContent = `
      .benefit-feature-group + .benefit-feature-group { margin-top:18px; padding-top:15px; border-top:1px solid #e9dfd1; }
      .benefit-feature-group h3 { margin:0 0 7px; font-size:16px; line-height:1.65; color:#705139; }
      .benefit-tier-row { display:grid; grid-template-columns:46px minmax(0,1fr); gap:9px; padding:7px 0; }
      .benefit-tier-label { padding-top:5px; font-size:13px; color:#896343; font-weight:700; }
      .writing-page .benefit-tier-row .template-en { margin:0; text-align:left; }
      .writing-page .benefit-pair-cn { margin:2px 0 0; color:#787063; font-size:13px; line-height:1.65; }
      .benefit-fill-data { color:#ad473c; }
      .benefit-fill-abc { color:#256b77; text-decoration:underline; text-decoration-thickness:1px; text-underline-offset:4px; }
      .benefit-version + .benefit-version { margin-top:15px; padding-top:12px; border-top:1px solid #e9dfd1; }
      .benefit-version h3 { margin:0 0 6px; color:#76583d; font-size:15px; line-height:1.6; }
      .writing-page .benefit-version .reason-english-block { margin:0; }
      .writing-page .benefit-version .translation { margin-top:4px; }
      .smilebar-phrase + .smilebar-phrase { margin-top:15px; padding-top:12px; border-top:1px solid #e9dfd1; }
      .smilebar-phrase-head { display:grid; grid-template-columns:27px minmax(0,1fr); gap:7px; align-items:start; }
      .smilebar-phrase-head > b { font-size:13px; line-height:2.5; color:#976741; }
      .writing-page .smilebar-phrase-head .template-en { margin:0; text-align:left; }
      .smilebar-options { margin:9px 0 0 34px; padding:8px 11px; background:#f8f4ec; border-radius:8px; }
      .smilebar-options-label { font-size:12px; color:#846744; margin:0 0 4px; font-weight:700; }
      .smilebar-option + .smilebar-option { margin-top:5px; }
      .writing-page .smilebar-option .template-en { margin:0; font-size:19px; line-height:1.55; text-align:left; }
      .smilebar-note { margin:8px 0 0 34px; font-size:13px; color:#716858; line-height:1.65; }
      .writing-page .smilebar-note .template-en { margin:2px 0; font-size:19px; text-align:left; }
      .smilebar-count-strip { display:grid; grid-template-columns:repeat(8,minmax(0,1fr)); gap:4px; margin:12px 0 0; }
      .smilebar-count-cell { display:flex; flex-direction:column; align-items:center; gap:2px; padding:7px 0; background:#eee8dc; border-radius:7px; }
      .smilebar-count-cell span { font:600 13px/1.2 Georgia,serif; color:#7d6650; }
      .smilebar-count-cell strong { font:700 28px/1.15 Georgia,serif; color:#765035; }
      .writing-page .smilebar-group-count { font:700 24px/1.2 Georgia,serif; color:#96633e; }
      .writing-page .smilebar-phrase-head > b { font-size:16px; line-height:2.4; }
      body[data-reason-page^="application-"] .reason-exam-figure img { width:100%; max-width:720px; }
      body[data-reason-page^="application-"] .benefit-compact-card .content-body { gap:0; padding:5px 13px 9px; }
      .benefit-compact-card .benefit-tier-row { padding:3px 0; }
      .benefit-compact-card .benefit-tier-label { padding-top:3px; }
      .writing-page main .benefit-compact-card .benefit-tier-row .template-en { line-height:1.6; }
      .writing-page .benefit-compact-card .benefit-pair-cn { margin:1px 0 0; line-height:1.5; }
      .benefit-feature-slot { color:#ad473c; font-weight:650; }
      @media(min-width:700px) { .writing-page .smilebar-option .template-en { font-size:21px; } }
      @media(max-width:350px) { .benefit-tier-row { grid-template-columns:42px minmax(0,1fr); gap:6px; } .smilebar-options { margin-left:0; } }
    `;
    document.head.append(style);
  }

  const renderBenefitRows = (rows, slots = {}) => rows.map(([label, english, chinese], index) => `
    <div class="benefit-tier-row">
      <strong class="benefit-tier-label">${escapeHtml(label)}</strong>
      <div><p class="template-en">${(slots[index] || []).reduce((html, slot) => html.replace(escapeHtml(slot), `<span class="benefit-feature-slot">${escapeHtml(slot)}</span>`), escapeHtml(english))}</p><p class="benefit-pair-cn">${escapeHtml(chinese)}</p></div>
    </div>`).join("");

  const buildBenefitPage = () => renderPage({
    backHref: `${ROOT}?v=20260917-reason-home3#paragraph-two`,
    backLabel: "返回图表原因分析", kicker: "第二段 · 原因1", title: "从中获益",
    intro: "用切实的益处解释图表特征；A、B、C 从 smilebar 记忆密码中选择。",
    content: card("01", "原因1 · 从中获益", `
      <p class="reason-applicability"><strong>适用话题：</strong>几乎所有话题（产品 / 服务 / 活动 / 公共建设 / 科技 / 教育 / 健康 / 文化等）</p>
      <p class="template-en">First and foremost, <span class="benefit-fill-data">【数据特征】</span> can be partly explained by the tangible benefits, including <span class="benefit-fill-abc">A, B and C</span>.</p>
      <p class="translation"><strong>译：</strong>${benefitTranslation}</p>
      <nav class="action-grid reason-single-action" aria-label="原因一学习入口"><a class="action-card" href="${ROOT}benefit-cause/smilebar/?v=${benefitVersion}">smilebar 记忆密码</a></nav>
    `) + card("02", "数据特征表达", benefitFeatures.map(group => `
      <article class="benefit-feature-group"><h3>${escapeHtml(group.title)}</h3>${renderBenefitRows(group.rows)}</article>
    `).join("")) + card("03", "单词详解", renderWords(benefitWords)),
  });

  const buildSmilebarPage = () => renderPage({
    backHref: `${ROOT}benefit-cause/?v=${benefitVersion}`, backLabel: "返回原因1",
    kicker: "原因1 · smilebar", title: "smilebar 记忆密码", intro: "按考试类型进入，查看八组表达及可替换内容。",
    content: card("01", "考试类型", renderDirectory([
      {title:"英语一", note:"S M I L E B A R · 20条表达", href:`${ROOT}benefit-cause/smilebar/english1/?v=${benefitVersion}`},
      {title:"英语二", note:"S M I L E B A R · 18条表达", href:`${ROOT}benefit-cause/smilebar/english2/?v=${benefitVersion}`},
    ])),
  });

  const buildSmilebarStreamPage = (stream) => {
    const groups=smilebarData[stream === "英语一" ? "english1" : "english2"];
    const count=groups.reduce((n,g)=>n+g.items.length,0);
    const html = renderPage({
      backHref:`${ROOT}benefit-cause/smilebar/?v=${benefitVersion}`, backLabel:"返回 smilebar 记忆密码",
      kicker:"smilebar 记忆密码", title:stream,
      intro:`每个字母对应下方数量，共${count}条表达。`,
      content:groups.map((group,index)=>card(String(index+1).padStart(2,"0"),`${group.letter} · ${group.items.length}条表达`,group.items.map((item,i)=>`
        <article class="smilebar-phrase">
          <div class="smilebar-phrase-head"><b>${group.letter}${i+1}</b><div><p class="template-en">${escapeHtml(item.en)}</p><p class="benefit-pair-cn">${escapeHtml(item.cn)}</p></div></div>
          ${item.options.length?`<div class="smilebar-options"><p class="smilebar-options-label">X 可替换为</p>${item.options.map(option=>`<div class="smilebar-option"><p class="template-en">${escapeHtml(option.en)}</p><p class="benefit-pair-cn">${escapeHtml(option.cn)}</p></div>`).join("")}</div>`:""}
          ${item.note?`<div class="smilebar-note">幸福感 · 独立表达<p class="template-en">enhance people’s sense of well-being</p><p class="benefit-pair-cn">增强人们的幸福感；不直接填入 X。</p></div>`:""}
        </article>`).join(""))).join(""),
    });
    const counts = `<div class="smilebar-count-strip" aria-label="各字母对应的表达数量">${groups.map(group=>`<div class="smilebar-count-cell"><span>${group.letter}</span><strong>${group.items.length}</strong></div>`).join("")}</div>`;
    return html.replace("</section>", `${counts}</section>`).replace(/<h2>([SMILEBAR]) · (\d+)条表达<\/h2>/g, '<h2>$1 · <strong class="smilebar-group-count">$2</strong>条表达</h2>');
  };

  const buildApplicationsPage = () => renderPage({
    backHref:`${ROOT}?v=20260917-reason-home3#paragraph-two`, backLabel:"返回图表原因分析",
    kicker:"原因1 · 套真题", title:"从中获益 · 套真题", intro:"点击年份进入，每题包含图表、三档数据特征、共用 ABC 和三档完整句。",
    content:card("01","真题目录",renderDirectory(applications.map(item=>({title:item.title,note:item.note,href:`${ROOT}benefit-cause/applications/${item.id.replace("application-","")}/?v=${benefitVersion}`})))),
  });

  const colorBenefitSentence = (version, item, i) => {
    let text=escapeHtml(version.english);
    const feature=escapeHtml(item.features[i][1]);
    text=text.replace(feature,`<span class="benefit-fill-data">${feature}</span>`);
    for(const [,english] of item.abc){const value=escapeHtml(english);text=text.replace(value,`<span class="benefit-fill-abc">${value}</span>`);}
    return text;
  };

  const benefitFeatureSlots = {
    "application-english1-2025": {2:["household-appliance ownership"]},
    "application-english1-2024": {2:["the number of public parks"]},
    "application-english2-2026": {2:["children's outdoor activities"]},
    "application-english2-2025": {2:["elderly people", "watch TV"]},
    "application-english2-2024": {2:["labor-practice courses"]},
    "application-english1-2026": {2:["consumers", "fully or partly accept elderly-care robots"]},
  };

  const buildApplicationPage = (item) => renderPage({
    backHref:`${ROOT}benefit-cause/applications/?v=${benefitVersion}`, backLabel:"返回套真题",
    kicker:"原因1 · 从中获益", title:`${item.title}｜${item.note}`, intro:"三档数据特征分别套用，A、B、C 三档共用。",
    content:card("01","图表",`<figure class="exam-figure reason-exam-figure"><img src="${ROOT}assets/exams/${escapeHtml(item.image)}" alt="${escapeHtml(item.caption)}"/><figcaption>${escapeHtml(item.caption)}</figcaption></figure>`)
      + card("02","数据特征",renderBenefitRows(item.features, benefitFeatureSlots[item.id]), "benefit-compact-card")
      + card("03","ABC 短语 · 三档共用",renderBenefitRows(item.abc), "benefit-compact-card")
      + card("04","三档完整句",item.versions.map((version,i)=>`<article class="benefit-version"><h3>${["第一档","第二档","第三档"][i]}</h3><p class="reason-english-block">${colorBenefitSentence(version,item,i)}</p><p class="translation"><strong>译：</strong>${escapeHtml(version.chinese)}</p></article>`).join("")),
  });

  const combinationHref = (item) =>
    item.id === "combination-a"
      ? `${ROOT}combinations/?v=20260901-local30`
      : `${ROOT}combinations/${item.id.replace("combination-", "")}/?v=20260901-local30`;

  const combinationExamHref = (item) =>
    `${ROOT}combinations/${item.id.replace("combination-", "")}/exams/?v=20260901-local30`;

  const renderCombinationSwitch = (activeItem) => `
    <nav class="combination-switch" aria-label="五种组合快速切换">
      ${combinations
        .map((item) => {
          const [letter, ...labelParts] = item.button.split(" ");
          const label = labelParts.join("");
          const current = item.id === activeItem.id || (item.id === "combination-d" && activeItem.id === "combination-d2");
          return `<a class="combination-switch-link${current ? " is-active" : ""}" href="${combinationHref(item)}"${current ? ' aria-current="page"' : ""}>
            <span>${escapeHtml(letter)}</span>
            <strong>${escapeHtml(label)}</strong>
          </a>`;
        })
        .join("")}
    </nav>`;

  const renderCombinationDSwitch = (activeItem) => {
    if (activeItem.id !== "combination-d" && activeItem.id !== "combination-d2") return "";
    return `<nav class="combination-d-switch" aria-label="D1与D2快速切换">
      <a class="combination-d-switch-link${activeItem.id === "combination-d" ? " is-active" : ""}" href="${combinationHref(combinations[3])}"${activeItem.id === "combination-d" ? ' aria-current="page"' : ""}>
        <strong>D1</strong><span>社会需求与观念</span>
      </a>
      <a class="combination-d-switch-link${activeItem.id === "combination-d2" ? " is-active" : ""}" href="${combinationHref(combinationD2)}"${activeItem.id === "combination-d2" ? ' aria-current="page"' : ""}>
        <strong>D2</strong><span>政府政策与观念</span>
      </a>
    </nav>`;
  };

  const buildCombinationPage = (item) =>
    renderPage({
      backHref: ROOT,
      backLabel: "返回图表原因分析",
      kicker: "原因二/三 · 组合形式",
      title: item.title,
      titleAction: `<a class="hero-title-action" href="${combinationExamHref(item)}">套真题</a>`,
      intro: "通过顶部 A—E 五个标签直接切换组合。",
      content: `${renderCombinationSwitch(item)}
        ${renderCombinationDSwitch(item)}
        <section class="content-card combination-detail-card">
          <div class="content-body">
            <div class="combination-inline-meta">
              <p><strong>适用话题：</strong><span>${escapeHtml(item.topics)}</span></p>
              ${item.examScope ? `<p><strong>适用真题：</strong><span>${escapeHtml(item.examScope)}</span></p>` : ""}
              <p><strong>原因二：</strong><span>${escapeHtml(item.reason2)}</span></p>
              <p><strong>原因三：</strong><span>${escapeHtml(item.reason3)}</span></p>
            </div>
            <div class="combination-paragraph-block">
              <p class="reason-english-block">${escapeHtml(item.english)}</p>
              <div class="exam-translation"><p><span class="translation-label">译：</span>${escapeHtml(item.chinese)}</p></div>
            </div>
          </div>
        </section>`,
    });

  const buildCombinationExamsPage = (item) => {
    const applications = combinationApplicationMap[item.id] || [];
    const label = item.id === "combination-d" ? "D1" : item.id === "combination-d2" ? "D2" : item.button.split(" ")[0];
    return (
    renderPage({
      backHref: combinationHref(item),
      backLabel: `返回组合 ${label}`,
      kicker: `组合 ${label} · 套真题`,
      title: `${item.title.replace(/^组合\s*[A-E]\d?｜/, "")}｜完整第二段`,
      intro: `按文档已给出的 ${applications.length} 篇完整范文紧凑展示。`,
      content: `<div class="combination-exam-list">
        ${applications
          .map(
            (application, index) => {
              const chart = examCharts[application.examKey];
              return `
              <section class="combination-exam-card">
                <div class="combination-exam-head">
                  <span>${String(index + 1).padStart(2, "0")}</span>
                  <div><strong>${escapeHtml(application.year)}</strong><h2>${escapeHtml(application.title)}</h2></div>
                </div>
                <figure class="combination-exam-figure">
                  <img src="${ROOT}assets/exam-charts/${escapeHtml(chart.src)}" alt="${escapeHtml(chart.caption)}" ${index ? 'loading="lazy"' : ""} />
                  <figcaption>${escapeHtml(chart.caption)}</figcaption>
                </figure>
                <div class="combination-exam-body">
                  <p class="combination-exam-english">${application.englishHtml}</p>
                  <div class="combination-exam-translation"><strong>译：</strong>${escapeHtml(application.chinese)}</div>
                </div>
              </section>`;
            },
          )
          .join("")}
      </div>`,
    })
    );
  };

  const buildReasonLibraryPage = () =>
    renderPage({
      backHref: ROOT,
      backLabel: "返回图表原因分析",
      kicker: "原因二/三 · 从原因库中选择",
      title: "② 九大原因库",
      intro: "每个原因都可分别进入模板或套真题。",
      content: card(
        "01",
        "原因目录",
        `<div class="reason-library-menu">
          ${reasons
            .map(
              (reason) => `
                <article class="reason-library-row">
                  <div class="reason-library-main">
                    <div class="reason-library-title">
                      <span>${escapeHtml(reason.number)}</span>
                      <strong>${escapeHtml(reasonMenuTitles[reason.id])}</strong>
                    </div>
                    <div class="reason-library-actions">
                      <a class="reason-library-button" href="${ROOT}reason-library/${reason.number}/">模板</a>
                      <a class="reason-library-button" href="${ROOT}reason-library/${reason.number}/exams/?v=20260901-local30">套真题</a>
                    </div>
                  </div>
                  <p class="reason-library-topics"><strong>适用：</strong>${escapeHtml(reason.topics)}</p>
                </article>`,
            )
            .join("")}
        </div>`,
      ),
    });

  const renderReasonExamFields = (fields) => `
    <div class="reason-exam-fill-list">
      ${fields
        .map(
          ([label, chinese, english]) => `
            <div class="reason-exam-fill-row">
              <strong>${escapeHtml(label)}</strong>
              <p><span>${escapeHtml(chinese)}</span><em>${escapeHtml(english)}</em></p>
            </div>`,
        )
        .join("")}
    </div>`;

  const renderReasonExamTemplate = (application, reasonId) => {
    if (application.templateEnglishHtml) return application.templateEnglishHtml;

    let template = escapeHtml(application.templateEnglish);
    const fill = (text, className) => `<span class="${className}">${text}</span>`;

    if (reasonId === "reason-2") {
      return template
        .replace("X industry / sector", fill("X industry / sector", "reason-fill"))
        .replace("more efficient, reliable and affordable", fill("more efficient, reliable and affordable", "reason-fill-secondary"));
    }

    if (reasonId === "reason-3") {
      return template.replace(/\bX\b/g, fill("X", "reason-fill"));
    }

    if (reasonId === "reason-4") {
      return template
        .replace("this pattern", fill("this pattern", "reason-fill"))
        .replace(/\bX\b/g, fill("X", "reason-fill-secondary"));
    }

    if (reasonId === "reason-5") {
      return template
        .replace(
          "A, B and C",
          `${fill("A", "reason-fill")}, ${fill("B", "reason-fill-secondary")} and ${fill("C", "reason-fill-tertiary")}`,
        )
        .replace("embracing X", `embracing ${fill("X", "reason-fill-quaternary")}`);
    }

    if (reasonId === "reason-6") {
      return template
        .replace("【social change】", fill("【social change】", "reason-fill"))
        .replace(/\bX\b/g, fill("X", "reason-fill-secondary"));
    }

    if (reasonId === "reason-7") {
      return template
        .replace("【topic】", fill("【topic】", "reason-fill"))
        .replace("【subject】", fill("【subject】", "reason-fill-secondary"))
        .replace(/\bX\b/g, fill("X", "reason-fill-tertiary"));
    }

    if (reasonId === "reason-8" || reasonId === "reason-9") {
      return template.replace("people&#039;s", fill("people&#039;s", "reason-fill"));
    }

    return template;
  };

  const buildReasonExamsPage = (reason) => {
    const applications = reasonExamApplications[reason.id] || [];
    const countText = applications.length === 1 ? "本原因按确认只选 1 道高匹配真题。" : `本原因选取 ${applications.length} 道高匹配真题，均在本页连续练习。`;
    return renderPage({
      backHref: `${ROOT}reason-library/`,
      backLabel: "返回九大原因库",
      kicker: `九大原因库 · ${reason.number} · 套真题`,
      title: `${reasonMenuTitles[reason.id]}｜套真题`,
      intro: countText,
      content: `<div class="reason-exam-application-list">
        ${applications
          .map((application, index) => {
            const chart = examCharts[application.examKey];
            return `<article class="reason-exam-application-card">
              <header class="reason-exam-application-head">
                <span>${String(index + 1).padStart(2, "0")}</span>
                <div>
                  <strong>${escapeHtml(application.year)}</strong>
                  <h2>${escapeHtml(application.title)}</h2>
                  ${application.variant ? `<p>${escapeHtml(application.variant)}</p>` : ""}
                </div>
              </header>
              <div class="reason-exam-step reason-exam-chart-step">
                <div class="reason-exam-step-title"><span>01</span><strong>图表</strong></div>
                <figure class="reason-exam-chart">
                  <img src="${ROOT}assets/exam-charts/${escapeHtml(chart.src)}" alt="${escapeHtml(chart.caption)}" ${index ? 'loading="lazy"' : ""} />
                  <figcaption>${escapeHtml(chart.caption)}</figcaption>
                </figure>
              </div>
              <div class="reason-exam-step">
                <div class="reason-exam-step-title"><span>02</span><strong>模板句</strong></div>
                <p class="reason-exam-template-en">${renderReasonExamTemplate(application, reason.id)}</p>
                <p class="reason-exam-template-cn"><strong>译：</strong>${escapeHtml(application.templateChinese)}</p>
              </div>
              <div class="reason-exam-step">
                <div class="reason-exam-step-title"><span>03</span><strong>本题填入内容</strong></div>
                ${renderReasonExamFields(application.fields)}
              </div>
              <div class="reason-exam-step reason-exam-final-step">
                <div class="reason-exam-step-title"><span>04</span><strong>套用完成</strong></div>
                <p class="reason-exam-final-en">${application.finalEnglishHtml}</p>
                <p class="reason-exam-template-cn"><strong>译：</strong>${escapeHtml(application.finalChinese)}</p>
              </div>
            </article>`;
          })
          .join("")}
      </div>`,
    });
  };

  const renderReasonApplicability = (reason) => `
    <section class="reason-applicability-strip" aria-label="适用话题">
      <span class="reason-number-badge">01</span>
      <p><strong>适用话题：</strong><span>${escapeHtml(reason.topics)}</span></p>
    </section>`;

  const renderReasonOneUses = (rows) => `
    <div class="reason-direct-use-list">
      ${rows
        .map(([label, value], index) => {
          const [english, chinese = ""] = String(value).split("｜").map((part) => part.trim());
          return `<article class="reason-direct-use-item">
            <span class="reason-direct-number">${index + 1}</span>
            <div class="reason-direct-copy">
              <strong>${escapeHtml(label)}</strong>
              <p class="template-en">${escapeHtml(english)}</p>
              ${chinese ? `<p class="reason-expression-cn">译：${escapeHtml(chinese)}</p>` : ""}
            </div>
          </article>`;
        })
        .join("")}
    </div>`;

  const renderReasonTwoFramework = (rows) => {
    const groups = [
      { title: "填入 X：行业／领域", rows: rows.slice(0, 9) },
      { title: "产品／服务特点", rows: rows.slice(9) },
    ];
    return `<div class="reason-2-framework-groups">
      ${groups
        .map(
          (group) => `<section class="reason-2-framework-group">
            <h3>${escapeHtml(group.title)}</h3>
            ${renderSourceRows(group.rows)}
          </section>`,
        )
        .join("")}
    </div>`;
  };

  const renderReasonTwoWords = (words) => `
    <div class="reason-2-word-list">
      ${words
        .map(
          (word, index) => `<article class="reason-2-word-row${word.memory ? "" : " no-memory"}">
            <div class="reason-2-word-head">
              <span>${index + 1}</span>
              <h4>${escapeHtml(word.word)} <em>${escapeHtml(word.phonetic)}</em></h4>
              <strong>${escapeHtml(word.meaning)}</strong>
            </div>
            ${word.memory ? `<p><b>记忆方法：</b>${escapeHtml(word.memory)}</p>` : ""}
          </article>`,
        )
        .join("")}
    </div>`;

  const buildReasonPage = (reason) => {
    if (reason.id === "reason-1") {
      const main = reason.sections[0];
      return renderPage({
        backHref: `${ROOT}reason-library/`,
        backLabel: "返回九大原因库",
        kicker: `九大原因库 · ${reason.number}`,
        title: reason.title,
        intro: "适用话题、原因句、三种接法与 X 的可替换内容集中展示。",
        content:
          renderReasonApplicability(reason) +
          card(
            "02",
            "原因句",
            `<p class="reason-english-block">${escapeHtml(main.english)}</p>
             <p class="translation"><strong>译：</strong>${escapeHtml(main.chinese)}</p>
             ${renderReasonOneUses(reason.framework || [])}`,
          ) +
          card("03", "填入 X 的内容", renderSourceRows(reason.examples || [])) +
          card("04", "单词详解", renderWords(reasonWords[reason.id])),
      });
    }

    if (reason.id === "reason-2") {
      const main = reason.sections[0];
      const englishHtml = `On the supply side, technological advances have fueled growth and innovation in the <span class="reason-2-slot reason-2-slot-x">X</span> industry / sector, making its products and services <span class="reason-2-slot reason-2-slot-feature">more efficient, reliable and affordable</span>.`;
      return renderPage({
        backHref: `${ROOT}reason-library/`,
        backLabel: "返回九大原因库",
        kicker: `九大原因库 · ${reason.number}`,
        title: reason.title,
        intro: "供给端模板、两组可替换表达与核心词汇集中展示。",
        content:
          renderReasonApplicability(reason) +
          card(
            "02",
            main.title,
            `<p class="reason-english-block reason-2-template">${englishHtml}</p>
             <p class="translation"><strong>译：</strong>${escapeHtml(main.chinese)}</p>`,
          ) +
          card("03", "框架及可替换表达", renderReasonTwoFramework(reason.framework || []), "reason-2-framework-card") +
          card("04", "单词详解", renderReasonTwoWords(reasonWords[reason.id]), "reason-2-words-card"),
      });
    }

    let sequence = 2;
    const sections = reason.sections
      .map((section) =>
        card(
          String(sequence++).padStart(2, "0"),
          section.title,
          `<p class="reason-english-block">${escapeHtml(section.english)}</p>
           <p class="translation"><strong>译：</strong>${escapeHtml(section.chinese)}</p>`,
        ),
      )
      .join("");
    const frameworkRows = [...(reason.framework || []), ...(reason.examples || [])];
    const framework = frameworkRows.length
      ? card(String(sequence++).padStart(2, "0"), "框架及可替换表达", renderSourceRows(frameworkRows))
      : "";
    const words = reasonWords[reason.id]?.length
      ? card(String(sequence++).padStart(2, "0"), "单词详解", renderWords(reasonWords[reason.id]))
      : "";

    return renderPage({
      backHref: `${ROOT}reason-library/`,
      backLabel: "返回九大原因库",
      kicker: `九大原因库 · ${reason.number}`,
      title: reason.title,
      intro: "只展示文档已提供的句子、框架、例词与单词详解。",
      content:
        renderReasonApplicability(reason) +
        sections +
        framework +
        words,
    });
  };

  let output = "";

  if (pageId === "cause-overview") output = buildOverviewPage();
  if (pageId === "benefit-cause") output = buildBenefitPage();
  if (pageId === "smilebar") output = buildSmilebarPage();
  if (pageId === "smilebar-english1") output = buildSmilebarStreamPage("英语一");
  if (pageId === "smilebar-english2") output = buildSmilebarStreamPage("英语二");
  if (pageId === "overall-applications") output = buildApplicationsPage();
  if (pageId === "cause-overview-exams") output = buildOverviewExamsPage();
  if (pageId === "combinations") output = buildCombinationPage(combinations[0]);
  if (pageId === "reason-library") output = buildReasonLibraryPage();

  const application = applications.find((item) => item.id === pageId);
  if (application) output = buildApplicationPage(application);

  const combination = allCombinations.find((item) => item.id === pageId);
  if (combination) output = buildCombinationPage(combination);

  const combinationExam = allCombinations.find((item) => `${item.id}-exams` === pageId);
  if (combinationExam) {
    output = buildCombinationExamsPage(combinationExam);
  }

  const reason = reasons.find((item) => item.id === pageId);
  if (reason) output = buildReasonPage(reason);

  const reasonExam = reasons.find((item) => `${item.id}-exams` === pageId);
  if (reasonExam) {
    output = buildReasonExamsPage(reasonExam);
  }

  if (!output) {
    output = renderPage({
      backHref: ROOT,
      backLabel: "返回图表原因分析",
      kicker: "第二段 · 原因分析",
      title: "页面未找到",
      intro: "请从原因分析目录重新进入。",
      content: "",
    });
  }

  if (app) app.innerHTML = output;
})();
