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
  },
  'tchaikovsky-old-french-song': {
    title: 'Старинная французская песенка', composer: 'Пётр Чайковский', subtitle: 'Детский альбом · Op. 39 № 16',
    pages: 1, edition: 2080, editor: 'David McNamara', pdf: 'TchaikovskyPI/O39/16OldFrenchSong/16OldFrenchSong-a4.pdf'
  },
  'schumann-wild-horseman': {
    title: 'Смелый наездник', composer: 'Роберт Шуман', subtitle: 'Альбом для юношества · Op. 68 № 8',
    pages: 1, edition: 655, editor: 'Philippe Hézaine', license: '2.5', pdf: 'SchumannR/O68/schumann-op68-08-cavalier-sauvage/schumann-op68-08-cavalier-sauvage-a4.pdf'
  },
  'burgmuller-arabesque': {
    title: 'Арабеска', composer: 'Фридрих Бургмюллер', subtitle: '25 лёгких этюдов · Op. 100 № 2',
    pages: 1, edition: 203, editor: 'Bas Wassink', pdf: 'BurgmullerJFF/O100/25EF-02/25EF-02-a4.pdf', restoredRepeats: true
  },
  'bach-invention': {
    title: 'Инвенция до мажор', composer: 'Иоганн Себастьян Бах', subtitle: 'Двухголосная инвенция № 1 · BWV 772',
    pages: 2, edition: 40, editor: 'jeff covey', license: '3.0', pdf: 'BachJS/BWV772/bach-invention-01/bach-invention-01-a4.pdf'
  },
  'satie-gnossienne': {
    title: 'Гноссиенна № 1', composer: 'Эрик Сати', subtitle: 'Фа минор · Lent',
    pages: 2, edition: 2035, editor: 'Knute Snortum', license: '4.0', pdf: 'SatieE/Gnossienne/no_1/no_1-a4.pdf'
  },
  'mozart-sonata-facile': {
    title: 'Соната до мажор', composer: 'Вольфганг Амадей Моцарт', subtitle: 'Sonata facile · K. 545 · I. Allegro',
    pages: 5, edition: 998, editor: 'Alejandro Sierra', license: '3.0', pdf: 'MozartWA/KV545/K545-1/K545-1-a4.pdf', restoredRepeats: true
  },
  'beethoven-pathetique': {
    title: 'Патетическая соната', composer: 'Людвиг ван Бетховен', subtitle: 'Соната № 8 · Op. 13 · II. Adagio cantabile',
    pages: 5, edition: 295, editor: 'Chris Sawer', pdf: 'BeethovenLv/O13/pathetique-2/pathetique-2-a4.pdf'
  },
  'grieg-march-of-the-dwarfs': {
    title: 'Шествие гномов', composer: 'Эдвард Григ', subtitle: 'Лирические пьесы · Op. 54 № 3 · Allegro moderato',
    pages: 6, edition: 2014, editor: 'Anonymous', pdf: 'GriegE/O54/Troldtog/Troldtog-a4.pdf'
  },
  'chopin-minute-waltz': {
    title: 'Вальс-минутка', composer: 'Фридерик Шопен', subtitle: 'Вальс ре-бемоль мажор · Op. 64 № 1',
    pages: 4, edition: 483, editor: 'Magnus Lewis-Smith', pdf: 'ChopinFF/O64/chopin_valse_op64_no1/chopin_valse_op64_no1-a4.pdf'
  },
  'debussy-arabesque': {
    title: 'Первая арабеска', composer: 'Клод Дебюсси', subtitle: 'Ми мажор · L. 66 № 1 · Andantino con moto',
    pages: 5, edition: 1777, editor: 'Keith OHara', pdf: 'DebussyC/L66/debussy_Arabesque_1/debussy_Arabesque_1-a4.pdf'
  },
  'tchaikovsky-october': {
    title: 'Октябрь. Осенняя песнь', composer: 'Пётр Чайковский', subtitle: 'Времена года · Op. 37a № 10 · Ре минор',
    pages: 3, source: {
      name: 'IMSLP · издание G. Schirmer', url: 'https://imslp.org/wiki/The_Seasons,_Op.37a_(Tchaikovsky,_Pyotr_Ilyich)',
      pdf: 'https://s9.imslp.org/files/imglnks/usimg/c/cf/IMSLP584129-PMLP02716-Tchaik-Op37a.1904sch.pdf#page=47',
      credit: 'Выбраны страницы «Октября». Аудио по MusicXML из PDMX № 134733 (CC0 1.0).'
    }
  },
  'heller-fluttering-leaves': {
    title: 'Fluttering Leaves', composer: 'Стефан Геллер', subtitle: 'Этюд си минор · Op. 46 № 11 · Andantino',
    pages: 1, hasAudio: false, source: {
      name: 'IMSLP · издание C. F. Peters', url: 'https://imslp.org/wiki/30_Etudes_progressives,_Op.46_(Heller,_Stephen)',
      pdf: 'https://vmirror.imslp.org/files/imglnks/usimg/d/dd/IMSLP55539-PMLP25007-Heller_op.046_Etueden_Ruthardt_EP.pdf#page=19',
      credit: 'Редакция Адольфа Рутхардта. Выбрана страница с этюдом № 11.'
    }
  },
  'mayer-etude-15': {
    title: 'Этюд соль минор', composer: 'Карл Майер', subtitle: 'Op. 340 № 15 · Allegretto',
    pages: 2, hasAudio: false, source: {
      name: 'IMSLP · Op. 340', url: 'https://imslp.org/wiki/25_Leichte_Übungsstücke_für_die_Jugend,_Op.340_(Mayer,_Charles)',
      pdf: 'https://s9.imslp.org/files/imglnks/usimg/1/14/IMSLP357810-PMLP577849-Mayer_-_340_25_Kleinen_Etuden_op_340_No.15.pdf',
      credit: 'Издание около 1915 года, нотная доска B. 9003.'
    }
  },
  'rachmaninoff-italian-polka': {
    title: 'Итальянская полька', composer: 'Сергей Рахманинов', subtitle: 'TN II/21 · Фортепиано в четыре руки',
    pages: 4, hasAudio: false, source: {
      name: 'IMSLP · издание Музгиза', url: 'https://imslp.org/wiki/Polka_italienne_(Rachmaninoff,_Sergei)',
      pdf: 'https://s9.imslp.org/files/imglnks/usimg/0/09/IMSLP05986-Rachmaninov_-_Polka_Italienne.pdf',
      credit: 'Редакция Павла Ламма и Константина Игумнова.'
    }
  },
  'griboyedov-waltz': {
    title: 'Вальс ми минор', composer: 'Александр Грибоедов', subtitle: 'Вальс № 2 · Allegretto',
    pages: 2, source: {
      name: 'IMSLP · издание Музгиза', url: 'https://imslp.org/wiki/2_Waltzes_(Griboyedov,_Aleksandr)',
      pdf: 'https://s9.imslp.org/files/imglnks/usimg/c/c8/IMSLP320641-PMLP518847-Griboedov_-_Deux_Valses_alt.pdf#page=3',
      credit: 'Нотная доска 15885. Выбраны страницы второго вальса.'
    },
    recording: {
      name: 'Constantin Stephan, фортепиано', url: 'https://commons.wikimedia.org/wiki/File:Waltz_in_E_minor_by_Alexander_Griboyedov.ogg',
      license: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' }
    }
  },
  'czerny-etude-35': {
    title: 'Этюд № 35', composer: 'Карл Черни', subtitle: '50 этюдов на беглость · Op. 818 № 35 · Molto animato',
    pages: 1, hasAudio: false, source: {
      name: 'IMSLP · La volubilité', url: 'https://imslp.org/wiki/50_Etudes_de_Velocité_(Czerny,_Carl)',
      pdf: 'https://vmirror.imslp.org/files/imglnks/usimg/a/ad/IMSLP645446-PMLP1035257-Czerny_-_50_Etudes_de_Velocit%C3%A9_%28Op._818%29.pdf#page=35',
      credit: 'Выбрана страница с этюдом № 35.'
    }
  },
  'chopin-waltz-c-sharp-minor': {
    title: 'Вальс до-диез минор', composer: 'Фридерик Шопен', subtitle: 'Op. 64 № 2 · Tempo giusto',
    pages: 6, source: {
      name: 'Noctave · по изданию Breitkopf & Härtel 1847 года', url: 'https://noctavepiano.com/en/sheet-music/chopin-valse-op64-2/',
      pdf: 'https://noctavepiano.com/partitions/chopin-valse-op64-2/chopin-valse-op64-2.pdf',
      credit: 'First Editions of Fryderyk Chopin’s Music, © 2017–2021 The Fryderyk Chopin Institute (nifc.pl), chopinscores.org. Аудио сгенерировано по MusicXML Noctave.',
      license: { name: 'CC BY 4.0', url: 'https://creativecommons.org/licenses/by/4.0/' }
    }
  },
  'chopin-waltz-a-minor': {
    title: 'Вальс ля минор', composer: 'Фридерик Шопен', subtitle: 'B. 150 · Посмертное издание · Allegretto',
    pages: 3, source: {
      name: 'Noctave · по парижскому изданию J. Maho', url: 'https://noctavepiano.com/en/sheet-music/chopin-valse-b150/',
      pdf: 'https://noctavepiano.com/partitions/chopin-valse-b150/chopin-valse-b150.pdf',
      credit: 'Нотный набор и MusicXML Noctave.',
      license: { name: 'CC0 1.0', url: 'https://creativecommons.org/publicdomain/zero/1.0/' }
    }
  },
  'villoldo-el-choclo': {
    title: 'El Choclo', composer: 'Анхель Вильольдо', subtitle: 'Аргентинское танго для фортепиано',
    pages: 2, hasAudio: false, source: {
      name: 'IMSLP · издание O Malho', url: 'https://imslp.org/wiki/El_Choclo_(Villoldo,_Ángel_Gregorio)',
      pdf: 'https://s9.imslp.org/files/imglnks/usimg/a/a1/IMSLP662258-PMLP174663-573_%C3%A1ngel_gregorio_villoldo_-_el_choclo.pdf',
      credit: 'Рио-де-Жанейро, O Malho № 573, 1913 год.'
    }
  },
  'chopin-fantaisie-impromptu': {
    title: 'Фантазия-экспромт', composer: 'Фридерик Шопен', subtitle: 'Op. 66 · До-диез минор',
    pages: 13, edition: 1693, editor: 'Guy D. Lederfein', pdf: 'ChopinFF/O66/chopin_fantaisie-impromptu/chopin_fantaisie-impromptu-a4.pdf'
  },
  'dvorak-slavonic-dance-2': {
    title: 'Славянский танец ми минор', composer: 'Антонин Дворжак', subtitle: 'Op. 72 № 2 · B. 145 · Фортепиано в четыре руки',
    pages: 8, hasAudio: false, source: {
      name: 'Cantorion · Славянские танцы', url: 'https://cantorion.org/music/2476/Slavonic-Dances-series-2-No.-2--in-E-minor-(Starodávny)',
      pdf: 'https://archive.org/download/Cantorion_sheet_music_collection_3/b10a4313e70514b954d48d37afcffcec.pdf',
      credit: 'Фортепианный дуэт. Страницы Secondo и Primo чередуются.'
    }
  },
  'joplin-the-entertainer': {
    title: 'The Entertainer', composer: 'Скотт Джоплин', subtitle: 'Регтайм · Издание 1902 года',
    pages: 4, edition: 263, editor: 'Chris Sawer, редакция Simon Albrecht', pdf: 'JoplinS/entertainer/entertainer-a4.pdf'
  },
  'hanon-preparatory': {
    title: 'Подготовительные упражнения № 1–3', composer: 'Шарль-Луи Ганон',
    subtitle: 'Пианист-виртуоз · Часть I', pages: 3, hasAudio: false, source: {
      name: 'IMSLP · Mutopia Project', url: 'https://imslp.org/wiki/The_Virtuoso_Pianist_(Hanon,_Charles-Louis)',
      pdf: 'https://s9.imslp.org/files/imglnks/usimg/1/10/IMSLP387781-PMLP03129-virtuoso-pianist-pt1-a4.pdf#page=2',
      credit: 'Нотный набор Javier Ruiz-Alma и Steve Taylor по изданию G. Schirmer около 1900 года. Выбраны страницы 2–4.',
      license: { name: 'CC BY-SA 4.0', url: 'https://creativecommons.org/licenses/by-sa/4.0/' }
    }
  },
  'czerny-five-finger': {
    title: 'Упражнения на пять пальцев № 11–12', composer: 'Карл Черни',
    subtitle: 'Первый учитель игры на фортепиано · Op. 599', pages: 1, hasAudio: false, source: {
      name: 'IMSLP · издание C. F. Peters', url: 'https://imslp.org/wiki/Practical_Exercises_for_Beginners,_Op._599_(Czerny,_Carl)',
      pdf: 'https://s9.imslp.org/files/imglnks/usimg/8/85/IMSLP245651-PMLP08821-Czerny%2C_Carl-Erster_Lehrmeister_Op_599_Peters_7901_filter.pdf#page=6',
      credit: 'Редакция Адольфа Рутхардта. Выбрана страница с упражнениями № 11 и № 12.'
    }
  },
  'burgmuller-candeur': {
    title: 'La Candeur', composer: 'Фридрих Бургмюллер', subtitle: '25 лёгких этюдов · Op. 100 № 1',
    pages: 1, edition: 202, editor: 'Bas Wassink', pdf: 'BurgmullerJFF/O100/25EF-01/25EF-01-a4.pdf', restoredRepeats: true
  },
  'burgmuller-pastorale': {
    title: 'La Pastorale', composer: 'Фридрих Бургмюллер', subtitle: '25 лёгких этюдов · Op. 100 № 3',
    pages: 1, edition: 218, editor: 'Bas Wassink', pdf: 'BurgmullerJFF/O100/25EF-03/25EF-03-a4.pdf', restoredRepeats: true
  }
};

const byId = (id) => document.getElementById(id);
const slug = new URLSearchParams(location.search).get('piece')?.trim().replace(/\?+$/, '');

function scorePlayer(audio, path) {
  const url = new URL(path, document.baseURI);
  const status = byId('audio-error');
  const retry = byId('audio-retry');
  const open = byId('open-audio');
  const local = url.protocol === 'file:';
  let blobUrl, loading = false, position = 0, resume = false;
  open.href = url.href;

  function message(text = '', canRetry = false) {
    status.hidden = !text;
    status.textContent = text;
    retry.hidden = !canRetry;
  }

  function play() {
    audio.play().catch(error => {
      // Replacing a failed source or pressing Pause can interrupt play().
      if (error.name === 'AbortError' || audio.error || loading) return;
      message('Нажми ▶ на панели проигрывателя, чтобы включить звук.');
    });
  }

  // A media request may fail on a partial response. Fetch the same local
  // asset in one request, without Range, and give the decoder an MP3 MIME type.
  async function recover() {
    if (loading) return;
    loading = true;
    message('Загружаем запись целиком…');
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 30000);
    try {
      const response = await fetch(url, { cache: 'no-store', signal: controller.signal });
      if (!response.ok) {
        const reason = response.status === 404 ? 'Запись не найдена' : 'Не удалось загрузить запись';
        message(reason + ' (HTTP ' + response.status + ').', true);
        return;
      }
      const data = await response.blob();
      if (!data.size || data.type.startsWith('text/')) {
        message('Вместо аудиозаписи пришёл пустой файл или текст.', true);
        return;
      }
      blobUrl = URL.createObjectURL(data.slice(0, data.size, 'audio/mpeg'));
      audio.src = blobUrl;
      audio.load();
    } catch {
      message('Не удалось загрузить MP3. Проверь соединение и повтори попытку.', true);
    } finally {
      clearTimeout(timer);
      loading = false;
    }
  }

  audio.addEventListener('error', () => {
    if (!audio.error || loading) return;
    position = audio.currentTime || position;
    resume = resume || !audio.paused;
    if (!local && !blobUrl) {
      recover();
      return;
    }
    if (audio.error.code === 3 || blobUrl) {
      message('Браузер не смог воспроизвести запись. Попробуй открыть MP3 отдельно.', true);
    } else {
      message('Не удалось открыть локальный файл ' + path + '.', true);
    }
  });
  audio.addEventListener('loadedmetadata', () => {
    message();
    if (position) audio.currentTime = position;
    position = 0;
    if (resume) play();
    resume = false;
  });
  audio.addEventListener('playing', () => message());
  retry.addEventListener('click', () => {
    if (blobUrl) URL.revokeObjectURL(blobUrl);
    blobUrl = null;
    message();
    audio.src = url.href;
    audio.load();
  });
  audio.src = url.href;
  return time => {
    if (loading || audio.error) {
      position = time;
      resume = true;
      if (!loading) retry.click();
      return;
    }
    audio.currentTime = time;
    play();
  };
}

if (!Object.hasOwn(works, slug)) {
  byId('missing').hidden = false;
} else {
  const work = works[slug];
  const files = `assets/repertoire/${slug}/`;
  const pages = byId('pages');
  const pageChoice = byId('page-choice');
  const audio = byId('audio');
  const hasAudio = work.hasAudio !== false;
  const source = work.source ?? {
    name: 'Издание Mutopia',
    url: `https://www.mutopiaproject.org/cgibin/piece-info.cgi?id=${work.edition}`,
    pdf: `https://www.mutopiaproject.org/ftp/${work.pdf}`,
    credit: `Нотный набор ${work.editor}.`
  };
  document.title = `${work.title} · Клавир`;
  byId('back').href = chapterLink(slug);
  byId('title').textContent = work.title;
  byId('composer').textContent = work.composer;
  byId('subtitle').textContent = work.subtitle;
  byId('source-pdf').href = source.pdf ?? source.url;
  byId('player').hidden = !hasAudio;
  byId('synth-credit').hidden = !hasAudio || Boolean(work.recording);
  let playAt;
  if (hasAudio) {
    playAt = scorePlayer(audio, files + 'full.mp3');
  } else {
    byId('excerpt-link').href = byId('back').href;
    byId('excerpt').hidden = false;
  }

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
        playAt(movement.time);
        showPage(movement.page);
      });
      movements.append(button);
    }
    movements.hidden = false;
  }

  function creditLink({ url, name }) {
    const link = document.createElement('a');
    link.href = url;
    link.textContent = name;
    return link;
  }

  const edition = byId('edition');
  edition.append(creditLink(source), ` · ${source.credit} Страницы преобразованы в изображения.`);
  if (source.license) edition.append(' ', creditLink(source.license), '.');
  if (work.recording) {
    const recording = byId('recording-credit');
    recording.append('Аудио: ', creditLink(work.recording), ' · ', creditLink(work.recording.license), '. Запись преобразована в MP3.');
    recording.hidden = false;
  }
  if (work.movements) edition.append(' В аудио восстановлены повторы и заданы темпы частей.');
  if (work.restoredRepeats) edition.append(' В аудио восстановлены повторы по партитуре.');
  if (work.license) {
    edition.append(' Нотные страницы и аудио распространяются по ', creditLink({
      url: `https://creativecommons.org/licenses/by-sa/${work.license}/`, name: `CC BY-SA ${work.license}`
    }), '.');
  }
  byId('work').hidden = false;
}
