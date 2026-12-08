const QUESTIONS = Array.isArray(window.CORE_VOCAB_QUESTIONS) ? window.CORE_VOCAB_QUESTIONS : [];
const STORAGE_KEY = "core-vocab-challenge-v2";
const WRONGBOOK_STORAGE_KEY = "core-vocab-challenge-wrongbook-v1";

const FALLBACK_DISTRACTORS = {
  v: [
    "v. 削弱；减少", "v. 推迟；延缓", "v. 忽视；忽略", "v. 证明；证实",
    "v. 拒绝；否认", "v. 保持；维持", "v. 预测；预估", "v. 分配；分发",
    "v. 依赖；依靠", "v. 调查；研究", "v. 限制；约束", "v. 购买；采购"
  ],
  n: [
    "n. 制度；机构", "n. 趋势；倾向", "n. 证据；证明", "n. 责任；义务",
    "n. 差异；区别", "n. 来源；起源", "n. 优势；好处", "n. 风险；威胁",
    "n. 过程；步骤", "n. 观点；态度", "n. 收入；收益", "n. 目标；目的"
  ],
  adj: [
    "adj. 明显的；清楚的", "adj. 复杂的；困难的", "adj. 稳定的；持续的",
    "adj. 稀缺的；不足的", "adj. 可靠的；可信的", "adj. 相似的；类似的",
    "adj. 必要的；必不可少的", "adj. 具体的；实际的", "adj. 灵活的；可变的",
    "adj. 消极的；被动的"
  ],
  adv: [
    "adv. 逐渐地；慢慢地", "adv. 明显地；清楚地", "adv. 暂时地；临时地",
    "adv. 完全地；彻底地", "adv. 频繁地；经常地", "adv. 相反地；反过来"
  ],
  synAdj: [
    "至关重要的", "出色的；杰出的", "清楚的；明显的", "精力充沛的",
    "小心的；谨慎的", "复杂的；困难的", "准确的；精确的", "稀缺的；少见的"
  ],
  synNoun: [
    "方式；方法", "责任；义务", "收入；收益", "支出；费用",
    "缺点；缺陷", "幸运；好运", "热情；热忱", "领域；范围"
  ],
  synVerb: [
    "治疗；医治", "保证；确保", "提高；加强", "扩大；夸张",
    "修改；修正", "责备；批评", "迷惑；困惑", "请求；恳求"
  ]
};

const CORRECT_OPTION_OVERRIDES = {
  "similar-similar-ou-127": 2
};

const CATEGORY_ORDER = ["全部", "形近词", "词根词缀", "派生词", "同义词"];
const FULL_COUNTS = {
  "全部": 1534,
  "形近词": 614,
  "词根词缀": 496,
  "派生词": 317,
  "同义词": 107
};
const $ = (selector) => document.querySelector(selector);

const els = {
  filters: $("#categoryFilters"),
  feedbackCard: $("#feedbackCard"),
  feedbackTitle: $("#feedbackTitle"),
  feedbackDetail: $("#feedbackDetail"),
  sourceLink: $("#sourceLink"),
  progressBar: $("#progressBar"),
  answeredCount: $("#answeredCount"),
  correctCount: $("#correctCount"),
  wrongCount: $("#wrongCount"),
  wrongList: $("#wrongList"),
  questionMeta: $("#questionMeta"),
  challengeWord: $("#challengeWord"),
  groupText: $("#groupText"),
  choiceGrid: $("#choiceGrid"),
  nextBtn: $("#nextBtn"),
  prevBtn: $("#prevBtn"),
  restartBtn: $("#restartBtn"),
  reviewWrongBtn: $("#reviewWrongBtn"),
  wrongbookToggleBtn: $("#wrongbookToggleBtn")
};

function readJson(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key) || "") || fallback;
  } catch (error) {
    return fallback;
  }
}

function writeJson(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {}
}

function readSaved() {
  return readJson(STORAGE_KEY, {});
}

function readWrongbook() {
  const saved = readJson(WRONGBOOK_STORAGE_KEY, {});
  return saved && typeof saved === "object" && !Array.isArray(saved) ? saved : {};
}

function writeWrongbook(items) {
  writeJson(WRONGBOOK_STORAGE_KEY, items);
}

const saved = readSaved();
const state = {
  category: saved.category || "全部",
  indexByCategory: saved.indexByCategory || {},
  answered: new Set(saved.answered || []),
  correct: new Set(saved.correct || []),
  wrong: new Set(saved.wrong || []),
  responses: new Map(Object.entries(saved.responses || {})),
  selected: "",
  locked: false,
  options: []
};

function save() {
  writeJson(STORAGE_KEY, {
    category: state.category,
    indexByCategory: state.indexByCategory,
    answered: [...state.answered],
    correct: [...state.correct],
    wrong: [...state.wrong],
    responses: Object.fromEntries(state.responses)
  });
}

function pool() {
  if (state.category === "全部") return QUESTIONS;
  return QUESTIONS.filter((item) => item.category === state.category);
}

function currentIndex() {
  const items = pool();
  const value = state.indexByCategory[state.category] || 0;
  return items.length ? Math.min(value, items.length - 1) : 0;
}

function currentQuestion() {
  const items = pool();
  return items[currentIndex()] || QUESTIONS[0];
}

function allQuestionIndex(item) {
  return QUESTIONS.findIndex((entry) => entry.id === item.id);
}

function hashText(value) {
  let hash = 2166136261;
  for (const char of String(value)) {
    hash ^= char.charCodeAt(0);
    hash = Math.imul(hash, 16777619);
  }
  return Math.abs(hash);
}

function stripPos(answer) {
  return String(answer || "")
    .replace(/^(?:n\.\/v\.|v\.\/n\.|n\.\/adj\.|adj\.\/n\.|adj\.|adv\.|prep\.|conj\.|pron\.|num\.|art\.|aux\.|vi\.|vt\.|v\.|n\.)\s*/i, "")
    .trim();
}

function inferSynonymType(answer) {
  const text = stripPos(answer);
  if (/[的]($|[；/、])/.test(text) || /^(相同|相似|类似|足够|充足|稀缺|清楚|准确|复杂|模糊)/.test(text)) {
    return "synAdj";
  }
  if (/^(治疗|医治|保证|确保|提高|加强|扩大|夸张|修改|责备|迷惑|扩散|弥漫|分散|恳求|请求|补救|纠正)/.test(text)) {
    return "synVerb";
  }
  return "synNoun";
}

function inferType(answer) {
  if (/^v\./i.test(answer)) return "v";
  if (/^n\./i.test(answer)) return "n";
  if (/^adj\./i.test(answer)) return "adj";
  if (/^adv\./i.test(answer)) return "adv";
  return inferSynonymType(answer);
}

function optionText(value) {
  return String(value || "")
    .replace(/\//g, "；")
    .replace(/\s+/g, " ")
    .trim();
}

function hasSameMeaning(candidate, answer) {
  const left = stripPos(optionText(candidate));
  const right = stripPos(optionText(answer));
  if (!left || !right) return true;
  return left === right || left.includes(right) || right.includes(left);
}

function buildAnswerBanks() {
  return QUESTIONS.reduce((banks, item) => {
    const type = inferType(item.answer);
    if (!banks[type]) banks[type] = [];
    if (!banks[type].some((entry) => entry.answer === item.answer)) {
      banks[type].push({
        answer: item.answer,
        category: item.category,
        group: item.group || "",
        id: item.id
      });
    }
    return banks;
  }, {});
}

const ANSWER_BANKS = buildAnswerBanks();

function candidateAnswers(item, type) {
  const realAnswers = ANSWER_BANKS[type] || [];
  const sameCategory = realAnswers.filter((entry) => entry.category === item.category && entry.group !== item.group);
  const otherReal = realAnswers.filter((entry) => entry.category !== item.category || entry.group !== item.group);
  const fallback = (FALLBACK_DISTRACTORS[type] || []).map((answer) => ({
    answer,
    category: "fallback",
    group: ""
  }));
  return [...sameCategory, ...otherReal, ...fallback].map((entry) => entry.answer);
}

function selectWrongOptions(item, type) {
  const bank = candidateAnswers(item, type)
    .filter((option) => !hasSameMeaning(option, item.answer));
  const start = hashText(item.id + item.word + item.answer) % Math.max(bank.length, 1);
  const wrong = [];
  let offset = 0;
  while (wrong.length < 3 && offset < bank.length * 2) {
    const candidate = optionText(bank[(start + offset) % bank.length]);
    if (candidate && !wrong.includes(candidate) && !hasSameMeaning(candidate, item.answer)) {
      wrong.push(candidate);
    }
    offset += 1;
  }
  return wrong;
}

function correctOptionIndex(item) {
  if (Object.prototype.hasOwnProperty.call(CORRECT_OPTION_OVERRIDES, item.id)) {
    return CORRECT_OPTION_OVERRIDES[item.id];
  }
  return hashText(item.word + item.answer) % 4;
}

function makeOptions(item) {
  const type = inferType(item.answer);
  const options = selectWrongOptions(item, type).slice(0, 3);
  const correctIndex = correctOptionIndex(item);
  options.splice(correctIndex, 0, item.answer);
  return options;
}

function wrongbookRecord(item) {
  return {
    id: item.id,
    word: item.word,
    answer: item.answer,
    category: item.category,
    group: item.group || "",
    href: item.href || "",
    addedAt: new Date().toISOString()
  };
}

function isInWrongbook(item) {
  return !!readWrongbook()[item.id];
}

function renderWrongbookButton(item) {
  const active = isInWrongbook(item);
  els.wrongbookToggleBtn.textContent = active ? "已加入错题本" : "加入错题本";
  els.wrongbookToggleBtn.classList.toggle("active", active);
}

function toggleWrongbook() {
  const item = currentQuestion();
  if (!item) return;
  const wrongbook = readWrongbook();
  if (wrongbook[item.id]) {
    delete wrongbook[item.id];
  } else {
    wrongbook[item.id] = wrongbookRecord(item);
  }
  writeWrongbook(wrongbook);
  renderWrongbookButton(item);
}

function renderFilters() {
  els.filters.innerHTML = CATEGORY_ORDER.map((category) => `
    <button class="filter-btn ${category === state.category ? "active" : ""}" data-category="${category}">
      <span>${category}</span><small>全量 ${FULL_COUNTS[category]}</small>
    </button>
  `).join("");
}

function renderQuestion() {
  const item = currentQuestion();
  const items = pool();
  if (!item) {
    els.challengeWord.textContent = "暂无题目";
    els.groupText.textContent = "请返回核心词汇目录。";
    els.choiceGrid.innerHTML = "";
    return;
  }
  state.locked = false;
  state.selected = "";
  state.options = makeOptions(item);
  const savedResponse = state.responses.get(item.id);
  if (savedResponse) {
    state.selected = savedResponse;
    state.locked = true;
  }
  els.feedbackCard.className = "side-card feedback-card";
  els.feedbackTitle.textContent = "先选一个答案";
  els.feedbackDetail.textContent = "选错后，这里会显示正确释义。";
  els.sourceLink.hidden = true;
  els.sourceLink.removeAttribute("href");
  const fullCount = FULL_COUNTS[state.category] || FULL_COUNTS[item.category] || FULL_COUNTS["全部"];
  els.questionMeta.textContent = `第 ${currentIndex() + 1} / ${items.length} 题 · 全量 ${fullCount}`;
  els.challengeWord.textContent = item.word;
  els.groupText.textContent = item.group ? `来自：${item.group}` : "核心词汇";
  if (state.locked) {
    const ok = state.selected === item.answer;
    els.feedbackCard.className = `side-card feedback-card ${ok ? "correct" : "wrong"}`;
    els.feedbackTitle.textContent = ok ? "回答正确" : "回答错误";
    els.feedbackDetail.textContent = `正确释义：${item.answer}`;
    if (item.href) {
      els.sourceLink.href = item.href;
      els.sourceLink.hidden = false;
    }
  }
  els.prevBtn.disabled = currentIndex() <= 0;
  els.nextBtn.disabled = !state.locked;
  renderWrongbookButton(item);
  renderOptions(item);
  renderStats();
}

function renderOptions(item) {
  const letters = ["A", "B", "C", "D"];
  els.choiceGrid.innerHTML = state.options.map((option, index) => {
    let klass = "";
    if (state.locked) {
      if (option === item.answer) klass = "correct";
      else if (option === state.selected) klass = "wrong";
      else klass = "dimmed";
    }
    return `
      <button class="choice-btn ${klass}" data-option="${escapeHtml(option)}" ${state.locked ? "disabled" : ""}>
        <span class="choice-letter">${letters[index]}</span>
        <span>${escapeHtml(option)}</span>
      </button>
    `;
  }).join("");
}

function choose(option) {
  if (state.locked) return;
  const item = currentQuestion();
  state.locked = true;
  state.selected = option;
  state.responses.set(item.id, option);
  state.answered.add(item.id);
  const ok = option === item.answer;
  if (ok) {
    state.correct.add(item.id);
    state.wrong.delete(item.id);
    els.feedbackCard.className = "side-card feedback-card correct";
    els.feedbackTitle.textContent = "回答正确";
    els.feedbackDetail.textContent = `正确释义：${item.answer}`;
  } else {
    state.correct.delete(item.id);
    state.wrong.add(item.id);
    els.feedbackCard.className = "side-card feedback-card wrong";
    els.feedbackTitle.textContent = "回答错误";
    els.feedbackDetail.textContent = `正确释义：${item.answer}`;
  }
  if (item.href) {
    els.sourceLink.href = item.href;
    els.sourceLink.hidden = false;
  }
  els.nextBtn.disabled = false;
  renderOptions(item);
  renderStats();
  save();
}

function nextQuestion() {
  const items = pool();
  if (!items.length) return;
  const next = (currentIndex() + 1) % items.length;
  state.indexByCategory[state.category] = next;
  save();
  renderQuestion();
}

function prevQuestion() {
  const items = pool();
  if (!items.length) return;
  const previous = Math.max(0, currentIndex() - 1);
  state.indexByCategory[state.category] = previous;
  save();
  renderQuestion();
}

function restart() {
  state.indexByCategory[state.category] = 0;
  state.answered.clear();
  state.correct.clear();
  state.wrong.clear();
  state.responses.clear();
  save();
  renderQuestion();
}

function reviewWrong() {
  const wrongItems = QUESTIONS.filter((item) => state.wrong.has(item.id));
  if (!wrongItems.length) {
    els.feedbackCard.className = "side-card feedback-card";
    els.feedbackTitle.textContent = "暂无错题";
    els.feedbackDetail.textContent = "先完成几道题，再回来重练。";
    return;
  }
  state.category = "全部";
  state.indexByCategory["全部"] = Math.max(0, QUESTIONS.findIndex((item) => item.id === wrongItems[0].id));
  renderFilters();
  renderQuestion();
}

function renderStats() {
  const items = pool();
  const ids = new Set(items.map((item) => item.id));
  const answered = [...state.answered].filter((id) => ids.has(id)).length;
  const correct = [...state.correct].filter((id) => ids.has(id)).length;
  const wrong = [...state.wrong].filter((id) => ids.has(id)).length;
  const percent = items.length ? Math.round((answered / items.length) * 100) : 0;
  els.progressBar.style.width = `${percent}%`;
  els.answeredCount.textContent = `${answered} / ${items.length}`;
  els.correctCount.textContent = correct;
  els.wrongCount.textContent = wrong;

  const wrongItems = QUESTIONS.filter((item) => state.wrong.has(item.id)).slice(-6).reverse();
  els.wrongList.innerHTML = wrongItems.length
    ? wrongItems.map((item) => `<div class="wrong-item"><strong>${escapeHtml(item.word)}</strong><span>${escapeHtml(item.answer)}</span></div>`).join("")
    : "暂无错题";
}

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

els.choiceGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".choice-btn");
  if (!button) return;
  choose(button.dataset.option);
});

els.filters.addEventListener("click", (event) => {
  const button = event.target.closest(".filter-btn");
  if (!button) return;
  state.category = button.dataset.category;
  renderFilters();
  renderQuestion();
  save();
});

els.nextBtn.addEventListener("click", nextQuestion);
els.prevBtn.addEventListener("click", prevQuestion);
els.restartBtn.addEventListener("click", restart);
els.reviewWrongBtn.addEventListener("click", reviewWrong);
els.wrongbookToggleBtn.addEventListener("click", toggleWrongbook);

renderFilters();
renderQuestion();
