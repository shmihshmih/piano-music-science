'use strict';

function showProgress() {
  const completed = getCourseProgress();
  const stages = bookCatalog.filter(([url]) => url.startsWith('course.html#step-'));
  const count = stages.filter(([url]) => completed.includes(url.split('#')[1])).length;
  byId('progress').firstElementChild.textContent = count + ' из ' + stages.length;
  try {
    const plan = JSON.parse(localStorage.getItem('klavir-path-v1'));
    if (plan?.day) byId('resume-path').textContent = 'Продолжить обучение · день ' + plan.day;
  } catch {}
}
window.addEventListener('pageshow', showProgress);

const flashes = new Map();
const keys = makeKeyboard(byId('keys'), 60, 84, 15, midi => {
  const key = keys.get(midi);
  clearTimeout(flashes.get(midi));
  key.classList.add('lit');
  flashes.set(midi, setTimeout(() => key.classList.remove('lit'), 220));
  byId('key-sound').textContent = midiLabel(midi);
  byId('piano-link').href = 'piano.html?note=' + midi;
  if (!isBlack(midi)) byId('map-link').href = 'piano.html?note=' + midi + '#clef-map';
  withSound((time, out) => tone(midi, time, .55, out), false);
});

document.body.classList.add('ready');
