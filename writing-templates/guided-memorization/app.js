(() => {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const id = params.get("id");
  const page = location.pathname.split("/").pop() || "index.html";
  const combined = params.get("mode") === "combined";

  const make = (tag, className, textValue) => {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (textValue !== undefined) element.textContent = textValue;
    return element;
  };

  const showError = (message) => {
    const target = $("lesson-list") || $("text-sections") || $("lesson-title");
    if (target) target.textContent = message;
  };

  const trackUrl = (track, kind) => {
    const file = kind === "text" ? "text.html" : "lesson.html";
    return `./${file}?id=${encodeURIComponent(track.id)}${combined ? "&mode=combined" : ""}&v=20261006-smallessay1`;
  };

  const addTrackLink = (container, track) => {
    const link = make("a", "lesson-row");
    link.href = trackUrl(track, "lesson");
    const label = make("span");
    label.append(make("strong", "", track.title), make("small", "", "音频已开放 · 先看文本，再听录音"));
    link.append(label, make("span", "arrow", "›"));
    container.append(link);
  };

  const renderDirectory = (data) => {
    const list = $("lesson-list");
    list.replaceChildren();
    for (let number = 1; number <= data.totalLessons; number++) {
      const tracks = data.tracks.filter((track) => track.lesson === number);
      if (!tracks.length) {
        const row = make("div", "pending-row");
        row.append(make("strong", "", `第${number}次`), make("small", "", "尚未开放"));
        list.append(row);
      } else if (tracks.length === 1) {
        addTrackLink(list, tracks[0]);
      } else {
        list.append(make("p", "group-label", `第${number}次 · 分英语一、英语二`));
        const group = make("div", "group-tracks");
        tracks.forEach((track) => addTrackLink(group, track));
        list.append(group);
      }
    }
  };

  const timeText = (value) => {
    if (!Number.isFinite(value) || value < 0) return "00:00";
    const seconds = Math.floor(value);
    return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
  };

  const renderLesson = (track) => {
    document.title = `${track.title}｜写作带背音频`;
    $("lesson-kicker").textContent = combined ? "合并版带背" : `第${track.lesson}次 · 写作带背音频`;
    $("lesson-title").textContent = track.title;
    $("audio-name").textContent = track.title;
    $("text-link").href = trackUrl(track, "text");
    if (combined) {
      $("lesson-back").href = "./combined.html?v=20261006-smallessay1";
      $("lesson-back").textContent = "返回合并版目录";
      $("lesson-description").textContent = `依次收听：${track.chapters.map((chapter) => chapter.title.replace(/\.mp3$/i, "")).join(" → ")}。先看文本，再听录音。`;
    }

    const audio = $("player");
    const playButton = $("play-button");
    const seek = $("seek");
    const status = $("play-status");
    const speed = $("speed");
    const volume = $("volume");
    const volumeControl = $("volume-control");
    const volumeHint = $("volume-hint");
    audio.src = new URL(`./${track.audioDir || "audio"}/${encodeURIComponent(track.file)}`, document.baseURI).href;
    audio.load();

    const syncTime = () => {
      $("current-time").textContent = timeText(audio.currentTime);
      $("duration").textContent = timeText(audio.duration);
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        seek.value = String(Math.round(audio.currentTime / audio.duration * 1000));
      }
    };
    audio.addEventListener("loadedmetadata", syncTime);
    audio.addEventListener("durationchange", syncTime);
    audio.addEventListener("timeupdate", syncTime);
    audio.addEventListener("ended", () => { playButton.textContent = "重播"; playButton.setAttribute("aria-label", "重播录音"); syncTime(); });
    audio.addEventListener("play", () => { playButton.textContent = "暂停"; playButton.setAttribute("aria-label", "暂停录音"); status.textContent = ""; });
    audio.addEventListener("pause", () => { if (!audio.ended) { playButton.textContent = "播放"; playButton.setAttribute("aria-label", "播放录音"); } });
    audio.addEventListener("error", () => { status.textContent = "音频暂时无法加载，请返回目录后重试。"; });
    playButton.addEventListener("click", async () => {
      if (!audio.paused) { audio.pause(); return; }
      if (audio.ended) audio.currentTime = 0;
      try { await audio.play(); }
      catch { status.textContent = "播放没有开始，请再点一次播放或检查音量。"; }
    });
    seek.addEventListener("input", () => {
      if (Number.isFinite(audio.duration) && audio.duration > 0) {
        audio.currentTime = Number(seek.value) / 1000 * audio.duration;
        syncTime();
      }
    });
    speed.addEventListener("change", () => { audio.playbackRate = Number(speed.value); });

    try {
      audio.volume = 0.5;
      const supported = Math.abs(audio.volume - 0.5) < 0.01;
      audio.volume = 1;
      volumeControl.hidden = !supported;
      volumeHint.hidden = supported;
    } catch {
      volumeControl.hidden = true;
      volumeHint.hidden = false;
    }
    volume.addEventListener("input", () => { audio.volume = Number(volume.value) / 100; });
  };

  const renderText = (track) => {
    document.title = `${track.title}｜先看文本`;
    $("text-kicker").textContent = combined ? "合并版带背 · 先看文本" : `第${track.lesson}次 · 先看文本`;
    $("text-title").textContent = track.title;
    $("audio-back").href = trackUrl(track, "lesson");
    $("audio-next").href = trackUrl(track, "lesson");
    const target = $("text-sections");
    target.replaceChildren();
    track.sections.forEach((section) => {
      const card = make("section", "text-card");
      card.append(make("h2", "", section.title));
      const list = make("ol", "sentence-list");
      section.sentences.forEach((sentence) => {
        const translation = window.BAOGE_WRITING_TRANSLATIONS?.[sentence];
        const item = make("li");
        item.append(make("span", "sentence-english", sentence));
        if (translation) item.append(make("span", "sentence-translation", `译：${translation}`));
        list.append(item);
      });
      const source = make("a", "source-link", "查看原模板与替换内容 ›");
      source.href = section.source;
      card.append(list, source);
      target.append(card);
    });
  };

  fetch(combined ? "./combined.json" : "./lessons.json", { cache: "no-store" })
    .then((response) => {
      if (!response.ok) throw new Error("lessons");
      return response.json();
    })
    .then((data) => {
      if (page === "split.html" || (page === "index.html" && $("lesson-list"))) return renderDirectory(data);
      const track = data.tracks.find((item) => item.id === id);
      if (!track) return showError("没有找到这次带背内容，请返回目录。");
      if (page === "lesson.html") renderLesson(track);
      if (page === "text.html") renderText(track);
    })
    .catch(() => showError("内容暂时无法加载，请返回目录后重试。"));
})();
