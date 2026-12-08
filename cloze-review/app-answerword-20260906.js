(() => {
  const tabs = Array.from(document.querySelectorAll("[data-passage-tab]"));
  const panels = Array.from(document.querySelectorAll("[data-passage-panel]"));
  const questionGroups = Array.from(document.querySelectorAll("[data-question-group]"));

  if (!tabs.length || !panels.length) return;

  const activateQuestion = (group, questionNumber) => {
    const questionTabs = Array.from(group.querySelectorAll("[data-question-tab]"));
    const questionPanels = Array.from(group.querySelectorAll("[data-question-panel]"));
    const selectedTab = questionTabs.find((tab) => tab.dataset.questionTab === questionNumber);
    const selectedPanel = questionPanels.find((panel) => panel.dataset.questionPanel === questionNumber);
    if (!selectedTab || !selectedPanel) return;

    questionTabs.forEach((tab) => {
      const isSelected = tab === selectedTab;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });

    questionPanels.forEach((panel) => {
      panel.hidden = panel !== selectedPanel;
    });
  };

  questionGroups.forEach((group) => {
    const questionTabs = Array.from(group.querySelectorAll("[data-question-tab]"));
    questionTabs.forEach((tab, index) => {
      tab.addEventListener("click", () => activateQuestion(group, tab.dataset.questionTab));
      tab.addEventListener("keydown", (event) => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        let nextIndex = index;
        if (event.key === "ArrowLeft") nextIndex = (index - 1 + questionTabs.length) % questionTabs.length;
        if (event.key === "ArrowRight") nextIndex = (index + 1) % questionTabs.length;
        if (event.key === "Home") nextIndex = 0;
        if (event.key === "End") nextIndex = questionTabs.length - 1;
        questionTabs[nextIndex].focus();
        activateQuestion(group, questionTabs[nextIndex].dataset.questionTab);
      });
    });
  });

  const activatePassage = (passageNumber, updateHash = true) => {
    const selectedTab = tabs.find((tab) => tab.dataset.passageTab === passageNumber);
    const selectedPanel = panels.find((panel) => panel.dataset.passagePanel === passageNumber);
    if (!selectedTab || !selectedPanel) return;

    tabs.forEach((tab) => {
      const isSelected = tab === selectedTab;
      tab.setAttribute("aria-selected", String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });

    panels.forEach((panel) => {
      panel.hidden = panel !== selectedPanel;
    });

    if (updateHash) {
      history.replaceState(null, "", `#passage-${passageNumber}`);
    }
  };

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => activatePassage(tab.dataset.passageTab));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      let nextIndex = index;
      if (event.key === 'ArrowLeft') nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'ArrowRight') nextIndex = (index + 1) % tabs.length;
      if (event.key === 'Home') nextIndex = 0;
      if (event.key === 'End') nextIndex = tabs.length - 1;
      tabs[nextIndex].focus();
      activatePassage(tabs[nextIndex].dataset.passageTab);
    });
  });

  const hashMatch = window.location.hash.match(/^#passage-(\d+)$/);
  activatePassage(hashMatch ? hashMatch[1] : "1", false);
})();
