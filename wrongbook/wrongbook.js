const root = document.getElementById("wrongbookRoot");
const VERSION = "20260727-wrongbook-open-years1";
const state = {
  openRedoKey: "",
  answers: {},
  revealed: {},
};
let currentData = null;

function h(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function maskPhone(value) {
  const digits = String(value || "").replace(/\D/g, "").replace(/^86(?=\d{11}$)/, "");
  if (digits.length >= 6) return `${digits.slice(0, 3)}*****${digits.slice(-3)}`;
  if (digits.length >= 2) return `${digits.slice(0, 1)}*****${digits.slice(-1)}`;
  return "已登录账号";
}

async function api(path) {
  const response = await fetch(`/api/reading-review${path}`, {
    credentials: "same-origin",
    headers: {"Content-Type": "application/json"},
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(payload.error || `读取失败：${response.status}`);
  return payload;
}

function groupByYear(items) {
  const groups = new Map();
  for (const item of items) {
    const year = String(item.year || "未分年");
    if (!groups.has(year)) groups.set(year, []);
    groups.get(year).push(item);
  }
  return Array.from(groups.entries()).sort((a, b) => Number(a[0]) - Number(b[0]));
}

function normalizeYears(values) {
  const years = [];
  for (const value of values || []) {
    const year = Number(value);
    if (Number.isInteger(year) && year >= 2000 && !years.includes(year)) {
      years.push(year);
    }
  }
  return years.sort((a, b) => a - b);
}

function itemKey(item) {
  return `${item.articleId || `${item.examKey}-${item.year}-text${item.textNo}`}:${item.questionNo}`;
}

function optionText(option) {
  return option?.english || option?.text || option?.option || option?.body || "";
}

function locatingLines(question) {
  return (question?.locatingSentences || [])
    .map((line) => line.english || line.text || "")
    .filter(Boolean);
}

function renderRedoLocating(question) {
  const lines = locatingLines(question);
  if (!lines.length) return "";
  return `
    <div class="redo-locating">
      <div class="redo-locating-label">定位句</div>
      ${lines.map((line) => `<p>${h(line)}</p>`).join("")}
    </div>
  `;
}

function renderLocatingSentence(item) {
  const english = item?.english || item?.text || "";
  const chinese = item?.chinese || "";
  if (!english && !chinese) return "";
  return `
    <div class="locating-pair">
      ${english ? `<p class="locating-en">${h(english)}</p>` : ""}
      ${chinese ? `<p class="locating-cn">${h(chinese)}</p>` : ""}
    </div>
  `;
}

function renderCallout(item, tone) {
  if (!item?.title && !item?.body) return "";
  return `
    <div class="lecture-callout ${tone}">
      <b>${h(item.title)}</b>
      <span>${h(item.body)}</span>
    </div>
  `;
}

function renderWrongbookExplanation(explanation, chosen) {
  const answer = explanation?.answer || "";
  const ok = chosen === answer;
  const correct = explanation?.correctAnalysis || {};
  const wrongs = (explanation?.wrongOptions || []).map((wrong) => `
    <div class="wrong-analysis">
      <div class="wrong-title">${h(wrong.letter)} 为什么错？</div>
      <div class="wrong-option">${h(wrong.option)}</div>
      ${wrong.injury ? `<div><b>硬伤：</b>${h(wrong.injury)}</div>` : ""}
      ${wrong.trap ? `<div><b>学生为什么容易选它：</b>${h(wrong.trap)}</div>` : ""}
    </div>
  `).join("");
  return `
    <div class="breakdown">
      <div class="result-card ${ok ? "ok" : "bad"}">
        ${ok ? "这题选对了" : "这题选错了"}｜你的答案 ${h(chosen || "-")}｜正确答案 ${h(answer)}
      </div>
      <div class="breakdown-block">
        <div class="block-title">题干如何定位到原文</div>
        ${(explanation?.chain1 || []).map((line) => `<div class="chain-line">${h(line)}</div>`).join("") || `<div class="muted">暂无定位链拆解。</div>`}
      </div>
      <div class="breakdown-block">
        <div class="block-title">定位句与中文翻译</div>
        ${(explanation?.locatingSentences || []).map(renderLocatingSentence).join("") || `<div class="muted">暂无定位句拆解。</div>`}
      </div>
      <div class="breakdown-block">
        <div class="block-title">正确答案 ${h(answer)}｜定位句如何推出正确选项</div>
        <div class="compare">
          ${correct.sourceExpression ? `<b>原文表达</b><span>${h(correct.sourceExpression)}</span>` : ""}
          ${correct.optionExpression ? `<b>选项表达</b><span>${h(correct.optionExpression)}</span>` : ""}
        </div>
        ${correct.chain2Title ? `<div class="chain-two-title">${h(correct.chain2Title)}</div>` : ""}
        ${(correct.chain2 || []).map((line) => `<div class="chain-line">${h(line)}</div>`).join("")}
        ${correct.conclusion ? `<div class="conclusion">${h(correct.conclusion)}</div>` : ""}
      </div>
      <div class="breakdown-block">
        <div class="block-title">错误选项为什么错</div>
        ${wrongs || `<div class="muted">暂无错误选项拆解。</div>`}
      </div>
      <div class="micro-grid">
        ${renderCallout(explanation?.trapBox, "trap")}
        ${renderCallout(explanation?.saveBox, "save")}
      </div>
    </div>
  `;
}

function renderRedoPanel(item, key) {
  const question = item.question || {};
  const explanation = item.explanation || {};
  const chosen = state.answers[key] || "";
  const revealed = Boolean(state.revealed[key]);
  const answer = explanation.answer || "";
  const options = (question.options || []).map((option) => {
    const letter = option.letter || "";
    const isChosen = chosen === letter;
    const isAnswer = revealed && letter === answer;
    const isWrong = revealed && isChosen && letter !== answer;
    const mark = isAnswer
      ? `<span class="result-mark ok">${isChosen ? "你选对了" : "正确答案"}</span>`
      : isWrong
        ? `<span class="result-mark bad">你选错了</span>`
        : "";
    return `
      <button class="redo-option ${isChosen ? "chosen" : ""} ${isAnswer ? "correct" : ""} ${isWrong ? "wrong" : ""}" type="button" data-redo-choice-key="${h(key)}" data-redo-choice-letter="${h(letter)}" ${revealed ? "disabled" : ""}>
        <span class="redo-key">${h(letter)}</span>
        <span class="redo-text">${h(optionText(option))}</span>
        ${mark}
      </button>
    `;
  }).join("");
  return `
    <section class="redo-panel">
      <div class="redo-panel-head">
        <strong>重新做 Q${h(item.questionNo)}</strong>
        <span>${revealed ? "已提交，可看拆解" : "先按考试状态完成选择"}</span>
      </div>
      ${renderRedoLocating(question)}
      <div class="stem-card">
        <b>英文题干</b>
        <p>${h(question.stemEn)}</p>
      </div>
      <div class="redo-option-grid">${options}</div>
      <div class="redo-submit-row">
        <button class="button-link" type="button" data-redo-reveal="${h(key)}" ${chosen || revealed ? "" : "disabled"}>
          ${revealed ? "已显示拆解" : "提交并看拆解"}
        </button>
      </div>
      ${revealed ? renderWrongbookExplanation(explanation, chosen) : ""}
    </section>
  `;
}

function renderYear(year, items) {
  const cards = items.map((item) => {
    const stem = item.question?.stemEn || "";
    const key = itemKey(item);
    const href = `../${item.examKey}/${item.year}/text${item.textNo}/?v=${VERSION}`;
    return `
      <article class="wrong-card">
        <div class="wrong-meta">
          <span>${h(item.examType)}</span>
          <span>${h(item.displayTitle)}</span>
          <span>Q${h(item.questionNo)}</span>
        </div>
        <b>Q${h(item.questionNo)}｜${h(item.displayTitle)}</b>
        <p>${h(stem)}</p>
        <div class="wrong-actions">
          <button class="button-link" type="button" data-redo-key="${h(key)}">重新做</button>
          <a class="button-link secondary" href="${href}">进入原文复盘</a>
        </div>
        ${state.openRedoKey === key ? renderRedoPanel(item, key) : ""}
      </article>
    `;
  }).join("");
  return `
    <section class="year-block">
      <div class="year-head">
        <strong>${h(year)} 年错题</strong>
        <span class="pill">${items.length} 题</span>
      </div>
      <div class="wrong-list">${cards}</div>
    </section>
  `;
}

function render(data) {
  currentData = data;
  const items = data.items || [];
  const openYears = normalizeYears([
    ...(data.openYears || []),
    ...items.map((item) => item.year),
  ]);
  const groups = new Map(groupByYear(items));
  const yearsToRender = openYears.length ? openYears : [2011, 2012, 2013, 2014];
  const yearBlocks = yearsToRender.map((year) => {
    const rows = groups.get(String(year)) || [];
    if (!rows.length) {
      return `
        <section class="year-block">
          <div class="year-head">
            <strong>${year} 年错题</strong>
            <span class="pill">0 题</span>
          </div>
          <div class="empty">这一年暂时没有加入错题。</div>
        </section>
      `;
    }
    return renderYear(String(year), rows);
  }).join("");

  root.innerHTML = `
    <div class="toolbar">
      <span class="pill">当前账号：${h(data.maskedPhone || maskPhone(data.phone))}</span>
      <span class="pill">共 ${items.length} 题</span>
    </div>
    ${yearBlocks}
  `;
}

root.addEventListener("click", (event) => {
  const redoButton = event.target.closest("[data-redo-key]");
  if (redoButton) {
    const key = redoButton.dataset.redoKey;
    state.openRedoKey = state.openRedoKey === key ? "" : key;
    if (currentData) render(currentData);
    return;
  }

  const choiceButton = event.target.closest("[data-redo-choice-key]");
  if (choiceButton) {
    const key = choiceButton.dataset.redoChoiceKey;
    state.answers[key] = choiceButton.dataset.redoChoiceLetter || "";
    state.revealed[key] = false;
    if (currentData) render(currentData);
    return;
  }

  const revealButton = event.target.closest("[data-redo-reveal]");
  if (revealButton) {
    const key = revealButton.dataset.redoReveal;
    if (!state.answers[key]) return;
    state.revealed[key] = true;
    if (currentData) render(currentData);
  }
});

async function boot() {
  try {
    render(await api("/wrongbook"));
  } catch (error) {
    root.innerHTML = `<div class="empty">${h(error.message)}</div>`;
  }
}

boot();
