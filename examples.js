'use strict';

let printAnswers = [];
window.addEventListener('beforeprint', () => {
  printAnswers = [...document.querySelectorAll('.stage details:not([open]), .notation details:not([open])')];
  printAnswers.forEach((answer) => { answer.open = true; });
});
window.addEventListener('afterprint', () => {
  printAnswers.forEach((answer) => { answer.open = false; });
});

const practiceTempo = byId('piano-tempo');
const metronomeButton = byId('piano-metronome');
const countIn = byId('piano-count-in');
const practicePulseLength = () => 60 / Number(practiceTempo.value);

metronomeButton?.addEventListener('click', () => {
  const { count } = practicePulse(byId('piano-metronome-meter').value);
  const spacing = practicePulseLength();
  const pulses = count * 8;
  togglePreview(metronomeButton, pulses * spacing, (time, out) => {
    clickPulses(time, spacing, pulses, count, out);
  });
});

document.querySelectorAll('[data-notation-symbol]').forEach(drawNotationSymbol);
document.querySelectorAll('[data-score]').forEach((canvas) => {
  const { score, meter, bass, clef } = canvas.dataset;
  drawScore(canvas, parseVoice(score), meter, bass && parseVoice(bass), clef);
  if (!canvas.closest('#piano-exercises .score-wide')) return;
  // Separate display canvases keep the original score intact for playback.
  const measures = score.split('|').filter(bar => bar.trim());
  const lower = bass?.split('|');
  const lines = document.createElement('div');
  lines.className = 'exercise-lines';
  measures.forEach((bar, i) => {
    const row = canvas.cloneNode(false);
    row.removeAttribute('data-score');
    row.removeAttribute('data-bass');
    row.removeAttribute('id');
    row.width = Math.max(310, 120 + (canvas.width - 120) / measures.length);
    if (i < measures.length - 1) row.dataset.continues = '';
    lines.append(row);
    drawScore(row, parseVoice(bar + ' |'), meter, lower && parseVoice(lower[i] + ' |'), clef);
  });
  canvas.before(lines);
});
document.querySelectorAll('[data-score-example]').forEach((button) => {
  const canvases = [...byId(button.dataset.scoreExample).querySelectorAll('canvas[data-score]')];
  const voice = button.dataset.voice;
  const parallel = button.hasAttribute('data-score-parallel');
  const repeats = Number(button.dataset.scoreRepeats ?? 1);
  const inPractice = Boolean(button.closest('#piano-exercises'));
  const countBefore = button.hasAttribute('data-score-count-in');
  let end = 0;
  const systems = canvases.map(({ dataset: { score, scoreInner, bass, bassInner, accompaniment } }) => {
    const upper = parseVoice(score);
    const lower = bass ? parseVoice(bass) : [];
    const inner = accompaniment ? accompaniment.split(';').map(parseVoice) : [];
    const offset = parallel ? 0 : end;
    end = Math.max(end, offset + Math.max(upper.at(-1).beat, lower.at(-1)?.beat ?? 0));
    return { offset, upper, upperInner: scoreInner ? parseVoice(scoreInner) : [], lower, lowerInner: bassInner ? parseVoice(bassInner) : [], inner };
  });
  const pulse = inPractice || countBefore ? practicePulse(canvases[0].dataset.meter) : null;
  button.addEventListener('click', () => {
    const beatLength = inPractice ? practicePulseLength() / pulse.quarters : Number(button.dataset.beatLength || .73);
    const spacing = pulse ? beatLength * pulse.quarters : 0;
    const leadIn = pulse && (countBefore || countIn.checked) ? pulse.count * spacing : 0;
    const passLength = end * beatLength;
    togglePreview(button, leadIn + passLength * repeats, (time, out) => {
      if (leadIn) {
        const ticks = inPractice ? pulse.count + Math.ceil(end * repeats / pulse.quarters) : pulse.count;
        clickPulses(time, spacing, ticks, pulse.count, out);
      }
      for (let pass = 0; pass < repeats; pass++) {
        systems.forEach(({ offset, upper, upperInner, lower, lowerInner, inner }) => {
          const start = time + leadIn + pass * passLength + offset * beatLength;
          if (voice !== 'lower') {
            playVoice(upper, start, beatLength, out);
            playVoice(upperInner, start, beatLength, out, .085);
          }
          if (voice === 'lower' || voice === 'both') {
            const volume = voice === 'both' ? Number(button.dataset.bassVolume ?? .1) : .15;
            playVoice(lower, start, beatLength, out, volume);
            playVoice(lowerInner, start, beatLength, out, volume);
          }
          if (voice === 'both') inner.forEach((notes) => playVoice(notes, start, beatLength, out, .05));
        });
      }
    });
  });
});

document.body.classList.add('ready');
