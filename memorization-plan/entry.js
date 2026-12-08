(() => {
  'use strict';
  const label = document.querySelector('#memorization-entry-period');
  if (!label) return;
  const refresh = async () => {
    try {
      const r = await fetch('/baoge/reading-review/memorization-plan/api/state', {credentials:'same-origin', cache:'no-store'});
      if (!r.ok) return;
      const data = await r.json();
      const md = v => `${+v.slice(5,7)}月${+v.slice(8,10)}日`;
      if (data.plan) {
        const p = data.plan;
        label.textContent = p.todayTask ? `今天 · ${p.todayTask.roundName}第${p.todayTask.day}天` : `${md(p.rounds[0].startDate)}—${md(p.rounds[2].endDate)} · 查看我的安排`;
      }
    } catch (_) { /* Original center remains usable. */ }
  };
  window.addEventListener('pageshow', refresh);
})();
