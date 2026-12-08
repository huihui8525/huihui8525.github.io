(function () {
  "use strict";

  const reasons = [
    {
      label: "原因一",
      templates: [
        {
          english: "First and foremost, 【数据特征】 can be partly explained by the tangible benefits, including A, B and C.",
          chinese: "首先，【数据特征】在一定程度上可以用切实的益处来解释，包括 A、B 和 C。"
        }
      ]
    },
    {
      label: "原因二",
      categories: [
        {
          label: "政府政策",
          templates: [
            {
              english: "At the institutional level, supportive policies and sustained public investment have created favorable conditions for the expansion / development of X.",
              chinese: "在制度层面，支持性政策和持续的公共投入为 X 的扩展／发展创造了有利条件。"
            },
            {
              english: "At the institutional level, sustained public education and wider access to reliable information have improved people's understanding of X and encouraged corresponding changes in behavior.",
              chinese: "在制度层面，持续的公众教育以及更便捷地获取可靠信息，提高了人们对 X 的认识，并推动了相应的行为改变。"
            }
          ]
        },
        {
          label: "科技行业",
          templates: [
            {
              english: "On the supply side, technological advances have fueled growth and innovation in the X industry / sector, making its products and services more efficient, reliable and affordable.",
              chinese: "在供给端，技术进步推动了 X 行业/领域的增长与创新，使其产品和服务更加高效、可靠且价格更可负担。"
            }
          ]
        },
        {
          label: "观念转变",
          templates: [
            {
              english: "Equally important, changing attitudes and priorities regarding 话题 have led people/consumers/students to place greater emphasis on X.",
              chinese: "同样重要的是，围绕话题的态度和关注重点发生变化，使【主体】越来越重视 X。"
            }
          ]
        }
      ]
    },
    {
      label: "原因三",
      categories: [
        {
          label: "收入提升",
          templates: [
            {
              english: "Beyond these immediate benefits, rising household incomes have enabled more people",
              chinese: "除了这些直接益处之外，家庭收入的提升使更多人有能力……"
            },
            {
              english: "to afford X that once seemed optional or beyond their reach.",
              chinese: "有能力购买那些曾经看似可有可无或难以负担的 X。"
            },
            {
              english: "to gain access to higher-quality X.",
              chinese: "获得更高质量的 X。"
            },
            {
              english: "to devote more time and resources to X.",
              chinese: "投入更多时间和资源用于 X"
            }
          ]
        },
        {
          label: "现实需求",
          templates: [
            {
              english: "At a deeper level, 【social change】 has/have generated a growing need for X.",
              chinese: "在更深层次上，【社会变化】催生了对 X 日益增长的需求。"
            }
          ]
        },
        {
          label: "发展模式",
          templates: [
            {
              english: "More broadly, this pattern reflects a shift from a model of development measured mainly by economic output to one evaluated increasingly in terms of X.",
              chinese: "更广泛地说，这一数据格局反映出发展评价标准正在从主要看经济产出，转向越来越重视 X。"
            }
          ]
        },
        {
          label: "负面原因",
          templates: [
            {
              english: "Nevertheless, unresolved concerns about A, B and C may discourage people from embracing X and thereby limit its wider adoption.",
              chinese: "不过，围绕 A、B 和 C 尚未解决的担忧，可能会降低人们接受 X 的意愿，从而限制其进一步普及。"
            }
          ]
        },
        {
          label: "群体特征",
          templates: [
            {
              english: "At the individual level, personal characteristics and life stage often shape people's needs, priorities and choices.",
              chinese: "在个人层面，个人特征和人生阶段往往会影响人们的需求、优先事项和选择。"
            }
          ]
        },
        {
          label: "现实门槛",
          templates: [
            {
              english: "From a practical perspective, cost, accessibility, available time and convenience often influence people's final choices.",
              chinese: "从现实角度来看，成本、可获得性、可支配时间和便利性往往会影响人们最终的选择。"
            }
          ]
        }
      ]
    }
  ];

  function make(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (typeof text === "string") node.textContent = text;
    return node;
  }

  function renderTemplates(container, templates) {
    templates.forEach(function (template) {
      const pair = make("div", "homework-reason-template-pair");
      const english = make("p", "homework-reason-template-en", template.english);
      english.lang = "en";
      const chinese = make("p", "homework-reason-template-cn", "译：" + template.chinese);
      chinese.lang = "zh-CN";
      pair.append(english, chinese);
      container.append(pair);
    });
  }

  function renderCategoryReason(panel, reason, cardIndex, reasonIndex) {
    const categoryGrid = make("div", "homework-reason-categories");
    categoryGrid.setAttribute("role", "group");
    categoryGrid.setAttribute("aria-label", reason.label + "模板分类");
    const entries = [];

    reason.categories.forEach(function (category, categoryIndex) {
      const button = make("button", "homework-reason-category-button", category.label);
      const categoryId = "homework-reason-" + cardIndex + "-" + reasonIndex + "-" + categoryIndex;
      button.type = "button";
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", categoryId);

      const categoryPanel = make("div", "homework-reason-category-panel");
      categoryPanel.id = categoryId;
      categoryPanel.hidden = true;
      categoryPanel.setAttribute("role", "region");
      const title = make("p", "homework-reason-category-title", category.label + "·核心模板");
      categoryPanel.append(title);
      renderTemplates(categoryPanel, category.templates);
      entries.push({ button: button, panel: categoryPanel });

      button.addEventListener("click", function () {
        const shouldOpen = button.getAttribute("aria-expanded") !== "true";
        entries.forEach(function (entry) {
          entry.button.setAttribute("aria-expanded", "false");
          entry.panel.hidden = true;
        });
        if (shouldOpen) {
          button.setAttribute("aria-expanded", "true");
          categoryPanel.hidden = false;
        }
      });

      categoryGrid.append(button);
      panel.append(categoryPanel);
    });

    panel.prepend(categoryGrid);
  }

  function buildReasonTools(card, cardIndex) {
    const header = card.querySelector(".homework-model-header");
    if (!header || header.querySelector(".homework-reason-tools")) return;

    const root = make("section", "homework-reason-tools");
    root.setAttribute("aria-label", "第二段原因模板");
    root.append(make("p", "homework-reason-tools-label", "第二段原因模板"));

    const tabs = make("div", "homework-reason-tabs");
    tabs.setAttribute("role", "group");
    tabs.setAttribute("aria-label", "原因模板选择");
    root.append(tabs);

    const topEntries = [];
    reasons.forEach(function (reason, reasonIndex) {
      const button = make("button", "homework-reason-button", reason.label);
      const panelId = "homework-reason-panel-" + cardIndex + "-" + reasonIndex;
      button.type = "button";
      button.setAttribute("aria-expanded", "false");
      button.setAttribute("aria-controls", panelId);

      const panel = make("div", "homework-reason-panel");
      panel.id = panelId;
      panel.hidden = true;
      panel.setAttribute("role", "region");
      if (reason.templates) renderTemplates(panel, reason.templates);
      if (reason.categories) renderCategoryReason(panel, reason, cardIndex, reasonIndex);

      topEntries.push({ button: button, panel: panel });
      button.addEventListener("click", function () {
        const shouldOpen = button.getAttribute("aria-expanded") !== "true";
        topEntries.forEach(function (entry) {
          entry.button.setAttribute("aria-expanded", "false");
          entry.panel.hidden = true;
        });
        root.querySelectorAll(".homework-reason-category-button").forEach(function (categoryButton) {
          categoryButton.setAttribute("aria-expanded", "false");
        });
        root.querySelectorAll(".homework-reason-category-panel").forEach(function (categoryPanel) {
          categoryPanel.hidden = true;
        });
        if (shouldOpen) {
          button.setAttribute("aria-expanded", "true");
          panel.hidden = false;
        }
      });

      tabs.append(button);
      root.append(panel);
    });

    root.addEventListener("keydown", function (event) {
      if (event.key !== "Escape") return;
      topEntries.forEach(function (entry) {
        entry.button.setAttribute("aria-expanded", "false");
        entry.panel.hidden = true;
      });
      root.querySelectorAll(".homework-reason-category-button").forEach(function (categoryButton) {
        categoryButton.setAttribute("aria-expanded", "false");
      });
      root.querySelectorAll(".homework-reason-category-panel").forEach(function (categoryPanel) {
        categoryPanel.hidden = true;
      });
    });

    header.append(root);
  }

  document.body.classList.add("homework-reason-template-enabled");
  document.querySelectorAll(".homework-model-card").forEach(buildReasonTools);
})();
