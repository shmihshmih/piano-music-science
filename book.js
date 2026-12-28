'use strict';

function chapterLink(id) {
  const topic = bookTopics.find(([, ,anchors]) => anchors.includes(id));
  if (topic) return topic[0] === id+'.html' ? topic[0] : topic[0]+'#'+id;
}

const courseProgressKey = 'klavir-progress-v1';
function getCourseProgress() {
  try {
    const saved = JSON.parse(localStorage.getItem(courseProgressKey));
    if (Array.isArray(saved)) return saved;
  } catch {
    // A browser can restrict storage for a local file.
  }
  return [];
}

// Lessons and exams used to share one page. Keep existing marks when either page saves.
const lessonProgressKey = 'klavir-path-v1';
function getLessonProgress() {
  try { return JSON.parse(localStorage.getItem(lessonProgressKey)) || {}; }
  catch { return {}; }
}
function saveLessonProgress(changes, status) {
  try {
    localStorage.setItem(lessonProgressKey, JSON.stringify({...getLessonProgress(), ...changes}));
    status.textContent = '';
  } catch {
    status.textContent = 'Не удалось сохранить результат в этом браузере.';
  }
}

(() => {
  const page = location.pathname.split('/').pop() || 'index.html';
  if (page === 'index.html') {
    function followBookmark() {
      const id = location.hash.slice(1);
      if (!id || document.getElementById(id)) return;
      const target = chapterLink(id);
      if (target) location.replace(target);
    }
    followBookmark();
    window.addEventListener('hashchange', followBookmark);
  }
  document.querySelectorAll('.top nav a').forEach(link => {
    if (link.getAttribute('href') === page) link.setAttribute('aria-current', 'page');
  });
  for (const article of document.querySelectorAll('#repertoire article.tool[id], #arrangements article.tool[id], article[id^="song-"]')) {
    const link = document.createElement('a');
    link.className = 'button study-link';
    link.href = 'training.html?study=' + encodeURIComponent(article.id) + '#trainer';
    link.textContent = article.id.startsWith('song-') ? 'Разучить песню с проверкой' : 'Разучить фрагмент с проверкой';
    article.querySelector('h2').after(link);
  }
  for (const figure of document.querySelectorAll('figure[data-study-title]')) {
    const link=document.createElement('a');
    link.className='button study-link';
    link.href='training.html?study='+encodeURIComponent(figure.id)+'#trainer';
    link.textContent='Разучить с проверкой';
    figure.after(link);
  }
  const button = document.createElement('button');
  button.className = 'book-open';
  button.textContent = 'Оглавление и поиск';
  button.setAttribute('aria-haspopup', 'dialog');
  document.querySelector('.masthead > div').append(button);
  const dialog = document.createElement('dialog');
  dialog.className = 'book-dialog';
  dialog.setAttribute('aria-label', button.textContent);
  dialog.innerHTML = '<form method="dialog"><label for="book-query">Весь учебник</label><button class="book-open">Закрыть</button></form>' +
    '<input type="search" id="book-query" placeholder="Например, педаль, Бах или MIDI" autofocus>' +
    '<small role="status"></small><div class="book-list"></div>';
  document.body.append(dialog);
  document.querySelector('.masthead').classList.add('has-catalog');
  const input = dialog.querySelector('input');
  const results = dialog.querySelector('.book-list');
  const contents = document.createElement('nav');
  contents.className = 'book-topics';
  contents.setAttribute('aria-label','Разделы основного курса');
  for (const [url,name] of bookTopics) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = name;
    link.addEventListener('click',()=>dialog.close());
    contents.append(link);
  }
  input.after(contents);
  const normalize = s => s.toLowerCase().replaceAll('ё', 'е').replaceAll('♯','#').replaceAll('♭','b');
  function search() {
    const words = normalize(input.value.trim()).split(/\s+/);
    contents.hidden = !!input.value.trim();
    const matches = bookCatalog.filter(([url, name, section, extra]) =>
      words.every(word => normalize([name, section, extra].join(' ')).includes(word)));
    results.replaceChildren();
    for (const [url, name, section] of matches) {
      const link = document.createElement('a');
      link.href = url;
      link.textContent = name;
      const label = document.createElement('small');
      label.textContent = section;
      link.append(label);
      link.addEventListener('click', () => dialog.close());
      results.append(link);
    }
    dialog.querySelector('small').textContent = matches.length ? 'Разделов и примеров · ' + matches.length : 'Совпадений нет. Попробуй часть слова.';
    results.scrollTop = 0;
  }
  input.addEventListener('input', search);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') results.firstElementChild?.click();
  });
  button.addEventListener('click', () => {
    input.value = '';
    search();
    dialog.showModal();
    input.focus();
  });
})();
