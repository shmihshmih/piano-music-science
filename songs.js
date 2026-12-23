'use strict';

document.addEventListener('previewend', clearSongHighlights);
function clearSongHighlights() {
  document.querySelectorAll('.song-chart .playing, .song-keys .playing').forEach(el => el.classList.remove('playing'));
  document.querySelector('.song-line.current')?.classList.remove('current');
}

const narrowMusic = matchMedia('screen and (max-width: 900px)');
const phoneMusic = matchMedia('screen and (max-width: 540px)');
function setupSong(article) {
  const chart = article.querySelector('.song-chart');
  const score = songScores[article.id.slice(5)];
  const meter = article.dataset.meter || '4/4';
  const compound = meter === '6/8';
  const waltz = meter === '3/4';
  const sections = new Map();
  if (article.dataset.refrain) {
    sections.set(0, 'Куплет');
    sections.set(Number(article.dataset.refrain) - 1, 'Припев');
  }
  if (score) {
    const credit = article.querySelector('h2 ~ p');
    if (credit && !credit.querySelector('a')) credit.classList.add('song-credit');
    const exercise = document.createElement('details');
    exercise.className = 'song-lesson';
    exercise.dataset.rhythm = article.dataset.rhythm || 'hold';
    exercise.dataset.keySigns = article.dataset.keySigns;
    exercise.dataset.bpm = article.dataset.bpm;
    exercise.innerHTML = '<summary>Отдельное упражнение на аккорды</summary>';
    exercise.append(chart.parentElement.cloneNode(true));
    while (chart.parentElement.nextElementSibling) exercise.append(chart.parentElement.nextElementSibling);
    article.append(exercise);
    exercise.addEventListener('toggle', () => {
      if (exercise.open && !exercise.querySelector('.song-sheet')) setupSong(exercise);
      if (!exercise.open) exercise.querySelectorAll('button').forEach(stopPreview);
    });
    let count = 0;
    for (const [title, chords] of score.parts) {
      sections.set(count, title);
      count += chords.split('|').length;
    }
    chart.textContent = score.parts.map(part => part[1]).join(' | ');
    article.dataset.tune = score.parts.map(part => part[2]).join(' ');
    article.dataset.rhythm = 'duet';
    const intro = document.createElement('p');
    intro.className = 'song-form';
    intro.textContent = 'Учебное переложение · ' + count + ' т. · ' +
      [...sections.values()].join(' → ') + '. ' + (score.version || '');
    chart.parentElement.before(intro);
    const source = document.createElement('a');
    source.className = 'footnote';
    source.href = score.source;
    source.textContent = 'Материал для сверки · ' + source.hostname;
    exercise.before(source);
  }
  const plan = songPlan(article);
  const bars = plan.chords;
  const meters = new Set(plan.bars.map(b => b.meter));
  const speeds = [...new Set(plan.bars.map(b => b.bpm))];
  const tempo = factor => speeds.map(bpm => Math.round(bpm * factor)).join(' → ');
  const offbeat = meters.size > 1 || meter === '2/4' ? 'На слабые доли' :
    waltz ? 'Вальс · на два и три' : 'На два и четыре';
  chart.replaceChildren();
  const positions = bars.map((bar, i) => bar.map((name, j) => {
    const symbol = document.createElement('span');
    symbol.textContent = name;
    chart.append(j ? ' ' : i ? ' | ' : '', symbol);
    return symbol;
  }));
  const panel = document.createElement('div');
  panel.innerHTML = `
    <div class="song-keys"></div>
    <div class="controls">
      <label>Как играть<select>
        ${article.dataset.tune ? '<option value="duet">Мелодия и бас</option><option value="solo">Мелодия</option><option value="bass">Только бас</option>' : ''}
        ${plan.piano ? '<option value="piano">Фортепиано по нотам · обе руки</option>' : ''}
        <option value="hold">Держать аккорд</option>
        <option value="pulse">На каждую долю</option>
        <option value="offbeat">${offbeat}</option>
        <option value="broken">Перебор восьмыми</option>
      </select></label>
      <button type="button" class="button primary">Послушать</button>
      <button type="button" class="button">Медленно</button>
    </div>
    <p class="song-default"></p>
    <figure class="score song-sheet">
      <div class="song-lines"></div>
      <figcaption aria-live="polite"></figcaption>
    </figure>`;
  chart.parentElement.after(panel);
  if (['fir-tree','little-tree','star','mary','frere','bridge','saints','deck','jingle'].includes(article.id.slice(5))) {
    const arrangeLink = document.createElement('a');
    arrangeLink.href = 'arrange.html?song=' + article.id.slice(5) + '#arranger';
    arrangeLink.textContent = 'Сыграть эту песню в 10 стилях';
    panel.append(arrangeLink);
  }
  const keys = panel.querySelector('.song-keys');
  const select = panel.querySelector('select');
  const initial = article.dataset.rhythm || 'hold';
  select.value = initial;
  const defaultOption = select.selectedOptions[0];
  defaultOption.defaultSelected = true;
  const instructions = {
    duet: 'Правая играет мелодию, левая ведёт бас по нижнему стану.',
    piano: article.dataset.pianoHint,
    solo: 'Играй только мелодию правой рукой. Левая отдыхает.',
    bass: 'Слушай бас левой руки и играй мелодию правой по верхнему стану.',
    hold: 'Левой возьми бас, правой одновременно три ноты. Держи до следующего обозначения.',
    pulse: 'Левой держи бас, правой повторяй аккорд на каждую долю.',
    offbeat: offbeat === 'На слабые доли' ? 'Левой играй бас, правой вступай на слабых долях.' : waltz ? 'Левой возьми бас на «раз», правой коротко сыграй на «два» и «три».' :
      'Левой возьми бас на «раз» и при смене аккорда. Правой коротко сыграй на «два» и «четыре».',
    broken: 'Левой держи бас. Правой играй восьмые снизу вверх и обратно к средней ноте.'
  };
  const kind = mode => ['duet', 'solo'].includes(mode) ? 'Мелодия' : 'Сопровождение без мелодии';
  panel.querySelector('.song-default').textContent =
    `По умолчанию — «${defaultOption.text}», ${tempo(1)} уд/мин. ${compound ? 'Один удар — три восьмые. ' : ''}${kind(initial)}. ${instructions[initial]}`;
  defaultOption.text += ' (по умолчанию)';
  const chords = new Map();
  for (const name of new Set(bars.flat())) {
    if (name === '—') continue;
    const [bass, ...right] = songVoicings[name].split(' ');
    const label = note => pitchName(readScorePitch(note).pitch);
    const midi = note => noteMidi(readScorePitch(note));
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'button';
    key.innerHTML = `<strong>${name}</strong><small>Левая · ${label(bass)}</small><small>Правая · ${right.map(label).join('–')}</small>`;
    keys.append(key);
    const chord = { key, bass: midi(bass), right: right.map(midi) };
    chords.set(name, chord);
    key.addEventListener('click', () => withSound((time, out) => {
      tone(chord.bass, time, 1.4, out, .1);
      chord.right.forEach(note => tone(note, time, 1.4, out, .09));
    }));
  }

  const lines = panel.querySelector('.song-lines');
  const buttons = panel.querySelectorAll('.controls button');
  if (article.dataset.tune) {
    const print = document.createElement('button');
    print.type = 'button';
    print.className = 'button';
    print.textContent = 'Печать нот / PDF';
    print.addEventListener('click', () => {
      document.body.classList.add('print-song');
      article.parentElement.classList.add('print-section');
      article.classList.add('print-target');
      window.print();
    });
    panel.querySelector('.controls').append(print);
  }
  const rows = [];
  let upper, lower;
  function showArrangement() {
    buttons.forEach(stopPreview);
    const mode = select.value;
    const melody = ['duet', 'solo', 'bass'].includes(mode);
    if (melody || mode === 'piano') {
      upper = melody ? plan.tune : plan.piano;
      lower = mode === 'solo' ? null : plan.bass;
    } else {
      upper = plan.accompaniment(mode);
      lower = plan.roots;
    }
    drawSongLines();
  }
  function drawSongLines() {
    const mode = select.value;
    const barsPerLine = phoneMusic.matches ? 1 : narrowMusic.matches ? 2 : 4;
    lines.replaceChildren();
    for (const {first, end, meter, label} of plan.ranges(barsPerLine, sections)) {
      if (sections.has(first)) {
        const title = document.createElement('h3');
        title.textContent = sections.get(first);
        lines.append(title);
      }
      const system = notes => plan.system(notes, first, end);
      const row = document.createElement('div');
      row.className = 'score-wide song-line';
      row.tabIndex = 0;
      const heading = document.createElement('strong');
      const change = plan.bars[first];
      heading.textContent = label + ' · ' + (meters.size > 1 ? meter + ' · ' : '') +
        (speeds.length > 1 ? change.bpm + ' уд/мин · ' : '') +
        bars.slice(first, end).map(bar => bar.join(' ')).join(' | ');
      const canvas = document.createElement('canvas');
      canvas.dataset.keySigns = article.dataset.keySigns;
      if (article.querySelector('.song-edition')) canvas.dataset.song = '1';
      canvas.toggleAttribute('data-continues', end < bars.length);
      canvas.setAttribute('aria-hidden', 'true');
      canvas.height = lower ? (['duet', 'bass'].includes(mode) && !score ? 195 : 170) : 110;
      if (plan.lowBass && lower === plan.bass) canvas.height = 215;
      const top = system(upper);
      const dense = top.some(n => n.value === 's' || n.value === 'de');
      canvas.width = 140 + (end - first) * (dense ? 310 : mode === 'broken' ? 236 : 178);
      row.append(heading, canvas);
      lines.append(row);
      drawScore(canvas, top, meter, lower && system(lower));
      for (let i = first; i < end; i++) rows[i] = row;
    }
    panel.querySelector('figcaption').textContent = mode === initial
      ? 'Верхний стан — правая рука, нижний — левая.'
      : 'Сейчас — «' + select.selectedOptions[0].text + '». ' + instructions[mode];
  }
  select.addEventListener('change', showArrangement);
  narrowMusic.addEventListener('change', drawSongLines);
  phoneMusic.addEventListener('change', drawSongLines);
  showArrangement();
  buttons.forEach((button, index) => {
    const speed = index ? .75 : 1;
    button.textContent += ' · ' + tempo(speed) + ' уд/мин';
    button.addEventListener('click', () => {
      const seconds = beat => plan.seconds(beat) / speed;
      togglePreview(button, plan.time / speed, (start, out) => {
        if (select.value !== 'bass') playVoice(upper, start, seconds, out);
        if (lower) playVoice(lower, start, seconds, out, .11);
        bars.forEach((bar, i) => bar.forEach((name, j) => {
          const { beat, length } = plan.bars[i];
          const time = start + seconds(beat + length * j / bar.length);
          setTimeout(() => {
            if (exampleOutput !== out) return;
            clearSongHighlights();
            positions[i][j].classList.add('playing');
            rows[i].classList.add('current');
            chords.get(name)?.key.classList.add('playing');
          }, (time - audio.currentTime) * 1000);
        }));
      });
    });
  });
}

document.querySelectorAll('article[id^="song-"]').forEach(setupSong);
window.addEventListener('afterprint', () => {
  document.body.classList.remove('print-song');
  document.querySelectorAll('.print-section').forEach(el => el.classList.remove('print-section'));
  document.querySelectorAll('.print-target').forEach(el => el.classList.remove('print-target'));
});

document.body.classList.add('ready');
