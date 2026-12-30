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
  const header = document.querySelector('.masthead > div');
  const groups = new Map();
  for (const group of bookDirectory) {
    for (const [url] of group[2]) groups.set(url,group);
  }
  groups.set('scores.html',groups.get('repertoire.html'));
  const groupOf = url => groups.get(url) || groups.get(url.replace(/-\d+$/,'')) ||
    groups.get(url.split('#')[0]) || groups.get('course.html');
  const directions = header.querySelector('.directions') || document.createElement('nav');
  if (!directions.parentNode) {
    directions.className = 'directions';
    directions.setAttribute('aria-label','Направления');
    for (const [id,title] of bookDirectory) {
      const link = document.createElement('a');
      link.href = 'index.html#'+id;
      link.textContent = title.split(' ')[0];
      directions.append(link);
    }
    header.firstElementChild.after(directions);
    if (header.classList.contains('top')) header.querySelector('nav:not(.directions)')?.remove();
  }
  function markGroup() {
    const current = page === 'index.html' ? location.hash.slice(1) : groupOf(page+location.hash)?.[0];
    for (const link of directions.children) {
      if (link.hash === '#'+current) link.setAttribute('aria-current','location');
      else link.removeAttribute('aria-current');
    }
  }
  markGroup();
  window.addEventListener('hashchange',markGroup);
  const button = document.createElement('button');
  button.className = 'book-open';
  button.textContent = 'Оглавление и поиск';
  button.setAttribute('aria-haspopup', 'dialog');
  header.append(button);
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
  const filters = document.createElement('div');
  filters.className = 'book-topics';
  filters.setAttribute('role','group');
  filters.setAttribute('aria-label','Направления');
  input.after(filters);
  let selected = '';
  for (const [id,title] of [['','Все'],...bookDirectory]) {
    const filter = document.createElement('button');
    filter.textContent = title.split(' ')[0];
    filter.dataset.group = id;
    filter.onclick = () => { selected = id; search(); };
    filters.append(filter);
  }
  const normalize = s => s.toLowerCase().replaceAll('ё', 'е').replaceAll('♯','#').replaceAll('♭','b');
  const indexed = bookCatalog.map(([url,name,section,extra]) => {
    const [id,title] = groupOf(url) || ['',''];
    return {url,name,section,id,text:normalize([title,name,section,extra].join(' '))};
  });
  function addLink(url,name,section) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = name;
    if (section) {
      const label = document.createElement('small');
      label.textContent = section;
      link.append(label);
    }
    link.addEventListener('click', () => dialog.close());
    results.append(link);
  }
  function search() {
    for (const filter of filters.children)
      filter.setAttribute('aria-pressed',String(filter.dataset.group === selected));
    results.replaceChildren();
    const query = normalize(input.value.trim());
    if (!query) {
      for (const [id,title,links] of bookDirectory) {
        if (selected && id !== selected) continue;
        const heading = document.createElement('h2');
        heading.textContent = title;
        results.append(heading);
        for (const [url,name] of links) addLink(url,name);
      }
    } else {
      const words = query.split(/\s+/);
      for (const item of indexed) {
        if (selected && selected !== item.id) continue;
        if (words.every(word => item.text.includes(word))) addLink(item.url,item.name,item.section);
      }
    }
    const count = results.querySelectorAll('a').length;
    dialog.querySelector('small').textContent = count ? (query ? 'Найдено · ' : 'Разделов · ') + count : 'Совпадений нет. Попробуй часть слова.';
    results.scrollTop = 0;
  }
  input.addEventListener('input', search);
  input.addEventListener('keydown', e => {
    if (e.key === 'Enter') results.querySelector('a')?.click();
  });
  button.addEventListener('click', () => {
    selected = '';
    input.value = '';
    search();
    dialog.showModal();
    input.focus();
  });
})();
