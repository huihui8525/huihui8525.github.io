"use strict";
(() => {
  const lessons = {
    "1": {label:"第一次", title:"大作文图表", duration:"1 小时 28 分 20 秒 · 720p"},
    "2": {label:"第二次", title:"小作文书信", duration:"1 小时 32 分 03 秒 · 720p"},
    "3": {label:"第三次", title:"大作文漫画文字材料", duration:"1 小时 19 分 21 秒 · 720p"},
    "4": {label:"第四次", title:"小作文告示", duration:"44 分 24 秒 · 720p"},
    "5": {label:"第五次", title:"大作文图表2", duration:"1 小时 1 分 07 秒 · 720p"},
    "6": {label:"第六次", title:"大作文图表", duration:"1 小时 2 分 10 秒 · 720p"}
  };
  const base = document.body.dataset.videoBase;
  const id = new URLSearchParams(location.search).get("lesson");
  const lesson = lessons[id];
  const player = document.getElementById("player");
  const state = document.getElementById("playback-state");
  const error = document.getElementById("error");
  const retry = document.getElementById("retry");
  const rate = document.getElementById("rate");
  const metrics = document.getElementById("metrics");
  let expires = 0, busy = false, firstPlay = 0, firstFrame = 0, waits = 0, waitStart = 0, waitTotal = 0;
  if (!lesson) {
    document.getElementById("lesson-title").textContent = "未找到这节课程";
    state.textContent = "请返回目录重新选择";
    document.querySelector(".player-shell").hidden = true;
    rate.disabled = true;
    return;
  }
  document.title = `${lesson.label} · ${lesson.title}`;
  document.getElementById("lesson-label").textContent = `主题词预测视频 · ${lesson.label}`;
  document.getElementById("lesson-title").textContent = lesson.title;
  document.getElementById("lesson-duration").textContent = lesson.duration;
  const time = seconds => {
    const s = Math.floor(seconds || 0);
    return [Math.floor(s/3600), Math.floor(s/60)%60, s%60].map(x=>String(x).padStart(2,"0")).join(":");
  };
  function endWait() {
    if (waitStart) { waitTotal += performance.now() - waitStart; waitStart = 0; }
  }
  function update() {
    if (Number.isFinite(player.duration)) state.textContent = `${player.paused ? "已暂停" : "播放中"} · ${time(player.currentTime)} / ${time(player.duration)}`;
    metrics.textContent = `首次起播等待：${firstFrame ? (firstFrame/1000).toFixed(1)+" 秒" : "待测"}；播放中缓冲：${waits} 次，累计 ${(waitTotal/1000).toFixed(1)} 秒。拖动跳转期间不计入缓冲次数。`;
  }
  async function load(resume=false) {
    if (busy) return;
    busy = true;
    const position = resume ? player.currentTime : 0;
    const speed = Number(rate.value);
    error.hidden = true; retry.hidden = true;
    state.textContent = "正在连接视频";
    try {
      const response = await fetch(`${base}/api/lesson/${id}/play`, {credentials:"same-origin",cache:"no-store"});
      if (response.status === 401) { location.href="../../student-center/index.html"; return; }
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "暂时无法读取视频");
      expires = data.expires;
      player.addEventListener("loadedmetadata", () => {
        if (position > 0) player.currentTime = position;
        player.playbackRate = speed;
        update();
      }, {once:true});
      player.src = data.url;
      player.load();
    } catch (e) {
      error.textContent = e.message === "Failed to fetch" ? "网络暂时不可用，请检查网络后重试。" : e.message;
      error.hidden = false; retry.hidden = false; state.textContent = "连接未完成";
    } finally { busy = false; }
  }
  player.addEventListener("error", () => {
    endWait();
    error.textContent = "视频暂时无法播放，请检查网络后点“重新加载视频”。若暂停较久，重新加载可刷新观看链接并保留当前位置。";
    error.hidden=false; retry.hidden=false; state.textContent="播放中断";
  });
  player.addEventListener("play", () => {
    if (!firstPlay) firstPlay = performance.now();
    if (expires && Date.now()/1000 > expires - 60) { player.pause(); load(true); }
  });
  player.addEventListener("playing", () => {
    if (!firstFrame && firstPlay) firstFrame = performance.now() - firstPlay;
    endWait(); update();
  });
  player.addEventListener("waiting", () => {
    state.textContent="正在缓冲";
    if (firstFrame && !player.seeking && !player.paused && !waitStart) { waits++; waitStart=performance.now(); }
  });
  for (const event of ["pause", "ended", "seeking"]) player.addEventListener(event, endWait);
  for (const event of ["loadedmetadata", "timeupdate", "pause", "seeked"]) player.addEventListener(event, update);
  player.addEventListener("ratechange", () => {rate.value = String(player.playbackRate);});
  rate.addEventListener("change", () => {player.playbackRate=Number(rate.value);});
  retry.addEventListener("click", () => load(true));
  load();
})();
