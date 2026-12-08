/* Paragraph-based student report. Original photos are displayed without annotations. */
(() => {
  const esc = (v) => String(v ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#039;");
  const text = (v) => esc(v).replaceAll("\n", "<br>");
  const icons = {
    zoomIn: '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="11" x2="11" y1="8" y2="14"/><line x1="8" x2="14" y1="11" y2="11"/>',
    zoomOut: '<circle cx="11" cy="11" r="8"/><line x1="21" x2="16.65" y1="21" y2="16.65"/><line x1="8" x2="14" y1="11" y2="11"/>',
    close: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  };
  const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name]}</svg>`;
  const button = (name, label, action) => `<button type="button" class="report-tool" title="${label}" aria-label="${label}" data-report-action="${action}">${icon(name)}</button>`;
  const category = {template: "模板使用", language: "基础语言", task: "任务完成", writing: "书写规范"};
  const sectionOrder = ["salutation", "paragraph_1", "paragraph_2", "paragraph_3", "closing_signature", "whole_text"];
  const sectionNames = {
    salutation: "称呼部分", paragraph_1: "第一段", paragraph_2: "第二段",
    paragraph_3: "第三段", closing_signature: "结束语与署名", whole_text: "全文问题",
  };
  const largeSectionNames = {
    paragraph_1: "第一段（图表描述）", paragraph_2: "第二段（原因分析）",
    paragraph_3: "第三段（评论）", whole_text: "全文问题",
  };

  function pages(images) {
    return `<section class="report-original" aria-label="学生作文原图">
      <h2>学生作文原图</h2>
      ${images.map((src, index) => `<figure class="original-page" data-page="${index + 1}">
        <div class="photo-toolbar"><span>第${index + 1}页</span>${button("zoomIn", "放大查看原图", "open")}</div>
        <div class="original-photo"><img src="${esc(src)}" alt="第${index + 1}页作文原图" loading="eager"></div>
      </figure>`).join("")}
    </section>`;
  }

  function issueCard(issue, localNumber, scoreType) {
    const locations = issue.locations || [];
    const repeated = locations.length > 1
      ? `<p class="report-note">同类问题共出现${locations.length}次：${locations.map(esc).join("；")}</p>` : "";
    const location = scoreType === "small"
      ? `<p class="report-location"><strong>位置：</strong>${esc(locations[0] || sectionNames[issue.section] || "本段")}</p>`
      : "";
    return `<article class="report-issue">
      <h4>问题${localNumber}：${esc(issue.title || category[issue.category] || "表达问题")}</h4>
      ${location}
      <div class="report-change" aria-label="错误表达及正确改法">
        <p class="report-expression report-expression-original"><strong>原文：</strong>${text(issue.original)}</p>
        <div class="report-change-arrow" aria-label="改为">↓</div>
        <p class="report-expression report-expression-correction"><strong>${scoreType === "small" ? "修改" : "改法"}：</strong>${text(issue.correction)}</p>
      </div>
      <p class="report-explanation"><strong>${scoreType === "small" ? "说明" : "原因"}：</strong>${text(issue.explanation)}</p>
      ${repeated}
    </article>`;
  }

  function issues(items, scoreType, kind) {
    const noticeNames = {...sectionNames, salutation: "告示标题与日期", closing_signature: "发布单位署名"};
    const cartoonNames = {...largeSectionNames, paragraph_1: "第一段（漫画描述）", paragraph_2: "第二段（意义分析）"};
    const labels = kind === "minutes" ? {...sectionNames, salutation: "会议基本信息", paragraph_1: "第一项", paragraph_2: "第二项", paragraph_3: "第三项", closing_signature: "记录人"} : kind === "notice" ? noticeNames : ["cartoon", "prediction_cartoon"].includes(kind) ? cartoonNames : scoreType === "small" ? sectionNames : largeSectionNames;
    const large = scoreType !== "small";
    if (!items.length && !large) return '<p>本篇没有需要单列的问题。</p>';
    const allowed = large ? ["paragraph_1", "paragraph_2", "paragraph_3", "whole_text"] : sectionOrder;
    const sections = allowed.map(name => {
      const grouped = items.filter(issue => issue.section === name);
      if (!grouped.length && (!large || name === "whole_text")) return "";
      return `<section class="report-paragraph-group" data-section="${name}">
        <h3>${labels[name]}</h3>
        ${grouped.length ? grouped.map((issue, index) => issueCard(issue, index + 1, scoreType)).join("") : '<p class="report-no-error">无硬伤</p>'}
      </section>`;
    }).join("");
    const known = new Set(allowed);
    const leftovers = items.filter(issue => !known.has(issue.section));
    return sections + (leftovers.length ? `<section class="report-paragraph-group"><h3>其他问题</h3>${leftovers.map((issue, index) => issueCard(issue, index + 1, scoreType)).join("")}</section>` : "");
  }

  function commentary(review) {
    const score = review.score;
    const suggestions = review.suggestions || [];
    const large = review.score_type !== "small";
    return `<section class="report-commentary${large ? " report-commentary-large" : ""}" aria-label="分数与练习建议">
      ${review.dual_scores ? `<h2 class="report-score">英语一：${esc(review.dual_scores.english1.total)}/20分　英语二：${esc(review.dual_scores.english2.total)}/15分</h2><p>${esc(review.dual_scores.note)}</p>` : `<h2 class="report-score">${large ? "分数：" : "满分"}${large ? `${esc(score.total)}/${esc(score.full)}` : `${esc(score.full)}分，得分${esc(score.total)}分`}</h2>`}
      ${suggestions.length ? `<div class="report-suggestions"><h3>练习建议</h3><ol>${suggestions.slice(0, 5).map(s => `<li>${text(s)}</li>`).join("")}</ol></div>` : ""}
      ${large ? `<section class="report-cheer"><h3>加油</h3><p class="report-encouragement">${text(review.encouragement || "基础结构已经搭好，继续把细节检查做扎实，一篇会比一篇更稳。加油！")}</p></section>` : `<p class="report-encouragement">${text(review.encouragement || "加油！加油！")}</p>`}
      <p class="report-handwriting-note">书写提醒：如有划改，划掉的草稿可能被误识别为正文。下次请清楚划去废稿，并在旁边完整重写。</p>
    </section>`;
  }

  function openPhoto(figure, trigger) {
    const source = figure.querySelector("img");
    if (!source?.src) return;
    const dialog = document.createElement("dialog");
    const page = figure.dataset.page;
    dialog.className = "report-photo-dialog";
    dialog.setAttribute("aria-label", `第${page}页原图`);
    dialog.innerHTML = `<div class="photo-dialog-bar"><span>第${page}页</span><div>
      ${button("zoomOut", "缩小", "minus")}${button("zoomIn", "放大", "plus")}${button("close", "关闭原图", "close")}
      </div></div><div class="photo-dialog-scroll"><div class="photo-dialog-content"><img src="${esc(source.src)}" alt="第${page}页作文原图"></div></div>`;
    let zoom = 1;
    const content = dialog.querySelector(".photo-dialog-content");
    const update = () => {
      content.style.width = `${zoom * 100}%`;
      dialog.querySelector('[data-report-action="minus"]').disabled = zoom <= 1;
      dialog.querySelector('[data-report-action="plus"]').disabled = zoom >= 3;
    };
    dialog.addEventListener("click", event => {
      const action = event.target.closest("[data-report-action]")?.dataset.reportAction;
      if (action === "close" || event.target === dialog) dialog.close();
      if (action === "plus" || action === "minus") {
        zoom = Math.max(1, Math.min(3, zoom + (action === "plus" ? 0.5 : -0.5)));
        update();
      }
    });
    const oldOverflow = document.body.style.overflow;
    dialog.addEventListener("close", () => {
      document.body.style.overflow = oldOverflow;
      dialog.remove();
      trigger.focus({preventScroll: true});
    }, {once: true});
    document.body.append(dialog);
    dialog.showModal();
    document.body.style.overflow = "hidden";
    update();
    dialog.querySelector('[data-report-action="close"]').focus();
  }

  function render(root, result, images = []) {
    root.className = "student-report";
    if (result.status !== "ready" || !result.review) {
      root.innerHTML = `<p class="result-notice" role="status">${esc(result.message || "报告需要复核，暂不显示正式评分。")}</p>`;
      return;
    }
    if (!images.length) {
      root.innerHTML = '<p class="result-notice">报告原图不完整，请刷新后重试。</p>';
      return;
    }
    const review = result.review;
    root.innerHTML = `${pages(images)}
      <section class="report-explanations"><h2>${review.score_type === "small" ? "小" : "大"}作文批改</h2>${issues(review.issues || [], review.score_type, review.essay_kind)}</section>
      ${commentary(review)}`;
    root.querySelectorAll(".original-photo img").forEach(image => image.addEventListener("error", () => {
      image.parentElement.innerHTML = '<p class="result-notice">原图加载失败，请刷新后重试。</p>';
    }, {once: true}));
    root.onclick = event => {
      const trigger = event.target.closest('[data-report-action="open"]');
      if (trigger) openPhoto(trigger.closest("figure"), trigger);
    };
  }

  window.EssayReport = Object.freeze({render});
})();
