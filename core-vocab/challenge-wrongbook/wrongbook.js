const QUESTIONS = Array.isArray(window.CORE_VOCAB_QUESTIONS) ? window.CORE_VOCAB_QUESTIONS : [];
const CHALLENGE_STORAGE_KEY = "core-vocab-challenge-v2";
const WRONGBOOK_STORAGE_KEY = "core-vocab-challenge-wrongbook-v1";

const summaryEl = document.querySelector("#wrongbookSummary");
const listEl = document.querySelector("#wrongbookList");
const clearBtn = document.querySelector("#clearWrongbookBtn");

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "") || fallback;
  } catch (error) {
    return fallback;
  }
}

function writeJson(key, value) {
  localStorage.setItem(key, JSON.stringify(value));
}

function readWrongbook() {
  const saved = readJson(WRONGBOOK_STORAGE_KEY, {});
  return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
}

function writeWrongbook(items) {
  writeJson(WRONGBOOK_STORAGE_KEY, items);
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatTime(value) {
  if (!value) return "";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return `${date.getMonth() + 1}月${date.getDate()}日 ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function questionIndex(id) {
  return QUESTIONS.findIndex((item) => item.id === id);
}

function goChallenge(id) {
  const index = questionIndex(id);
  if (index < 0) return;
  const saved = readJson(CHALLENGE_STORAGE_KEY, {});
  const next = {
    category: "全部",
    indexByCategory: {
      ...(saved.indexByCategory || {}),
      "全部": index,
    },
    answered: saved.answered || [],
    correct: saved.correct || [],
    wrong: saved.wrong || [],
    responses: saved.responses || {},
  };
  writeJson(CHALLENGE_STORAGE_KEY, next);
  window.location.href = "../challenge/index.html?v=20260810-wrongbook1";
}

function removeItem(id) {
  const wrongbook = readWrongbook();
  delete wrongbook[id];
  writeWrongbook(wrongbook);
  render();
}

function clearWrongbook() {
  writeWrongbook({});
  render();
}

function render() {
  const wrongbook = readWrongbook();
  const items = Object.values(wrongbook)
    .filter((item) => item && item.id)
    .sort((a, b) => String(b.addedAt || "").localeCompare(String(a.addedAt || "")));

  summaryEl.textContent = items.length ? `当前共 ${items.length} 道闯关错题。` : "当前还没有加入闯关错题。";
  clearBtn.disabled = !items.length;

  if (!items.length) {
    listEl.innerHTML = `
      <div class="empty-wrongbook">
        你可以回到词汇闯关，在每道题的单词右侧点击“加入错题本”。
      </div>
    `;
    return;
  }

  listEl.innerHTML = items.map((item) => `
    <article class="wrongbook-card" data-id="${escapeHtml(item.id)}">
      <div class="wrongbook-meta">
        <span>${escapeHtml(item.category || "核心词汇")}</span>
        <span>${escapeHtml(item.group || "闯关题")}</span>
        <span>${escapeHtml(formatTime(item.addedAt))}</span>
      </div>
      <h2>${escapeHtml(item.word)}</h2>
      <div class="wrongbook-answer">${escapeHtml(item.answer)}</div>
      <div class="wrongbook-actions">
        <button class="primary-action" type="button" data-action="practice" data-id="${escapeHtml(item.id)}">回到本题</button>
        <a class="ghost-action" href="${escapeHtml(item.href || "../challenge/")}">原词条</a>
        <button class="ghost-action" type="button" data-action="remove" data-id="${escapeHtml(item.id)}">移出</button>
      </div>
    </article>
  `).join("");
}

listEl.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const id = button.dataset.id;
  if (button.dataset.action === "practice") goChallenge(id);
  if (button.dataset.action === "remove") removeItem(id);
});

clearBtn.addEventListener("click", clearWrongbook);

render();
