"use strict";
const player = document.getElementById("player");
const rate = document.getElementById("rate");
const retry = document.getElementById("retry");
const error = document.getElementById("error");
rate.addEventListener("change", () => {
  player.defaultPlaybackRate = player.playbackRate = Number(rate.value);
});
player.addEventListener("ratechange", () => {
  const chosen = Array.from(rate.options).find(option => Number(option.value) === player.playbackRate);
  if (chosen) rate.value = chosen.value;
});
function showMediaState() {
  error.hidden = retry.hidden = !player.error;
}
player.addEventListener("error", showMediaState);
player.addEventListener("loadedmetadata", showMediaState);
retry.addEventListener("click", () => player.load());
showMediaState();
