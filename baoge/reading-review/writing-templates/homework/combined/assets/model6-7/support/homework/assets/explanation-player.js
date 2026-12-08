(() => {
  'use strict';

  const formatTime = value => {
    if (!Number.isFinite(value) || value < 0) return '00:00';
    const seconds = Math.floor(value);
    return `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
  };

  const SEEK_TOLERANCE_SECONDS = 2.5;
  const SEEK_TIMEOUT_MS = 2200;

  document.querySelectorAll('.homework-explanation-panel[data-homework-explanation]').forEach(panel => {
    if (!panel.id) return;
    const opener = [...document.querySelectorAll('.homework-explanation-button[aria-controls]')]
      .find(button => button.getAttribute('aria-controls') === panel.id);
    const audio = panel.querySelector('audio');
    const play = panel.querySelector('.homework-explanation-play');
    const playIcon = panel.querySelector('.homework-explanation-play-icon');
    const playText = panel.querySelector('.homework-explanation-play-text');
    const current = panel.querySelector('.homework-explanation-current');
    const duration = panel.querySelector('.homework-explanation-duration');
    const progress = panel.querySelector('.homework-explanation-progress');
    const volume = panel.querySelector('.homework-explanation-volume input');
    const volumeValue = panel.querySelector('.homework-explanation-volume output');
    const rates = [...panel.querySelectorAll('.homework-explanation-rate')];
    const status = panel.querySelector('.homework-explanation-status');
    if (!opener || !audio || !play || !playIcon || !playText || !current || !duration || !progress || !volume || !volumeValue || !status) return;

    let scrubbing = false;
    let lastCommitTarget = null;
    let lastCommitAt = 0;
    let seekNoticeTimer = null;

    const showStatus = message => {
      status.textContent = message;
      status.hidden = false;
    };
    const clearStatus = () => { status.hidden = true; };
    const seekableRanges = () => {
      const ranges = [];
      for (let index = 0; index < audio.seekable.length; index += 1) {
        ranges.push([audio.seekable.start(index), audio.seekable.end(index)]);
      }
      return ranges;
    };
    const canSeekTo = target => seekableRanges().some(([start, end]) => (
      target >= start - SEEK_TOLERANCE_SECONDS && target <= end + SEEK_TOLERANCE_SECONDS
    ));
    const syncSeekAvailability = () => {
      const ready = Number.isFinite(audio.duration) && audio.duration > 0 && seekableRanges().some(([, end]) => end > 0);
      progress.disabled = !ready;
      progress.setAttribute('aria-disabled', String(!ready));
      progress.title = ready ? '拖动可跳转讲解位置' : '音频正在准备，暂时不能拖动';
      if (ready && status.dataset.seekWaiting === 'true') clearStatus();
      if (ready) delete status.dataset.seekWaiting;
      return ready;
    };
    const scheduleSeekNotice = () => {
      if (seekNoticeTimer !== null) window.clearTimeout(seekNoticeTimer);
      seekNoticeTimer = window.setTimeout(() => {
        seekNoticeTimer = null;
        if (!syncSeekAvailability() && Number.isFinite(audio.duration)) {
          status.dataset.seekWaiting = 'true';
          showStatus('音频可播放；拖动功能仍在准备，请稍后重试。');
        }
      }, 2000);
    };

    const pauseOthers = () => {
      document.querySelectorAll('audio').forEach(other => {
        if (other !== audio) other.pause();
      });
    };
    const syncPlayState = () => {
      const playing = !audio.paused && !audio.ended;
      playIcon.textContent = playing ? 'Ⅱ' : '▶';
      playText.textContent = playing ? '暂停' : '播放';
      play.setAttribute('aria-label', playing ? '暂停八哥讲解' : '播放八哥讲解');
    };
    const syncTimeline = () => {
      if (!scrubbing) current.textContent = formatTime(audio.currentTime);
      if (Number.isFinite(audio.duration)) {
        progress.max = String(audio.duration);
        duration.textContent = formatTime(Math.ceil(audio.duration));
      }
      if (!scrubbing) progress.value = String(audio.currentTime || 0);
      progress.setAttribute('aria-valuetext', `${current.textContent} / ${duration.textContent}`);
      syncSeekAvailability();
    };
    const waitForSeek = target => new Promise(resolve => {
      if (Math.abs(audio.currentTime - target) <= SEEK_TOLERANCE_SECONDS && !audio.seeking) {
        resolve(true);
        return;
      }
      let settled = false;
      const finish = result => {
        if (settled) return;
        settled = true;
        window.clearTimeout(timer);
        audio.removeEventListener('seeked', onSeeked);
        audio.removeEventListener('timeupdate', onTimeUpdate);
        resolve(result);
      };
      const verify = () => finish(Math.abs(audio.currentTime - target) <= SEEK_TOLERANCE_SECONDS);
      const onSeeked = () => verify();
      const onTimeUpdate = () => {
        if (Math.abs(audio.currentTime - target) <= SEEK_TOLERANCE_SECONDS) finish(true);
      };
      const timer = window.setTimeout(verify, SEEK_TIMEOUT_MS);
      audio.addEventListener('seeked', onSeeked, { once: true });
      audio.addEventListener('timeupdate', onTimeUpdate);
    });
    const seekTo = async (rawTarget, options = {}) => {
      const target = Number(rawTarget);
      if (!Number.isFinite(target) || !Number.isFinite(audio.duration) || audio.duration <= 0) {
        return { ok: false, played: false, reason: '音频时长尚未读取完成，请稍后重试。' };
      }
      const clamped = Math.max(0, Math.min(target, Math.max(0, audio.duration - 0.05)));
      if (!syncSeekAvailability() || !canSeekTo(clamped)) {
        return { ok: false, played: false, reason: '当前音频尚未支持跳转，请先播放片刻后再试。' };
      }

      pauseOthers();
      let playPromise = null;
      try {
        if (typeof audio.fastSeek === 'function') audio.fastSeek(clamped);
        else audio.currentTime = clamped;
        if (options.play) playPromise = audio.play().then(() => true, () => false);
      } catch (_) {
        return { ok: false, played: false, reason: '跳转失败，请刷新页面后重试。' };
      }

      const ok = await waitForSeek(clamped);
      const played = playPromise ? await playPromise : !audio.paused;
      if (!ok && options.play && !audio.paused) audio.pause();
      syncTimeline();
      return {
        ok,
        played,
        reason: ok ? '' : '跳转未生效，请检查网络后重试。',
      };
    };
    const start = async () => {
      pauseOthers();
      if (audio.ended) audio.currentTime = 0;
      try {
        await audio.play();
        clearStatus();
      } catch (_) {
        showStatus('请点击播放按钮开始收听');
      }
    };

    opener.addEventListener('click', () => {
      const opening = panel.hidden;
      panel.hidden = !opening;
      opener.setAttribute('aria-expanded', String(opening));
      if (opening) start();
      else audio.pause();
    });
    play.addEventListener('click', () => {
      if (audio.paused || audio.ended) start();
      else audio.pause();
    });
    const commitProgress = async () => {
      const target = Number(progress.value);
      const now = Date.now();
      if (lastCommitTarget === target && now - lastCommitAt < 250) return;
      lastCommitTarget = target;
      lastCommitAt = now;
      scrubbing = false;
      const result = await seekTo(target);
      if (result.ok) clearStatus();
      else showStatus(result.reason);
      syncTimeline();
    };
    progress.addEventListener('pointerdown', () => { scrubbing = true; });
    progress.addEventListener('input', () => {
      scrubbing = true;
      current.textContent = formatTime(Number(progress.value));
      progress.setAttribute('aria-valuetext', `${current.textContent} / ${duration.textContent}`);
    });
    progress.addEventListener('change', commitProgress);
    progress.addEventListener('pointerup', commitProgress);
    progress.addEventListener('pointercancel', () => {
      scrubbing = false;
      syncTimeline();
    });
    volume.addEventListener('input', () => {
      audio.volume = Number(volume.value);
      volumeValue.value = `${Math.round(audio.volume * 100)}%`;
    });
    rates.forEach(button => button.addEventListener('click', () => {
      const rate = Number(button.dataset.rate);
      audio.playbackRate = rate;
      rates.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
    }));
    audio.addEventListener('loadedmetadata', () => {
      syncTimeline();
      scheduleSeekNotice();
    });
    audio.addEventListener('durationchange', syncTimeline);
    audio.addEventListener('progress', syncSeekAvailability);
    audio.addEventListener('canplay', syncSeekAvailability);
    audio.addEventListener('seeking', () => panel.dataset.explanationState = 'seeking');
    audio.addEventListener('seeked', () => panel.dataset.explanationState = 'ready');
    audio.addEventListener('timeupdate', syncTimeline);
    audio.addEventListener('play', syncPlayState);
    audio.addEventListener('pause', syncPlayState);
    audio.addEventListener('ended', () => {
      syncPlayState();
      syncTimeline();
    });
    audio.addEventListener('error', () => {
      showStatus('讲解音频暂时无法播放，请刷新重试');
    });
    window.addEventListener('pagehide', () => audio.pause());
    audio.volume = 1;
    audio.playbackRate = 1;
    progress.disabled = true;
    progress.setAttribute('aria-disabled', 'true');
    syncPlayState();
    syncTimeline();
    panel.homeworkSeekTo = seekTo;
    scheduleSeekNotice();
    panel.dataset.explanationState = 'ready';
  });
})();
