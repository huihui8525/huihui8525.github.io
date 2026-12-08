(() => {
  "use strict";
  const params = new URLSearchParams(location.search);
  const trackId = (params.get("mode") === "combined" ? "combined-" : "split-") + params.get("id");
  const allowed = ["split-1","split-2","split-3-e1","split-3-e2","split-4","split-5","split-6","split-7","split-8","split-9","split-10","split-11","split-12","split-13","split-14","split-15","combined-chart-e1","combined-chart-e2","combined-cartoon","combined-small-essay"];
  // The public mini-program may not contain the native writing player yet.
  // Only the dedicated full1 experience entry opts this web-view into native playback.
  const isLibraryEntry = /\/(?:index\.html)?$/.test(location.pathname);
  let nativeFromHome = false;
  try { nativeFromHome = sessionStorage.getItem("baoge.writingNative.webview") === "full2"; } catch (_) {}
  const nativeEnabled = nativeFromHome || params.get("native") === "full1" ||
    (isLibraryEntry && params.get("v") === "20261010-background-full1");
  if (!nativeEnabled) return;
  document.addEventListener("click", event => {
    const link = event.target.closest && event.target.closest("a[href]");
    if (!link) return;
    const target = new URL(link.href, location.href);
    const base = "/baoge/reading-review/writing-templates/guided-memorization/";
    if (target.origin !== location.origin || !target.pathname.startsWith(base)) return;
    if (!/\/(?:index|split|combined|lesson|text)\.html$/.test(target.pathname)) return;
    target.searchParams.set("native", "full1");
    link.href = target.href;
  }, true);
  if (!allowed.includes(trackId)) return;
  const box = document.getElementById("background-playback");
  const button = document.getElementById("background-button");
  const status = document.getElementById("background-status");
  const audio = document.getElementById("player");
  if (!box || !button || !status || !audio) return;
  box.hidden = false;
  let busy = false, fallback = false;
  const legacyControls = hidden => document.querySelectorAll(".player-controls,.settings").forEach(e => { e.hidden = hidden; });
  const isMiniProgram = () => new Promise(resolve => {
    if (!window.wx || !wx.miniProgram || !wx.miniProgram.getEnv) return resolve(false);
    const timer = setTimeout(() => resolve(false), 3000);
    wx.miniProgram.getEnv(result => { clearTimeout(timer); resolve(Boolean(result && result.miniprogram)); });
  });
  isMiniProgram().then(mini => { if (mini && !fallback) legacyControls(true); });
  button.addEventListener("click", async () => {
    if (busy) return;
    busy = true; button.disabled = true; status.textContent = "正在准备播放…";
    let wasPlaying = false, handedOff = false, navigating = false;
    try {
      if (!await isMiniProgram()) {
        legacyControls(false);
        status.textContent = "请在微信小程序内使用息屏播放；当前页面可继续直接听录音。";
        return;
      }
      const response = await fetch("/api/reading-review/writing-guided/audio-ticket", {
        method: "POST", credentials: "same-origin", cache: "no-store",
        headers: {"Content-Type": "application/json", "X-Requested-With": "BaogeWritingAudio"},
        body: JSON.stringify({trackId})
      });
      if (response.status === 401) throw new Error("login");
      if (response.status === 403) throw new Error("permission");
      const payload = await response.json();
      if (!response.ok || !payload.ok || !payload.ticket || payload.trackId !== trackId) throw new Error("ticket");
      wasPlaying = !audio.paused; audio.pause();
      // Do not overwrite the native player's saved speed with an unused H5 default.
      const position = audio.currentTime > 0 ? "&position=" + encodeURIComponent(audio.currentTime) + "&speed=" + encodeURIComponent(audio.playbackRate) : "";
      const url = "/pages/writing-audio-player/index?track=" + encodeURIComponent(trackId) + "&ticket=" + encodeURIComponent(payload.ticket) + position;
      navigating = true;
      await new Promise((resolve, reject) => wx.miniProgram.navigateTo({url, success: resolve, fail: reject}));
      handedOff = true; fallback = false; legacyControls(true); status.textContent = "已打开播放页。";
    } catch (error) {
      fallback = true; legacyControls(false);
      status.textContent = error && error.message === "login" ? "登录已过期，请重新验证手机号后进入本次带背。" :
        error && error.message === "permission" ? "当前账号暂无本次播放权限，请确认课程账号。" :
        navigating ? "暂时打不开息屏播放页，请退出小程序后重新打开再试；也可使用下方播放器。" :
        "暂时无法打开息屏播放，请检查网络后重试；也可使用下方播放器。";
      if (wasPlaying && !handedOff) audio.play().catch(() => {});
    } finally { busy = false; button.disabled = false; }
  });
})();
