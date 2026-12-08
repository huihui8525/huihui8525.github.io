/* Student wrongbook. Pre-reveal responses contain no correction or explanation. */
window.WrongbookUI = (() => {
  const view = document.getElementById("wrongbookView");
  const app = document.getElementById("wrongbookApp");
  const home = document.getElementById("homeView");
  const practice = document.getElementById("practiceView");
  const backButton = document.getElementById("backButton");
  const bookEntry = document.getElementById("bookEntry");
  const countLabel = document.getElementById("bookEntryCount");
  const addButton = document.getElementById("addWrongbookButton");
  const addMessage = document.getElementById("addWrongbookMessage");
  let api;
  let esc;
  let summary = { small: 0, large: 0, due: 0, reviewed_today: 0, today: "" };
  let items = [];
  let screen = "book";
  let selectedType = "small";
  let current = null;
  let revealed = null;
  let draft = "";
  let resultId = null;
  let featureEnabled = false;
  let latestSubmission = null;

  function number(value) {
    return `问题${["零", "一", "二", "三", "四", "五", "六", "七", "八", "九", "十"][value] || value}`;
  }
  function displayNumber(item) {
    return number(items.filter(other => other.practice_id === item.practice_id)
      .findIndex(other => other.id === item.id) + 1);
  }
  function marked(item) {
    return `${esc(item.context_before)}<span class="wb-underline">${esc(item.error_span)}</span>${esc(item.context_after)}`;
  }
  function due(item) {
    return !item.mastered && item.due_date <= summary.today && item.last_reviewed_date !== summary.today;
  }
  function status(item) {
    if (item.mastered) return "已掌握";
    if (item.last_reviewed_date === summary.today) return "今天已练习";
    return due(item) ? "待复习" : `下次复习：${esc(item.due_date)}`;
  }
  function show() {
    window.dispatchEvent(new Event("wrongbook-open"));
    home.hidden = true;
    practice.hidden = true;
    view.hidden = false;
    backButton.hidden = false;
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  function showError(error) {
    app.insertAdjacentHTML("afterbegin", `<p class="wb-error" role="alert">${esc(error.message || error)}</p>`);
  }
  async function refreshSummary() {
    summary = await api("/api/wrongbook/summary");
    featureEnabled = true;
    bookEntry.hidden = false;
    countLabel.textContent = `${summary.small + summary.large} 条 ›`;
    updateResult(latestSubmission);
  }
  async function refreshItems(type = null) {
    items = await api(type ? `/api/wrongbook?score_type=${type}` : "/api/wrongbook");
  }
  function renderBook() {
    screen = "book";
    app.innerHTML = `<div class="wb-head"><p class="wb-eyebrow">作文错题集</p><h1>把改过的地方真正学会</h1><p>先自己改，再看批改老师给出的改法和原因。</p></div>
      <section class="wb-panel"><h2>今天的复习</h2><p>待复习 <strong>${summary.due}</strong> 条　·　今天已练 <strong>${summary.reviewed_today}</strong> 条</p>
        ${summary.due ? '<button class="primary-button" data-action="start" type="button">开始今天的复习</button>' : '<p class="wb-muted">当前没有待复习的错题。</p>'}</section>
      <div class="wb-grid">
        <button class="wb-category" data-action="collection" data-type="small" type="button"><strong>小作文错题集</strong><span>${summary.small} 条 ›</span></button>
        <button class="wb-category" data-action="collection" data-type="large" type="button"><strong>大作文错题集</strong><span>${summary.large} 条 ›</span></button>
      </div><p class="wb-muted">每道题先改下划线处，再揭晓改法；跨日期累计三次会改后标记为已掌握。</p>`;
    show();
  }
  async function openBook() {
    try {
      await refreshSummary();
      renderBook();
    } catch (error) { app.innerHTML = ""; show(); showError(error); }
  }
  function renderCollection() {
    screen = "collection";
    const label = selectedType === "small" ? "小作文" : "大作文";
    const groups = new Map();
    for (const item of items) {
      const key = `${item.practice_id}|${item.practice_label}`;
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }
    app.innerHTML = `<div class="wb-head"><p class="wb-eyebrow">作文错题集</p><h1>${label}错题集</h1><p>共 ${items.length} 条。看完整原句和下划线，自己改完再看改法。</p></div>
      ${items.length ? [...groups.entries()].map(([key, group]) => `<section><h2 class="wb-group-title">${esc(key.split("|")[1])} · ${group.length} 条</h2>
        ${group.map(item => `<article class="wb-card"><div class="wb-card-head"><h3>${displayNumber(item)}</h3><span>${status(item)}</span></div>
          <p class="wb-original"><strong>原文：</strong>${marked(item)}</p><p class="wb-hint">下划线处有错。只写下划线部分的改法，其他文字不用重写。</p>
          <div class="wb-actions"><button class="secondary-button" data-action="review" data-id="${esc(item.id)}" type="button">自己改一遍</button><button class="wb-text-button" data-action="remove" data-id="${esc(item.id)}" type="button">移出</button></div></article>`).join("")}</section>`).join("") : `<div class="wb-panel">还没有${label}错题。批改完成后点击“加入错题集”。</div>`}`;
    show();
  }
  async function openCollection(type) {
    selectedType = type;
    try { await refreshSummary(); await refreshItems(type); renderCollection(); }
    catch (error) { showError(error); }
  }
  function previousItem() {
    const index = items.findIndex(item => item.id === current.id);
    return index > 0 ? items[index - 1] : null;
  }
  function nextDue() {
    return items.find(item => item.id !== current.id && due(item));
  }
  function previousButton() {
    const previous = previousItem();
    return previous ? `<button class="secondary-button wb-prev" data-action="previous" data-id="${esc(previous.id)}" type="button">返回上一个问题</button>` : "";
  }
  function renderReview() {
    screen = "review";
    const label = current.score_type === "small" ? "小作文" : "大作文";
    const finished = current.last_reviewed_date === summary.today;
    if (finished && revealed) {
      const next = nextDue();
      app.innerHTML = `${previousButton()}<div class="wb-head"><p class="wb-eyebrow">今天的复习 · 已完成</p><h1>${displayNumber(current)}</h1><p>${esc(current.practice_label)}</p></div>
        <section class="wb-panel"><p class="wb-original"><strong>原文：</strong>${marked(current)}</p>
          <p><strong>下划线部分可改为：</strong>${esc(revealed.replacement_span)}</p><p><strong>说明：</strong>${esc(revealed.explanation)}</p>
          <p class="wb-muted">本题${current.mastered ? "已掌握" : `${esc(current.due_date)}再复习`}。</p>
          <div class="wb-actions">${next ? `<button class="primary-button" data-action="next" data-id="${esc(next.id)}" type="button">下一题 ›</button>` : ""}<button class="secondary-button" data-action="book" type="button">返回错题集</button></div></section>`;
      show();
      return;
    }
    app.innerHTML = `${previousButton()}<div class="wb-head"><p class="wb-eyebrow">${label} · 自己改一遍</p><h1>${displayNumber(current)}</h1><p>${esc(current.practice_label)}</p></div>
      <section class="wb-hero"><p class="wb-muted">${current.success_count} / 3 次跨日独立改对</p><h2>先看完整原句，想想怎么改</h2>
        <p><strong>原文：</strong>${marked(current)}</p><p class="wb-hint">下划线处有错。只写下划线部分的改法，其他文字不用重写。</p></section>
      <section class="wb-panel"><label class="wb-label" for="wbAnswer">只写下划线部分，你会怎么改？</label>
        <textarea id="wbAnswer" placeholder="只输入替换下划线处的内容；暂时不会也可以查看改法。">${esc(draft)}</textarea>
        ${revealed ? `<div class="wb-reveal"><p>下划线部分可改为：</p><strong>${esc(revealed.replacement_span)}</strong><h3>为什么这样改</h3><p>${esc(revealed.explanation)}</p></div>
          <p class="wb-muted">允许其他正确表达；请按是否理解规则自评。</p><div class="wb-actions"><button class="secondary-button" data-action="mark" data-rating="again" type="button">还不熟，明天再练</button><button class="primary-button" data-action="mark" data-rating="known" type="button">这次会了</button></div>`
          : '<div class="wb-actions"><button class="primary-button" data-action="reveal" type="button">查看改法与原因</button></div>'}</section>`;
    show();
  }
  async function openReview(id) {
    try {
      if (!items.length) await refreshItems();
      await refreshSummary();
      current = await api(`/api/wrongbook/${encodeURIComponent(id)}`);
      selectedType = current.score_type;
      revealed = null;
      draft = "";
      if (current.last_reviewed_date === summary.today) revealed = await api(`/api/wrongbook/${encodeURIComponent(id)}/answer`);
      renderReview();
    } catch (error) { showError(error); }
  }
  function back() {
    if (screen === "review") openCollection(selectedType);
    else if (screen === "collection") renderBook();
    else {
      view.hidden = true;
      window.dispatchEvent(new Event("wrongbook-close"));
      home.hidden = false;
      backButton.hidden = true;
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }
  function updateResult(submission) {
    latestSubmission = submission;
    const ready = featureEnabled && submission && submission.status === "completed" && submission.result?.status === "ready" && submission.result?.mock !== true;
    const nextId = ready ? submission.submission_id : null;
    if (nextId !== resultId) { addMessage.hidden = true; addButton.textContent = "加入错题集"; }
    resultId = nextId;
    addButton.hidden = !ready;
    if (nextId) api(`/api/submissions/${encodeURIComponent(nextId)}/wrongbook/status`)
      .then(value => {
        if (resultId === nextId && value.count > 0) addButton.textContent = `已收录 ${value.count} 条错题`;
      }).catch(() => {});
  }
  async function addResult() {
    if (!featureEnabled || !resultId) return;
    addButton.disabled = true;
    try {
      const result = await api(`/api/submissions/${encodeURIComponent(resultId)}/wrongbook`, {
        method: "POST", headers: { "X-Requested-With": "essay-test" },
      });
      addMessage.textContent = result.reason || `已收录 ${result.added} 条，已有 ${result.already} 条；${result.skipped} 条因位置或改法不明确暂未收录。`;
      addMessage.hidden = false;
      if (result.added || result.already) addButton.textContent = `已收录 ${result.added + result.already} 条错题`;
      await refreshSummary();
    } catch (error) { addMessage.textContent = error.message; addMessage.hidden = false; }
    finally { addButton.disabled = false; }
  }
  function init(options) {
    api = options.api;
    esc = options.escapeHtml;
    bookEntry.hidden = true;
    addButton.hidden = true;
    bookEntry.addEventListener("click", openBook);
    addButton.addEventListener("click", addResult);
    app.addEventListener("input", event => { if (event.target.id === "wbAnswer") draft = event.target.value; });
    app.addEventListener("click", async event => {
      const button = event.target.closest("[data-action]");
      if (!button) return;
      const { action, type, id, rating } = button.dataset;
      try {
        if (action === "book") await openBook();
        else if (action === "collection") await openCollection(type);
        else if (action === "start") { await refreshItems(); const first = items.find(due); if (first) await openReview(first.id); }
        else if (action === "review" || action === "next" || action === "previous") await openReview(id);
        else if (action === "reveal") { revealed = await api(`/api/wrongbook/${encodeURIComponent(current.id)}/answer`); renderReview(); }
        else if (action === "mark") {
          current = await api(`/api/wrongbook/${encodeURIComponent(current.id)}/attempt`, {
            method: "POST", headers: { "Content-Type": "application/json", "X-Requested-With": "essay-test" },
            body: JSON.stringify({ answer: draft, rating }),
          });
          await refreshSummary();
          await refreshItems();
          renderReview();
        } else if (action === "remove") {
          await api(`/api/wrongbook/${encodeURIComponent(id)}`, { method: "DELETE", headers: { "X-Requested-With": "essay-test" } });
          await openCollection(selectedType);
        }
      } catch (error) { showError(error); }
    });
  }
  return { init, refreshSummary, isOpen: () => !view.hidden, back, updateResult };
})();
