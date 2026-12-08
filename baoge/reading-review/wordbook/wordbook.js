const root = document.getElementById("wordbookRoot");

const state = {
  mode: "learn",
  challengeIndex: 0,
  choices: {},
};

let currentData = null;

function h(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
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

function renderModeBar(items) {
  return `
    <div class="toolbar">
      <button class="button-link ${state.mode === "learn" ? "" : "secondary"}" type="button" data-mode="learn">学习生词</button>
      <button class="button-link ${state.mode === "challenge" ? "" : "secondary"}" type="button" data-mode="challenge" ${items.length ? "" : "disabled"}>生词闯关</button>
      <span class="pill">当前账号：${h(currentData?.maskedPhone || "已登录账号")}</span>
      <span class="pill">共 ${items.length} 词</span>
    </div>
  `;
}

function hasCoreDisplay(item) {
  const display = item.coreDisplay || {};
  return item.section === "coreWords" && Boolean(
    display.basicMeaning ||
    display.contextPhrase ||
    display.contextMeaning ||
    (display.etymology || []).length ||
    display.originalLogic ||
    (display.relatedWords || []).length ||
    display.memoryTip
  );
}

function renderCoreDisplay(item) {
  if (!hasCoreDisplay(item)) return "";
  const display = item.coreDisplay || {};
  const rows = [
    ["基本意思", display.basicMeaning || item.meaning],
    ["本篇意思", [display.contextPhrase, display.contextMeaning].filter(Boolean).join(" ")],
    ["词源拆解", [...(display.etymology || []), display.originalLogic].filter(Boolean).join(" / ")],
    ["相关词", (display.relatedWords || []).join(" / ")],
    ["精选记忆", display.memoryTip],
  ].filter((row) => row[1]);
  if (!rows.length) return "";
  return `
    <div class="word-detail-grid">
      ${rows.map(([label, body]) => `
        <div class="word-detail-row">
          <b>${h(label)}</b>
          <span>${h(body)}</span>
        </div>
      `).join("")}
    </div>
  `;
}

function renderLearn(items) {
  if (!items.length) {
    return `
      <div class="empty">
        还没有加入生词。先进入任意文章的词汇复盘，在核心词或短语词组旁点击“加入生词本”。
      </div>
    `;
  }
  return `
    <div class="wordbook-list">
      ${items.map((item) => `
        <article class="wordbook-card">
          <div class="wrong-meta">
            <span>${h(item.sectionLabel)}</span>
            <span>${h(item.examType)} ${h(item.year)} Text${h(item.textNo)}</span>
          </div>
          <strong>${h(item.term)}</strong>
          <p>${h(item.meaning)}</p>
          ${renderCoreDisplay(item)}
          ${!hasCoreDisplay(item) && item.memoryMethod ? `<div class="word-memory">${h(item.memoryMethod)}</div>` : ""}
        </article>
      `).join("")}
    </div>
  `;
}

function renderChallenge(challenges) {
  if (!challenges.length) {
    return `<div class="empty">还没有可闯关的生词。</div>`;
  }
  state.challengeIndex = Math.max(0, Math.min(challenges.length - 1, state.challengeIndex));
  const item = challenges[state.challengeIndex];
  const chosen = state.choices[state.challengeIndex] || "";
  const revealed = Boolean(chosen);
  return `
    <section class="wordbook-card challenge-card">
      <div class="wrong-meta">
        <span>第 ${state.challengeIndex + 1} / ${challenges.length} 题</span>
        <span>${h(item.sectionLabel)}</span>
        <span>${h(item.source)}</span>
      </div>
      <strong>${h(item.term)}</strong>
      <p>请选择这个词或词组最合适的中文意思。</p>
      <div class="redo-option-grid">
        ${item.options.map((option) => {
          const isChosen = chosen === option.letter;
          const isAnswer = revealed && option.letter === item.answer;
          const isWrong = revealed && isChosen && option.letter !== item.answer;
          return `
            <button class="redo-option ${isChosen ? "chosen" : ""} ${isAnswer ? "correct" : ""} ${isWrong ? "wrong" : ""}" type="button" data-choice="${h(option.letter)}" ${revealed ? "disabled" : ""}>
              <span class="redo-key">${h(option.letter)}</span>
              <span class="redo-text">${h(option.text)}</span>
              ${isAnswer ? `<span class="result-mark ok">${isChosen ? "你选对了" : "正确答案"}</span>` : ""}
              ${isWrong ? `<span class="result-mark bad">你选错了</span>` : ""}
            </button>
          `;
        }).join("")}
      </div>
      <div class="wrong-actions">
        <button class="button-link secondary" type="button" data-nav="-1" ${state.challengeIndex === 0 ? "disabled" : ""}>上一题</button>
        <button class="button-link" type="button" data-nav="1" ${state.challengeIndex >= challenges.length - 1 ? "disabled" : ""}>下一题</button>
        ${revealed ? `<button class="button-link secondary" type="button" data-retry>重做本题</button>` : ""}
      </div>
    </section>
  `;
}

function render(data) {
  currentData = data;
  const items = data.items || [];
  const challenges = data.challengeItems || [];
  root.innerHTML = `
    ${renderModeBar(items)}
    ${state.mode === "learn" ? renderLearn(items) : renderChallenge(challenges)}
  `;
}

root.addEventListener("click", (event) => {
  const target = event.target.closest("button");
  if (!target) return;
  if (target.dataset.mode) {
    state.mode = target.dataset.mode;
    render(currentData);
    return;
  }
  if (target.dataset.choice) {
    state.choices[state.challengeIndex] = target.dataset.choice;
    render(currentData);
    return;
  }
  if (target.dataset.nav) {
    const total = currentData?.challengeItems?.length || 0;
    state.challengeIndex = Math.max(0, Math.min(total - 1, state.challengeIndex + Number(target.dataset.nav)));
    render(currentData);
    return;
  }
  if (target.dataset.retry !== undefined) {
    delete state.choices[state.challengeIndex];
    render(currentData);
  }
});

async function boot() {
  try {
    render(await api("/wordbook"));
  } catch (error) {
    root.innerHTML = `<div class="empty">${h(error.message)}</div>`;
  }
}

boot();
