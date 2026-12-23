'use strict';

document.querySelectorAll('.stage-foot').forEach((footer,i)=>{
  const exam=document.createElement('a');
  exam.href='path.html?exam='+(i+1)+'#exams';
  exam.textContent='Экзамен '+(i+1);
  footer.firstElementChild.after(exam);
});

function connectPitchComparison(section, low, high, firstNote) {
  const diagram = section.querySelector('.instrument-scroll');
  const table = diagram.querySelector('table');
  const pianoScroll = section.querySelector('.key-scroll');
  const output = section.querySelector('output');
  const positions = new Map();
  table.querySelectorAll('button[data-midi]').forEach((button) => {
    const midi = Number(button.dataset.midi);
    if (!positions.has(midi)) positions.set(midi, []);
    positions.get(midi).push(button);
  });
  const piano = makeKeyboard(pianoScroll.querySelector('.keys'), low, high, 22, (midi) => selectNote(midi, 'piano'));
  piano.forEach((key) => key.setAttribute('aria-pressed', 'false'));
  let selected = [];

  function visible(button, scroll) {
    const { left, right } = button.getBoundingClientRect();
    const bounds = scroll.getBoundingClientRect();
    return left >= bounds.left && right <= bounds.left + scroll.clientWidth;
  }

  function center(button, scroll) {
    const bounds = button.getBoundingClientRect();
    scroll.scrollLeft += bounds.left - scroll.getBoundingClientRect().left + (bounds.width - scroll.clientWidth) / 2;
  }

  function selectNote(midi, source) {
    const matches = positions.get(midi) || [];
    const key = piano.get(midi);
    selected.forEach((button) => button.setAttribute('aria-pressed', 'false'));
    selected = [key, ...matches];
    selected.forEach((button) => button.setAttribute('aria-pressed', 'true'));
    const labels = matches.length ? matches.map((button) => button.dataset.position) : ['За пределами показанной раскладки'];
    output.textContent = [midiLabel(midi), ...labels].join(' · ');
    if (source === 'piano' && matches.length && !matches.some((button) => visible(button, diagram))) {
      center(matches[0], diagram);
    }
    if (source === 'diagram' && !visible(key, pianoScroll)) center(key, pianoScroll);
    if (source) withSound((time, out) => tone(midi, time, .55, out), false);
  }

  table.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-midi]');
    if (button) selectNote(Number(button.dataset.midi), 'diagram');
  });
  table.addEventListener('focusin', (event) => {
    if (!event.target.matches('button[data-midi]')) return;
    table.querySelector('button[tabindex="0"]').tabIndex = -1;
    event.target.tabIndex = 0;
  });
  table.addEventListener('keydown', (event) => {
    if (!event.target.matches('button[data-midi]')) return;
    const cell = event.target.parentElement;
    const row = cell.parentElement;
    const column = cell.cellIndex;
    const destinations = {
      ArrowLeft: row.cells[column - 1], ArrowRight: row.cells[column + 1],
      ArrowUp: row.previousElementSibling?.cells[column], ArrowDown: row.nextElementSibling?.cells[column],
      Home: row.cells[1], End: row.cells[row.cells.length - 1]
    };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    destinations[event.key]?.querySelector('button')?.focus();
  });
  selectNote(firstNote);
  requestAnimationFrame(() => {
    if (!visible(piano.get(firstNote), pianoScroll)) center(piano.get(firstNote), pianoScroll);
  });
}

function setupGuitar() {
  const neck = byId('guitar-neck');
  const openStrings = [64, 59, 55, 50, 45, 40];
  const lastFret = 12;
  const columnGroup = document.createElement('colgroup');
  const header = neck.createTHead().insertRow();
  for (let fret = -1; fret <= lastFret; fret++) {
    const column = document.createElement('col');
    if (fret > 0) {
      // Frets 1–12 take up 84% of the table and narrow toward the bridge.
      const width = 168 * (2 ** (-(fret - 1) / 12) - 2 ** (-fret / 12));
      column.style.width = width + '%';
    }
    columnGroup.append(column);
    const label = document.createElement('th');
    label.scope = 'col';
    label.textContent = fret < 0 ? 'Струна' : fret;
    header.append(label);
  }
  neck.prepend(columnGroup);

  const body = neck.createTBody();
  openStrings.forEach((open, index) => {
    const row = body.insertRow();
    row.style.setProperty('--string-width', 1 + index * .23 + 'px');
    const string = index + 1;
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = string;
    row.append(heading);
    for (let fret = 0; fret <= lastFret; fret++) {
      const midi = open + fret;
      const pitch = spelled(keyboard[midi % 12]);
      const button = document.createElement('button');
      const label = document.createElement('span');
      label.textContent = fret === 0 ? pitch + (Math.floor(midi / 12) - 1) : pitch;
      button.type = 'button';
      button.className = 'guitar-fret';
      button.tabIndex = string === 2 && fret === 1 ? 0 : -1;
      button.dataset.string = string;
      button.dataset.fret = fret;
      button.dataset.midi = midi;
      button.dataset.position = fret === 0 ? `${string}-я открытая струна` : `${string}-я струна, ${fret}-й лад`;
      button.setAttribute('aria-label', `${button.dataset.position}, ${midiLabel(midi)}`);
      button.setAttribute('aria-pressed', 'false');
      button.append(label);
      const cell = row.insertCell();
      if ((index === 2 && [3, 5, 7, 9].includes(fret)) || (fret === 12 && [1, 3].includes(index))) {
        cell.setAttribute('data-marker', '');
      }
      cell.append(button);
    }
  });
  connectPitchComparison(byId('guitar'), openStrings.at(-1), openStrings[0] + lastFret, 60);
}
setupGuitar();

function setupHarmonica() {
  const table = byId('harmonica-face');
  const layout = [
    { label: 'Выдох', breath: 'blow', notes: 'C4 E4 G4 C5 E5 G5 C6 E6 G6 C7' },
    { label: 'Вдох', breath: 'draw', notes: 'D4 G4 B4 D5 F5 A5 B5 D6 F6 A6' }
  ];
  const columns = document.createElement('colgroup');
  const head = table.createTHead().insertRow();
  for (let hole = 0; hole <= 10; hole++) {
    columns.append(document.createElement('col'));
    const heading = document.createElement('th');
    heading.scope = 'col';
    heading.textContent = hole === 0 ? 'Отверстие' : hole;
    head.append(heading);
  }
  table.prepend(columns);
  const body = table.createTBody();
  layout.forEach(({ label, breath, notes }) => {
    const row = body.insertRow();
    const heading = document.createElement('th');
    heading.scope = 'row';
    heading.textContent = label;
    row.append(heading);
    notes.split(' ').forEach((note, index) => {
      const hole = index + 1;
      const midi = midiOf(note.slice(0, -1), Number(note.at(-1)));
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'harmonica-note';
      button.tabIndex = breath === 'blow' && hole === 3 ? 0 : -1;
      button.dataset.hole = hole;
      button.dataset.breath = breath;
      button.dataset.midi = midi;
      button.dataset.position = `отверстие ${hole}, ${label.toLowerCase()}`;
      button.setAttribute('aria-label', `${button.dataset.position}, ${midiLabel(midi)}`);
      button.setAttribute('aria-pressed', 'false');
      button.textContent = note;
      row.insertCell().append(button);
    });
  });
  connectPitchComparison(byId('harmonica'), 60, 96, 67);
}
setupHarmonica();

const stages = [...document.querySelectorAll('article.stage')];
const stageLinks = [...document.querySelectorAll('.trail a')];
const stageChecks = stages.map((stage) => stage.querySelector('input'));
const completed = getCourseProgress();

function reportProgress() {
  const selected = stages.filter((stage, index) => stageChecks[index].checked).map((stage) => stage.id);
  byId('progress').firstElementChild.textContent = selected.length + ' из ' + stages.length;
  stageLinks.forEach((link, index) => {
    const done = stageChecks[index].checked;
    link.classList.toggle('done', done);
    link.firstElementChild.textContent = done ? '✓' : index + 1;
    link.setAttribute('aria-label', 'Ступень ' + (index + 1) + '. ' + link.lastElementChild.firstChild.textContent + (done ? '. Пройдена.' : ''));
  });
  return selected;
}

stageChecks.forEach((checkbox, index) => {
  checkbox.checked = completed.includes(stages[index].id);
  checkbox.addEventListener('change', () => {
    const selected = reportProgress();
    try { localStorage.setItem(courseProgressKey, JSON.stringify(selected)); }
    catch { /* Keep the marks for this session. */ }
  });
});
reportProgress();

function showStage(stage, destination) {
  stages.forEach((item, index) => {
    item.hidden = item !== stage;
    if (item === stage) stageLinks[index].setAttribute('aria-current', 'location');
    else stageLinks[index].removeAttribute('aria-current');
  });
  if (destination) {
    destination.focus({ preventScroll: true });
    destination.scrollIntoView();
  }
}
const hashTarget = () => byId(location.hash.slice(1));
const initialStage = hashTarget()?.closest('article.stage');
showStage(initialStage || stages[0]);
if (initialStage) requestAnimationFrame(() => hashTarget()?.scrollIntoView());
window.addEventListener('hashchange', () => {
  const target = hashTarget();
  const stage = target?.closest('article.stage');
  if (stage) showStage(stage, target);
});

byId('print').addEventListener('click', () => window.print());

drawClefComparison(byId('clef-comparison'));

const jazzPreview = byId('play-jazz');
jazzPreview.addEventListener('click', () => togglePreview(jazzPreview, 7.2, (time, out) => {
  const voicings = [[50, 65, 72], [43, 65, 71], [48, 64, 71]];
  voicings.forEach(([bass, thirdOrSeventh, top], index) => {
    const start = time + index * 2.4;
    tone(bass, start, 2.2, out, .12);
    for (const beat of [.6, 1.8]) {
      tone(thirdOrSeventh, start + beat, .23, out, .09);
      tone(top, start + beat, .23, out, .09);
    }
  });
}));
