(function () {
  "use strict";

  var buttons = Array.prototype.slice.call(
    document.querySelectorAll("[data-notice-plugin-toggle]")
  );

  if (!buttons.length) return;

  function setButtonState(button, open) {
    var panelId = button.getAttribute("aria-controls");
    var panel = panelId ? document.getElementById(panelId) : null;
    var hint = button.querySelector("small");

    button.setAttribute("aria-expanded", open ? "true" : "false");
    if (panel) panel.hidden = !open;
    if (hint) hint.textContent = open ? "点击收起" : "点击展开";
  }

  buttons.forEach(function (button) {
    button.addEventListener("click", function () {
      var shouldOpen = button.getAttribute("aria-expanded") !== "true";

      buttons.forEach(function (candidate) {
        setButtonState(candidate, shouldOpen && candidate === button);
      });
    });
  });
})();
