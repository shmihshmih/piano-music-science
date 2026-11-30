'use strict';

const works = {
  'petzold-minuet': {
    title: 'Менуэт соль мажор', composer: 'Кристиан Петцольд', subtitle: 'BWV Anh. 114 · Нотная тетрадь Анны Магдалены Бах',
    pages: 1, edition: 75, editor: 'Allen Garvin', pdf: 'BachJS/BWVAnh114/anna-magdalena-04/anna-magdalena-04-a4.pdf'
  },
  'bach-prelude': {
    title: 'Прелюдия до мажор', composer: 'Иоганн Себастьян Бах', subtitle: 'BWV 846 · Хорошо темперированный клавир, том I',
    pages: 2, edition: 5, editor: 'Tobias Erbsland', pdf: 'BachJS/BWV846/wtk1-prelude1/wtk1-prelude1-a4.pdf'
  },
  'fur-elise': {
    title: 'К Элизе', composer: 'Людвиг ван Бетховен', subtitle: 'Багатель ля минор · WoO 59',
    pages: 3, edition: 931, editor: 'Stelios Samelis', pdf: 'BeethovenLv/WoO59/fur_Elise_WoO59/fur_Elise_WoO59-a4.pdf'
  },
  moonlight: {
    title: 'Лунная соната', composer: 'Людвиг ван Бетховен', subtitle: 'Соната № 14 до-диез минор · Op. 27 № 2 · Три части',
    pages: 23, edition: 276, editor: 'Stewart Holmes', license: '2.5', pdf: 'BeethovenLv/O27/moonlight/moonlight-a4.pdf',
    movements: [
      { title: 'I. Adagio sostenuto', page: 1, time: 0 },
      { title: 'II. Allegretto', page: 6, time: 277.5 },
      { title: 'III. Presto agitato', page: 8, time: 418.33 }
    ]
  },
  'chopin-prelude': {
    title: 'Прелюдия ми минор', composer: 'Фридерик Шопен', subtitle: 'Op. 28 № 4 · Largo',
    pages: 1, edition: 468, editor: 'Magnus Lewis-Smith', pdf: 'ChopinFF/O28/Chop-28-4/Chop-28-4-a4.pdf'
  },
  gymnopedie: {
    title: 'Гимнопедия № 1', composer: 'Эрик Сати', subtitle: 'Lent et douloureux',
    pages: 2, edition: 37, editor: 'Evin Robertson', pdf: 'SatieE/gymnopedie_1/gymnopedie_1-a4.pdf'
  },
  'turkish-march': {
    title: 'Турецкий марш', composer: 'Вольфганг Амадей Моцарт', subtitle: 'Rondo alla turca · Соната K. 331, III часть',
    pages: 5, edition: 108, editor: 'Rune Zedeler, Chris Sawer', pdf: 'MozartWA/KV331/KV331_3_RondoAllaTurca/KV331_3_RondoAllaTurca-a4.pdf'
  },
  traumerei: {
    title: 'Грёзы', composer: 'Роберт Шуман', subtitle: 'Детские сцены · Op. 15 № 7',
    pages: 2, edition: 504, editor: 'Ying-Chun Liu', pdf: 'SchumannR/O15/SchumannOp15No07/SchumannOp15No07-a4.pdf'
  },
  'chopin-nocturne': {
    title: 'Ноктюрн ми-бемоль мажор', composer: 'Фридерик Шопен', subtitle: 'Op. 9 № 2 · Andante',
    pages: 3, edition: 1590, editor: 'Renato Biolcati Rinaldi', license: '3.0', pdf: 'ChopinFF/O9/chopin_nocturne_op9_n2/chopin_nocturne_op9_n2-a4.pdf'
  },
  'clair-de-lune': {
    title: 'Лунный свет', composer: 'Клод Дебюсси', subtitle: 'Бергамасская сюита · III часть',
    pages: 4, edition: 1778, editor: 'Keith OHara', pdf: 'DebussyC/L75/debussy_Ste_Bergamesq_Clair/debussy_Ste_Bergamesq_Clair-a4.pdf'
  }
};

const byId = (id) => document.getElementById(id);
const slug = new URLSearchParams(location.search).get('piece');

if (!Object.hasOwn(works, slug)) {
  byId('missing').hidden = false;
} else {
  const work = works[slug];
  const files = `assets/repertoire/${slug}/`;
  const pages = byId('pages');
  const pageChoice = byId('page-choice');
  const audio = byId('audio');
  document.title = `${work.title} · Клавир`;
  byId('back').href = `index.html#${slug}`;
  byId('title').textContent = work.title;
  byId('composer').textContent = work.composer;
  byId('subtitle').textContent = work.subtitle;
  byId('source-pdf').href = `https://www.mutopiaproject.org/ftp/${work.pdf}`;
  audio.src = files + 'full.mp3';
  audio.addEventListener('error', () => { byId('audio-error').hidden = false; });

  for (let number = 1; number <= work.pages; number++) {
    const image = document.createElement('img');
    image.alt = `${work.title} · страница ${number} из ${work.pages}`;
    image.addEventListener('error', () => { byId('score-error').hidden = false; });
    image.src = `${files}page-${number}.webp`;
    pages.append(image);
    pageChoice.add(new Option(String(number), String(number)));
  }
  byId('page-control').hidden = work.pages === 1;

  function showPage(number) {
    pageChoice.value = number;
    pages.children[number - 1].scrollIntoView({ block: 'start', inline: 'nearest' });
  }

  pageChoice.addEventListener('change', () => showPage(Number(pageChoice.value)));
  byId('zoom').addEventListener('change', (event) => pages.style.setProperty('--zoom', event.target.value));
  byId('print').addEventListener('click', async () => {
    await Promise.allSettled([...pages.children].map((image) => image.decode()));
    window.print();
  });

  if (work.movements) {
    const movements = byId('movements');
    for (const movement of work.movements) {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = movement.title;
      button.addEventListener('click', () => {
        audio.currentTime = movement.time;
        audio.play().catch(() => { byId('audio-error').hidden = false; });
        showPage(movement.page);
      });
      movements.append(button);
    }
    movements.hidden = false;
  }

  const edition = byId('edition');
  const source = document.createElement('a');
  source.href = `https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=${work.edition}`;
  source.textContent = 'Издание Mutopia';
  edition.append(source, ` · нотный набор ${work.editor}. Страницы преобразованы в изображения.`);
  if (work.movements) edition.append(' В аудио восстановлены повторы и заданы темпы частей.');
  if (work.license) {
    const license = document.createElement('a');
    license.href = `https://creativecommons.org/licenses/by-sa/${work.license}/`;
    license.textContent = `CC BY-SA ${work.license}`;
    edition.append(' Нотные страницы и аудио распространяются по ', license, '.');
  }
  byId('work').hidden = false;
}
