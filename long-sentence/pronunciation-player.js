(function () {
  const buttons = document.querySelectorAll(".pronunciation-button");

  buttons.forEach((button) => {
    const audio = new Audio(button.dataset.audioSrc);
    button._audio = audio;

    button.addEventListener("click", () => {
      buttons.forEach((activeButton) => {
        if (activeButton !== button && activeButton._audio && !activeButton._audio.paused) {
          activeButton._audio.pause();
          activeButton._audio.currentTime = 0;
          activeButton.classList.remove("is-playing");
        }
      });

      if (audio.paused) {
        audio.play();
        button.classList.add("is-playing");
      } else {
        audio.pause();
        button.classList.remove("is-playing");
      }
    });

    audio.addEventListener("ended", () => {
      button.classList.remove("is-playing");
    });
  });
})();
