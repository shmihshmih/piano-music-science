'use strict';

function setupPiano(onNote, centerNote) {
  const midiHeld = new Map();
  const flashes = new Map();
  const fullPiano = byId('full-piano');
  const keyScroll = byId('key-scroll');

  function showPress(midi) {
    const lit = midiHeld.has(midi) || flashes.has(midi);
    keyButtons.get(midi)?.classList.toggle('lit', lit);
  }

  function revealKey(midi, center = false) {
    if (!fullPiano.open) return;
    const key = keyButtons.get(midi);
    if (!key) return;
    const left = key.offsetLeft - (key.classList.contains('black-key') ? key.offsetWidth / 2 : 0);
    const right = left + key.offsetWidth;
    if (center || left < keyScroll.scrollLeft || right > keyScroll.scrollLeft + keyScroll.clientWidth) {
      keyScroll.scrollLeft = left - (keyScroll.clientWidth - key.offsetWidth) / 2;
    }
  }

  function registerPress(midi) {
    byId('full-key-sound').textContent = midiLabel(midi);
    onNote(midi);
  }

  function playCourseKey(midi) {
    clearTimeout(flashes.get(midi));
    flashes.set(midi, setTimeout(() => { flashes.delete(midi); showPress(midi); }, 220));
    showPress(midi);
    registerPress(midi);
    withSound((time, out) => tone(midi, time, .55, out), false);
  }

  const keyButtons = makeKeyboard(byId('full-keys'), 21, 108, 52, playCourseKey);

  new ResizeObserver(() => revealKey(centerNote(), true)).observe(keyScroll);
  function openFullPianoLink() {
    if (location.hash !== '#full-piano') return;
    fullPiano.open = true;
    fullPiano.scrollIntoView();
  }
  window.addEventListener('hashchange', openFullPianoLink);
  if (location.hash === '#full-piano') requestAnimationFrame(openFullPianoLink);

  // Track held notes per input and channel. A release on another channel
  // or device must not turn off a key that is still held.
  setupMidi((note) => {
    midiHeld.set(note, (midiHeld.get(note) || 0) + 1);
    showPress(note);
    revealKey(note);
    registerPress(note);
  }, (note) => {
    const count = midiHeld.get(note) - 1;
    if (count) midiHeld.set(note, count);
    else midiHeld.delete(note);
    showPress(note);
  }, () => { fullPiano.open = true; });

  return { fullPiano, keyButtons, revealKey };
}
