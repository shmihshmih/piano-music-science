'use strict';

const byId = (id) => document.getElementById(id);
const letters = 'CDEFGAB';
const syllables = ['до', 'ре', 'ми', 'фа', 'соль', 'ля', 'си'];
const semitones = [0, 2, 4, 5, 7, 9, 11];
const marks = { '#': '♯', '##': '𝄪', b: '♭', bb: '𝄫', n: '♮', '': '' };
const alteration = { '#': 1, '##': 2, b: -1, bb: -2, n: 0, '': 0 };
const duration = { w: 4, dh: 3, h: 2, q: 1, dq: 1.5, e: .5, de: .75, s: .25, te: 1 / 3, ts: 1 / 6 };
const durationNames = { w: 'целая', h: 'половинная', q: 'четверть', dq: 'четверть с точкой', e: 'восьмая', s: 'шестнадцатая' };
const pitchName = (pitch) => syllables[letters.indexOf(pitch[0])] + marks[pitch.slice(1)];
const spelled = (pitch) => pitch[0] + marks[pitch.slice(1)];
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const midiOf = (pitch, octave) => 12 * (octave + 1) + semitones[letters.indexOf(pitch[0])]
  + alteration[pitch.slice(1)];
const noteMidi = (note) => note.midi ?? midiOf(note.pitch, note.octave);

// A physical key and each exercise share the same tuning. Exercises use
// a separate output so that a new example can stop the previous one.
let audio;
let exampleOutput;
let exampleRequest = 0;
let activePreview;
let pendingPreview;
const exampleVoices = new Set();

function clearExampleOutput() {
  document.dispatchEvent(new Event('previewend'));
  exampleOutput?.disconnect();
  exampleOutput = undefined;
  exampleVoices.forEach((stop) => stop(audio.currentTime));
  exampleVoices.clear();
  if (activePreview) {
    clearTimeout(activePreview.timer);
    activePreview.button.textContent = activePreview.label;
    activePreview = undefined;
  }
}

function stopExample() {
  exampleRequest++;
  pendingPreview = undefined;
  clearExampleOutput();
}

async function withSound(play, isExample = true) {
  const request = isExample ? ++exampleRequest : null;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    audio ??= new Audio();
    if (audio.state !== 'running') await audio.resume();
    if (isExample) {
      if (request !== exampleRequest) return true;
      clearExampleOutput();
      exampleOutput = audio.createGain();
      exampleOutput.connect(audio.destination);
    }
    play(audio.currentTime + .025, isExample ? exampleOutput : audio.destination);
    byId('sound-error').hidden = true;
    return true;
  } catch {
    if (isExample && request !== exampleRequest) return true;
    if (isExample) clearExampleOutput();
    byId('sound-error').hidden = false;
    return false;
  }
}

function stopPreview(button) {
  if (activePreview?.button === button || pendingPreview?.button === button) {
    stopExample();
    return true;
  }
  return false;
}

function togglePreview(button, durationSeconds, play) {
  if (stopPreview(button)) return;
  const pending = { button };
  pendingPreview = pending;
  withSound((time, output) => {
    play(time, output);
    const label = button.textContent;
    button.textContent = 'Остановить';
    const timer = setTimeout(clearExampleOutput, (time - audio.currentTime + durationSeconds) * 1000);
    activePreview = { button, label, timer };
  }).then(() => {
    if (pendingPreview === pending) pendingPreview = undefined;
  });
}

function makeVoice(midi, time, output, partials = [1, 2, 3]) {
  const envelope = output.context.createGain();
  envelope.gain.setValueAtTime(.0001, time);
  envelope.connect(output);
  const isExample = output === exampleOutput;
  const oscillators = partials.map((partial, index) => {
    const oscillator = output.context.createOscillator();
    const balance = output.context.createGain();
    balance.gain.value = [1, .28, .11][index];
    oscillator.frequency.value = 440 * 2 ** ((midi - 69) / 12) * partial;
    oscillator.connect(balance).connect(envelope);
    oscillator.start(time);
    return oscillator;
  });
  const stop = (end) => oscillators.forEach((oscillator) => oscillator.stop(end));
  if (isExample) exampleVoices.add(stop);
  oscillators[0].onended = () => {
    envelope.disconnect();
    if (isExample) exampleVoices.delete(stop);
  };
  return { gain: envelope.gain, stop };
}

function tone(midi, time, length, output, volume = .15, partials) {
  const { gain, stop } = makeVoice(midi, time, output, partials);
  gain.exponentialRampToValueAtTime(volume, time + .012);
  gain.exponentialRampToValueAtTime(volume * .37, time + length * .72);
  gain.exponentialRampToValueAtTime(.0001, time + length + .045);
  stop(time + length + .05);
}

const click = (time, accent, output) => tone(accent ? 91 : 83, time, .055, output, accent ? .12 : .08, [1]);

const keyboard = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
const isBlack = (midi) => keyboard[midi % 12].endsWith('#');
function midiLabel(midi) {
  const pitch = keyboard[midi % 12];
  return pitchName(pitch) + ' (' + spelled(pitch) + (Math.floor(midi / 12) - 1) + ')';
}

function makeKeyboard(container, low, high, whiteTotal, onPress, { whiteOnly = false } = {}) {
  const keys = new Map();
  let whiteCount = 0;
  for (let midi = low; midi <= high; midi++) {
    const pitch = keyboard[midi % 12];
    const octave = Math.floor(midi / 12) - 1;
    const black = isBlack(midi);
    if (whiteOnly && black) continue;
    const key = document.createElement('button');
    key.type = 'button';
    key.className = 'key ' + (black ? 'black-key' : 'white-key');
    key.dataset.midi = midi;
    key.setAttribute('aria-label', midiLabel(midi));
    key.tabIndex = midi === 60 ? 0 : -1;
    if (black) key.style.left = (100 * whiteCount / whiteTotal) + '%';
    else whiteCount++;
    if (pitch === 'C' || midi === low || midi === high) key.textContent = pitch + octave;
    key.addEventListener('focus', () => {
      container.querySelector('.key[tabindex="0"]')?.setAttribute('tabindex', '-1');
      key.tabIndex = 0;
    });
    key.addEventListener('click', () => onPress(midi));
    keys.set(midi, key);
    container.append(key);
  }
  container.addEventListener('keydown', (event) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    const key = event.target;
    const destination = {
      ArrowLeft: key.previousElementSibling, ArrowRight: key.nextElementSibling,
      Home: container.firstElementChild, End: container.lastElementChild
    };
    destination[event.key]?.focus();
  });
  return keys;
}

function readScorePitch(written) {
  return { pitch: written.slice(0, -1), octave: Number(written.at(-1)) };
}

function parseVoice(text) {
  let ticks = 0;
  return text.trim().split(/\s+/).map((token) => {
    const beat = ticks / 12;
    if (token === '|') return { bar: true, beat };
    const [note, written, fingers = '', ornament] = token.split('/');
    const value = written.replace(/[~!]$/, '');
    const event = { beat, value };
    if (note === 'S') event.hidden = true;
    if (note !== 'R' && note !== 'S') {
      const [first, ...other] = note.split('+').map((pitch, index) => ({
        ...readScorePitch(pitch), finger: Number(fingers[index]) || undefined
      }));
      Object.assign(event, first);
      if (other.length) event.chord = other;
      if (written.endsWith('~')) event.tie = true;
      if (written.endsWith('!')) event.staccato = true;
      if (ornament) {
        const [type, auxiliary] = ornament.split(':');
        event.ornament = { ...readScorePitch(auxiliary), type };
      }
    }
    ticks += duration[value] * 12;
    return event;
  });
}

const noteHeads = (note) => note.chord ? [note, ...note.chord] : [note];

function line(ctx, x1, y1, x2, y2, width = 1) {
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function dot(ctx, x, y, size) {
  ctx.beginPath();
  ctx.arc(x, y, size, 0, 2 * Math.PI);
  ctx.fill();
}

const clefPaths = {
  treble: new Path2D(
    'M 1 6 C -6 3 -7 -3 -3 -8 C 1 -13 9 -13 13 -7 C 19 2 12 14 2 15 ' +
    'C -9 16 -19 7 -18 -4 C -17 -15 -5 -23 3 -31 C 8 -36 8 -41 6 -45 ' +
    'C 3 -44 -1 -38 -1 -32 C -1 -26 1 -15 4 -3 L 10 22 ' +
    'C 12 30 7 35 1 34 C -4 34 -7 31 -7 27 C -7 23 -2 22 0 25 ' +
    'C 2 28 0 31 -3 31 C 2 35 10 31 8 23 L 2 -2 ' +
    'C -1 -15 -4 -25 -4 -32 C -4 -40 0 -48 5 -50 C 10 -48 12 -41 11 -35 ' +
    'C 10 -26 3 -20 -5 -13 C -12 -7 -15 -2 -14 4 C -13 11 -4 14 3 12 ' +
    'C 10 10 13 4 10 -1 C 7 -6 1 -6 -2 -2 C -4 1 -3 4 1 6 Z'
  ),
  bass: new Path2D(
    'M -13 0 C -13 -7 -6 -12 2 -11 C 11 -10 15 -4 13 3 ' +
    'C 11 14 0 22 -11 26 C -2 20 5 11 7 3 C 8 -3 4 -8 -1 -9 ' +
    'C -5 -10 -10 -7 -11 -3 Z'
  )
};

const sharpsOnStaff = ['F5', 'C5', 'G5', 'D5', 'A4', 'E5', 'B4'];
const flatsOnStaff = ['B4', 'E5', 'A4', 'D5', 'G4', 'C5', 'F4'];
const signaturePositions = (count) => (count < 0 ? flatsOnStaff : sharpsOnStaff).slice(0, Math.abs(count));

function drawStaff(ctx, width, top, clef, meter, keySigns = 0) {
  const lineGap = 10;
  for (let i = 0; i < 5; i++) line(ctx, 13, top + i * lineGap, width - 13, top + i * lineGap);
  ctx.save();
  ctx.translate(32, top + (clef === 'treble' ? 30 : 10));
  ctx.fill(clefPaths[clef]);
  if (clef === 'bass') {
    dot(ctx, -10, 0, 3.9);
    dot(ctx, 18, -5, 1.85);
    dot(ctx, 18, 5, 1.85);
  }
  ctx.restore();
  signaturePositions(keySigns).forEach(([pitch, octave], index) => {
    const { y } = locationOnStaff({ pitch, octave: Number(octave) - (clef === 'bass' ? 2 : 0) }, top, clef);
    drawAccidental(ctx, keySigns < 0 ? 'b' : '#', (clef === 'bass' ? 63 : 57) + index * 12, y);
  });
  if (meter) {
    ctx.save();
    ctx.font = 'bold 26px "Times New Roman", serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    meter.split('/').forEach((number, index) => {
      const { actualBoundingBoxAscent, actualBoundingBoxDescent, actualBoundingBoxLeft, actualBoundingBoxRight } = ctx.measureText(number);
      const centerY = top + (index * 2 + 1) * lineGap;
      const x = 67 + Math.abs(keySigns) * 12 + (actualBoundingBoxLeft - actualBoundingBoxRight) / 2;
      const y = centerY + (actualBoundingBoxAscent - actualBoundingBoxDescent) / 2;
      ctx.fillText(number, x, y);
    });
    ctx.restore();
  }
}

function locationOnStaff(note, top, clef) {
  const step = note.octave * 7 + letters.indexOf(note.pitch[0]) - (clef === 'treble' ? 30 : 18);
  return { step, y: top + 40 - step * 5 };
}

function drawClefComparison(canvas) {
  const ctx = canvas.getContext('2d');
  const notes = ['G3', 'A3', 'B3', 'C4', 'D4', 'E4', 'F4'];
  const trebleTop = 37;
  const bassTop = 183;
  const noteX = (index) => 70 + 51 * index;
  const middleC = noteX(notes.indexOf('C4'));
  ctx.save();
  ctx.scale(2, 2);
  ctx.fillStyle = '#e3edd8';
  ctx.fillRect(middleC - 19, 25, 38, 204);
  ctx.strokeStyle = ctx.fillStyle = '#182820';
  drawStaff(ctx, canvas.width / 2, trebleTop, 'treble');
  drawStaff(ctx, canvas.width / 2, bassTop, 'bass');
  ctx.textBaseline = 'middle';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.fillText('Скрипичный ключ', 13, 12);
  ctx.fillText('Басовый ключ', 13, 154);
  ctx.textAlign = 'center';
  notes.forEach(([pitch, octave], index) => {
    const x = noteX(index);
    const note = { pitch, octave: Number(octave), value: 'w' };
    const isMiddleC = x === middleC;
    ctx.strokeStyle = ctx.fillStyle = isMiddleC ? '#285b47' : '#182820';
    drawNote(ctx, note, x, trebleTop, 'treble');
    drawNote(ctx, note, x, bassTop, 'bass');
    ctx.fillStyle = isMiddleC ? '#285b47' : '#182820';
    ctx.font = 'bold 18px system-ui, sans-serif';
    ctx.fillText(pitchName(pitch), x, 120);
    ctx.font = '16px system-ui, sans-serif';
    ctx.fillText(pitch + octave, x, 140);
  });
  ctx.restore();
}

function drawHead(ctx, x, y, open) {
  ctx.beginPath();
  ctx.ellipse(x, y, 6.4, 4.25, -.27, 0, 2 * Math.PI);
  if (open) {
    ctx.fillStyle = '#f4f7f1';
    ctx.fill();
    ctx.fillStyle = '#182820';
    ctx.lineWidth = 1.45;
    ctx.stroke();
  } else ctx.fill();
}

function drawRest(ctx, x, top, value) {
  if (value === 'h' || value === 'dh' || value === 'w') {
    ctx.fillRect(x - 5, top + (value === 'w' ? 10 : 15), 10, 5);
    if (value === 'dh') dot(ctx, x + 9, top + 17, 1.65);
    return;
  }
  if (value === 'q' || value === 'dq') {
    if (value === 'dq') dot(ctx, x + 10, top + 15, 1.65);
    ctx.save();
    ctx.translate(x, top + 8);
    ctx.lineWidth = 1.8;
    ctx.stroke(new Path2D('M -2 0 L 4 9 L -1 15 L 4 23 C -5 19 -5 25 1 29'));
    ctx.restore();
  } else {
    dot(ctx, x - 3, top + 16, 2.5);
    line(ctx, x - 2, top + 18, x + 4, top + 13, 1.5);
    line(ctx, x + 4, top + 13, x - 2, top + 32, 1.6);
    if (value === 's') {
      dot(ctx, x - 6, top + 24, 2.5);
      line(ctx, x - 5, top + 26, x + 1, top + 22, 1.5);
    }
    if (value === 'de') dot(ctx, x + 10, top + 17, 1.65);
  }
}

function drawAccidental(ctx, sign, x, y) {
  ctx.font = '22px "Cambria Math", "Segoe UI Symbol", serif';
  ctx.textAlign = 'center';
  ctx.fillText(marks[sign], x, y + 7);
}

const flagPath = new Path2D('M 0 0 C 1 6 11 8 7 18 C 8 10 2 11 0 7 Z');
const isSixteenth = (note) => note?.value === 's' || note?.value === 'ts';
const mordentPath = new Path2D('M -9 2 L -6 -2 L -3 2 L 0 -2 L 3 2 L 6 -2 L 9 2');

function drawMordent(ctx, x, y, lower = false) {
  ctx.save();
  ctx.translate(x, y);
  ctx.lineWidth = 1.7;
  ctx.stroke(mordentPath);
  if (lower) line(ctx, 0, -6, 0, 6, 1.2);
  ctx.restore();
}

function drawNote(ctx, note, x, top, clef, beam, { fingerY, stemUp, restOffset = 0 } = {}) {
  if (!note.pitch) { drawRest(ctx, x, top + restOffset, note.value); return; }
  const heads = noteHeads(note).map((head) => ({ ...head, ...locationOnStaff(head, top, clef) }));
  const bottom = heads[0];
  const highest = heads.at(-1);
  const up = beam?.up ?? stemUp ?? (bottom.step + highest.step < 8);
  const tipY = beam?.y ?? (up ? highest.y - 27 : bottom.y + 27);
  const { ornament } = note;
  if (ornament?.type === 'grace') {
    const { y } = locationOnStaff(ornament, top, clef);
    ctx.save();
    ctx.translate(x - 26, y);
    ctx.scale(.65, .65);
    drawNote(ctx, { ...ornament, value: 'e' }, 0, top - y, clef);
    ctx.restore();
  } else if (ornament) {
    drawMordent(ctx, x, Math.min(top - 10, highest.y - 12), ornament.type === 'mordent');
  }
  const fingers = heads.map((head) => head.finger).filter(Boolean);
  if (fingers.length) {
    ctx.save();
    ctx.fillStyle = '#285b47';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(fingers.join('–'), x, fingerY ?? Math.max(12, Math.min(top - 7, highest.y - 10)));
    ctx.restore();
  }
  for (let ledger = -2; ledger >= bottom.step; ledger -= 2) {
    line(ctx, x - 10, top + 40 - ledger * 5, x + 10, top + 40 - ledger * 5);
  }
  for (let ledger = 10; ledger <= highest.step; ledger += 2) {
    line(ctx, x - 10, top + 40 - ledger * 5, x + 10, top + 40 - ledger * 5);
  }
  // Adjacent staff positions share a stem, with heads on opposite sides.
  const order = up || note.value === 'w' ? heads : [...heads].reverse();
  order.forEach((head, i) => {
    const previous = order[i-1];
    if (previous && !previous.shift && Math.abs(head.step-previous.step) === 1) {
      head.shift = up || note.value === 'w' ? 11 : -11;
    }
  });
  const accidentalX = x + Math.min(0,...heads.map(h=>h.shift || 0)) - 15;
  const columns = [];
  heads.forEach(({ pitch, octave, sign = pitch.slice(1), y, step, shift = 0 }) => {
    if (sign) {
      const free = columns.findIndex(lastY => lastY-y >= 22);
      const col = free < 0 ? columns.length : free;
      drawAccidental(ctx, sign, accidentalX-col*12, y);
      columns[col] = y;
    }
    drawHead(ctx, x+shift, y, ['h', 'dh', 'w'].includes(note.value));
    ctx.canvas.notePositions?.push({x:x+shift,y,midi:midiOf(pitch,octave),beat:note.beat});
    if (note.value.startsWith('d')) dot(ctx, x + shift + 12, y - (step % 2 === 0 ? 5 : 0), 1.65);
  });
  if (note.staccato) {
    const head = up ? bottom : highest;
    const gap = head.step % 2 === 0 ? 15 : 10;
    dot(ctx, x, head.y + (up ? gap : -gap), 1.8);
  }
  if (note.value === 'w') return;
  const stemX = x + (up ? 5.7 : -5.7);
  line(ctx, stemX, up ? bottom.y : highest.y, stemX, tipY, 1.5);
  if (['e', 'de', 's', 'te', 'ts'].includes(note.value) && !beam) {
    ctx.save();
    ctx.translate(stemX, tipY);
    ctx.scale(1, up ? 1 : -1);
    ctx.fill(flagPath);
    if (isSixteenth(note)) {
      ctx.translate(0, 7);
      ctx.fill(flagPath);
    }
    ctx.restore();
  }
}

function drawNotationSymbol(canvas) {
  const ctx = canvas.getContext('2d');
  const { notationSymbol: symbol } = canvas.dataset;
  ctx.strokeStyle = ctx.fillStyle = '#182820';
  if (symbol === 'treble' || symbol === 'bass') {
    ctx.scale(.53, .53);
    drawStaff(ctx, canvas.width / .53, 21, symbol);
  } else if (symbol.startsWith('rest-')) {
    const value = symbol.slice(5);
    if (value === 'w' || value === 'h') {
      line(ctx, 2, 13, 26, 13);
      line(ctx, 2, 23, 26, 23);
      drawRest(ctx, 14, 3, value);
    } else {
      drawRest(ctx, 14, -2, value);
    }
  } else if (symbol === 'mordent' || symbol === 'arpeggio') {
    ctx.lineWidth = 1.7;
    ctx.stroke(new Path2D(symbol === 'mordent'
      ? 'M 2 20 L 6 15 L 10 20 L 14 15 L 18 20 L 22 15 L 26 18'
      : 'M 14 4 Q 19 7 14 10 T 14 16 T 14 22 T 14 28 T 14 34'));
  } else if (symbol === 'grace') {
    ctx.translate(5, 6);
    ctx.scale(.7, .7);
    drawNote(ctx, { pitch: 'G', octave: 4, value: 'e' }, 10, 0, 'treble');
    line(ctx, 9, 17, 24, 8, 1.7);
  } else {
    drawNote(ctx, { pitch: 'G', octave: 4, value: symbol }, 10, -1, 'treble');
  }
}

function tiedHeads(note, next) {
  if (!note?.tie || !next?.pitch) return [];
  return noteHeads(note).filter((head) => noteHeads(next).some((other) =>
    head.pitch === other.pitch && head.octave === other.octave));
}

function drawVoice(ctx, notes, top, clef, meter, atX, { barBottom, continues, ...noteStyle } = {}) {
  const subdivision = ['3/8', '6/8', '9/8', '12/8'].includes(meter) ? 1.5 : 1;
  const beams = new Map();
  function beamGroup(group) {
    if (group.length < 2) return;
    const positions = group.flatMap(noteHeads).map((note) => locationOnStaff(note, top, clef).y);
    const up = noteStyle.stemUp ?? (positions.reduce((sum, y) => sum + y, 0) / positions.length > top + 20);
    const y = up ? Math.min(...positions) - 26 : Math.max(...positions) + 26;
    const offset = up ? 5.7 : -5.7;
    const first = atX(group[0].beat) + offset;
    const last = atX(group.at(-1).beat) + offset;
    line(ctx, first, y, last, y, 3.5);
    group.forEach((note, index) => {
      if (!isSixteenth(note)) return;
      const previous = group[index - 1];
      const next = group[index + 1];
      const x = atX(note.beat) + offset;
      const secondaryY = y + (up ? 6 : -6);
      if (isSixteenth(next)) line(ctx, x, secondaryY, atX(next.beat) + offset, secondaryY, 3.5);
      else if (!isSixteenth(previous)) line(ctx, x, secondaryY, x + (next ? 8 : -8), secondaryY, 3.5);
    });
    group.forEach((note) => beams.set(note, { up, y }));
    if (group[0].value === 'te' || group[0].value === 'ts') {
      ctx.save();
      ctx.font = 'bold 13px "Times New Roman", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      const labelY = up ? y - 9 : Math.max(y + 10, top + 49);
      ctx.fillText('3', (first + last) / 2, labelY);
      ctx.restore();
    }
  }
  let measureStart = 0;
  let group = [];
  const beamSpan = (note) => note.value === 'ts' ? .5 : subdivision;
  const beatGroup = (note) => Math.floor((note.beat - measureStart) / beamSpan(note));
  for (const note of notes) {
    const beamable = note.pitch && !note.hidden && ['e', 'de', 's', 'te', 'ts'].includes(note.value);
    if (!beamable || (group.length && (beamSpan(group[0]) !== beamSpan(note) || beatGroup(group[0]) !== beatGroup(note)))) {
      beamGroup(group);
      group = [];
    }
    if (note.bar) measureStart = note.beat;
    if (beamable) group.push(note);
  }
  beamGroup(group);

  notes.forEach((note, index) => {
    if (note.hidden) return;
    if (!note.bar) {
      drawNote(ctx, note, atX(note.beat), top, clef, beams.get(note), noteStyle);
      const next = notes[index + (notes[index + 1]?.bar ? 2 : 1)];
      const held = tiedHeads(note, next);
      if (held.length || note.tieIn || note.tieOut) {
        const position = locationOnStaff(note, top, clef);
        const tieAbove = noteStyle.stemUp ?? !(beams.get(note)?.up ?? position.step < 4);
        const direction = tieAbove ? -1 : 1;
        const left = note.tieIn ? atX(note.beat) - 23 : atX(note.beat) + 5;
        const right = note.tieIn ? atX(note.beat) - 5 :
          note.tieOut ? atX(notes.at(-1).beat) - 13 : atX(next.beat) - 5;
        ctx.lineWidth = 1.4;
        for (const head of held.length ? held : [note]) {
          const y = locationOnStaff(head, top, clef).y + direction * 6;
          ctx.beginPath();
          ctx.moveTo(left, y);
          ctx.quadraticCurveTo((left + right) / 2, y + direction * 12, right, y);
          ctx.stroke();
        }
      }
      return;
    }
    if (barBottom === undefined) return;
    const final = index === notes.length - 1;
    const x = atX(note.beat) - (final ? 13 : 20);
    line(ctx, x, top, x, barBottom);
    if (final && !continues) line(ctx, x + 4, top, x + 4, barBottom, 2.7);
  });
}

function drawScore(canvas, upper, meter, lower, clef = 'treble') {
  if(canvas.hasAttribute('data-beat-offset')) canvas.notePositions=[];
  const ctx = canvas.getContext('2d');
  const { width, height } = canvas;
  ctx.clearRect(0, 0, width, height);
  ctx.strokeStyle = ctx.fillStyle = '#182820';
  const { bassClef = 'bass', bassInner, scoreInner } = canvas.dataset;
  const continues = canvas.hasAttribute('data-continues');
  const unbarred = canvas.hasAttribute('data-unbarred');
  const annotated = (lower || continues) && upper.some((note) => note.finger);
  const highestStep = Math.max(0, ...upper.filter((note) => note.pitch)
    .flatMap(noteHeads).map((head) => locationOnStaff(head, 0, clef).step));
  const top = annotated ? Math.max(37 + (clef === 'bass' ? 10 : 0), highestStep * 5 - 12) : Math.max(23, highestStep * 5 - 31);
  const end = upper.at(-1).beat;
  const keySigns = canvas.hasAttribute('data-key-signs') ? Number(canvas.dataset.keySigns) : null;
  const bassTop = top + (bassInner || scoreInner ? 110 : 78) + Number(canvas.dataset.extraGap || 0);
  const bottom = (lower ? bassTop : top) + 40;
  const firstChord = upper[0]?.chord;
  const signSpace = firstChord ? Math.max(0, noteHeads(upper[0]).filter(h=>h.pitch.length>1).length-1)*12 : 0;
  const start = (meter ? 101 : 78) + Math.abs(keySigns) * 12 + signSpace;
  const bars = unbarred ? [] : upper.slice(0, -1).filter((note) => note.bar);
  // Give short notes and their accidentals enough space in the song sheets.
  const space = width - start - 13 - 22 * bars.length;
  const points = new Map();
  if (canvas.dataset.song) {
    const beats = [...new Set([...upper, ...(lower || [])].map(n => n.beat))].sort((a,b) => a-b);
    let offset = 0;
    for (const [i, beat] of beats.entries()) {
      if (i) offset += Math.sqrt(beat - beats[i-1]);
      points.set(beat,offset);
    }
  }
  const atX = beat => {
    if (!end) return width * .53;
    const fraction = points.has(beat) ? points.get(beat) / points.get(end) : beat / end;
    return start + space * fraction + 22 * bars.filter(bar => bar.beat <= beat).length;
  };
  drawStaff(ctx, width, top, clef, meter, keySigns);
  if (lower) {
    drawStaff(ctx, width, bassTop, bassClef, meter, keySigns);
    line(ctx, 13, top, 13, bottom, 1.8);
    ctx.save();
    ctx.translate(0, top);
    ctx.scale(1, (bottom - top) / 118);
    ctx.lineWidth = 1.9;
    ctx.stroke(new Path2D('M 11 0 C -1 19 12 49 3 59 C 12 69 -1 99 11 118'));
    ctx.restore();
    const fingerY = height - 7;
    drawVoice(ctx, scoreAccidentals(lower, keySigns), bassTop, bassClef, meter, atX, { fingerY, stemUp: bassInner ? false : undefined });
    if (bassInner) {
      drawVoice(ctx, scoreAccidentals(parseVoice(bassInner), keySigns), bassTop, bassClef, meter, atX, { fingerY, stemUp: true, restOffset: -28 });
    }
  }
  if (scoreInner) {
    drawVoice(ctx, scoreAccidentals(parseVoice(scoreInner), keySigns), top, clef, meter, atX, { stemUp: false });
  }
  drawVoice(ctx, scoreAccidentals(upper, keySigns), top, clef, meter, atX, {
    barBottom: unbarred ? undefined : bottom, continues, fingerY: annotated ? 15 : undefined,
    stemUp: scoreInner ? true : undefined, restOffset: scoreInner ? -16 : 0
  });
  return atX;
}

function scoreAccidentals(notes, keySigns) {
  if (keySigns === null) return notes;
  const keyLetters = signaturePositions(keySigns).map(([pitch]) => pitch);
  const keySign = keySigns < 0 ? 'b' : '#';
  const local = new Map();
  const withSign = (note) => {
    const letter = note.pitch[0];
    const position = letter + note.octave;
    const actual = note.pitch.slice(1).replace('n', '');
    const expected = local.get(position) ?? (keyLetters.includes(letter) ? keySign : '');
    local.set(position, actual);
    return { ...note, sign: actual === expected ? '' : actual || 'n' };
  };
  return notes.map((note) => {
    if (note.bar) local.clear();
    if (!note.pitch) return note;
    const grace = note.ornament?.type === 'grace' ? withSign(note.ornament) : null;
    const head = withSign(note);
    if (grace) head.ornament = grace;
    if (note.chord) head.chord = note.chord.map(withSign);
    return head;
  });
}

function playVoice(notes, time, beatLength, out, volume = .15) {
  const seconds = typeof beatLength === 'function' ? beatLength : beat => beat * beatLength;
  const events = notes.filter((note) => !note.bar);
  for (let index = 0; index < events.length; index++) {
    const note = events[index];
    if (!note.pitch) continue;
    const carried = tiedHeads(events[index - 1], note);
    const attack = time + seconds(note.beat);
    const heads = noteHeads(note);
    heads.forEach((head) => {
      const matches = (other) => other.pitch === head.pitch && other.octave === head.octave;
      if (carried.some(matches)) return;
      let ending = index;
      let length = 0;
      while (tiedHeads(events[ending], events[ending + 1]).some(matches)) {
        length += duration[events[ending].value];
        ending++;
      }
      const release = events[ending].gate ?? (events[ending].staccato ? .43 : .86);
      length = seconds(note.beat + length + duration[events[ending].value] * release) - seconds(note.beat);
      let start = attack;
      const { ornament } = note;
      if (ornament && head === note) {
        const auxiliary = midiOf(ornament.pitch, ornament.octave);
        const quick = Math.min(seconds(note.beat + .125) - seconds(note.beat), length / 3, .075);
        if (ornament.type === 'grace') {
          tone(auxiliary, attack - quick, quick, out, volume * .72);
        } else {
          tone(midiOf(head.pitch, head.octave), attack, quick, out, volume);
          tone(auxiliary, attack + quick, quick, out, volume * .8);
          start += quick * 2;
        }
      }
      tone(midiOf(head.pitch, head.octave), start, length - (start - attack), out, volume * (head.emphasis ?? 1) / Math.sqrt(heads.length));
    });
  }
}

function playScaleNotes(notes, time, out, spacing) {
  notes.forEach((note, index) => tone(note.midi, time + index * spacing, spacing * .9, out));
}

function practicePulse(meter) {
  const [numerator, denominator] = meter.split('/').map(Number);
  const perPulse = denominator === 8 && numerator % 3 === 0 ? 3 : 1;
  return { count: numerator / perPulse, quarters: 4 * perPulse / denominator };
}

function clickPulses(time, spacing, pulses, beatsPerBar, out) {
  for (let index = 0; index < pulses; index++) {
    click(time + index * spacing, index % beatsPerBar === 0, out);
  }
}


// Estimate a single steady fundamental using normalized autocorrelation.
// Choose the first strong local peak to avoid reporting a subharmonic.
function pitchHz(buffer,rate,minHz=75,maxHz=1050) {
  const size=buffer.length>>1;
  let energy=0;
  for(let i=0;i<size;i++) energy+=buffer[i]*buffer[i];
  if(energy/size<.00006) return;
  const max=Math.min(size-1,Math.floor(rate/minHz));
  const curve=new Float32Array(max+1);
  let best=0;
  const first=Math.floor(rate/maxHz);
  for(let k=first-1;k<=max;k++) {
    let cross=0,other=0;
    for(let i=0;i<size;i++) {
      cross+=buffer[i]*buffer[i+k];
      other+=buffer[i+k]**2;
    }
    curve[k]=cross/Math.sqrt(energy*other || 1);
    if(k>=first) best=Math.max(best,curve[k]);
  }
  if(best<.77) return;
  for(let k=first;k<max;k++) {
    const a=curve[k-1],b=curve[k],c=curve[k+1];
    if(b>=best*.94 && b>a && b>=c) return rate/(k+.5*(a-c)/(a-2*b+c));
  }
}
