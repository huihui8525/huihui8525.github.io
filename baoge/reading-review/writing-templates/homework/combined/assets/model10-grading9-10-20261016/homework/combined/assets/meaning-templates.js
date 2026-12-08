(function () {
  "use strict";

  const year = document.querySelector(".homework-exercise")?.getAttribute("data-year");
  const researchByYear = {
    "2019": {
      category: "个人成长类",
      english: "A growing body of research [on + R] suggests that individuals who 【定语从句】 tend to achieve better outcomes in terms of self-management, adaptability and long-term personal growth.",
      chinese: "越来越多的研究表明，【……】的个人往往在自我管理、适应能力和长期个人成长方面取得更好的结果。"
    },
    "2023": {
      category: "社会关系与公共文明类",
      english: "A growing body of research [on + R] suggests that societies that 【定语从句】 tend to achieve better outcomes in terms of social trust, social cohesion and collective well-being.",
      chinese: "越来越多的研究表明，【……】的社会往往在社会信任、社会凝聚力和集体福祉方面取得更好的结果。"
    }
  };
  const research = researchByYear[year];
  const header = document.querySelector(".homework-model-card .homework-model-header");
  if (!research || !header || header.querySelector(".homework-meaning-tools")) return;

  const templates = [
    {
      label: "主题句",
      english: "Beyond its surface meaning, the cartoon draws attention to the broader significance of 【T】.",
      chinese: "从表层图像进一步来看，这幅漫画把我们的注意力引向【T】更深层、更广泛的意义。"
    },
    {
      label: "获益句",
      english: "More specifically, the value of 【T】 lies in the wide-ranging benefits it can bring, including 【doing A】, 【doing B】 and 【doing C】.",
      chinese: "更具体地说，T的价值体现在它能够带来的一系列广泛益处上，包括 doing A、doing B 和 doing C。"
    },
    { label: "研究句", ...research },
    {
      label: "升华句",
      english: "More importantly, these effects are not immediate but accumulative over time, continually shaping the future.",
      chinese: "更重要的是，这些影响并非立竿见影，而是随着时间累积，持续塑造未来。"
    }
  ];

  function make(tag, className, text) {
    const element = document.createElement(tag);
    element.className = className;
    if (text) element.textContent = text;
    return element;
  }

  const root = make("section", "homework-meaning-tools");
  root.setAttribute("aria-label", "第二段意义模板");
  root.append(make("p", "homework-meaning-tools-label", "第二段意义模板"));

  const buttons = make("div", "homework-meaning-buttons");
  buttons.setAttribute("role", "group");
  buttons.setAttribute("aria-label", "第二段四句模板选择");
  root.append(buttons);

  const entries = templates.map(function (template, index) {
    const id = "homework-meaning-" + year + "-" + index;
    const button = make("button", "homework-meaning-button", template.label);
    button.id = id + "-button";
    button.type = "button";
    button.setAttribute("aria-expanded", "false");
    button.setAttribute("aria-controls", id);

    const panel = make("div", "homework-meaning-panel");
    panel.id = id;
    panel.hidden = true;
    panel.setAttribute("role", "region");
    panel.setAttribute("aria-labelledby", button.id);
    if (template.category) {
      panel.append(make("p", "homework-meaning-category", template.category));
    }
    const english = make("p", "homework-meaning-en", template.english);
    english.lang = "en";
    const chinese = make("p", "homework-meaning-cn", "译：" + template.chinese);
    chinese.lang = "zh-CN";
    panel.append(english, chinese);

    button.addEventListener("click", function () {
      const shouldOpen = button.getAttribute("aria-expanded") !== "true";
      entries.forEach(function (entry) {
        entry.button.setAttribute("aria-expanded", String(shouldOpen && entry.button === button));
        entry.panel.hidden = !(shouldOpen && entry.button === button);
      });
    });
    buttons.append(button);
    root.append(panel);
    return { button, panel };
  });

  root.addEventListener("keydown", function (event) {
    if (event.key !== "Escape") return;
    entries.forEach(function (entry) {
      entry.button.setAttribute("aria-expanded", "false");
      entry.panel.hidden = true;
    });
  });

  document.body.classList.add("homework-meaning-template-enabled");
  header.append(root);
})();
