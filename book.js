'use strict';

(() => {
  const page = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.top nav a').forEach(link => {
    if (link.getAttribute('href') === page) link.setAttribute('aria-current', 'page');
  });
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
  const topics = {course:'Программа',piano:'Пианино',notation:'Словарь',practice:'Тренажёры',
    'piano-exercises':'Практика игры',repertoire:'Классика',arrangements:'Переложения',
    songs:'Песни', 'kids-songs':'Детские песни','new-year-songs':'Новогодние песни','music-workshop':'Мастерская',sources:'Источники'};
  for (const [id,name] of Object.entries(topics)) {
    const link = document.createElement('a');
    link.href = 'index.html#'+id;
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
