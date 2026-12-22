'use strict';

const majorKeys = 'Cb Gb Db Ab Eb Bb F C G D A E B F# C#'.split(' ');
const minorKeys = 'Ab Eb Bb F C G D A E B F# C# G# D# A#'.split(' ');
const commonTonics = 'C C# D Eb E F F# G Ab A Bb B'.split(' ');
const romanDegrees = 'I II III IV V VI VII VIII IX X XI XII'.split(' ');
const scaleGroups = [
  ['Мажор и минор', {
    major: { name: 'Мажор · ионийский', intervals: [0, 2, 4, 5, 7, 9, 11], signature: 'major' },
    minor: { name: 'Натуральный минор · эолийский', intervals: [0, 2, 3, 5, 7, 8, 10], signature: 'minor' },
    harmonic: { name: 'Гармонический минор', intervals: [0, 2, 3, 5, 7, 8, 11], signature: 'minor' },
    melodic: { name: 'Мелодический минор', intervals: [0, 2, 3, 5, 7, 9, 11], signature: 'minor', down: 'minor' },
    jazzMinor: { name: 'Джазовый мелодический минор', intervals: [0, 2, 3, 5, 7, 9, 11], signature: 'minor' },
    harmonicMajor: { name: 'Гармонический мажор', intervals: [0, 2, 4, 5, 7, 8, 11], signature: 'major' }
  }],
  ['Лады', {
    dorian: { name: 'Дорийский', intervals: [0, 2, 3, 5, 7, 9, 10], signature: 'major', relative: 1 },
    phrygian: { name: 'Фригийский', intervals: [0, 1, 3, 5, 7, 8, 10], signature: 'major', relative: 2 },
    lydian: { name: 'Лидийский', intervals: [0, 2, 4, 6, 7, 9, 11], signature: 'major', relative: 3 },
    mixolydian: { name: 'Миксолидийский', intervals: [0, 2, 4, 5, 7, 9, 10], signature: 'major', relative: 4 },
    locrian: { name: 'Локрийский', intervals: [0, 1, 3, 5, 6, 8, 10], signature: 'major', relative: 6 },
    phrygianDominant: { name: 'Фригийский доминантовый', intervals: [0, 1, 4, 5, 7, 8, 10], signature: 'minor', relative: 4 }
  }],
  ['Пентатоника и блюз', {
    pentMajor: { name: 'Мажорная пентатоника', intervals: [0, 2, 4, 7, 9], letters: [0, 1, 2, 4, 5], signature: 'major' },
    pentMinor: { name: 'Минорная пентатоника', intervals: [0, 3, 5, 7, 10], letters: [0, 2, 3, 4, 6], signature: 'minor' },
    bluesMajor: { name: 'Мажорная блюзовая', intervals: [0, 2, 3, 4, 7, 9], letters: [0, 1, 2, 2, 4, 5], signature: 'major' },
    bluesMinor: { name: 'Минорная блюзовая', intervals: [0, 3, 5, 6, 7, 10], letters: [0, 2, 3, 3, 4, 6], signature: 'minor' }
  }],
  ['Симметричные гаммы', {
    chromatic: { name: 'Хроматическая', intervals: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11] },
    wholeTone: { name: 'Целотоновая', intervals: [0, 2, 4, 6, 8, 10] },
    diminishedHalf: { name: 'Октатоническая · полутон–тон', intervals: [0, 1, 3, 4, 6, 7, 9, 10], letters: [0, 1, 2, 2, 3, 4, 5, 6] },
    diminishedWhole: { name: 'Октатоническая · тон–полутон', intervals: [0, 2, 3, 5, 6, 8, 9, 11], letters: [0, 1, 2, 3, 3, 4, 5, 6] }
  }]
];
const scales = Object.assign({}, ...scaleGroups.map(([, group]) => group));
const descendingChromatic = 'C Db D Eb E F Gb G Ab A Bb B'.split(' ');

function spellScaleNote(letter, midi) {
  const natural = letters[letter % 7];
  const octave = 4 + Math.floor(letter / 7);
  const delta = midi - midiOf(natural, octave);
  return { pitch: natural + (delta < 0 ? 'b' : '#').repeat(Math.abs(delta)), octave, midi };
}

function keysInMode(mode) {
  const { signature, relative = 0 } = scales[mode];
  if (!signature) return commonTonics;
  const parents = signature === 'minor' ? minorKeys : majorKeys;
  const interval = scales[signature].intervals[relative];
  return parents.map((pitch) => spellScaleNote(letters.indexOf(pitch[0]) + relative, midiOf(pitch, 4) + interval).pitch);
}

function buildScale(root, mode, degree = 0) {
  const rootMidi = midiOf(root, 4);
  const rootLetter = letters.indexOf(root[0]);
  const build = (type, downward = false) => scales[type].intervals.map((interval, index) => {
    const midi = rootMidi + interval;
    if (type === 'chromatic' && index) {
      const pitch = (downward ? descendingChromatic : keyboard)[midi % 12];
      return { pitch, octave: Math.floor(midi / 12) - 1, midi };
    }
    return spellScaleNote(rootLetter + (scales[type].letters?.[index] ?? index), midi);
  });
  const up = build(mode);
  const down = build(scales[mode].down || mode, true);
  const shift = up[degree].midi >= 72 ? 1 : 0;
  function rotate(notes) {
    return Array.from({ length: notes.length + 1 }, (_, index) => {
      const position = degree + index;
      const note = notes[position % notes.length];
      const octaveOffset = Math.floor(position / notes.length) - shift;
      return { ...note, octave: note.octave + octaveOffset, midi: note.midi + 12 * octaveOffset };
    });
  }
  return {
    ascending: rotate(up),
    descending: rotate(down).reverse(),
    keySigns: scales[mode].signature ? keysInMode(mode).indexOf(root) - 7 : 0
  };
}

const descentStart = (up, down) => Number(up.at(-1).midi === down[0].midi);

const practicePieces = {
  answer: [
    'C4/q D4/q E4/q G4/q | E4/h D4/h |',
    'E4/q F4/q G4/q E4/q | D4/h R/h |',
    'C4/q E4/q G4/q E4/q | F4/h E4/h |',
    'D4/q E4/q D4/q B3/q | C4/w |'
  ],
  joy: [
    'E4/q E4/q F4/q G4/q | G4/q F4/q E4/q D4/q |',
    'C4/q C4/q D4/q E4/q | E4/dq D4/e D4/h |',
    'E4/q E4/q F4/q G4/q | G4/q F4/q E4/q D4/q |',
    'C4/q C4/q D4/q E4/q | D4/dq C4/e C4/h |'
  ],
  blues: [
    'C4/q Eb4/e F4/e Gb4/q G4/q | Bb4/q G4/q F4/h |',
    'C4/q Eb4/e F4/e G4/q Bb4/q | G4/h Eb4/q R/q |',
    'F4/q G4/q Bb4/q C5/q | Bb4/dq G4/e F4/h |',
    'C4/q Eb4/q G4/q Bb4/q | C5/h Bb4/q R/q |',
    'G4/q Bb4/q C5/q D5/q | C5/q Bb4/q F4/h |',
    'C5/q Bb4/e G4/e Gb4/q F4/q | Eb4/q C4/q G4/h |'
  ]
};
