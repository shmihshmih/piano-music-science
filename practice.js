'use strict';

const { fullPiano, keyButtons, revealKey } = setupPiano(midi => {
  if (!isBlack(midi)) byId('map-link').href = 'piano.html?note=' + midi + '#clef-map';
  checkPracticeNote(midi);
}, () => hintedKey ?? 60);

function makeChoices(container, options, onPick) {
  container.replaceChildren(...options.map((label, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'button';
    button.textContent = label;
    button.addEventListener('click', () => onPick(index));
    return button;
  }));
}

function feedback(id, message, incorrect = false) {
  const output = byId(id);
  output.textContent = message;
  output.classList.toggle('incorrect', incorrect);
}

let readingNote;
function nextReadingNote() {
  const clef = byId('clef').value;
  const start = clef === 'treble' ? 28 : 16;
  const positions = Array.from({ length: 13 }, (_, index) => start + index);
  readingNote = pick(positions.filter((position) => position !== readingNote));
  const note = { beat: 0, pitch: letters[readingNote % 7], octave: Math.floor(readingNote / 7), value: 'q' };
  drawScore(byId('reading-score'), [note], null, null, clef);
  const bottom = clef === 'treble' ? 30 : 18;
  const step = readingNote - bottom;
  const position = step === -2 ? 'на первой добавочной линии снизу'
    : step === 10 ? 'на первой добавочной линии сверху'
    : step === -1 ? 'под первой линией'
    : step === 9 ? 'над пятой линией'
    : step % 2 === 0 ? 'на линии № ' + (step / 2 + 1)
    : 'в промежутке № ' + Math.ceil(step / 2);
  byId('reading-score').setAttribute('aria-label', 'Нота ' + position + '. Линии считаются снизу вверх.');
  feedback('note-feedback', '');
}
makeChoices(byId('note-choices'), syllables, (answer) => {
  const correct = readingNote % 7;
  const note = syllables[correct] + ' (' + letters[correct] + Math.floor(readingNote / 7) + ')';
  if (correct === answer) feedback('note-feedback', 'Верно. Это ' + note + '.');
  else feedback('note-feedback', 'Попробуй ещё раз. Начни от опорной ноты ключа.', true);
});
byId('new-note').addEventListener('click', nextReadingNote);
byId('clef').addEventListener('change', nextReadingNote);
nextReadingNote();

function drawScaleScore(canvas, notes, keySigns, skipped = 0) {
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  const top = 40;
  const clef = 'treble';
  const sign = keySigns < 0 ? 'b' : '#';
  const signature = signaturePositions(keySigns);
  const firstNote = 78 + 12 * signature.length;
  const spacing = (width - 28 - firstNote) / (notes.length - 1);
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = ctx.fillStyle = '#182820';
  drawStaff(ctx, width, top, clef, null, keySigns);
  const signedLetters = signature.map(([pitch]) => pitch);
  const localSigns = new Map();
  notes.forEach((note, index) => {
    if (index < skipped) return;
    const position = note.pitch[0] + note.octave;
    const expected = localSigns.get(position) ?? (signedLetters.includes(note.pitch[0]) ? sign : '');
    const actual = note.pitch.slice(1);
    const accidental = actual === expected ? '' : actual || 'n';
    localSigns.set(position, actual);
    drawNote(ctx, { ...note, value: 'w', sign: accidental }, firstNote + index * spacing, top, clef);
  });
}

let scaleNotes;
const scalePreview = byId('play-scale');
function updateScale() {
  stopPreview(scalePreview);
  const mode = byId('mode').value;
  const degree = Number(byId('scale-degree').value);
  const hand = byId('scale-hand').value;
  const { ascending, descending, keySigns } = buildScale(byId('tonic').value, mode, degree);
  const names = (notes) => notes.map((note) => spelled(note.pitch)).join(' – ');
  const drawDirection = (id, notes, title, down) => {
    const written = withScaleFingers(notes, mode, degree, down).map((note) => ({ ...note, finger: note.fingers[hand] }));
    byId(id + '-label').textContent = title + ' · ' + written.map((note) => note.finger).join('–');
    drawScaleScore(byId(id), written, keySigns);
  };
  byId('scale-result').textContent = 'Вверх: ' + names(ascending) + '. Вниз: ' + names(descending) + '.';
  drawDirection('scale-up', ascending, 'Вверх', false);
  drawDirection('scale-down', descending, 'Вниз', true);
  scaleNotes = [...ascending, ...descending.slice(descentStart(ascending, descending))];
}

function populateModes(select) {
  select.replaceChildren(...scaleGroups.map(([label, group]) => {
    const options = document.createElement('optgroup');
    options.label = label;
    options.append(...Object.entries(group).map(([value, scale]) => new Option(scale.name, value)));
    return options;
  }));
}
function populateTonics(tonic, mode) {
  const available = keysInMode(mode);
  const previous = tonic.value;
  tonic.replaceChildren(...available.map((key) => new Option(pitchName(key) + ' (' + spelled(key) + ')', key)));
  tonic.value = available.includes(previous) ? previous : available.includes('C') ? 'C' : available[7];
}
function populateDegrees(select, root, mode) {
  const previous = select.value;
  const notes = buildScale(root, mode).ascending.slice(0, -1);
  select.replaceChildren(...notes.map(({ pitch }, index) => new Option(romanDegrees[index] + ' · ' + pitchName(pitch), index)));
  select.value = Number(previous) < notes.length && previous !== '' ? previous : '0';
}
function updateScaleDegrees() {
  populateDegrees(byId('scale-degree'), byId('tonic').value, byId('mode').value);
  updateScale();
}
function updateTonics() {
  populateTonics(byId('tonic'), byId('mode').value);
  updateScaleDegrees();
}
populateModes(byId('mode'));
byId('mode').addEventListener('change', updateTonics);
byId('tonic').addEventListener('change', updateScaleDegrees);
byId('scale-degree').addEventListener('change', updateScale);
byId('scale-hand').addEventListener('change', updateScale);
scalePreview.addEventListener('click', () => {
  const notes = scaleNotes;
  togglePreview(scalePreview, notes.length * .32, (time, out) => playScaleNotes(notes, time, out, .32));
});

const pieceFingers = {
  answer: ['123532', '34532', '135343', '23212'],
  joy: ['33455432', '1123322', '33455432', '1123211'],
  blues: ['13123531', '1312532', '1245421', '123454', '1234321', '54321215']
};
const defaultFingers = ['12312345', '54321321'];
const majorFingers = {
  1: ['23123412', '32143213'], 3: ['31234123', '32143213'],
  5: ['12341234', '54321321'], 6: ['23412312', '43213214'],
  8: ['34123123', '32143213'], 10: ['41231234', '32143213'],
  11: ['12312345', '43214321']
};
const minorFingers = {
  ...majorFingers,
  1: ['34123123', '32143213'], 3: ['31234123', '21432132'],
  6: ['34123123', '43213214'], 10: ['41231234', '21321432']
};
const chromaticFingers = {
  right: '231312313131',
  left: '131321313132'
};
const fingerNames = ['', 'большой', 'указательный', 'средний', 'безымянный', 'мизинец'];

// A possible fingering for rotated or uncommon scales. Prefer neighbouring
// fingers, comfortable spans and a thumb crossing onto a white key.
function suggestedFingers(notes, hand) {
  const ordered = hand === 'right' ? notes : [...notes].reverse();
  const fingers = [1, 2, 3, 4, 5];
  const keyCost = (finger, midi) => isBlack(midi) ? (finger === 1 ? 6 : finger === 5 ? 1 : 0) : 0;
  let choices = fingers.map((finger) => ({ fingers: [finger], cost: keyCost(finger, ordered[0].midi) }));
  for (let index = 1; index < ordered.length; index++) {
    const midi = ordered[index].midi;
    const distance = Math.abs(midi - ordered[index - 1].midi);
    choices = fingers.map((finger) => {
      let best = { cost: Infinity };
      for (const path of choices) {
        const previous = path.fingers.at(-1);
        const reach = finger - previous;
        let movement = 8 + distance;
        if (reach > 0) movement = Math.abs(distance - reach * 1.5) * .45 + Math.max(0, distance - reach * 3);
        else if (finger === 1 && previous > 1 && previous < 5) movement = 1.5 + Math.max(0, distance - 2);
        const cost = path.cost + movement + keyCost(finger, midi);
        if (cost < best.cost) best = { fingers: [...path.fingers, finger], cost };
      }
      return best;
    });
  }
  const result = choices.reduce((best, path) => path.cost < best.cost ? path : best).fingers;
  return hand === 'left' ? result.reverse() : result;
}

function scaleFingering(notes, mode, degree, descending = false) {
  if (mode === 'chromatic') {
    return notes.map(({ midi }) => ({
      right: Number(chromaticFingers.right[midi % 12]), left: Number(chromaticFingers.left[midi % 12])
    }));
  }
  const ordered = descending ? [...notes].reverse() : notes;
  const basic = degree === 0 && ['major', 'minor', 'harmonic', 'melodic', 'jazzMinor'].includes(mode);
  const reference = basic && ((mode === 'major' ? majorFingers : minorFingers)[ordered[0].midi % 12] || defaultFingers);
  const patterns = ['right', 'left'].map((hand, index) => {
    const pattern = reference && Array.from(reference[index], Number);
    const suitable = pattern && pattern.every((finger, index) => finger !== 1 || !isBlack(ordered[index].midi));
    const numbers = suitable ? pattern : suggestedFingers(ordered, hand);
    return descending ? numbers.reverse() : numbers;
  });
  return notes.map((_, index) => ({ right: patterns[0][index], left: patterns[1][index] }));
}

function withScaleFingers(notes, mode, degree, down) {
  const fingers = scaleFingering(notes, down ? scales[mode].down || mode : mode, degree, down);
  return notes.map((note, index) => ({ ...note, fingers: fingers[index] }));
}

updateTonics();

let practiceRows;
let practiceNotes;
let practiceCursor;
let practiceActive = false;
let hintedKey;
const listenPractice = byId('listen-practice');

function showFingerHint(note, hand) {
  const advice = byId('finger-advice');
  if (hintedKey !== undefined) {
    delete keyButtons.get(hintedKey).dataset.finger;
  }
  hintedKey = undefined;
  const finger = note?.fingers[hand];
  advice.hidden = !finger;
  advice.textContent = finger
    ? (hand === 'right' ? 'Правая рука' : 'Левая рука') + ' · ' + finger + ' — ' + fingerNames[finger]
    : '';
  if (finger) {
    hintedKey = noteMidi(note);
    keyButtons.get(hintedKey).dataset.finger = finger;
    revealKey(hintedKey);
  }
}

function renderPractice() {
  const rowIndex = practiceRows.findIndex((row) => practiceCursor < row.end);
  const index = rowIndex < 0 ? practiceRows.length - 1 : rowIndex;
  const { notes, start, keySigns, name } = practiceRows[index];
  let remainingToSkip = practiceCursor - start;
  const canvas = byId('practice-score');
  const next = practiceNotes[practiceCursor];
  const showFingers = byId('show-fingers').checked;
  const scale = keySigns !== undefined;
  const hand = scale ? byId('practice-hand').value : 'right';
  byId('practice-hand-control').hidden = !showFingers || !scale;
  const written = showFingers ? notes.map((note) => ({ ...note, finger: note.fingers?.[hand] })) : notes;
  if (scale) drawScaleScore(canvas, written, keySigns, remainingToSkip);
  else {
    const visible = written.map((note) => {
      if (!note.pitch || remainingToSkip === 0) return note;
      remainingToSkip--;
      return { ...note, hidden: true };
    });
    drawScore(canvas, visible, '4/4');
  }
  byId('practice-progress').textContent = name + ' · Ноты ' + practiceCursor + ' из ' + practiceNotes.length;
  showFingerHint(showFingers ? next : undefined, hand);
  const finger = showFingers && next?.fingers[hand];
  canvas.setAttribute('aria-label', next
    ? 'Следующая нота: ' + pitchName(next.pitch) + ' (' + spelled(next.pitch) + next.octave + ')' + (finger ? ', палец ' + finger : '')
    : 'Все ноты сыграны');
}

function selectPractice() {
  stopPreview(listenPractice);
  const scale = byId('practice-kind').value === 'scale';
  byId('practice-scale').hidden = !scale;
  byId('practice-repertoire').hidden = scale;
  if (scale) {
    const mode = byId('practice-mode').value;
    const degree = Number(byId('practice-degree').value);
    const { ascending, descending, keySigns } = buildScale(byId('practice-tonic').value, mode, degree);
    practiceRows = [
      { notes: withScaleFingers(ascending, mode, degree, false), keySigns, name: 'Вверх' },
      { notes: withScaleFingers(descending, mode, degree, true).slice(descentStart(ascending, descending)), keySigns, name: 'Вниз' }
    ];
  } else {
    const piece = byId('practice-piece').value;
    practiceRows = practicePieces[piece].map((text, index) => {
      let finger = 0;
      const notes = parseVoice(text).map((note) => note.pitch
        ? { ...note, fingers: { right: Number(pieceFingers[piece][index][finger++]) } }
        : note);
      return { notes, name: 'Такты ' + (index * 2 + 1) + '–' + (index * 2 + 2) };
    });
  }
  const selection = scale ? {
    scale: byId('practice-mode').value, root: byId('practice-tonic').value, degree: byId('practice-degree').value
  } : { piece: byId('practice-piece').value };
  byId('timed-practice').href = 'training.html?' + new URLSearchParams(selection) + '#trainer';
  practiceNotes = [];
  for (const row of practiceRows) {
    row.start = practiceNotes.length;
    practiceNotes.push(...row.notes.filter((note) => note.pitch));
    row.end = practiceNotes.length;
  }
  practiceCursor = 0;
  practiceActive = false;
  byId('start-practice').textContent = 'Начать';
  feedback('practice-feedback', '');
  renderPractice();
}

function checkPracticeNote(midi) {
  if (!practiceActive) return;
  const note = practiceNotes[practiceCursor];
  const expected = noteMidi(note);
  if (midi !== expected) {
    feedback('practice-feedback', midi % 12 === expected % 12
      ? 'Та же нота в другой октаве. Попробуй ещё раз.'
      : 'Прозвучала ' + midiLabel(midi) + '. Попробуй ещё раз.', true);
    return;
  }
  practiceCursor++;
  practiceActive = practiceCursor < practiceNotes.length;
  feedback('practice-feedback', practiceActive ? '' : 'Готово! Все ноты сыграны в нужном порядке.');
  renderPractice();
}

byId('start-practice').addEventListener('click', () => {
  stopPreview(listenPractice);
  practiceCursor = 0;
  practiceActive = true;
  fullPiano.open = true;
  byId('start-practice').textContent = 'Начать заново';
  feedback('practice-feedback', 'Сыграй первую ноту.');
  renderPractice();
  const score = byId('practice-score');
  if (byId('full-keys').getBoundingClientRect().bottom > innerHeight || score.getBoundingClientRect().top < 0) {
    score.scrollIntoView({ block: 'start' });
  }
});
listenPractice.addEventListener('click', () => {
  if (practiceRows[0].keySigns !== undefined) {
    const notes = practiceNotes;
    togglePreview(listenPractice, notes.length * .32, (time, out) => playScaleNotes(notes, time, out, .32));
    return;
  }
  const beatLength = .68;
  const rows = practiceRows;
  const beats = rows.reduce((sum, row) => sum + row.notes.at(-1).beat, 0);
  togglePreview(listenPractice, beats * beatLength, (time, out) => {
    let offset = 0;
    for (const { notes } of rows) {
      playVoice(notes, time + offset * beatLength, beatLength, out);
      offset += notes.at(-1).beat;
    }
  });
});
for (const id of ['practice-kind', 'practice-degree', 'practice-piece']) {
  byId(id).addEventListener('change', selectPractice);
}
function updatePracticeDegrees() {
  populateDegrees(byId('practice-degree'), byId('practice-tonic').value, byId('practice-mode').value);
  selectPractice();
}
function updatePracticeTonics() {
  populateTonics(byId('practice-tonic'), byId('practice-mode').value);
  updatePracticeDegrees();
}
populateModes(byId('practice-mode'));
byId('practice-mode').addEventListener('change', updatePracticeTonics);
byId('practice-tonic').addEventListener('change', updatePracticeDegrees);
byId('show-fingers').addEventListener('change', renderPractice);
byId('practice-hand').addEventListener('change', renderPractice);
byId('practice-this-scale').addEventListener('click', () => {
  byId('practice-kind').value = 'scale';
  byId('practice-mode').value = byId('mode').value;
  populateTonics(byId('practice-tonic'), byId('mode').value);
  byId('practice-tonic').value = byId('tonic').value;
  populateDegrees(byId('practice-degree'), byId('tonic').value, byId('mode').value);
  byId('practice-degree').value = byId('scale-degree').value;
  byId('practice-hand').value = byId('scale-hand').value;
  selectPractice();
  location.hash = 'playground';
  byId('playground').scrollIntoView();
  byId('start-practice').focus({ preventScroll: true });
});
updatePracticeTonics();

const intervalNames = ['', 'Малая секунда', 'Большая секунда', 'Малая терция', 'Большая терция',
  'Чистая кварта', 'Тритон', 'Чистая квинта', 'Малая секста', 'Большая секста',
  'Малая септима', 'Большая септима', 'Чистая октава'];
let earSizes;
let earQuestion;
function setupEar() {
  earQuestion = null;
  byId('repeat-interval').disabled = true;
  earSizes = byId('interval-set').value === 'basic' ? [3, 4, 7, 12] : intervalNames.slice(1).map((_, index) => index + 1);
  makeChoices(byId('interval-choices'), earSizes.map((size) => intervalNames[size]), (answer) => {
    if (!earQuestion) feedback('interval-feedback', 'Сначала нажми «Новый интервал».');
    else if (earSizes[answer] === earQuestion.size) {
      feedback('interval-feedback', 'Верно. ' + intervalNames[earQuestion.size] + ' (' + earQuestion.size + ' полут.).');
    } else feedback('interval-feedback', 'Попробуй спеть оба звука или послушай ещё раз.', true);
  });
  feedback('interval-feedback', '');
}

async function playInterval() {
  const question = earQuestion;
  const played = await withSound((time, out) => {
    const high = question.base + question.size;
    if (question.order === 'together') {
      tone(question.base, time, .8, out, .1);
      tone(high, time, .8, out, .1);
      return;
    }
    const [first, second] = question.order === 'down' ? [high, question.base] : [question.base, high];
    tone(first, time, .42, out);
    tone(second, time + .55, .66, out);
  });
  if (!played && question === earQuestion) feedback('interval-feedback', 'Звук недоступен. Попробуй воспроизвести ещё раз.', true);
}
byId('interval-set').addEventListener('change', setupEar);
byId('interval-order').addEventListener('change', setupEar);
byId('new-interval').addEventListener('click', () => {
  earQuestion = {
    base: 56 + Math.floor(Math.random() * 9),
    size: pick(earSizes.filter((size) => size !== earQuestion?.size)),
    order: byId('interval-order').value
  };
  byId('repeat-interval').disabled = false;
  feedback('interval-feedback', '');
  playInterval();
});
byId('repeat-interval').addEventListener('click', playInterval);
setupEar();

const triadAnswers = ['Мажорное', 'Минорное', 'Уменьшённое', 'Увеличенное'];
const triadNotes = [[0, 4, 7], [0, 3, 7], [0, 3, 6], [0, 4, 8]];
const cadenceAnswers = ['Половинный · остановка на V', 'Автентический · V–I'];
let harmonyQuestion;

function setupHarmonyEar() {
  harmonyQuestion = null;
  byId('repeat-harmony-ear').disabled = true;
  const cadence = byId('harmony-ear-kind').value === 'cadence';
  const answers = cadence ? cadenceAnswers : triadAnswers;
  byId('harmony-ear-guide').textContent = cadence
    ? 'Послушай окончание фразы и определи, куда пришла гармония.'
    : 'Определи вид трезвучия в основном виде. Три звука прозвучат одновременно.';
  makeChoices(byId('harmony-ear-choices'), answers, (answer) => {
    if (!harmonyQuestion) feedback('harmony-ear-feedback', 'Сначала нажми «Новый пример».');
    else if (answer === harmonyQuestion.answer) feedback('harmony-ear-feedback', 'Верно. ' + answers[answer] + '.');
    else feedback('harmony-ear-feedback', cadence ? 'Прислушайся, вернулась ли гармония к первому аккорду.'
      : 'Послушай ещё раз. Попробуй пропеть звуки по порядку от баса.', true);
  });
  feedback('harmony-ear-feedback', '');
}

async function playHarmonyQuestion() {
  const question = harmonyQuestion;
  const played = await withSound((time, out) => {
    const chord = (offsets, at, length) => offsets.forEach((offset) => tone(question.root + offset, time + at, length, out, .07));
    if (!question.cadence) {
      chord(triadNotes[question.answer], 0, 1.05);
      return;
    }
    const tonic = [0, 12, 16, 19];
    chord(tonic, 0, .58);
    chord([5, 12, 17, 21], .65, .58);
    chord([7, 11, 14, 19], 1.3, question.answer === 0 ? 1.21 : .58);
    if (question.answer === 1) chord(tonic, 1.95, .56);
  });
  if (!played && question === harmonyQuestion) feedback('harmony-ear-feedback', 'Звук недоступен. Попробуй воспроизвести ещё раз.', true);
}

byId('harmony-ear-kind').addEventListener('change', setupHarmonyEar);
byId('new-harmony-ear').addEventListener('click', () => {
  const cadence = byId('harmony-ear-kind').value === 'cadence';
  const choices = cadence ? cadenceAnswers : triadAnswers;
  harmonyQuestion = {
    cadence,
    root: (cadence ? 45 : 53) + Math.floor(Math.random() * 10),
    answer: Math.floor(Math.random() * choices.length)
  };
  byId('repeat-harmony-ear').disabled = false;
  feedback('harmony-ear-feedback', '');
  playHarmonyQuestion();
});
byId('repeat-harmony-ear').addEventListener('click', playHarmonyQuestion);
setupHarmonyEar();

const rhythmPatterns = {
  '2/4': {
    notes: 'G4/s G4/s G4/s G4/s G4/q | G4/e G4/e~ G4/e R/e |',
    guide: 'Четыре шестнадцатые и четверть | восьмая, две восьмые под лигой и восьмая пауза. Во втором такте начни связанный звук на «и» после «раз». Он продолжается на «два».'
  },
  '3/4': {
    notes: 'G4/e G4/e G4/e G4/e G4/e G4/e | G4/q G4/q G4/q |',
    guide: 'В первом такте шесть восьмых собраны в три группы по две. Щелчки приходятся на первую, третью и пятую восьмые.'
  },
  '4/4': {
    notes: 'G4/q G4/e G4/e R/q G4/q | G4/dq G4/e G4/h |',
    guide: 'Четверть, две восьмые, четвертная пауза, четверть | четверть с точкой, восьмая, половинная.'
  },
  '6/8': {
    notes: 'G4/e G4/e G4/e G4/e G4/e G4/e | G4/q G4/e R/e G4/q |',
    guide: 'В первом такте те же шесть восьмых, что в 3/4. Они собраны в две группы по три. Щелчки приходятся на первую и четвёртую восьмые.'
  }
};

const rhythmDictations = {
  '2/4': {
    notes: 'G4/q G4/e G4/e | R/e G4/e~ G4/q |',
    guide: 'Четверть, две восьмые | восьмая пауза, восьмая с лигой в четверть.'
  },
  '3/4': {
    notes: 'G4/dq G4/e G4/q | G4/e G4/e R/q G4/q |',
    guide: 'Четверть с точкой, восьмая, четверть | две восьмые, четвертная пауза, четверть.'
  },
  '6/8': {
    notes: 'G4/e G4/e G4/e G4/dq | R/e G4/e G4/e G4/q G4/e |',
    guide: 'Три восьмые, четверть с точкой | восьмая пауза, две восьмые, четверть, восьмая.'
  }
};

function playRhythmPattern(button, pattern, meter, countInOnly = false) {
  const voice = parseVoice(pattern.notes);
  const bars = [0, ...voice.filter((note) => note.bar).map((note) => note.beat)];
  const length = bars.at(-1);
  const countIn = countInOnly ? bars[1] : 0;
  const pulseLength = meter === '6/8' ? 1.5 : 1;
  const beatLength = .6;
  togglePreview(button, (countIn + length) * beatLength, (time, out) => {
    for (let pulse = 0; pulse < (countIn || length); pulse += pulseLength) {
      click(time + pulse * beatLength, bars.includes(pulse), out);
    }
    playVoice(voice, time + countIn * beatLength, beatLength, out, .105);
  });
}

const rhythmButton = byId('play-rhythm');
function updateRhythm() {
  stopPreview(rhythmButton);
  const meter = byId('meter').value;
  byId('rhythm-text').textContent = rhythmPatterns[meter].guide;
  drawScore(byId('rhythm-score'), parseVoice(rhythmPatterns[meter].notes), meter);
}
byId('meter').addEventListener('change', updateRhythm);
rhythmButton.addEventListener('click', () => {
  const meter = byId('meter').value;
  playRhythmPattern(rhythmButton, rhythmPatterns[meter], meter);
});
updateRhythm();

const rhythmDictationButton = byId('play-rhythm-dictation');
function updateRhythmDictation() {
  stopPreview(rhythmDictationButton);
  const meter = byId('rhythm-dictation').value;
  const { notes, guide } = rhythmDictations[meter];
  drawScore(byId('rhythm-dictation-score'), parseVoice(notes), meter);
  byId('rhythm-dictation-text').textContent = guide;
  byId('rhythm-dictation-answer').open = false;
}
byId('rhythm-dictation').addEventListener('change', updateRhythmDictation);
rhythmDictationButton.addEventListener('click', () => {
  const meter = byId('rhythm-dictation').value;
  playRhythmPattern(rhythmDictationButton, rhythmDictations[meter], meter, true);
});
updateRhythmDictation();

const dictations = [
  'C4/q D4/q E4/q G4/q | E4/q D4/q C4/h |',
  'G4/q E4/e F4/e G4/q E4/q | D4/q E4/q D4/q C4/q |',
  'C4/dq D4/e E4/q G4/q | F4/e E4/e D4/q C4/h |'
].map(parseVoice);
const currentDictation = () => dictations[byId('dictation').value];
function updateDictation() {
  const notes = currentDictation();
  drawScore(byId('dictation-score'), notes, '4/4');
  byId('dictation-text').textContent = notes.map((note) => note.bar ? '|'
    : pitchName(note.pitch) + ' (' + durationNames[note.value] + ')').join(' ');
  byId('dictation-answer').open = false;
}
byId('dictation').addEventListener('change', updateDictation);
byId('play-dictation').addEventListener('click', () => {
  const notes = currentDictation();
  withSound((time, out) => {
    [60, 64, 67, 72].forEach((midi, index) => tone(midi, time + index * .32, .28, out));
    const countIn = time + 1.52;
    const beatLength = .65;
    for (let index = 0; index < 4; index++) click(countIn + index * beatLength, index === 0, out);
    playVoice(notes, countIn + 4 * beatLength, beatLength, out);
  });
});
updateDictation();

document.body.classList.add('ready');
