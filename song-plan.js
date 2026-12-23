'use strict';

// Bass note followed by a close right-hand voicing, low to high.
const songVoicings = {
  C: 'C3 C4 E4 G4', G: 'G2 B3 D4 G4', Am: 'A2 A3 C4 E4', F: 'F2 C4 F4 A4',
  C7: 'C3 E4 G4 Bb4', Cmaj7: 'C3 B3 E4 G4', D: 'D3 D4 F#4 A4',
  E: 'E3 B3 E4 G#4', B: 'B2 B3 D#4 F#4', 'F♯m': 'F#2 C#4 F#4 A4',
  Em7: 'E3 D4 G4 B4', A7: 'A2 C#4 E4 G4', Dm: 'D3 D4 F4 A4',
  'Dm/C': 'C3 D4 F4 A4', A: 'A2 C#4 E4 A4', 'E/G♯': 'G#2 B3 E4 G#4',
  Dm7: 'D3 C4 F4 A4', 'B♭': 'Bb2 D4 F4 Bb4', Fsus2: 'F2 C4 F4 G4',
  G7: 'G2 B3 D4 F4', E7: 'E3 B3 D4 G#4', 'Dm/A': 'A2 D4 F4 A4',
  'F/C': 'C3 C4 F4 A4', 'G♯dim7': 'G#2 B3 D4 F4',
  Em: 'E3 B3 E4 G4', Fm: 'F2 C4 F4 Ab4', 'C/G': 'G2 C4 E4 G4',
  'F/A': 'A2 C4 F4 A4', 'G/B': 'B2 B3 D4 G4',
  Cm: 'C3 C4 Eb4 G4', 'B♭7': 'Bb2 D4 F4 Ab4', 'E♭': 'Eb3 Bb3 Eb4 G4',
  D7: 'D3 C4 F#4 A4', B7: 'B2 A3 D#4 F#4', Gm: 'G2 Bb3 D4 G4',
  F7: 'F2 C4 Eb4 A4', 'C/E': 'E3 C4 E4 G4', 'C♯m': 'C#3 C#4 E4 G#4',
  Bm: 'B2 B3 D4 F#4', Am6: 'A2 C4 E4 F#4',
  'A♭': 'Ab2 C4 Eb4 Ab4', 'D♭': 'Db3 Db4 F4 Ab4', 'B♭m/D♭': 'Db3 Db4 F4 Bb4',
  'E♭7': 'Eb3 Db4 G4 Bb4', 'A♭/E♭': 'Eb3 C4 Eb4 Ab4', 'E♭/G': 'G2 Bb3 Eb4 G4',
  'A7/C♯': 'C#3 C#4 E4 G4', 'F♯7': 'F#2 C#4 E4 A#4'
};

// Beats in the score are quarter notes. The pulse for 6/8 and 3/8 is a dotted quarter.
function makeSongPlan(data, chart) {
  const changes = values => new Map((values || '').split(' ').filter(Boolean).map(pair => pair.split(':')));
  const meters = changes(data.meters);
  const tempos = changes(data.tempos);
  const tune = data.tune && parseVoice(data.tune);
  const ends = tune?.filter(n => n.bar);
  const chords = chart.split(' | ').map(s => s.split(' '));
  const pickups = (data.pickups || '').split(' ').map(Number);
  let meter = data.meter || '4/4', bpm = Number(data.bpm), beat = 0, time = 0, number = 0;
  const bars = chords.map((names, i) => {
    meter = meters.get(String(i+1)) || meter;
    bpm = Number(tempos.get(String(i+1))) || bpm;
    const { count, quarters } = practicePulse(meter);
    const length = ends ? ends[i].beat - beat : count * quarters;
    const pickup = pickups.includes(i+1);
    const bar = {names, meter, bpm, quarters, length, beat, time, pickup,
      number: pickup ? 0 : ++number, seconds: 60 / bpm / quarters};
    beat += length;
    time += length * bar.seconds;
    return bar;
  });
  const held = {4:'w', 3:'dh', 2:'h', 1.5:'dq', 1:'q', .5:'e', .25:'s'};
  const staff = pattern => parseVoice(bars.map(bar => bar.names.map((name, j) => {
    const length = bar.length / bar.names.length;
    if (name === '—') return 'R/' + held[length];
    const [bass, ...notes] = songVoicings[name].split(' ');
    return pattern(bass, notes, length, held[length], bar, j);
  }).join(' ') + ' |').join(' '));
  const roots = staff((bass, notes, length, value) => bass + '/' + value);
  const bass = data.bass ? parseVoice(data.bass) : roots;
  const piano = data.piano && parseVoice(data.piano);
  const lowBass = bass.some(n => n.pitch && n.octave === 1);
  function accompaniment(mode) {
    return staff((bass, notes, length, value, bar, j) => {
      const chord = notes.join('+');
      if (mode === 'hold') return chord + '/' + value;
      if (mode === 'broken') return Array.from({length: length * 2}, (_, i) =>
        notes[[0, 1, 2, 1][i % 4]] + '/e').join(' ');
      const pulse = bar.quarters;
      return Array.from({length: Math.ceil(length / pulse)}, (_, i) => {
        const offset = (j * length + i * pulse) / pulse;
        const unit = held[Math.min(pulse, length - i * pulse)];
        if (mode === 'pulse') return chord + '/' + unit;
        const weak = bar.meter === '3/4' ? offset > 0 : offset % 2 === 1;
        return weak ? chord + '/' + unit + '!' : 'R/' + unit;
      }).join(' ');
    });
  }
  function seconds(at) {
    const bar = bars.findLast(bar => bar.beat <= at);
    return bar.time + (at - bar.beat) * bar.seconds;
  }
  function system(voice, first, end) {
    const from = bars[first].beat, to = bars[end]?.beat ?? beat;
    const events = voice.filter(n => n.bar ? n.beat > from && n.beat <= to : n.beat >= from && n.beat < to)
      .map(n => ({...n, beat:n.beat-from}));
    const previous = voice.findLast(n => !n.bar && n.beat < from);
    if (tiedHeads(previous, events[0]).length) events[0].tieIn = true;
    const last = events.at(-2);
    if (last?.tie) last.tieOut = true;
    return events;
  }
  function ranges(limit, sections = new Map()) {
    const rows = [];
    for (let first = 0; first < bars.length;) {
      const bar = bars[first];
      let end = first + 1;
      const count = limit + Number(bar.pickup);
      while (end < bars.length && end - first < count && !sections.has(end) &&
          !bars[end].pickup && bars[end].meter === bar.meter) end++;
      const start = bars[first + Number(bar.pickup)]?.number;
      const finish = bars[end - 1].number;
      const label = (bar.pickup ? 'Затакт и ' : '') +
        (start === finish ? 'т. ' + finish : 'т. ' + start + '–' + finish);
      rows.push({first, end, label, meter: bar.meter});
      first = end;
    }
    return rows;
  }
  return {bars, chords, tune, roots, bass, piano, lowBass, accompaniment, seconds, time, system, ranges};
}

function songPlan(article) {
  return makeSongPlan(article.dataset, article.querySelector('.song-chart').textContent);
}
