(() => {
  let currentAudio = null;
  let currentButton = null;
  const audioVersion = "20260710-final79";

  function resetButton(button) {
    if (!button) return;
    button.disabled = false;
    button.classList.remove("is-playing");
    button.textContent = button.dataset.baogeLabel || "八哥的发音";
  }

  document.addEventListener("click", (event) => {
    const button = event.target.closest("[data-baoge-audio]");
    if (!button) return;

    if (currentAudio) {
      currentAudio.pause();
      currentAudio.currentTime = 0;
      resetButton(currentButton);
    }

    if (!button.dataset.baogeLabel) {
      button.dataset.baogeLabel = button.textContent;
    }

    const audioUrl = new URL(button.dataset.baogeAudio, window.location.href);
    audioUrl.searchParams.set("v", audioVersion);
    const audio = new Audio(audioUrl.href);
    const rate = Number.parseFloat(button.dataset.baogeRate || "1");
    if (Number.isFinite(rate) && rate > 0 && rate !== 1) {
      audio.preservesPitch = true;
      audio.mozPreservesPitch = true;
      audio.webkitPreservesPitch = true;
      audio.playbackRate = rate;
    }
    currentAudio = audio;
    currentButton = button;
    button.disabled = true;
    button.classList.add("is-playing");
    button.textContent = "播放中";

    audio.addEventListener("ended", () => {
      resetButton(button);
      if (currentAudio === audio) {
        currentAudio = null;
        currentButton = null;
      }
    });

    audio.addEventListener("error", () => {
      button.textContent = "播放失败";
      window.setTimeout(() => resetButton(button), 1200);
      if (currentAudio === audio) {
        currentAudio = null;
        currentButton = null;
      }
    });

    audio.play().catch(() => {
      button.textContent = "点击重试";
      window.setTimeout(() => resetButton(button), 1200);
    });
  });
})();
