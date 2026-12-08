"use strict";
const consultation = document.getElementById("course-consultation");
if (consultation && typeof consultation.showModal === "function") {
  let trigger;
  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[data-plan-task]");
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    trigger = link;
    consultation.showModal();
    consultation.scrollTop = 0;
  });
  consultation.querySelector(".consult-close").addEventListener("click", () => consultation.close());
  consultation.addEventListener("click", (event) => {
    if (event.target !== consultation) return;
    const bounds = consultation.getBoundingClientRect();
    if (event.clientX < bounds.left || event.clientX > bounds.right ||
        event.clientY < bounds.top || event.clientY > bounds.bottom) consultation.close();
  });
  consultation.addEventListener("close", () => {
    if (trigger) trigger.focus({preventScroll:true});
  });
}
const copyButton = document.getElementById("copy-consultation-wechat");
if (copyButton) {
  const contact = document.getElementById("consultation-wechat");
  const status = document.getElementById("consultation-copy-status");
  copyButton.addEventListener("click", async () => {
    let copied = false;
    contact.focus();
    contact.select();
    contact.setSelectionRange(0, contact.value.length);
    try { copied = document.execCommand("copy"); } catch (_) {}
    if (!copied && navigator.clipboard) {
      try { await navigator.clipboard.writeText(contact.value); copied = true; } catch (_) {}
    }
    status.textContent = copied ? "微信号已复制。" : "请长按上方微信号，选择复制。";
    if (copied) copyButton.focus();
  });
}
