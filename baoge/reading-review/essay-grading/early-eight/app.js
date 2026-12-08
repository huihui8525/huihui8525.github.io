const state = {
  practice: null,
  category: null,
  practices: [],
  files: [],
  submissionId: null,
  pollTimer: null,
  smallDrafts: new Map(),
};

function isSmallPrediction(id) { return /^(?:prediction_20261029_0[4-6]|prediction_20261112_(?:10|11|12))$/.test(id || ""); }
function isLargePrediction(id) { return /^(?:prediction_20261102_0[7-9]|prediction_20261119_(?:13|14|15)|prediction_20261127_(?:16|17|18))$/.test(id || ""); }
function keepsPredictionDraft(id) { return isSmallPrediction(id) || isLargePrediction(id); }
function stashSmallDraft() {
  if (keepsPredictionDraft(state.practice?.id)) {
    if (!state.submissionId) state.smallDrafts.set(state.practice.id, state.files);
    else { state.files.forEach(item => URL.revokeObjectURL(item.url)); state.smallDrafts.delete(state.practice.id); }
    state.files = [];
  }
}
function renderPrompt(practice) {
  const material=practice.prompt_material;
  if (isLargePrediction(practice.id) && material?.excerpt) {
    return material.lines.map(t=>`<p class="prompt-line">${escapeHtml(t)}</p>`).join("")+`<section class="large789-excerpt"><h3>阅读材料</h3><p>${escapeHtml(material.excerpt)}</p></section><p class="large789-guidance">${escapeHtml(material.practice_note)}</p><details class="large789-translation"><summary>题干与材料译文</summary>${material.translations.map(t=>`<p>${escapeHtml(t)}</p>`).join("")}</details>`;
  }
  const p=practice.prompt_email;
  if (!isSmallPrediction(practice.id) || !p) return practice.prompt.map(line => `<p class="prompt-line">${escapeHtml(line)}</p>`).join("");
  return `<p class="prompt-line">${escapeHtml(p.directions)}</p><div class="small456-prompt-email"><p>${escapeHtml(p.salutation)}</p><p>${escapeHtml(p.letter)}</p><p class="small456-signoff">${p.signoff.map(escapeHtml).join('<br>')}</p></div>${p.requirements.map(line=>`<p class="prompt-line">${escapeHtml(line)}</p>`).join('')}`;
}
const el = (id) => document.getElementById(id);
const homeView = el("homeView");
const practiceView = el("practiceView");
const backButton = el("backButton");
const practiceList = el("practiceList");
const imageInput = el("imageInput");
const chooseButton = el("chooseButton");
const submitButton = el("submitButton");
const previewList = el("previewList");
const uploadMessage = el("uploadMessage");
const modelSection = el("modelSection");
const modelLink = el("modelLink");
const statusBadge = el("statusBadge");
const resultContent = el("resultContent");
const API_PREFIX = "/baoge/reading-review/essay-grading/early-eight";
const MODEL_PAGES = Object.freeze({
  early_01: "/baoge/reading-review/writing-templates/homework/combined/models/1/",
  early_02: "/baoge/reading-review/writing-templates/homework/combined/models/2/",
  early_03: "/baoge/reading-review/writing-templates/homework/combined/models/3/",
  early_04: "/baoge/reading-review/writing-templates/homework/combined/models/4/",
  early_05: "/baoge/reading-review/writing-templates/homework/combined/models/5/",
  early_06: "/baoge/reading-review/writing-templates/homework/combined/models/6/",
  early_07: "/baoge/reading-review/writing-templates/homework/combined/models/7/",
  early_08: "/baoge/reading-review/writing-templates/homework/combined/models/8/",
  early_09: "/baoge/reading-review/writing-templates/homework/combined/models/9/",
  early_10: "/baoge/reading-review/writing-templates/homework/combined/models/10/",
});
const RELEASED_MODEL_PAGES = new Set(["early_01", "early_02", "early_03", "early_04", "early_05", "early_06", "early_07", "early_08", "early_09", "early_10"]);
const ACCEPTED_IMAGE_TYPES = new Set([
  "image/jpeg", "image/jpg", "image/png", "image/webp",
  "image/heic", "image/heif", "image/avif", "image/mpo",
]);
const ACCEPTED_IMAGE_EXTENSIONS = new Set([
  "jpg", "jpeg", "png", "webp", "heic", "heif", "avif", "mpo",
]);
const BROWSER_PREVIEW_EXTENSIONS = new Set(["jpg", "jpeg", "png", "webp", "avif"]);

async function api(url, options = {}) {
  const headers = new Headers(options.headers || {});
  const response = await fetch(`${API_PREFIX}${url}`, { credentials: "same-origin", ...options, headers });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(body.detail || "请求失败，请稍后重试"); error.status = response.status; throw error; }
  return body;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function categoryTitle(category) {
  return category === "prediction" ? "预测练习" : "真题练习";
}

function setRoute(hash) {
  const url = `${window.location.pathname}${window.location.search}${hash}`;
  if (window.location.href !== new URL(url, window.location.href).href) window.history.pushState(null, "", url);
}

function showCategory(category, navigate = true) {
  stopPolling();
  resetSubmission();
  state.practice = null;
  state.category = category;
  practiceView.hidden = true;
  el("wrongbookView").hidden = true;
  homeView.hidden = false;
  el("categoryList").hidden = Boolean(category);
  practiceList.hidden = !category;
  el("bookEntry").hidden = Boolean(category);
  homeView.querySelector(".home-back-link").hidden = Boolean(category);
  homeView.querySelector(".upload-notice").hidden = Boolean(category);
  el("homeTitle").textContent = category ? categoryTitle(category) : "作文批改";
  backButton.hidden = !category;
  backButton.setAttribute("aria-label", "返回作文批改");
  renderPracticeList();
  if (navigate) setRoute(category ? `#category=${category}` : "");
  window.scrollTo({ top: 0, behavior: "instant" });
}

function renderPracticeList() {
  practiceList.innerHTML = state.practices.filter(item => (item.category || "past") === state.category).map((item) => `
    <button class="practice-item" type="button" data-id="${escapeHtml(item.id)}">
      <span>${escapeHtml(item.label)}</span>
      ${item.submitted ? '<span class="practice-state">已提交</span>' : '<span class="arrow" aria-hidden="true">›</span>'}
    </button>
  `).join("");
}

async function restoreRoute() {
  const query = new URLSearchParams(window.location.hash.slice(1));
  const id = query.get("practice");
  if (id && state.practices.some(item => item.id === id)) return openPractice(id, false);
  const requestedCategory = query.get("category");
  const category = requestedCategory === "prediction" && !state.practices.some(p => p.category === "prediction") ? null : requestedCategory;
  showCategory(["past", "prediction"].includes(category) ? category : null, false);
}

async function initialize() {
  await api("/api/session");
  state.practices = await api("/api/practices");
  const predictionButton = document.querySelector('[data-category="prediction"]');
  if (predictionButton) predictionButton.hidden = !state.practices.some(p => p.category === "prediction");
  try {
    if (window.WrongbookUI) {
      window.WrongbookUI.init({ api, escapeHtml });
      window.WrongbookUI.refreshSummary().catch(() => {});
    }
  } catch (_) { /* Optional wrongbook must not block grading. */ }
  practiceList.addEventListener("click", event => {
    const button = event.target.closest("[data-id]");
    if (button) openPractice(button.dataset.id).catch(error => showMessage(error.message, true));
  });
  el("categoryList").addEventListener("click", event => {
    const button = event.target.closest("[data-category]");
    if (button && !button.hidden) showCategory(button.dataset.category);
  });
  el("pendingModelButton").addEventListener("click", () => {
    el("modelMessage").hidden = false;
    el("modelMessage").textContent = "本题范文待更新，稍后开放。";
  });
  el("promptAssets").addEventListener("click", event => {
    const button = event.target.closest("[data-image]");
    if (!button) return;
    const title = state.practice.question_title || state.practice.label;
    el("largeQuestionImage").src = button.dataset.image;
    el("largeQuestionImage").alt = title;
    el("imageDialogTitle").textContent = title;
    el("imageDialog").showModal();
  });
  el("closeImageButton").addEventListener("click", () => el("imageDialog").close());
  el("imageDialog").addEventListener("click", event => { if (event.target === el("imageDialog")) el("imageDialog").close(); });
  window.addEventListener("hashchange", () => restoreRoute().catch(error => showMessage(error.message, true)));
  window.addEventListener("wrongbook-open", () => {
    stopPolling();
    backButton.setAttribute("aria-label", "返回作文批改");

  });
  window.addEventListener("wrongbook-close", () => showCategory(null));
  await restoreRoute();
}

function markPracticeSubmitted(practiceId, status, submitted = true) {
  const practice = state.practices.find((item) => item.id === practiceId);
  if (!practice) return;
  practice.submitted = submitted;
  practice.submission_status = status;
  renderPracticeList();
}

async function openPractice(id, navigate = true) {
  stopPolling();
  resetSubmission();
  const encodedId = encodeURIComponent(id);
  const [practice, existing] = await Promise.all([
    api(`/api/practices/${encodedId}`),
    api(`/api/practices/${encodedId}/submission`),
  ]);
  state.practice = practice;
  document.body.classList.toggle("small456-practice", isSmallPrediction(id));
  document.body.classList.toggle("large789-practice", isLargePrediction(id));
  state.category = practice.category || "past";
  el("wrongbookView").hidden = true;
  el("practiceTitle").textContent = state.practice.label;
  el("wordRequirement").textContent = state.practice.word_requirement;
  el("maxScore").textContent = practice.dual_scores ? "英语一 20分 / 英语二 15分" : (state.practice.max_score == null ? "" : `${state.practice.max_score}分`);
  el("scoreMeta").hidden = state.practice.max_score == null;
  const questionTitle = el("questionTitle");
  questionTitle.textContent = practice.question_title || "";
  questionTitle.hidden = !practice.question_title;
  el("promptText").innerHTML = renderPrompt(practice);
  el("promptAssets").innerHTML = state.practice.prompt_assets
    .map((src) => `<button class="question-image-button" type="button" data-image="${escapeHtml(src)}" aria-label="放大查看${escapeHtml(practice.question_title || practice.label)}题图"><img src="${escapeHtml(src)}" alt="${escapeHtml(practice.question_title || practice.label)}"><span>点击放大查看题图</span></button>`).join("");
  const pending = practice.model_status === "pending";
  const predictionModel = practice.category === "prediction" && practice.model_status === "available" && practice.model_url;
  modelSection.hidden = !pending && !predictionModel && (!RELEASED_MODEL_PAGES.has(id) || !Object.hasOwn(MODEL_PAGES, id));
  modelLink.hidden = pending;
  modelLink.target = keepsPredictionDraft(id) ? "_blank" : "_self";
  modelLink.rel = keepsPredictionDraft(id) ? "noopener" : "";
  el("pendingModelButton").hidden = !pending;
  el("modelMessage").hidden = true;
  if (!modelSection.hidden && !pending) {
    modelLink.href = predictionModel ? `${practice.model_url}?from=grading` : MODEL_PAGES[id];
    modelLink.textContent = keepsPredictionDraft(id) ? "查看范文 · 基础版 / 高级版 ›" : (predictionModel ? "查看范文 · 基础版 / 高阶版 ›" : "本次作文/范文讲解 ›");
  }
  uploadMessage.textContent = "可选择照片预览";
  resultContent.textContent = "提交后将在这里显示批改结果。";
  homeView.hidden = true;
  practiceView.hidden = false;
  backButton.hidden = false;
  if (navigate) setRoute(`#practice=${encodeURIComponent(id)}`);
  backButton.setAttribute("aria-label", `返回${categoryTitle(state.category)}`);
  if (keepsPredictionDraft(id)) { state.files=state.smallDrafts.get(id)||[]; renderPreviews(); }
  if (existing) restoreSubmission(existing);
  window.scrollTo({ top: 0, behavior: "instant" });
}

function goHome() {
  if (state.practice) showCategory(state.category || "past");
  else showCategory(null);
}

// The notice must never block grading, including old HTML during rollout.
function setGradingNotice(visible = false) {
  try {
    const notice = el("gradingNotice");
    if (notice) notice.hidden = !visible;
  } catch (_) { /* Optional presentation only; keep the report working. */ }
}

function resetSubmission() {
  stashSmallDraft();
  try { window.EssayFailureHelp?.reset(); } catch (_) {}
  setGradingNotice(false);
  state.files.forEach((item) => URL.revokeObjectURL(item.url));
  state.files = [];
  state.submissionId = null;
  imageInput.value = "";
  uploadMessage.textContent = "";
  uploadMessage.className = "message";
  previewList.innerHTML = "";
  chooseButton.disabled = false;
  submitButton.disabled = state.files.length === 0 || Boolean(state.submissionId);
  setStatus("尚未提交", "");
  resultContent.className = "empty-result";
  resultContent.textContent = "提交作文后，批改结果将在这里显示。";
  window.WrongbookUI?.updateResult(null);
}

function addFiles(fileList) {
  const incoming = Array.from(fileList);
  if (state.files.length + incoming.length > 2) {
    showMessage("每篇作文最多上传2张照片", true);
    return;
  }
  for (const file of incoming) {
    const extension = file.name.includes(".") ? file.name.split(".").pop().toLowerCase() : "";
    if (!ACCEPTED_IMAGE_TYPES.has(file.type.toLowerCase()) && !ACCEPTED_IMAGE_EXTENSIONS.has(extension)) {
      showMessage("请选择JPG、PNG、WebP、HEIC、HEIF、AVIF或MPO图片", true);
      continue;
    }
    state.files.push({
      file,
      url: URL.createObjectURL(file),
      rotation: 0,
      previewable: BROWSER_PREVIEW_EXTENSIONS.has(extension),
      formatLabel: (extension || "IMG").toUpperCase(),
    });
  }
  renderPreviews();
}

function renderPreviews() {
  previewList.innerHTML = state.files.map((item, index) => `
    <div class="preview-item">
      <div class="preview-frame">${item.previewable
        ? `<img src="${item.url}" alt="第${index + 1}张作文照片" style="--rotation:${item.rotation}deg">`
        : `<span class="preview-format" aria-label="已选择${escapeHtml(item.formatLabel)}图片">${escapeHtml(item.formatLabel)}</span>`}
      </div>
      <div><div class="preview-name">${escapeHtml(item.file.name)}</div><div class="preview-order">第${index + 1}页</div></div>
      <div class="preview-tools">
        <button class="tool-button" type="button" data-action="rotate" data-index="${index}">旋转</button>
        <button class="tool-button" type="button" data-action="up" data-index="${index}" ${index === 0 ? "disabled" : ""}>上移</button>
        <button class="tool-button" type="button" data-action="down" data-index="${index}" ${index === state.files.length - 1 ? "disabled" : ""}>下移</button>
        <button class="tool-button remove" type="button" data-action="remove" data-index="${index}">删除</button>
      </div>
    </div>
  `).join("");
  submitButton.disabled = state.files.length === 0 || Boolean(state.submissionId);
  if (state.files.length) showMessage(`已选择${state.files.length}张照片`, false);
}

previewList.addEventListener("click", (event) => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const index = Number(button.dataset.index);
  const action = button.dataset.action;
  if (action === "rotate") state.files[index].rotation = (state.files[index].rotation + 90) % 360;
  if (action === "remove") {
    URL.revokeObjectURL(state.files[index].url);
    state.files.splice(index, 1);
  }
  if (action === "up" && index > 0) [state.files[index - 1], state.files[index]] = [state.files[index], state.files[index - 1]];
  if (action === "down" && index < state.files.length - 1) [state.files[index + 1], state.files[index]] = [state.files[index], state.files[index + 1]];
  renderPreviews();
});

function showMessage(message, error) {
  uploadMessage.textContent = message;
  uploadMessage.className = error ? "message error" : "message";
  try {
    if (error) window.EssayFailureHelp?.onError(message);
    else if (message.startsWith("已选择")) window.EssayFailureHelp?.onSelected();
  } catch (_) {}
}

function createIdempotencyKey() {
  if (window.crypto && typeof window.crypto.randomUUID === "function") {
    return window.crypto.randomUUID();
  }
  if (window.crypto && typeof window.crypto.getRandomValues === "function") {
    const words = window.crypto.getRandomValues(new Uint32Array(4));
    const randomPart = Array.from(words, (word) =>
      word.toString(16).padStart(8, "0")
    ).join("");
    return `essay-${Date.now().toString(36)}-${randomPart}`;
  }
  return `essay-${Date.now().toString(36)}-${Math.random().toString(16).slice(2)}`;
}

function uploadEssay(form) {
  return new Promise((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", `${API_PREFIX}/api/submissions?task_id=${encodeURIComponent(state.practice.id)}`);
    request.withCredentials = true;
    request.timeout = 180000;
    request.responseType = "json";
    request.setRequestHeader("X-Requested-With", "essay-test");
    request.upload.onprogress = (event) => {
      if (!event.lengthComputable) {
        showMessage("正在上传作文……", false);
        return;
      }
      const percent = Math.min(99, Math.round((event.loaded / event.total) * 100));
      showMessage(`正在上传作文 ${percent}%`, false);
    };
    request.upload.onload = () => showMessage("正在确认上传……", false);
    request.onload = () => {
      const body = request.response || {};
      if (request.status >= 200 && request.status < 300) {
        resolve(body);
        return;
      }
      reject(new Error(body.detail || "上传失败，请稍后重试"));
    };
    request.onerror = () => reject(new Error("上传失败，请检查网络后重试"));
    request.ontimeout = () => reject(new Error("上传超时，请检查网络后重试"));
    request.send(form);
  });
}

function restoreSubmission(submission) {
  state.submissionId = submission.can_resubmit ? null : submission.submission_id;
  chooseButton.disabled = !submission.can_resubmit;
  submitButton.disabled = state.files.length === 0 || Boolean(state.submissionId);
  showMessage("上传成功", false);
  markPracticeSubmitted(submission.practice_id, submission.status, !submission.can_resubmit);
  renderStatus(submission);
  if (!submission.terminal) startPolling();
}

async function submitEssay() {

  if (!state.practice || !state.files.length || state.submissionId) return;
  submitButton.disabled = true;
  chooseButton.disabled = true;
  showMessage("正在上传作文……", false);
  try {
    const form = new FormData();
    form.append("practice_id", state.practice.id);
    form.append("idempotency_key", createIdempotencyKey());
    form.append("rotations_json", JSON.stringify(state.files.map((item) => item.rotation)));
    state.files.forEach((item) => form.append("images", item.file, item.file.name));
    const submission = await uploadEssay(form);
    restoreSubmission(submission);
  } catch (error) {
    try {
      const existing = await api(`/api/practices/${encodeURIComponent(state.practice.id)}/submission`);
      // A prior failed record is not proof that this upload succeeded.
      if (existing && !existing.can_resubmit) {
        restoreSubmission(existing);
        return;
      }
    } catch (_recoveryError) {
      // The original upload error is more useful to the student.
    }
    showMessage(error.message, true);
    submitButton.disabled = state.files.length === 0;
    chooseButton.disabled = false;
  }
}

function setStatus(label, kind) {
  statusBadge.textContent = label;
  statusBadge.className = `status-badge ${kind}`.trim();
}

function renderStatus(submission) {
  setGradingNotice(false);
  const queued = submission.status === "queued";
  const processing = ["recognizing", "grading", "validating", "retrying"].includes(submission.status);
  const active = queued || processing;
  const failed = submission.status === "failed";
  const statusLabel = queued ? "上传成功" : processing ? "正在批改" : submission.progress_message;
  setStatus(statusLabel, failed ? "failed" : active ? "active" : "");
  if (submission.result) renderResult(submission.result, submission.images || []);
  else if (failed) {
    resultContent.className = "empty-result";
    resultContent.textContent = submission.error || "批改失败，请重新提交";
  } else if (active) {
    resultContent.className = "empty-result";
    resultContent.textContent = "作文已提交，批改完成后结果将在这里显示。";
  } else {
    resultContent.className = "empty-result";
    resultContent.textContent = submission.progress_message;
  }
  window.WrongbookUI?.updateResult(submission);
  if (submission.terminal) {
    stopPolling();
  }
  if (submission.can_resubmit) {
    state.files.forEach((item) => URL.revokeObjectURL(item.url));
    state.files = [];
    state.submissionId = null;
    imageInput.value = "";
    previewList.innerHTML = "";
    chooseButton.disabled = false;
    submitButton.disabled = state.files.length === 0 || Boolean(state.submissionId);
    markPracticeSubmitted(submission.practice_id, submission.status, false);
    showMessage("请重新选择作文照片", false);
  }
  try { window.EssayFailureHelp?.onSubmission(submission); } catch (_) {}
}

function renderMockResult(result, images) {
  window.EssayReport.render(resultContent, result, images);
  resultContent.insertAdjacentHTML("afterbegin", `<div class="mock-banner">${escapeHtml(result.banner)}</div>`);
}

function renderResult(result, images = []) {
  setGradingNotice(result?.status === "ready" && Boolean(result.review) && images.length > 0);
  if (result.mock === true) {
    renderMockResult(result, images);
    return;
  }
  window.EssayReport.render(resultContent, result, images);
}

function startPolling() {
  stopPolling();
  const poll = async () => {
    if (!state.submissionId) return;
    try {
      const submission = await api(`/api/submissions/${state.submissionId}`);
      renderStatus(submission);
    } catch (error) {
      setGradingNotice(false);
      setStatus("状态读取失败", "failed");
      resultContent.textContent = error.message;
      try { window.EssayFailureHelp?.onError(error.message, "query"); } catch (_) {}
    }
  };
  poll();
  state.pollTimer = window.setInterval(poll, 1200);
}

function stopPolling() {
  if (state.pollTimer) window.clearInterval(state.pollTimer);
  state.pollTimer = null;
}

backButton.addEventListener("click", () => {
  if (window.WrongbookUI?.isOpen()) window.WrongbookUI.back();
  else goHome();
});
chooseButton.addEventListener("click", () => imageInput.click());
imageInput.addEventListener("change", () => addFiles(imageInput.files));
submitButton.addEventListener("click", submitEssay);

initialize().catch((error) => {
  practiceList.innerHTML = `<p class="message error">${escapeHtml(error.message)}</p>`;
});

// Optional enhancement. Retry availability always comes from the signed backend.
(() => {
  const root=el('failureHelp'); if(!root) return;
  const details=el('failureHelpDetails'), current=el('failureHelpCurrent');
  const message=el('failureHelpMessage'), action=el('failureHelpAction');
  const feedback=el('failureHelpFeedback'), contact=el('failureHelpContact');
  const info=el('failureHelpRecord'), name=el('failureHelpPractice'), number=el('failureHelpNumber');
  let record=null, reason=null, meta=null, uploadError=false, querying=false, retrying=false, checking=false, generation=0, sequence=0;
  const keys=new Map();
  const labels={
    system:'系统批改失败。请先查询进度；仍失败时，可以复制下方信息发给老师，不必重新拍照。',
    saved:'系统批改失败，已保留你的作文照片。无需重新上传，可以直接重新批改一次。',
    used:'重新批改仍未成功。请复制下方信息发给老师，不必反复上传。',
    missing:'保存的照片暂时不可用，请重新选择作文照片后提交。',
    newer:'这篇作文已有更新的提交，请先查询批改进度。',
    size:'图片像素太大。请截图、裁掉多余空白，确认文字清楚，再替换原照片提交。',
    bytes:'图片文件过大。请截图后检查文字清楚，再替换原照片提交。',
    wrong:'作文与本次题目不一致，请先核对题目和照片。',
    incomplete:'请检查是否漏拍了正文或第二页。漏拍就补拍，没写完就补写。',
    blur:'照片中的文字看不清，请在光线均匀处正对纸面重新拍摄。',
    image:'照片未能读取。请在相册截图，确认文字完整清楚后重新选择。',
    network:'暂时无法确认提交进度。请先查询，避免重复上传。',
    login:'登录已失效。请回到小程序入口重新登录，再打开本次练习查看进度。',
    files:'请检查照片格式和张数，每篇最多上传2张。',
    review:'这份报告需要老师核查，请复制下方信息，不必反复提交。',
    maintenance:'作文批改正在更新，请稍后再提交。已选照片请保留，已提交的作文可继续查询。',
    limited:'已有重试正在处理，请稍后查询进度，不必重新上传。',
    uncertain:'暂时无法确认重新批改是否成功提交。请先查询进度，不要重复点击。'
  };
  const actions={system:['query','查询批改进度'],saved:['retry','使用原照片重新批改'],used:['copy','复制求助信息'],missing:['choose','去选择作文照片'],newer:['query','查询批改进度'],network:['query','查询批改进度'],uncertain:['query','查询批改进度'],limited:['query','查询批改进度'],maintenance:['query','查询批改进度'],wrong:['question','核对题目'],size:['choose','去更换照片'],bytes:['choose','去更换照片'],incomplete:['choose','去补齐照片'],blur:['choose','去选择新照片'],image:['choose','去更换照片'],files:['choose','去检查照片'],review:['copy','复制求助信息']};
  const category=()=>({saved:'system',used:'system',missing:'system',newer:'system',uncertain:'network',maintenance:'system',limited:'system',bytes:'size',image:'blur',files:'framing',login:'network',review:'system'}[reason]||reason);
  async function request(path,options={}) {
    const controller=typeof AbortController==='function'?new AbortController():null;
    const timer=controller?setTimeout(()=>controller.abort(),20000):null;
    try{return await api(path,{...options,...(controller?{signal:controller.signal}:{})});}
    finally{if(timer)clearTimeout(timer);}
  }
  function paint(next) {
    reason=next; current.hidden=!reason; root.dataset.urgent=String(Boolean(reason));
    message.textContent=labels[reason]||'';
    const a=actions[reason]; action.hidden=!a; action.dataset.action=a?.[0]||'';
    if(el('failureHelpDirectCopy'))el('failureHelpDirectCopy').hidden=a?.[0]==='copy';
    action.disabled=querying||retrying||checking;
    action.textContent=retrying?'正在提交重新批改…':querying?'正在查询…':checking?'正在确认保存的照片…':(a?.[1]||'');
    contact.hidden=!reason;
    if(info){info.hidden=!reason;name.textContent=state.practice?.label||'作文批改';number.textContent=uploadError?(record?.submission_id?`本次上传尚未确认；已有记录：${record.submission_id}`:'本次尚未取得记录编号'):(record?.submission_id||'本次尚未取得记录编号');}
    el('failureHelpCopyStatus').textContent='';el('failureHelpCopyFallback').hidden=true;
    if(el('failureHelpDirectText'))el('failureHelpDirectText').hidden=true;
    root.querySelectorAll('[data-help-case]').forEach(d=>{d.open=false;});
    if(details.open&&category())root.querySelector(`[data-help-case="${category()}"]`)?.setAttribute('open','');
  }
  function reset(){generation++;sequence++;querying=false;retrying=false;checking=false;record=null;meta=null;uploadError=false;feedback.textContent='';details.open=false;paint(null);}
  function classify(text){
    if(/登录|会话.*失效|身份.*失效/.test(text))return 'login';
    if(/正在更新|维护/.test(text))return 'maintenance';
    if(/像素|pixel/i.test(text))return 'size';
    if(/12MB|大小.*超|文件.*过大|图片.*超过/i.test(text))return 'bytes';
    if(/最多.*2|请选择.*图片/.test(text))return 'files';
    return 'network';
  }
  function onError(text,source='upload'){sequence++;checking=false;meta=null;if(source==='upload')uploadError=true;feedback.textContent='';paint(classify(String(text||'')));}
  async function loadRecovery(row){
    const version=generation,seq=++sequence;checking=true;paint(reason);
    try{
      const found=await request(`/api/submissions/${encodeURIComponent(row.submission_id)}/recovery`);
      if(version!==generation||seq!==sequence||record?.submission_id!==row.submission_id)return;
      meta=found;
      if(found.can_retry&&found.reason==='system')reason='saved';
      else if(found.reason==='missing')reason='missing';
      else if(found.reason==='retry_used')reason=found.follow_submission_id?'newer':'used';
      else if(found.reason==='newer_submission'||found.reason==='busy'||found.reason==='completed')reason='newer';
      else reason='system';
    }catch(e){
      if(version!==generation||seq!==sequence)return;
      meta=null;reason=e.status===403?'login':e.status===404?'system':'network';
    }finally{if(version===generation&&seq===sequence){checking=false;paint(reason);}}
  }
  function onSubmission(row){
    sequence++;checking=false;record=row;meta=null;uploadError=false;feedback.textContent='';
    if(!row||row.status==='completed'||!row.terminal){details.open=false;paint(null);return;}
    const map={failed:'system',wrong_task:'wrong',incomplete:'incomplete',reupload:'blur',needs_review:'review',needs_confirmation:'review'};
    const next=row.status==='image_error'?(/像素|pixel/i.test(row.progress_message||'')?'size':/12MB|大小.*超|文件.*过大/i.test(row.progress_message||'')?'bytes':'image'):map[row.status]||'network';
    paint(next);
    if(row.status==='failed'){
      statusBadge.textContent='系统批改失败';resultContent.textContent='本次未生成批改报告，请按下方提示处理。';
      uploadMessage.textContent='请先查看批改结果下方的处理方法。';
      void loadRecovery(row);
    }
  }
  async function query(){
    if(querying||retrying||!state.practice)return;
    const id=state.practice.id,version=generation;querying=true;paint(reason);feedback.textContent='';
    try{
      const found=await request(`/api/practices/${encodeURIComponent(id)}/submission`);
      if(version!==generation||state.practice?.id!==id)return;
      if(found&&!found.can_resubmit){restoreSubmission(found);return;}
      if(found){
        if(uploadError&&state.files.length){record=found;paint(reason);feedback.textContent='查到已有失败记录，尚不能确认本次上传成功。你刚选的照片已保留。';}
        else onSubmission(found);
      }else{record=null;meta=null;paint('missing');message.textContent='暂未查到提交记录，请检查网络和照片后再提交。';}
    }catch(e){if(version===generation){onError(e.message,'query');feedback.textContent='查询没有成功，先不要反复点击提交。';}}
    finally{if(version===generation){querying=false;paint(reason);}}
  }
  async function retry(){
    if(retrying||querying||checking||!record||!meta?.can_retry||!state.practice)return;
    const parent=record.submission_id,id=state.practice.id,version=generation;
    if(!keys.has(parent))keys.set(parent,createIdempotencyKey());
    retrying=true;sequence++;checking=false;chooseButton.disabled=true;submitButton.disabled=true;feedback.textContent='';paint(reason);
    try{
      const found=await request(`/api/submissions/${encodeURIComponent(parent)}/retry`,{method:'POST',headers:{'Content-Type':'application/json','X-Requested-With':'essay-test'},body:JSON.stringify({idempotency_key:keys.get(parent)})});
      if(version!==generation||state.practice?.id!==id)return;
      restoreSubmission(found);
    }catch(e){
      if(version!==generation||state.practice?.id!==id)return;
      try{
        const found=await request(`/api/practices/${encodeURIComponent(id)}/submission`);
        if(version!==generation||state.practice?.id!==id)return;
        if(found&&found.submission_id!==parent){restoreSubmission(found);return;}
      }catch(_){/* An uncertain POST must be reconciled by GET, never automatically repeated. */}
      if(version!==generation)return;
      meta=null;
      reason=/照片.*不可用|照片需要/.test(e.message)?'missing':e.status===429?'limited':e.status===503&&/更新/.test(e.message)?'maintenance':e.status===403?'login':e.status===404?'system':'uncertain';
      paint(reason);
    }finally{
      if(version===generation){retrying=false;chooseButton.disabled=Boolean(state.submissionId);submitButton.disabled=Boolean(state.submissionId)||!state.files.length;paint(reason);}
    }
  }
  async function copy(){
    const text=`练习：${state.practice?.label||'作文批改'}\n记录编号：${record?.submission_id||'本次尚未取得记录编号'}\n当前情况：${labels[reason]||'请协助核查当前页面提示'}${uploadError?'\n说明：本次上传未确认成功，记录编号可能属于之前的提交。':''}`;
    const field=el('failureHelpDirectText')||el('failureHelpCopyFallback');field.value=text;field.hidden=false;
    if(!el('failureHelpDirectText'))details.open=true;
    try{await navigator.clipboard.writeText(text);feedback.textContent='已复制，请发给老师；也可以长按下方信息复制。';}
    catch{field.focus();field.select();feedback.textContent='请长按或选中上方信息复制，再发给老师。';}
  }
  action.addEventListener('click',()=>{
    if(action.disabled)return;
    if(action.dataset.action==='retry')void retry();
    else if(action.dataset.action==='query')void query();
    else if(action.dataset.action==='copy')void copy();
    else if(action.dataset.action==='question')el('promptHeading').scrollIntoView({behavior:'smooth',block:'start'});
    else if(action.dataset.action==='choose'){document.querySelector('.submission-section').scrollIntoView({behavior:'smooth',block:'center'});chooseButton.focus({preventScroll:true});}
  });
  el('failureHelpCopy').addEventListener('click',copy);el('failureHelpDirectCopy')?.addEventListener('click',copy);
  details.addEventListener('toggle',()=>{if(details.open&&category())root.querySelector(`[data-help-case="${category()}"]`)?.setAttribute('open','');});
  root.querySelectorAll('[data-help-case]').forEach(d=>d.addEventListener('toggle',()=>{if(d.open)root.querySelectorAll('[data-help-case]').forEach(other=>{if(other!==d)other.open=false;});}));
  window.EssayFailureHelp={reset,onError,onSubmission,onSelected:()=>{sequence++;checking=false;meta=null;uploadError=false;paint(null);}};
})();
