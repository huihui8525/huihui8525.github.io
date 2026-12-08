(() => {
  'use strict';

  const pageNo = Number(location.pathname.match(/\/homework\/combined\/models\/(9|10)\/?$/)?.[1]);
  const content = {
    9: {
      title: '第9次独立讲解笔记',
      label: '英语一第9次小作文',
      duration: 450.899583,
      audio: '/baoge/reading-review/writing-templates/homework/combined/assets/audio/model-9-explanation.mp3',
      notes: [
        { time: 0, label: '审题与格式', kind: 'strategy', title: '1. 审题：这是告示，不是书信',
          lines: ['题干要求 write a notice，应采用告示格式：居中的标题、靠右的日期、三段正文和机构署名。', '正文内容可以调用题干下方现有的“说明三句”和“招募三句”；那两个按钮与本讲解笔记相互独立。'] },
        { time: 83, label: '标题与日期', kind: 'format', title: '2. 标题居中，日期靠右',
          lines: ['标题写 Notice，首字母大写；本题日期写 May 1st, 2020。不要把日期写进正文。'],
          english: ['Notice', 'May 1st, 2020'] },
        { time: 108, label: '第一段目的', kind: 'recommended', title: '3. 第一段：说明告示目的',
          lines: ['直接从题干提取“通知国际学生即将举行歌唱比赛”这一任务。The purpose ... is to 后接动词原形 inform。'],
          english: ['The purpose of this notice is to inform the international students about the upcoming singing contest.'] },
        { time: 169, label: '第二段说明', kind: 'recommended', title: '4. 第二段：交代比赛信息',
          lines: ['录音依次说明比赛包含的环节、举办时间地点和活动目的。写作时可用 As for X、X is to be held、It aims to 三个句型，具体内容须与本题对应。', '范文中的比赛环节是预赛、决赛表演和颁奖；举办地点是礼堂，时间是5月10日晚上7点。'],
          english: ['As for the contest, it mainly includes a preliminary round, a final performance and a prize-giving session.', 'The contest is to be held in the auditorium at 7 p.m. on May 10th.'] },
        { time: 313, label: '比赛目的句', kind: 'error', title: '5. It aims to 后面接并列动词原形',
          lines: ['模板中的 do A、do B、do C 是占位写法；套用到本题时要改为实际动作：arouse、enrich、strengthen。'],
          english: ['It aims to arouse students’ interest in music, enrich their campus life and strengthen connections among students.'] },
        { time: 342, label: '招募志愿者', kind: 'recommended', title: '6. 用招募句补充完整告示',
          lines: ['即使题干没有明说招募，也可围绕本次比赛合理补充志愿者信息。写职责时，include 后的动词写成 -ing：preparing 与 talking 并列。'],
          english: ['Several volunteers are needed for this contest.', 'The main duties include preparing the necessary materials and talking with the people involved.', 'Applicants should be patient and responsible.'] },
        { time: 401, label: '第三段与署名', kind: 'format', title: '7. 联系方式和机构署名',
          lines: ['第三段给出了解更多信息的方式，并以邀请参与结束。落款不是 Li Ming，而是题干给出的学生会：The Student Union；T、S、U 大写，后面不加句号。'],
          english: ['Those who are interested can call 12345678 for further information. Come on and join us now!', 'The Student Union'] },
      ],
      mustKnow: ['告示格式：标题、日期、三段正文、机构署名。', '第二段可组合说明三句与招募三句。', 'is to inform、aims to arouse 等 to 后用动词原形；duties include 后用 preparing、talking 等 -ing 形式。'],
    },
    10: {
      title: '第10次独立讲解笔记',
      label: '英语一第10次大作文',
      duration: 407.353458,
      audio: '/baoge/reading-review/writing-templates/homework/combined/assets/model10-grading9-10-20261016/homework/combined/assets/audio/model-10-explanation.mp3',
      notes: [
        { time: 28, label: '审题与框架', kind: 'strategy', title: '1. 漫画题先定三段框架',
          lines: ['题干给的是漫画，采用模板二“漫画意义分析”：第一段描述漫画，第二段分析意义，第三段发表评论。录音提醒英语二同学也可练习，以防出现漫画题。', '第二段主题句、获益句、研究句三句通常已经足够；本页另外保留基础版升华句。'] },
        { time: 87, label: '第一段对象一', kind: 'recommended', title: '2. 先写说“累了”的登山者',
          lines: ['先交代人物的位置、动作和他说的话。on the way up the mountain 可以简化为 on the mountain；不会写 hiker，也可写 a young man。'],
          english: ['As is vividly depicted, on the way up the mountain, a tired hiker is sitting on the steps with his head in his hands and saying, “I’m exhausted. I don’t want to go any farther.”'] },
        { time: 191, label: '对象二与图注', kind: 'recommended', title: '3. 再写递水的人和图注',
          lines: ['用 Meanwhile 衔接第二个人。handing him a bottle of water 强调递水；不会用 hand 时可改写为 giving。最后用 The caption reads 引出图注。'],
          english: ['Meanwhile, another hiker is handing him a bottle of water and replying, “Come on! Take a break and then keep going.”', 'The caption reads, “On the Way.”'] },
        { time: 242, label: '第二段主题句', kind: 'strategy', title: '4. 主题句：写出“面对挫折仍然坚持”',
          lines: ['在 broader significance of 后填本题主题 perseverance in the face of setbacks。录音还提到 persistence 可表达“坚持”。'],
          english: ['Beyond its surface meaning, the cartoon draws attention to the broader significance of perseverance in the face of setbacks.'] },
        { time: 262, label: '第二段获益句', kind: 'recommended', title: '5. 获益句：including 后接三个 -ing 短语',
          lines: ['录音强调 including 后的动词用 -ing。录音口头按“前景、竞争力、潜能”举例；本页书面范文依新版英语一记忆密码调整为“竞争力、前景、潜能”，三类益处一致，先后顺序不同。'],
          english: ['including strengthening competitiveness, improving their prospects for personal and professional success and realizing one’s full potential'] },
        { time: 294, label: '研究句', kind: 'recommended', title: '6. 研究句：个人成长类',
          lines: ['写坚持的人在自我管理、适应能力和长期个人成长方面，往往会取得更好的结果。'],
          english: ['A growing body of research suggests that individuals who persevere in the face of setbacks tend to achieve better outcomes in terms of self-management, adaptability and long-term personal growth.'] },
        { time: 307, label: '升华句', kind: 'strategy', title: '7. 升华句：影响会长期积累',
          lines: ['这句是本页第四句；录音说明“这些影响并非立刻出现，而是逐渐积累、持续塑造未来”。时间紧时可先保证前三句。'],
          english: ['More importantly, these effects are not immediate but accumulative over time, continually shaping the future.'] },
        { time: 332, label: '第三段评论', kind: 'recommended', title: '8. 第三段：重申主题，落实行动',
          lines: ['Taken together 重申坚持的重要性。The key is to translate this recognition into practice 提出行动路径。录音说明 through 后的具体措施，以及末句 contribute to 后的延伸内容，可根据篇幅取舍。'],
          english: ['The key is to translate this recognition into practice through thoughtful choices, sustained effort and consistent action.', 'In this way, those benefits can be more fully realized over time and contribute to personal growth and long-term development.'] },
      ],
      mustKnow: ['第一段按说话顺序写两位登山者，再补图注。', '第二段按主题句、获益句、研究句组织；时间允许再写升华句。', '获益句 including 后三个动词均用 -ing；第三段围绕行动和长期效果收束。'],
    },
  }[pageNo];

  if (!content) return;
  const header = document.querySelector('.homework-model-header');
  if (!header || document.querySelector(`[data-homework-explanation="combined-model${pageNo}"]`)) return;

  function make(tag, className, value) {
    const element = document.createElement(tag);
    if (className) element.className = className;
    if (value !== undefined) element.textContent = value;
    return element;
  }

  const panelId = `homework-explanation-combined-model${pageNo}`;
  const opener = make('button', 'homework-explanation-button');
  opener.type = 'button';
  opener.setAttribute('aria-expanded', 'false');
  opener.setAttribute('aria-controls', panelId);
  const badge = make('span', 'homework-explanation-badge', '讲');
  badge.setAttribute('aria-hidden', 'true');
  opener.append(badge, make('span', '', '八哥的讲解'));
  header.querySelector('h2').after(opener);

  const panel = make('div', 'homework-explanation-panel');
  panel.id = panelId;
  panel.dataset.homeworkExplanation = `combined-model${pageNo}`;
  panel.hidden = true;
  const audio = make('audio');
  audio.preload = 'metadata';
  audio.src = content.audio;
  audio.setAttribute('aria-label', `八哥的讲解：${content.label}`);
  panel.append(audio);

  const head = make('div', 'homework-explanation-head');
  head.append(make('strong', '', '八哥讲解音频'), make('span', '', `约${Math.round(content.duration / 60)}分钟`));
  panel.append(head);
  const timeline = make('div', 'homework-explanation-timeline');
  const play = make('button', 'homework-explanation-play');
  play.type = 'button';
  play.setAttribute('aria-label', '播放八哥讲解');
  const icon = make('span', 'homework-explanation-play-icon', '▶');
  icon.setAttribute('aria-hidden', 'true');
  play.append(icon, make('span', 'homework-explanation-play-text', '播放'));
  const current = make('span', 'homework-explanation-time homework-explanation-current', '00:00');
  const progress = make('input', 'homework-explanation-progress');
  progress.type = 'range';
  progress.min = '0';
  progress.max = String(content.duration);
  progress.step = '0.1';
  progress.value = '0';
  progress.setAttribute('aria-label', '讲解播放进度');
  const endSeconds = Math.ceil(content.duration);
  const duration = make('span', 'homework-explanation-time homework-explanation-duration',
    `${String(Math.floor(endSeconds / 60)).padStart(2, '0')}:${String(endSeconds % 60).padStart(2, '0')}`);
  timeline.append(play, current, progress, duration);
  panel.append(timeline);

  const settings = make('div', 'homework-explanation-settings');
  const volume = make('label', 'homework-explanation-volume');
  const volumeInput = make('input');
  volumeInput.type = 'range';
  volumeInput.min = '0';
  volumeInput.max = '1';
  volumeInput.step = '0.05';
  volumeInput.value = '1';
  volumeInput.setAttribute('aria-label', '讲解音量');
  volume.append(make('span', '', '音量'), volumeInput, make('output', '', '100%'));
  const speeds = make('div', 'homework-explanation-speed');
  speeds.setAttribute('role', 'group');
  speeds.setAttribute('aria-label', '讲解播放速度');
  speeds.append(make('span', 'homework-explanation-speed-label', '倍速'));
  for (const rate of [1, 1.5]) {
    const button = make('button', 'homework-explanation-rate', `${rate}倍速`);
    button.type = 'button';
    button.dataset.rate = String(rate);
    button.setAttribute('aria-pressed', String(rate === 1));
    speeds.append(button);
  }
  settings.append(volume, speeds);
  panel.append(settings);
  const status = make('p', 'homework-explanation-status');
  status.setAttribute('role', 'status');
  status.setAttribute('aria-live', 'polite');
  status.hidden = true;
  panel.append(status);

  const notes = make('section', 'homework-explanation-notes');
  notes.dataset.homeworkNote = `combined-model${pageNo}`;
  notes.lang = 'zh-CN';
  const noteTitleId = `homework-note-title-model${pageNo}`;
  notes.setAttribute('aria-labelledby', noteTitleId);
  const heading = make('header', 'homework-note-heading');
  heading.append(make('span', 'homework-note-kicker', '独立查看'));
  const noteTitle = make('h3', '', content.title);
  noteTitle.id = noteTitleId;
  heading.append(noteTitle, make('p', '', '点击讲点只展开或收起笔记；不会改变上方音频的进度或播放状态。'));
  notes.append(heading);
  const nav = make('nav', 'homework-note-nav');
  nav.setAttribute('aria-label', '讲解笔记时间导航');
  const grid = make('div', 'homework-note-grid');
  for (let index = 0; index < content.notes.length; index += 1) {
    const note = content.notes[index];
    const id = `homework-note-model${pageNo}-${index + 1}`;
    const button = make('button', 'homework-note-time',
      `${String(Math.floor(note.time / 60)).padStart(2, '0')}:${String(note.time % 60).padStart(2, '0')} ${note.label}`);
    button.type = 'button';
    button.dataset.homeworkNoteTime = String(note.time);
    button.dataset.homeworkNoteTarget = id;
    button.setAttribute('aria-controls', id);
    button.setAttribute('aria-expanded', 'false');
    nav.append(button);
    const card = make('section', `homework-note-card homework-note-card--${note.kind}`);
    card.id = id;
    card.dataset.homeworkNotePanel = '';
    card.hidden = true;
    card.append(make('h4', '', note.title));
    for (const line of note.lines) card.append(make('p', '', line));
    for (const line of note.english || []) {
      const english = make('p', 'homework-note-english', line);
      english.lang = 'en';
      card.append(english);
    }
    grid.append(card);
  }
  notes.append(nav);
  const noteStatus = make('p', 'homework-note-status');
  noteStatus.setAttribute('role', 'status');
  noteStatus.setAttribute('aria-live', 'polite');
  notes.append(noteStatus, grid);
  const summary = make('details', 'homework-note-summary');
  summary.append(make('summary', '', '本次必须会（点击展开）'));
  const list = make('ol');
  for (const line of content.mustKnow) list.append(make('li', '', line));
  summary.append(list);
  notes.append(summary);
  panel.append(notes);
  header.after(panel);
  document.body.dataset[`model${pageNo}Explanation`] = 'rendered';
})();
