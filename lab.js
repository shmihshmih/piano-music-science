'use strict';

// The same score data drives the staves, playback and practice targets.
function showMusic(container, upper, lower, meter = '4/4', signs = 0, width = 660, continues = false, beatOffset) {
  const measures = upper.split('|').filter(bar=>bar.trim());
  const compact = width>520 && measures.length>1;
  if (compact) {
    const bass = lower?.split('|');
    const narrow = document.createElement('div');
    narrow.className = 'short-lines';
    let start=beatOffset;
    measures.forEach((bar,i) => {
      showMusic(narrow,bar+' |',bass && bass[i]+' |',meter,signs,
        Math.min(510,Math.max(330,120+(width-120)/measures.length)),i<measures.length-1,start);
      if(start!=null) start+=parseVoice(bar+' |').at(-1).beat;
    });
    container.append(narrow);
  }
  const canvas = document.createElement('canvas');
  if(beatOffset!=null) canvas.dataset.beatOffset=beatOffset;
  if (continues) canvas.dataset.continues = '';
  canvas.width = width;
  canvas.height = lower ? 202 : 108;
  if (compact) canvas.className = 'long';
  canvas.dataset.keySigns = signs;
  canvas.setAttribute('role','img');
  const describe = part => part.replaceAll(/\/([1-5]+)(?=\s|$)/g, ' ($1)');
  canvas.setAttribute('aria-label', meter + ' · Правая ' + describe(upper) + (lower ? ' · Левая ' + describe(lower) : ''));
  container.append(canvas);
  const up=parseVoice(upper), low=lower ? parseVoice(lower) : null;
  if(document.body.classList.contains('academy') && low) {
    const minStep=Math.min(0,...up.filter(n=>n.pitch).flatMap(noteHeads).map(n=>locationOnStaff(n,0,'treble').step));
    const gap=Math.max(0,(-minStep-3)*5);
    canvas.dataset.extraGap=gap;
    canvas.height+=gap;
  }
  drawScore(canvas, up, meter, low);
}

function options(id, choices) {
  byId(id).replaceChildren(...choices.map((choice, i) =>
    Array.isArray(choice) ? new Option(choice[1], choice[0]) : new Option(choice, i)));
}

function listen(id, handler, event = 'click') {
  byId(id).addEventListener(event, e => handler(e.currentTarget));
}

function numeric(id, fallback = 60) {
  const field = byId(id);
  return Math.max(+field.min, Math.min(+field.max, Number(field.value) || fallback));
}

function midiNumber(note) {
  return midiOf(note.pitch, note.octave);
}

function writtenNote(midi) {
  return keyboard[midi % 12] + (Math.floor(midi / 12) - 1);
}

function keyboardView(id, low, high, onPress) {
  let whites = 0;
  for (let m = low; m <= high; m++) if (!keyboard[m % 12].endsWith('#')) whites++;
  byId(id).style.setProperty('--white-keys', whites);
  byId(id).style.setProperty('--min-keys', whites * 25 + 'px');
  return makeKeyboard(byId(id), low, high, whites, onPress);
}

// Only one preview can own an animation at any time.
function followSound(start, length, render, clear) {
  let frame;
  function tick() {
    const elapsed = audio.currentTime - start;
    if (elapsed >= 0 && elapsed < length) render(elapsed);
    if (elapsed < length) frame = requestAnimationFrame(tick);
  }
  tick();
  document.addEventListener('previewend', () => {
    cancelAnimationFrame(frame);
    clear();
  }, { once: true });
}

document.addEventListener('change', e => {
  if (e.target.matches('input[type=number]') && e.target.defaultValue) {
    e.target.value = Math.round(numeric(e.target.id, Number(e.target.defaultValue)));
  }
});
window.addEventListener('pagehide', stopExample);
