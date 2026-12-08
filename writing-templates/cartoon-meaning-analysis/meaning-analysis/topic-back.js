(() => {
  const params = new URLSearchParams(window.location.search);
  if (params.get("from") !== "benefit") return;

  const back = document.querySelector(".back");
  if (!back) return;

  const version = params.get("v") || "20260903-local48";
  back.href = `../../benefit-sentence/topics/?v=${encodeURIComponent(version)}`;
  back.textContent = "返回获益句主题词 T";
})();
