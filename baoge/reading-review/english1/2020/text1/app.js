let SHELL = null;
let translationParagraphRequestId = 0;
const CLASS_NOTE_LONG_IMAGE = "./class-notes-video-long/class-notes-video-long-clean-q92.jpg?v=20260829-classnotes-english1-2020-text1-local1";

const interactiveAudioCache = new Map();

function getPreloadedAudio(src) {
  if (!src) return null;
  if (!interactiveAudioCache.has(src)) {
    const audio = new Audio();
    audio.preload = "auto";
    audio.src = src;
    audio.load();
    interactiveAudioCache.set(src, audio);
  }
  return interactiveAudioCache.get(src);
}

function collectInteractiveAudioSources(value, result = new Set()) {
  if (Array.isArray(value)) {
    value.forEach((item) => collectInteractiveAudioSources(item, result));
    return result;
  }
  if (!value || typeof value !== "object") return result;
  if (typeof value.audioSrc === "string" && value.audioSrc.includes("/instant/")) result.add(value.audioSrc);
  if (typeof value.src === "string" && value.src.includes("/instant/")) result.add(value.src);
  Object.values(value).forEach((item) => collectInteractiveAudioSources(item, result));
  return result;
}

function warmInteractiveAudioSources(value) {
  collectInteractiveAudioSources(value).forEach((src) => getPreloadedAudio(src));
}


const state = {
  screen: "home",
  vocabMode: "learn",
  vocabTab: "synonymItems",
  vocabIndex: 0,
  mixIndex: 0,
  vocabChoice: null,
  vocabRoundPositions: [],
  vocabRoundOptions: new Map(),
  sentenceNo: 1,
  readingMode: "learn",
  questionNo: 21,
  redoAnswers: {},
  redoSubmitted: false,
  redoResult: null,
  wrongbookAnswers: {},
  wrongbookRevealed: {},
  translationParagraphNo: 1,
};

const cache = {
  vocabItems: new Map(),
  challenges: new Map(),
  sentences: new Map(),
  readingOverview: null,
  readingQuestions: new Map(),
  redoQuestions: null,
  wrongbook: null,
  wordbook: null,
  translationFramework: null,
  translationParagraphs: new Map(),
};

const screenMap = {};
const titleMap = {
  home: ["阅读复盘", "选择一个模块开始复盘。"],
  vocab: ["词汇复盘", "先学习三类词汇，再混合闯关。"],
  sentence: ["逐句精读", "按原文顺序逐句看彩色标识、四步法和翻译。"],
  reading: ["阅读精讲复盘", "逐题精讲、同义替换链和心理陷阱。"],
  wrongbook: ["我的错题本", "本手机号已加入的阅读错题。"],
  translation: ["全文翻译", "文章框架 + 段落英汉对照。"],
  classNotes: ["课堂笔记", "保留课堂原版批注，白底长图连续滑动查看。"],
};

const tabNames = {
  synonymItems: "同义替换",
  coreWords: "核心词",
  phraseItems: "短语词组",
};

const kindClass = {
  main: "main-mark",
  parallel: "parallel-mark",
  clause: "clause-mark",
  modifier: "modifier-mark",
  plain: "",
};

function h(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}



let activePronunciationAudio = null;

function renderPronunciationButtons(entries) {
  const list = Array.isArray(entries) ? entries.filter((entry) => entry && entry.audioSrc) : [];
  if (!list.length) return "";
  return `
    <div class="pronunciation-actions ${list.length > 1 ? "multi" : ""}">
      ${list.map((entry, index) => `
        <button class="pronunciation-btn" type="button" data-audio-src="${h(entry.audioSrc)}" title="${h(entry.expression || "八哥的发音")}">
          ${list.length > 1 ? `八哥的发音 ${index + 1}` : "八哥的发音"}
        </button>
      `).join("")}
    </div>
  `;
}

function playPronunciation(src) {
  if (!src) return;
  if (activePronunciationAudio) {
    activePronunciationAudio.pause();
    activePronunciationAudio.currentTime = 0;
  }
  activePronunciationAudio = getPreloadedAudio(src);
  if (!activePronunciationAudio) return;
  activePronunciationAudio.currentTime = 0;
  activePronunciationAudio.play().catch(() => {});
}

function renderStepContent(value) {
  if (Array.isArray(value)) {
    return `<ol class="step-list">${value.map((item) => `<li>${h(String(item ?? "").replace(/^\s*\d+[.．、]\s*/, ""))}</li>`).join("")}</ol>`;
  }
  return h(value);
}


function coreSection(title, body, tone = "plain") {
  if (!body) return "";
  return `
    <section class="core-section core-${tone}">
      <div class="core-heading">
        <span class="core-dot"></span>
        <h3>${h(title)}</h3>
      </div>
      <p>${h(body)}</p>
    </section>
  `;
}

function coreListSection(title, items, note = "", tone = "plain") {
  const cleanItems = (items || []).filter(Boolean);
  if (!cleanItems.length && !note) return "";
  const list = cleanItems.length
    ? `<ul>${cleanItems.map((item) => `<li>${h(item)}</li>`).join("")}</ul>`
    : "";
  return `
    <section class="core-section core-${tone}">
      <div class="core-heading">
        <span class="core-dot"></span>
        <h3>${h(title)}</h3>
      </div>
      ${list}
      ${note ? `<p>${h(note)}</p>` : ""}
    </section>
  `;
}

function renderCoreWord(item) {
  const display = item.coreDisplay || {};
  const contextParts = [display.contextPhrase, display.contextMeaning].filter(Boolean);
  if (!Object.keys(display).length) {
    return `
      <div class="kv">
        <b>基本意思</b><span>${h(item.chinese)}</span>
        ${item.family ? `<b>本篇意思</b><span>${h(item.family)}</span>` : ""}
        <b>词源拆解</b><span>${h(item.memoryMethod)}</span>
      </div>
    `;
  }
  return `
    <div class="core-detail">
      ${coreSection("基本意思", display.basicMeaning, "meaning")}
      ${coreSection("本篇意思", contextParts.join(" "), "context")}
      ${coreListSection("词源拆解", display.etymology, display.originalLogic, "etymology")}
      ${coreListSection("相关词", display.relatedWords, "", "related")}
      ${coreSection("精选记忆", display.memoryTip, "memory")}
    </div>
  `;
}

function renderVocabDetail(item, isSynonym) {
  if (state.vocabTab === "coreWords" && item.word) {
    return renderCoreWord(item);
  }
  return `
    <div class="kv">
      <b>中文</b><span>${h(item.chinese)}</span>
      ${item.family ? `<b>词族</b><span>${h(item.family)}</span>` : ""}
      ${item.sourceExpression && !isSynonym ? `<b>原文</b><span>${h(item.sourceExpression)}</span><b>选项</b><span>${h(item.targetExpression)}</span>` : ""}
      <b>逻辑</b><span>${h(item.logicType || "真题短语积累")}</span>
      <b>记忆</b><span>${h(item.memoryMethod)}</span>
    </div>
  `;
}

function articleIdFromPath() {
  const match = window.location.pathname.match(/\/reading-review\/(english[12])\/(\d{4})\/text(\d+)\/?/);
  if (!match) return "";
  return `${match[1]}-${match[2]}-text${match[3]}`;
}

function apiPath(path) {
  return `/api/reading-review/articles/${articleIdFromPath()}${path}`;
}

async function api(path, options = {}) {
  const response = await fetch(apiPath(path), {
    credentials: "same-origin",
    headers: {"Content-Type": "application/json"},
    ...options,
  });
  const payload = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message = payload.error || `接口请求失败：${response.status}`;
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return payload;
}

function setLoading(target, text = "正在读取内容...") {
  target.innerHTML = `<div class="panel soft">${h(text)}</div>`;
}

function showError(target, error) {
  const authHint = error.status === 401
    ? `<div class="small">请先完成手机号验证后再进入阅读复盘。</div>`
    : "";
  target.innerHTML = `<div class="panel error">${h(error.message)}${authHint}</div>`;
}

function go(screen) {
  const target = screen === "vocabulary" ? "vocab" : screen;
  state.screen = target;
  document.querySelectorAll(".screen").forEach((item) => item.classList.remove("active"));
  screenMap[target].classList.add("active");
  document.getElementById("title").textContent = titleMap[target][0];
  document.getElementById("note").textContent = titleMap[target][1];
  document.getElementById("backBtn").style.display = target === "home" ? "none" : "inline-flex";
  void render();
  window.scrollTo(0, 0);
}

async function render() {
  renderHome();
  if (state.screen === "vocab") await renderVocab();
  if (state.screen === "sentence") await renderSentence();
  if (state.screen === "reading") await renderReading();
  if (state.screen === "wrongbook") await renderWrongbook();
  if (state.screen === "translation") await renderTranslation();
  if (state.screen === "classNotes") renderClassNotes();
}

function renderHome() {
  const modules = (SHELL.uiModules || []).map((module) => {
    const sub = module.moduleId === "vocabulary"
      ? "学习 / 闯关"
      : module.moduleId === "reading"
        ? "逐题精讲 / 重新做题"
        : module.note;
    return `
      <button class="module" type="button" data-go="${module.moduleId}">
        <b>${h(module.studentLabel)}</b>
        <span>${h(sub)}</span>
      </button>
    `;
  }).join("");
  screenMap.home.innerHTML = `
    <div class="modules">${modules}</div>
    <button class="class-note-entry" type="button" data-go="classNotes">
      <span class="class-note-eyebrow">课堂补充</span>
      <b>课堂笔记</b>
      <span>查看课堂原版批注与选项讲解</span>
    </button>
  `;
}

function vocabCount(section) {
  return Number(SHELL.counts?.vocabulary?.[section] || 0);
}

async function getVocabItem(section, index) {
  const key = `${section}:${index}`;
  if (!cache.vocabItems.has(key)) {
    cache.vocabItems.set(key, await api(`/vocabulary/item?section=${encodeURIComponent(section)}&index=${index}`));
  }
  return cache.vocabItems.get(key);
}


function randomIndex(limit) {
  if (window.crypto && typeof window.crypto.getRandomValues === "function") {
    const values = new Uint32Array(1);
    const ceiling = Math.floor(0x100000000 / limit) * limit;
    do {
      window.crypto.getRandomValues(values);
    } while (values[0] >= ceiling);
    return values[0] % limit;
  }
  return Math.floor(Math.random() * limit);
}

function shuffledCopy(items) {
  const result = [...items];
  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = randomIndex(index + 1);
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }
  return result;
}

function hasPredictableAnswerPattern(positions) {
  const hasThreeSameInARow = positions.some((position, index) => (
    index >= 2 && position === positions[index - 1] && position === positions[index - 2]
  ));
  if (hasThreeSameInARow) return true;
  return [1, 2, 3, 4].some((period) => (
    positions.slice(period).every((position, index) => position === positions[index % period])
  ));
}

function balancedAnswerPositions(count) {
  const base = Math.floor(count / 4);
  const remainder = count % 4;
  const extraPositions = shuffledCopy([0, 1, 2, 3]);
  const pool = [];
  extraPositions.forEach((position, index) => {
    const repeats = base + (index < remainder ? 1 : 0);
    for (let repeat = 0; repeat < repeats; repeat += 1) pool.push(position);
  });
  for (let attempt = 0; attempt < 100; attempt += 1) {
    const candidate = shuffledCopy(pool);
    if (!hasPredictableAnswerPattern(candidate)) return candidate;
  }
  return shuffledCopy(pool);
}

function startVocabChallengeRound(total) {
  state.vocabRoundPositions = balancedAnswerPositions(total);
  state.vocabRoundOptions = new Map();
  state.mixIndex = 0;
  state.vocabChoice = null;
}

function getRoundChallengeOptions(index, challenge) {
  if (state.vocabRoundOptions.has(index)) return state.vocabRoundOptions.get(index);
  const answer = String(challenge.answer);
  const distractors = [...new Set((challenge.options || []).map(String).filter((option) => option !== answer))];
  const options = distractors.length === 3 ? shuffledCopy(distractors) : (challenge.options || []).map(String);
  if (distractors.length === 3) options.splice(state.vocabRoundPositions[index], 0, answer);
  state.vocabRoundOptions.set(index, options);
  return options;
}


async function getChallenge(index) {
  if (!cache.challenges.has(index)) {
    cache.challenges.set(index, await api(`/vocabulary/challenge?index=${index}`));
  }
  return cache.challenges.get(index);
}

async function renderVocab() {
  setLoading(screenMap.vocab);
  try {
    screenMap.vocab.innerHTML = `
      <div class="bar">
        <button class="${state.vocabMode === "learn" ? "active" : ""}" type="button" data-vocab-mode="learn">学习</button>
        <button class="${state.vocabMode === "challenge" ? "active" : ""}" type="button" data-vocab-mode="challenge">闯关</button>
      </div>
      ${state.vocabMode === "learn" ? await renderVocabLearn() : await renderMixedChallenge()}
    `;
  } catch (error) {
    showError(screenMap.vocab, error);
  }
}

async function renderVocabLearn() {
  const total = vocabCount(state.vocabTab);
  if (!total) return `<div class="panel error">当前分类暂无数据。</div>`;
  state.vocabIndex = Math.max(0, Math.min(total - 1, state.vocabIndex));
  const item = await getVocabItem(state.vocabTab, state.vocabIndex);
  const canAddWordbook = ["coreWords", "phraseItems"].includes(state.vocabTab);
  if (canAddWordbook) await getWordbook();
  const name = item.word || item.expression || `${item.sourceExpression} → ${item.targetExpression}`;
  const isSynonym = Boolean(item.sourceExpression && item.targetExpression);
  const sourceAudioButtons = renderPronunciationButtons(item.pronunciation?.source || []);
  const targetAudioButtons = renderPronunciationButtons(item.pronunciation?.target || []);
  const wordAudioButtons = renderPronunciationButtons(item.pronunciation?.headword || item.pronunciation?.expression || []);
  const wordHead = isSynonym
    ? `
      <div class="synonym-map">
        <div class="synonym-source">
          <div class="synonym-expression-text">${h(item.sourceExpression)}</div>
          ${sourceAudioButtons}
        </div>
        <div class="synonym-arrow">↓ 同义替换</div>
        <div class="synonym-target">
          <div class="synonym-expression-text">${h(item.targetExpression)}</div>
          ${targetAudioButtons}
        </div>
      </div>
    `
    : `<div class="word-line"><div class="word">${h(name)}</div>${wordAudioButtons}</div>`;
  const source = item.year && item.textNo
    ? `${SHELL.article.examType} ${item.year} Text${item.textNo}${item.questionNo ? ` Q${item.questionNo}` : ""}`
    : "词汇摘录";
  const tabs = Object.entries(tabNames).map(([key, value]) => `
    <button class="${state.vocabTab === key ? "active" : ""}" type="button" data-vocab-tab="${key}">${value}</button>
  `).join("");
  return `
    <div class="tabs">${tabs}</div>
    <div class="vocab-pager">
      <button class="btn" type="button" data-vocab-nav="-1" ${state.vocabIndex === 0 ? "disabled" : ""}>上一条</button>
      <div class="vocab-count">
        <b>第 ${state.vocabIndex + 1} / ${total} 条</b>
        <span>${h(source)}</span>
      </div>
      <button class="btn" type="button" data-vocab-nav="1" ${state.vocabIndex >= total - 1 ? "disabled" : ""}>下一条</button>
    </div>
    <div class="panel">
      <div class="vocab-card-head">
        ${wordHead}
        ${canAddWordbook ? renderWordbookButton(state.vocabTab, state.vocabIndex) : ""}
      </div>
      ${renderVocabDetail(item, isSynonym)}
    </div>
    <button class="btn dark" type="button" data-vocab-mode="challenge">学完去混合闯关</button>
  `;
}

async function renderMixedChallenge() {
  const total = Number(SHELL.counts?.vocabulary?.mixedChallengeItems || 0);
  if (!total) return `<div class="panel error">当前没有闯关题。</div>`;
  if (state.vocabRoundPositions.length !== total) startVocabChallengeRound(total);
  state.mixIndex = Math.max(0, Math.min(total - 1, state.mixIndex));
  const challenge = await getChallenge(state.mixIndex);
  const displayOptions = getRoundChallengeOptions(state.mixIndex, challenge);
  const chosen = typeof state.vocabChoice === "number" ? state.vocabChoice : null;
  const picked = chosen !== null ? String(displayOptions[chosen] || "") : "";
  const isOk = chosen !== null && picked === String(challenge.answer);
  const feedback = chosen === null
    ? "点击选项查看反馈。"
    : `${isOk ? "正确。" : "错误。"} ${h(challenge.explanation)}`;
  const options = displayOptions.map((option, index) => {
    const selected = chosen === index;
    const ok = String(option) === String(challenge.answer);
    return `
      <button class="option vocab-option ${selected ? (ok ? "correct" : "wrong") : ""}" type="button" data-vocab-choice="${index}">
        <span class="vocab-option-text">${h(option)}</span>
        ${selected ? `<span class="result-mark ${ok ? "ok" : "bad"}">${ok ? "正确" : "错误"}</span>` : ""}
      </button>
    `;
  }).join("");
  return `
    <div class="panel soft small"><b>混合闯关</b><br>这里会把同义替换、核心词、短语词组三类混在一起出题。</div>
    <div class="panel">
      <div class="muted small">第 ${state.mixIndex + 1} / ${total} 题｜${h(challenge.type)}</div>
      <div class="panel-title challenge-prompt">${h(challenge.prompt)}</div>
      <div class="options">${options}</div>
      <div class="feedback">${feedback}</div>
    </div>
    <div class="bar">
      <button class="btn" type="button" data-mix-nav="-1">上一题</button>
      <button class="btn dark" type="button" data-mix-nav="1">下一题</button>
    </div>
  `;
}

async function getSentence(number) {
  if (!cache.sentences.has(number)) {
    cache.sentences.set(number, await api(`/sentence?number=${number}`));
  }
  return cache.sentences.get(number);
}

async function renderSentence() {
  setLoading(screenMap.sentence);
  try {
    const total = Number(SHELL.counts?.sentences || 0);
    state.sentenceNo = Math.max(1, Math.min(total, state.sentenceNo));
    const sentence = await getSentence(state.sentenceNo);
    const buttons = Array.from({length: total}, (_, index) => index + 1).map((number) => `
      <button class="${state.sentenceNo === number ? "active" : ""}" type="button" data-sentence-no="${number}">句${number}</button>
    `).join("");
    screenMap.sentence.innerHTML = `
      <div class="legend">
        <span class="main-mark">红色：主干</span><span class="parallel-mark">橙色：并列</span><span class="clause-mark">蓝色：从句</span><span class="modifier-mark">绿色：修饰</span>
      </div>
      <div class="sentence-layout">
        <div class="sentence-list">${buttons}</div>
        <div>${renderSentenceCard(sentence)}</div>
      </div>
    `;
  } catch (error) {
    showError(screenMap.sentence, error);
  }
}

function renderSentenceCard(sentence) {
  const colorSentence = (sentence.segments || [])
    .map((segment) => `<span class="${kindClass[segment.kind] || ""}">${h(segment.text)}</span>`)
    .join("");
  const audio = sentence.audioSrc ? `
      <div class="sentence-audio">
        <span class="sentence-audio-label">八哥发音</span>
        <audio controls preload="auto" src="${h(sentence.audioSrc)}"></audio>
      </div>
    ` : "";
  return `
    <div class="panel">
      <div class="panel-title">第${sentence.paragraphNo}段 第${sentence.sentenceNoInParagraph}句｜${h(sentence.title)}</div>
      <div class="color-sentence">${colorSentence}</div>
      ${audio}
      <div class="step"><b>1 找主干：</b>${renderStepContent(sentence.steps?.main)}</div>
      <div class="step"><b>2 找并列：</b>${renderStepContent(sentence.steps?.parallel)}</div>
      <div class="step"><b>3 找从句：</b>${renderStepContent(sentence.steps?.clause)}</div>
      <div class="step"><b>4 去修饰：</b>${renderStepContent(sentence.steps?.modifier)}</div>
      <div class="panel ok" style="margin-top:12px;"><b>大白话翻译：</b>${h(sentence.translation)}</div>
    </div>
  `;
}

async function getReadingOverview() {
  if (!cache.readingOverview) {
    cache.readingOverview = await api("/reading/overview");
  }
  return cache.readingOverview;
}

async function getReadingQuestion(questionNo) {
  if (!cache.readingQuestions.has(questionNo)) {
    cache.readingQuestions.set(questionNo, await api(`/reading/question?questionNo=${questionNo}`));
  }
  return cache.readingQuestions.get(questionNo);
}

async function getRedoQuestions() {
  if (!cache.redoQuestions) {
    cache.redoQuestions = (await api("/reading/redo")).questions;
  }
  return cache.redoQuestions;
}

async function getWrongbook(force = false) {
  if (force || !cache.wrongbook) {
    cache.wrongbook = await api("/wrongbook");
  }
  return cache.wrongbook;
}

async function getWordbook(force = false) {
  if (force || !cache.wordbook) {
    cache.wordbook = await api("/wordbook");
  }
  return cache.wordbook;
}

function isInWrongbook(questionNo) {
  const items = cache.wrongbook?.items || [];
  return items.some((item) => Number(item.questionNo) === Number(questionNo));
}

function isInWordbook(section, itemIndex) {
  const items = cache.wordbook?.items || [];
  return items.some((item) => item.section === section && Number(item.itemIndex) === Number(itemIndex));
}

function renderWrongbookButton(questionNo) {
  const inBook = isInWrongbook(questionNo);
  return `
    <button class="btn wrongbook-add ${inBook ? "added" : ""}" type="button" data-wrongbook-add="${h(questionNo)}" ${inBook ? "disabled" : ""}>
      ${inBook ? "已加入错题本" : "加入错题本"}
    </button>
  `;
}

function renderWordbookButton(section, itemIndex) {
  const inBook = isInWordbook(section, itemIndex);
  return `
    <div class="wordbook-action-row">
      <button class="btn wordbook-add ${inBook ? "added" : ""}" type="button" data-wordbook-add-section="${h(section)}" data-wordbook-add-index="${h(itemIndex)}" ${inBook ? "disabled" : ""}>
        ${inBook ? "已加入生词本" : "加入生词本"}
      </button>
    </div>
  `;
}

async function addWrongbookQuestion(questionNo) {
  await api("/wrongbook/add", {
    method: "POST",
    body: JSON.stringify({questionNo: Number(questionNo)}),
  });
  await getWrongbook(true);
  if (state.screen === "wrongbook") {
    await renderWrongbook();
  } else if (state.screen === "reading") {
    await renderReading();
  }
}

async function removeWrongbookQuestion(questionNo) {
  await api("/wrongbook/remove", {
    method: "POST",
    body: JSON.stringify({questionNo: Number(questionNo)}),
  });
  delete state.wrongbookAnswers[questionNo];
  delete state.wrongbookRevealed[questionNo];
  await getWrongbook(true);
  await renderWrongbook();
}

async function addWordbookItem(section, itemIndex) {
  await api("/wordbook/add", {
    method: "POST",
    body: JSON.stringify({section, itemIndex: Number(itemIndex)}),
  });
  await getWordbook(true);
  await renderVocab();
}

async function renderReading() {
  setLoading(screenMap.reading);
  try {
    await getWrongbook();
    screenMap.reading.innerHTML = `
      <div class="bar reading-switch">
        <button class="${state.readingMode === "learn" ? "active" : ""}" type="button" data-reading-mode="learn">看精讲</button>
        <button class="${state.readingMode === "redo" ? "active" : ""}" type="button" data-reading-mode="redo">重新做题</button>
      </div>
      ${state.readingMode === "redo" ? await renderReadingRedo() : await renderReadingLearn()}
    `;
  } catch (error) {
    showError(screenMap.reading, error);
  }
}

async function renderReadingLearn() {
  const overview = await getReadingOverview();
  const questionNumbers = overview.questionNumbers || [];
  if (!questionNumbers.includes(state.questionNo)) state.questionNo = questionNumbers[0];
  const question = await getReadingQuestion(state.questionNo);
  const tabs = questionNumbers.map((number) => `
    <button class="${state.questionNo === number ? "active" : ""}" type="button" data-question-no="${number}">${number}</button>
  `).join("");
  return `
    <div class="lecture-hero">
      ${renderLectureCallout(overview.coreSentence, "core")}
      ${renderLectureCallout(overview.strategy, "strategy")}
    </div>
    <div class="section-title">01｜逐题精讲</div>
    <div class="qtabs">${tabs}</div>
    ${renderLectureQuestion(question)}
    <div class="section-title">02｜五题陷阱总表</div>
    <div class="trap-grid">
      ${(overview.trapSummary || []).map(renderTrapSummary).join("")}
    </div>
    ${renderLectureCallout(overview.closing, "closing")}
    ${renderLectureCallout(overview.studentReminder, "reminder")}
  `;
}

function redoFeedbackFor(questionNo) {
  if (!state.redoResult) return "";
  return state.redoResult.feedback.find((item) => Number(item.questionNo) === Number(questionNo)) || "";
}

function renderRedoFeedbackRows() {
  if (!state.redoSubmitted || !state.redoResult) return "";
  const rows = state.redoResult.feedback.map((item) => {
    const ok = Boolean(item.isCorrect);
    return `
      <div class="redo-feedback-row ${ok ? "ok" : "bad"}">
        <span class="redo-feedback-q">Q${h(item.questionNo)}</span>
        <span>你的答案 ${h(item.chosen || "-")}</span>
        <span>正确答案 ${h(item.answer || "-")}</span>
        <span class="result-mark ${ok ? "ok" : "bad"}">${ok ? "正确" : "错误"}</span>
        <button class="btn mini" type="button" data-review-question="${h(item.questionNo)}">回看精讲</button>
      </div>
    `;
  }).join("");
  return `<div class="redo-feedback-table">${rows}</div>`;
}

async function renderReadingRedo() {
  const questions = await getRedoQuestions();
  const answered = questions.filter((question) => state.redoAnswers[question.questionNo]).length;
  const total = questions.length;
  const summary = state.redoSubmitted && state.redoResult
    ? `<div class="panel ${state.redoResult.score === total ? "ok" : "soft"} redo-summary">
        <div class="panel-title">得分 ${state.redoResult.score} / ${total}</div>
        <div class="small">提交后可以逐题回看精讲。</div>
        ${renderRedoFeedbackRows()}
      </div>`
    : `<div class="panel soft redo-summary">
        <div class="panel-title">已选 ${answered} / ${total}</div>
      </div>`;
  return `
    ${summary}
    <div class="redo-list">
      ${questions.map(renderRedoQuestion).join("")}
    </div>
    <div class="bar redo-actions">
      <button class="btn dark submit" type="button" data-submit-redo ${answered < total || state.redoSubmitted ? "disabled" : ""}>提交</button>
      ${state.redoSubmitted ? `<button class="btn" type="button" data-reset-redo>再做一遍</button>` : ""}
    </div>
  `;
}

async function renderWrongbook() {
  setLoading(screenMap.wrongbook);
  try {
    const book = await getWrongbook(true);
    const items = book.items || [];
    if (!items.length) {
      screenMap.wrongbook.innerHTML = `
        <div class="panel soft wrongbook-empty">
          <div class="panel-title">错题本暂时是空的</div>
          <div class="small">去阅读精讲复盘里点击“加入错题本”，这里就会出现属于当前手机号的错题。</div>
        </div>
      `;
      return;
    }
    screenMap.wrongbook.innerHTML = `
      <div class="panel soft wrongbook-head">
        <div class="panel-title">当前手机号错题：${items.length} 题</div>
        <div class="small">${h(book.article?.displayTitle || SHELL.article.displayTitle)}｜只显示当前手机号加入的错题。</div>
      </div>
      <div class="wrongbook-list">
        ${items.map(renderWrongbookItem).join("")}
      </div>
    `;
  } catch (error) {
    showError(screenMap.wrongbook, error);
  }
}

function renderWrongbookItem(item) {
  const question = item.question || {};
  const explanation = item.explanation || {};
  const questionNo = Number(item.questionNo);
  const chosen = state.wrongbookAnswers[questionNo] || "";
  const revealed = Boolean(state.wrongbookRevealed[questionNo]);
  const answer = explanation.answer || "";
  const options = (question.options || []).map((option) => {
    const isChosen = chosen === option.letter;
    const isAnswer = revealed && option.letter === answer;
    const isWrong = revealed && isChosen && option.letter !== answer;
    const resultClass = isAnswer ? "correct" : isWrong ? "wrong" : "";
    const mark = isAnswer
      ? `<span class="result-mark ok">正确答案</span>`
      : isWrong
        ? `<span class="result-mark bad">你选错了</span>`
        : "";
    return `
      <button class="option redo-option ${isChosen ? "chosen" : ""} ${resultClass}" type="button" data-wrongbook-choice-q="${questionNo}" data-wrongbook-choice-key="${h(option.letter)}" ${revealed ? "disabled" : ""}>
        <span class="redo-key">${h(option.letter)}</span>
        <span class="redo-text">${h(option.english)}</span>
        ${mark}
      </button>
    `;
  }).join("");
  return `
    <article class="panel wrongbook-item">
      <div class="question-head">
        <div>
          <div class="muted small">${h(item.displayTitle || SHELL.article.displayTitle)}</div>
          <h2>Q${h(questionNo)}</h2>
        </div>
        <button class="btn mini" type="button" data-wrongbook-remove="${questionNo}">移出错题本</button>
      </div>
      ${renderRedoLocatingSentences(question)}
      <div class="panel stem-card">
        <div class="small"><b>英文题干：</b>${h(question.stemEn)}</div>
      </div>
      <div class="options">${options}</div>
      <div class="bar wrongbook-actions">
        <button class="btn dark" type="button" data-wrongbook-reveal="${questionNo}" ${chosen || revealed ? "" : "disabled"}>
          ${revealed ? "已显示拆解" : "提交并看拆解"}
        </button>
        <button class="btn" type="button" data-wrongbook-review="${questionNo}">回看完整精讲</button>
      </div>
      ${revealed ? renderWrongbookExplanation(explanation, chosen) : ""}
    </article>
  `;
}

function renderWrongbookExplanation(explanation, chosen) {
  const answer = explanation.answer || "";
  const ok = chosen === answer;
  const wrongs = (explanation.wrongOptions || []).map((wrong) => `
    <div class="wrong-analysis">
      <div class="wrong-title">${h(wrong.letter)} 为什么错？</div>
      <div class="wrong-option">${h(wrong.option)}</div>
      <div><b>硬伤：</b>${h(wrong.injury)}</div>
      <div><b>学生为什么容易选它：</b>${h(wrong.trap)}</div>
    </div>
  `).join("");
  return `
    <div class="wrongbook-breakdown">
      <div class="panel ${ok ? "ok" : "bad"}">
        <div class="panel-title">${ok ? "这题选对了" : "这题选错了"}｜你的答案 ${h(chosen || "-")}｜正确答案 ${h(answer)}</div>
      </div>
      <div class="lecture-block chain-one">
        <div class="block-title">题干如何定位到原文</div>
        ${(explanation.chain1 || []).map((line) => `<div class="chain-line">${h(line)}</div>`).join("")}
      </div>
      <div class="lecture-block locating-block">
        <div class="block-title">定位句与中文翻译</div>
        ${(explanation.locatingSentences || []).map(renderLocatingSentence).join("")}
      </div>
      <div class="lecture-block correct-block">
        <div class="block-title">正确答案 ${h(answer)}｜定位句如何推出正确选项</div>
        <div class="compare">
          <b>原文表达</b><span>${h(explanation.correctAnalysis?.sourceExpression)}</span>
          <b>选项表达</b><span>${h(explanation.correctAnalysis?.optionExpression)}</span>
        </div>
        <div class="chain-two-title">${h(explanation.correctAnalysis?.chain2Title)}</div>
        ${(explanation.correctAnalysis?.chain2 || []).map((line) => `<div class="chain-line">${h(line)}</div>`).join("")}
        <div class="conclusion">${h(explanation.correctAnalysis?.conclusion)}</div>
      </div>
      <div class="lecture-block wrong-block">
        <div class="block-title">错误选项为什么错</div>
        ${wrongs}
      </div>
      <div class="micro-grid">
        ${renderLectureCallout(explanation.trapBox, "trap")}
        ${renderLectureCallout(explanation.saveBox, "save")}
      </div>
    </div>
  `;
}


function renderRedoLocatingSentences(question) {
  const lines = (question.locatingSentences || [])
    .map((item) => item.english || item.text || "")
    .filter(Boolean);
  if (!lines.length) return "";
  return `
    <div class="redo-locating">
      <div class="redo-locating-label">定位句</div>
      ${lines.map((line) => `<p>${h(line)}</p>`).join("")}
    </div>
  `;
}

function renderRedoQuestion(question) {
  const chosen = state.redoAnswers[question.questionNo] || "";
  const submitted = state.redoSubmitted;
  const feedback = redoFeedbackFor(question.questionNo);
  const correct = feedback?.answer || "";
  const options = question.options.map((option) => {
    const isChosen = chosen === option.letter;
    const isAnswer = submitted && option.letter === correct;
    const chosenCorrect = submitted && isChosen && feedback?.isCorrect;
    const chosenWrong = submitted && isChosen && feedback && !feedback.isCorrect;
    const resultClass = chosenCorrect || (isAnswer && !isChosen) ? "correct" : chosenWrong ? "wrong" : "";
    const mark = chosenCorrect
      ? `<span class="result-mark ok">你选对了</span>`
      : chosenWrong
        ? `<span class="result-mark bad">你选错了</span>`
        : isAnswer
          ? `<span class="result-mark ok">正确答案</span>`
          : "";
    return `
      <button class="option redo-option ${isChosen ? "chosen" : ""} ${resultClass}" type="button" data-redo-q="${question.questionNo}" data-redo-key="${h(option.letter)}" ${submitted ? "disabled" : ""}>
        <span class="redo-key">${h(option.letter)}</span>
        <span class="redo-text">${h(option.english)}</span>
        ${mark}
      </button>
    `;
  }).join("");
  const reviewButton = submitted
    ? `<button class="btn redo-review" type="button" data-review-question="${question.questionNo}">回看精讲</button>`
    : "";
  return `
    <div class="panel redo-q">
      <div class="question-head">
        <div>
          <div class="muted small">${h(SHELL.article.displayTitle)}</div>
          <h2>Q${h(question.questionNo)}</h2>
        </div>
        <div class="question-actions">
          ${submitted ? `<div class="answer-pill">答案 ${h(correct)}</div>` : ""}
          ${renderWrongbookButton(question.questionNo)}
        </div>
      </div>
      ${renderRedoLocatingSentences(question)}
      <div class="panel stem-card">
        <div class="small"><b>英文题干：</b>${h(question.stemEn)}</div>
      </div>
      <div class="options">${options}</div>
      ${reviewButton}
    </div>
  `;
}

function renderLectureCallout(item, tone) {
  if (!item) return "";
  return `
    <div class="lecture-callout ${tone}">
      <b>${h(item.title)}</b>
      <span>${h(item.body)}</span>
    </div>
  `;
}

function renderAnswerOverview(row) {
  return `
    <div class="answer-card">
      <div class="answer-no">Q${h(row.questionNo)}</div>
      <div class="answer-letter">${h(row.answer)}</div>
      <div class="answer-transform">${h(row.coreTransform)}</div>
      <div class="answer-point">${h(row.corePoint)}</div>
    </div>
  `;
}

function renderTrapSummary(row) {
  return `
    <div class="trap-card">
      <div class="trap-head"><b>Q${h(row.questionNo)}</b><span>${h(row.answer)}</span></div>
      <div class="small"><b>核心陷阱：</b>${h(row.trap)}</div>
      <div class="small"><b>保命提醒：</b>${h(row.reminder)}</div>
    </div>
  `;
}

function renderLocatingSentence(item) {
  const english = item.english || item.text || "";
  const chinese = item.chinese || "";
  const sentenceNo = item.sourceSentenceNo ? `句${h(item.sourceSentenceNo)}` : "定位句";
  return `
    <div class="loc-line loc-pair">
      <div class="loc-label">${sentenceNo}｜英文定位句</div>
      <div class="loc-en">${h(english)}</div>
      ${chinese ? `
        <div class="loc-label loc-label-cn">中文翻译</div>
        <div class="loc-cn">${h(chinese)}</div>
      ` : ""}
    </div>
  `;
}

function renderLectureQuestion(question) {
  const options = (question.options || []).map((option) => `
    <div class="option-row ${option.letter === question.answer ? "right" : ""}">
      <b>[${h(option.letter)}]</b>
      <span>${h(option.english)}</span>
      <em>${h(option.chinese)}</em>
    </div>
  `).join("");
  const wrongs = (question.wrongOptions || []).map((wrong) => `
    <div class="wrong-analysis">
      <div class="wrong-title">${h(wrong.letter)} 为什么错？</div>
      <div class="wrong-option">${h(wrong.option)}</div>
      <div><b>硬伤：</b>${h(wrong.injury)}</div>
      <div><b>学生为什么容易选它：</b>${h(wrong.trap)}</div>
    </div>
  `).join("");
  return `
    <article class="lecture-question">
      <div class="question-head">
        <div>
          <div class="muted small">${h(SHELL.article.displayTitle)}</div>
          <h2>${h(question.questionNo)}题｜题干与选项翻译</h2>
        </div>
        <div class="question-actions">
          <div class="answer-pill">正确答案 ${h(question.answer)}</div>
          ${renderWrongbookButton(question.questionNo)}
        </div>
      </div>
      <div class="panel stem-card">
        <div class="small"><b>英文题干：</b>${h(question.stemEn)}</div>
        <div class="small"><b>中文题干：</b>${h(question.stemCn)}</div>
      </div>
      <div class="option-table">${options}</div>
      <div class="lecture-block chain-one">
        <div class="block-title">同义替换链 1｜题干 → 定位句</div>
        ${(question.chain1 || []).map((line) => `<div class="chain-line">${h(line)}</div>`).join("")}
      </div>
      <div class="lecture-block locating-block">
        <div class="block-title">定位句与中文翻译</div>
        ${(question.locatingSentences || []).map(renderLocatingSentence).join("")}
      </div>
      <div class="lecture-block correct-block">
        <div class="block-title">正确答案 ${h(question.answer)}｜定位句如何推出正确选项</div>
        <div class="compare">
          <b>原文表达</b><span>${h(question.correctAnalysis?.sourceExpression)}</span>
          <b>选项表达</b><span>${h(question.correctAnalysis?.optionExpression)}</span>
        </div>
        <div class="chain-two-title">${h(question.correctAnalysis?.chain2Title)}</div>
        ${(question.correctAnalysis?.chain2 || []).map((line) => `<div class="chain-line">${h(line)}</div>`).join("")}
        <div class="conclusion">${h(question.correctAnalysis?.conclusion)}</div>
      </div>
      <div class="lecture-block wrong-block">
        <div class="block-title">三个错误选项：硬伤 + 心理陷阱</div>
        ${wrongs}
      </div>
      <div class="micro-grid">
        ${renderLectureCallout(question.trapBox, "trap")}
        ${renderLectureCallout(question.saveBox, "save")}
      </div>
    </article>
  `;
}

function renderArticleAudio(audio) {
  if (!audio || !audio.audioSrc) return "";
  const meta = [
    audio.sentenceCount ? `${audio.sentenceCount} 句连读` : "",
    audio.pauseSeconds ? `句间停顿 ${audio.pauseSeconds} 秒` : "",
  ].filter(Boolean).join("｜");
  return `
    <div class="article-audio-card">
      <div class="article-audio-head">
        <button class="btn dark article-audio-button" type="button" data-play-article-audio>
          ${h(audio.label || "英语纯享版读音")}
        </button>
        ${meta ? `<span class="small muted">${h(meta)}</span>` : ""}
      </div>
      <audio id="articleAudioPlayer" controls controlsList="nodownload" preload="metadata" oncontextmenu="return false" src="${h(audio.audioSrc)}"></audio>
    </div>
  `;
}

async function getTranslationFramework() {
  if (!cache.translationFramework) {
    cache.translationFramework = await api("/translation/framework");
  }
  return cache.translationFramework;
}

async function getTranslationParagraph(paragraphNo) {
  if (!cache.translationParagraphs.has(paragraphNo)) {
    cache.translationParagraphs.set(paragraphNo, await api(`/translation/paragraph?paragraphNo=${paragraphNo}`));
  }
  return cache.translationParagraphs.get(paragraphNo);
}

function renderTranslationParagraphCard(paragraph) {
  return `
    <div class="panel">
      <div class="panel-title">第${paragraph.paragraphNo}段｜${h(paragraph.theme)}</div>
      <div class="para-en">${h(paragraph.english)}</div>
      <div class="para-cn">${h(paragraph.chinese)}</div>
    </div>
  `;
}

function setActiveTranslationTab(paragraphNo) {
  screenMap.translation.querySelectorAll("[data-translation-no]").forEach((button) => {
    button.classList.toggle("active", Number(button.dataset.translationNo) === paragraphNo);
  });
}

async function renderTranslationParagraph(paragraphNo) {
  const total = Number(SHELL.counts?.translationParagraphs || 0);
  state.translationParagraphNo = Math.max(1, Math.min(total, paragraphNo));
  const requestId = ++translationParagraphRequestId;
  const paragraphPanel = screenMap.translation.querySelector("[data-translation-paragraph-panel]");

  if (!paragraphPanel) {
    await renderTranslation();
    return;
  }

  setActiveTranslationTab(state.translationParagraphNo);
  setLoading(paragraphPanel, "正在读取段落...");
  try {
    const paragraph = await getTranslationParagraph(state.translationParagraphNo);
    if (requestId !== translationParagraphRequestId) return;
    paragraphPanel.innerHTML = renderTranslationParagraphCard(paragraph);
  } catch (error) {
    if (requestId !== translationParagraphRequestId) return;
    showError(paragraphPanel, error);
  }
}

async function renderTranslation() {
  const requestId = ++translationParagraphRequestId;
  setLoading(screenMap.translation);
  try {
    const framework = await getTranslationFramework();
    const total = Number(SHELL.counts?.translationParagraphs || 0);
    state.translationParagraphNo = Math.max(1, Math.min(total, state.translationParagraphNo));
    const paragraph = await getTranslationParagraph(state.translationParagraphNo);
    if (requestId !== translationParagraphRequestId) return;
    const buttons = Array.from({length: total}, (_, index) => index + 1).map((number) => `
      <button class="${state.translationParagraphNo === number ? "active" : ""}" type="button" data-translation-no="${number}">P${number}</button>
    `).join("");
    const outline = (framework.paragraphs || []).map((item) => `
      <div class="framework">
        <div class="num">P${item.paragraphNo}</div>
        <div class="small"><b>${h(item.role)}</b><br>${h(item.summary)}</div>
      </div>
    `).join("");
    screenMap.translation.innerHTML = `
      <div class="panel">
        <div class="panel-title">一句话主旨</div>
        <div class="small">${h(framework.oneSentenceSummary)}</div>
      </div>
      ${renderArticleAudio(framework.articleAudio)}
      <div class="section-title">文章框架</div>
      ${outline}
      <div class="section-title">段落英汉对照</div>
      <div class="tabs">${buttons}</div>
      <div data-translation-paragraph-panel>${renderTranslationParagraphCard(paragraph)}</div>
    `;
  } catch (error) {
    if (requestId !== translationParagraphRequestId) return;
    showError(screenMap.translation, error);
  }
}


function renderClassNotes() {
  screenMap.classNotes.innerHTML = `
    <div class="class-note-shell">
      <div class="class-note-scroll-long">
        <figure class="class-note-page class-note-long-page">
          <img src="${h(CLASS_NOTE_LONG_IMAGE)}" alt="英语一 2018 Text4 课堂笔记长图" loading="lazy" />
        </figure>
      </div>
    </div>
  `;
}

async function submitRedo() {
  if (state.redoSubmitted) return;
  const questions = await getRedoQuestions();
  const answered = questions.filter((question) => state.redoAnswers[question.questionNo]).length;
  if (answered < questions.length) return;
  state.redoResult = await api("/reading/submit", {
    method: "POST",
    body: JSON.stringify({answers: state.redoAnswers}),
  });
  state.redoSubmitted = true;
  await renderReading();
}

function resetRedo() {
  state.redoAnswers = {};
  state.redoSubmitted = false;
  state.redoResult = null;
  void renderReading();
}

function bindEvents() {
  document.body.addEventListener("click", (event) => {
    const target = event.target.closest("button");
    if (!target) return;

    if (target.dataset.go) {
      go(target.dataset.go);
      return;
    }
    if (target.id === "backBtn") {
      go("home");
      return;
    }

    if (target.dataset.audioSrc) {
      playPronunciation(target.dataset.audioSrc);
      return;
    }

    if (target.dataset.playArticleAudio !== undefined) {
      const player = document.getElementById("articleAudioPlayer");
      if (player) {
        if (player.paused) player.play();
        else player.pause();
      }
      return;
    }
    if (target.dataset.vocabMode) {
      const nextMode = target.dataset.vocabMode;
      if (nextMode === "challenge" && state.vocabMode !== "challenge") {
        startVocabChallengeRound(Number(SHELL.counts?.vocabulary?.mixedChallengeItems || 0));
      }
      state.vocabMode = nextMode;
      state.vocabChoice = null;
      void renderVocab();
      return;
    }
    if (target.dataset.vocabTab) {
      state.vocabTab = target.dataset.vocabTab;
      state.vocabIndex = 0;
      void renderVocab();
      return;
    }
    if (target.dataset.vocabNav) {
      const total = vocabCount(state.vocabTab);
      const direction = Number(target.dataset.vocabNav);
      state.vocabIndex = Math.max(0, Math.min(total - 1, state.vocabIndex + direction));
      void renderVocab();
      return;
    }
    if (target.dataset.vocabChoice) {
      state.vocabChoice = Number(target.dataset.vocabChoice);
      void renderVocab();
      return;
    }
    if (target.dataset.mixNav) {
      const total = Number(SHELL.counts?.vocabulary?.mixedChallengeItems || 0);
      const direction = Number(target.dataset.mixNav);
      state.mixIndex = Math.max(0, Math.min(total - 1, state.mixIndex + direction));
      state.vocabChoice = null;
      void renderVocab();
      return;
    }
    if (target.dataset.sentenceNo) {
      state.sentenceNo = Number(target.dataset.sentenceNo);
      void renderSentence();
      return;
    }
    if (target.dataset.readingMode) {
      state.readingMode = target.dataset.readingMode;
      void renderReading();
      return;
    }
    if (target.dataset.questionNo) {
      state.questionNo = Number(target.dataset.questionNo);
      void renderReading();
      return;
    }
    if (target.dataset.redoQ) {
      if (state.redoSubmitted) return;
      state.redoAnswers[target.dataset.redoQ] = target.dataset.redoKey;
      state.redoSubmitted = false;
      state.redoResult = null;
      void renderReading();
      return;
    }
    if (target.dataset.submitRedo !== undefined) {
      void submitRedo();
      return;
    }
    if (target.dataset.resetRedo !== undefined) {
      resetRedo();
      return;
    }
    if (target.dataset.reviewQuestion) {
      state.readingMode = "learn";
      state.questionNo = Number(target.dataset.reviewQuestion);
      void renderReading();
      return;
    }
    if (target.dataset.wrongbookAdd) {
      void addWrongbookQuestion(target.dataset.wrongbookAdd);
      return;
    }
    if (target.dataset.wordbookAddSection) {
      void addWordbookItem(target.dataset.wordbookAddSection, target.dataset.wordbookAddIndex);
      return;
    }
    if (target.dataset.wrongbookChoiceQ) {
      state.wrongbookAnswers[target.dataset.wrongbookChoiceQ] = target.dataset.wrongbookChoiceKey;
      state.wrongbookRevealed[target.dataset.wrongbookChoiceQ] = false;
      void renderWrongbook();
      return;
    }
    if (target.dataset.wrongbookReveal) {
      state.wrongbookRevealed[target.dataset.wrongbookReveal] = true;
      void renderWrongbook();
      return;
    }
    if (target.dataset.wrongbookRemove) {
      void removeWrongbookQuestion(target.dataset.wrongbookRemove);
      return;
    }
    if (target.dataset.wrongbookReview) {
      state.screen = "reading";
      state.readingMode = "learn";
      state.questionNo = Number(target.dataset.wrongbookReview);
      document.querySelectorAll(".screen").forEach((item) => item.classList.remove("active"));
      screenMap.reading.classList.add("active");
      document.getElementById("title").textContent = titleMap.reading[0];
      document.getElementById("note").textContent = titleMap.reading[1];
      document.getElementById("backBtn").style.display = "inline-flex";
      void renderReading();
      window.scrollTo(0, 0);
      return;
    }
    if (target.dataset.translationNo) {
      void renderTranslationParagraph(Number(target.dataset.translationNo));
    }
  });
}

async function boot() {
  screenMap.home = document.getElementById("home");
  screenMap.vocab = document.getElementById("vocab");
  screenMap.sentence = document.getElementById("sentence");
  screenMap.reading = document.getElementById("reading");
  screenMap.wrongbook = document.getElementById("wrongbook");
  screenMap.translation = document.getElementById("translation");
  screenMap.classNotes = document.getElementById("classNotes");
  bindEvents();
  try {
    if (!articleIdFromPath()) throw new Error("无法识别当前文章路径。");
    setLoading(screenMap.home, "正在校验登录并读取文章入口...");
    SHELL = await api("/shell");
    warmInteractiveAudioSources(SHELL);
    const article = SHELL.article;
    document.title = `${article.displayTitle} 阅读复盘`;
    document.getElementById("crumb").textContent = `考研阅读复盘 / ${article.examType} / ${article.year} / Text${article.textNo}`;
    titleMap.home = [article.displayTitle, "选择一个模块开始复盘。"];
    document.getElementById("title").textContent = article.displayTitle;
    renderHome();
  } catch (error) {
    showError(screenMap.home, error);
  }
}

boot();
