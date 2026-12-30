// Run node build-catalog.js after adding headings. The output works on file://.
'use strict';
const fs = require('node:fs');
const read = name=>fs.readFileSync(name,'utf8');
const entries = [];
const home = [
  ['pianist','Практикум пианиста','гаммы техника MIDI независимость рук импровизация чтение с листа'],
  ['master','Мастерство пианиста','семь классов ДМШ музыкальная школа зачёт выступление'],
  ['path','Экзамены и рабочая тетрадь','контроль зачёт печать PDF'],
  ['hands','Аппликатура в движении','пальцы анимация подкладывание перенос позиции'],
  ['ear','Школа подбора на слух','сольфеджио двухголосные диктанты бас обращения'],
  ['theory','Углублённая теория','полифония контрапункт история оркестр'],
  ['writing','Школа композиции','эмоции настроение мышление мелодия бас трек'],
  ['editor','Нотный редактор','MusicXML MIDI импорт партитура печать PDF'],
  ['school','Школа игры на фортепиано','посадка кисть руки педаль техника'],
  ['training','Игра с проверкой','MIDI ритм тренажёры'],
  ['listening','Слух и пение','микрофон интонация найди ошибку аккорды мелодия'],
  ['ensemble','Игра в группе','джаз импровизация блюз дорожки WAV'],
  ['arrange','Искусство аккомпанемента','конструктор левая рука джаз аранжировка учебник MIDI'],
  ['analysis','Слушаем композиторов','разбор музыка Бах Моцарт Шопен Дебюсси Сати Джоплин'],
  ['studio','Фортепианная студия','аккорды стили композиция WAV'],
  ['sound','Физика звука','обертоны осциллограф спектрограмма'],
  ['session','Моё занятие','план дневник репертуар']
];
function add(url,name,section,extra='') {
  if (!entries.some(r=>r[0]===url)) entries.push([url,name,section,extra]);
}
add('course.html','Уроки теории музыки','Клавир');
const duo = require('./guitar-data.js');
const practice = {...require('./guitar-practice.js'),...require('./guitar-acoustic.js'),...require('./guitar-school.js'),...require('./guitar-band.js')};
for (const [id,title] of Object.entries(duo.chapters)) {
  const items = ({styles:duo.styles,labs:duo.experiments,technique:duo.strokes})[id] || [];
  const keywords={songs:'песни детские народные джаз классика',acoustic:'песни аккомпанемент голос пение акустическая гитара каподастр соло минусовка',
    tuner:'настройка гитары строй струны микрофон',tools:'запись смена аккордов ритм таймер',band:'минусовка барабаны бас аккомпанемент',
    library:'ноты PDF Сор Джулиани Агуадо Карулли Каркасси Таррега Lágrima Adelita Capricho árabe',
    picking:'перебор арпеджио глушение щипок правой рукой',sor:'Фернандо Сор классическая гитара 1837'};
  add('guitar.html#'+id,title,id==='theory2'?'Теория за клавишами · уроки 97–144':'Электрогитара и фортепиано',keywords[id]||items.map(row=>row[0]).join(' '));
  practice[id]?.forEach(([name,hint,extra],i)=>add('guitar.html#'+id+'-'+(i+1),name,'Гитара · '+title,
    id==='acoustic'?extra+' '+practice.picking[hint][0]:id==='picking'?extra:hint));
}
duo.guitarLessons.forEach(([title],i)=>add('guitar.html#school-'+(1+i),(1+i)+'. '+title,'Школа электрогитары'));
duo.keysLessons.forEach(([title],i)=>add('guitar.html#theory2-'+(97+i),(97+i)+'. '+title,'Фортепиано · продвинутая теория'));
const {workshopLessons,workshopUnits,workshopSections,authorStudies}=require('./workshop-data.js');
for(const [id,title] of Object.entries(workshopSections))
  add('advanced.html#'+id,title,'Теория за клавишами');
workshopLessons.forEach(([title,description],i)=>
  add('advanced.html#lesson-'+(49+i),(49+i)+'. '+title,'Курс',workshopUnits[Math.floor(i/6)][0]+' '+description));
authorStudies.forEach(([name,topic,piece],i)=>
  add('advanced.html#author-'+i,name+' · '+topic,workshopSections.authors,piece));
const {advancedSections,advancedLessons,textures,musicTerms} = require('./advanced-data.js');
const advancedKeywords = {
  glossary:Object.values(musicTerms).flat().map(([term])=>term).join(' '),
  harmony:'квинтовый круг аккорды обращения гармонизация параллельные квинты октавы',
  hearing:'слух память диктант ритм модуляция ступени септаккорды',
  physics:'осциллограмма спектр биения строй частота пифагорова комма',
  layers:'анализ мелодия фактура редукция партитуры',
  compose:'миниатюра сочинение мотива композиция вариации',
  drills:'транспонирование чтение наперёд независимость рук экзамен детектив'
};
for (const [id,title] of Object.entries(advancedSections))
  add('advanced.html#'+id,title,'Теория за клавишами',advancedKeywords[id]);
advancedLessons.forEach(([title,description],i)=>
  add('advanced.html#lesson-'+(25+i),(25+i)+'. '+title,'Курс',description));
textures.forEach(([title],i)=>add('advanced.html#texture-'+i,title,'Атлас фактур'));
for (const [page,title,tags] of home) add(page+'.html',title,'Клавир',tags);
add('beats.html#beat-course','Школа битмейкинга','Пианино и биты','808 WAV свинг MIDI аккорды');
add('beats.html#keys-beat','Студия пианино и битов','Пианино и биты','808 WAV свинг MIDI аккорды');
add('beats.html#harmony-lab','Современная гармония','Пианино и биты','808 WAV свинг MIDI аккорды');
add('beats.html#styles','Жанровые мастер-классы','Пианино и биты','808 WAV свинг MIDI аккорды');
add('beats.html#production','Секвенсор и микшер','Пианино и биты','808 WAV свинг MIDI аккорды');
add('beats.html','Биты и барабанные паттерны','SP-404MKII','Lo-fi hip-hop');
add('sp404.html','Эффекты и шорткаты','SP-404MKII');
const keywords = {
  grades:'ДМШ семь классов экзамен зачёт программа репертуар',
  drills:'техника гаммы 2 4 октавы терции сексты арпеджио трель репетиции тремоло глиссандо скачки подмена пальцев маленькая рука своя аппликатура',
  etudes:'этюды Ганон Черни Бургмюллер Крамер Шитте Шопен Бах инвенции синфонии',
  phrasing:'кантилена фразировка рубато агогика голоса кульминация Моцарт Бах Дебюсси Шопен',
  'piano-styles':'классицизм романтизм импрессионизм блюз буги-вуги регтайм госпел барное пианино неоклассика кино минимализм эстрада',
  stage:'музыкальная память концерт наизусть репетиция выступление восстановление',
  instrument:'цифровое акустическое рояль пианино молоточковая механика строй настройка уход',
  'dictation-lab':'сольфеджио двухголосный диктант тональность пропущенная нота обращение размер',
  'notation-desk':'MIDI ввод нот аккорд лига пауза ноты',
  'files':'MusicXML PDF JSON экспорт',
  'form-lab':'рондо вариации сонатная форма экспозиция реприза',
  'counterpoint':'канон инвенция имитация фуга',
  'thinking':'сочини второй голос ошибка гармонии закончи фразу',
  'composition':'вступление куплет припев бридж эмбиент Lo-fi неоклассика кино игра трек',
  'emotion':'темп регистр динамика фактура характер тревога радость грусть WAV',
  'lessons':'практика пианист аккомпаниатор композитор битмейкер',
  'song-anthem':'государственный гимн Российской Федерации РФ Александров Михалков оригинальные ноты слова',
  'song-birch':'русская народная песня народные Римский-Корсаков оригинальные ноты слова',
  'song-garden':'русская народная песня народные оригинальные ноты слова',
  'song-seni':'русская народная песня народные Плаксин оригинальные ноты слова',
  piano:'фортепиано клавиатура 88 клавиш MIDI',
  'clef-map':'карта ноты скрипичный басовый ключ нотный стан фортепиано клавиатура октавы 52 белых клавиши',
  layers:'слои рентген мотив регистр полифония',memory:'наизусть память выступление',projects:'сочинение сэмплы',
  band:'минусовка импровизация запись MIDI инструменты',backing:'вальс бас Альберти левая рука',
  jazzlab:'walking bass шагающий бас блюз voicings тритоновая замена побочная доминанта',
  color:'эмоции настроение аккомпанемент общие звуки',voice:'микрофон строй интонация центы',
  skills:'прогресс интервальное повторение цель контроль',takes:'сохранить скачать исполнение MIDI',
  effects:'эквалайзер компрессор задержка реверберация сатурация панорама',
  technique:'терции сексты октавы арпеджио полиритмия независимость пальцев и рук репетиции скачки беглость',
  touch:'постановка рук туше клавиши вес', pedals:'синтезатор пианино рояль цифровое полупедаль una corda sostenuto',
  piece:'наизусть память выступление разучивание',expression:'выразительность рубато педаль фразировка динамика голоса агогика',
  chords:'конструктор обращения Cm9 F♯dim7 Dsus4 G7/B',styles:'барокко классицизм романтизм импрессионизм блюз регтайм буги-вуги джаз босанова поп neo-soul lo-fi',
  compose:'композиция миниатюра сочинение редактор WAV', action:'механика молоточек резонанс струны',
  wave:'гармоники обертоны частота осциллограмма спектрограмма тембр 440 Гц',
  beats:'биения интерференция',tuning:'натуральный строй темперация квинта терция',diary:'темп прогресс'
};
for(const [page,title] of home) {
  const html = read(page+'.html');
  for(const [,id,h] of html.matchAll(/<section class="tool" id="([^"]+)">\s*(?:<p class="kicker">.*?<\/p>\s*)?<h2>(.*?)<\/h2>/g))
    add(page+'.html#'+id,h,title,keywords[id]);
  if (page==='pianist') for(const [,id,name] of html.matchAll(/<a id="([\w-]+)" href="#[^"]+"><span>\d+<\/span>([^<]+)<\/a>/g))
    add('pianist.html#'+id,name,title,'фортепиано');
  if (page==='training') add('training.html#report','Разбор исполнения',title,'MIDI карта ошибок график атак ровность ускорение темп динамика баланс');
  if (page==='training') for(const [,id,name] of html.split('id="mode">')[1].split('</select>')[0].matchAll(/<option value="(\w+)">(.*?)<\/option>/g))
    add(page+'.html#'+id,name,title,'MIDI');
}
const {patterns,arrangements} = require('./accompaniment.js');
const jazzCourse = require('./jazz-course.js');
for (const {id,name,group} of patterns)
  add('arrange.html#pattern-'+id,name,group,'аккомпанемент левая рука '+id);
for (const {id,name} of arrangements)
  add('arrange.html#style-'+id,name,'Одна песня в десяти стилях','В лесу родилась ёлочка аранжировка '+id);
for (const [section,title,items] of jazzCourse) {
  add('arrange.html#'+section,title,'Школа джазового фортепиано');
  for (const [id,name] of items) add('arrange.html#lesson-'+id,name,title,'джаз '+id);
}
// Keep the trainer usable on file://, where fetch of even a sibling file can fail.
const scores = {};
const attributes = tag => Object.fromEntries([...tag.matchAll(/data-([\w-]+)="([^"]*)"/g)]
  .map(([,key,value])=>[key.replace(/-(\w)/g,(_,letter)=>letter.toUpperCase()),value.replace(/\s+/g,' ').trim()]));

// Keep legacy bookmark targets independent of the header.
const chapters = [["course","Уроки"],["piano","Пианино"],["notation","Словарь"],["practice","Тренажёры"],["piano-exercises","Практика игры"],["repertoire","Классика"],["arrangements","Переложения"],["songs","Песни на аккордах"],["kids-songs","Детские песни"],["new-year-songs","Новогодние песни"],["russian-songs","Гимн России и народные песни"],["music-workshop","Мастерская"],["beats","Пианино и биты"],["sources","Источники"]];
const directory = Array.from(read('index.html').matchAll(/<section class="shell directory" id="([^"]+)">\s*<h2>([^<]+)<\/h2>([\s\S]*?)<\/section>/g),
  ([,id,title,body])=>[id,title,Array.from(body.matchAll(/<a href="([^"]+)"><b>([^<]+)<\/b>/g),([,url,name])=>[url,name])]);
const topics = [];
const groups = {course:'Курс', songs:'Песни', 'russian-songs':'Русские песни'};
for (const [page,label] of chapters) {
  const file = page+'.html';
  const anchors = [];
  topics.push([file,label,anchors]);
  if (page==='beats') continue;
  const html = read(file).match(/<main\b[^>]*>([\s\S]*?)<\/main>/)[1];
  // Old index.html bookmarks can point at a table row or a control without a heading.
  for (const [,id] of html.matchAll(/\sid="([^"]+)"/g)) anchors.push(id);
  const group = groups[page] || label;
  const stack = [];
  for (const match of html.matchAll(/<(section|article)\b([^>]*)>|<\/(?:section|article)>|<h[123]\b([^>]*)>(.*?)<\/h[123]>/g)) {
    const [,tag,attrs,heading,text] = match;
    const id = (attrs||heading||'').match(/\bid="([^"]+)"/)?.[1];
    if (tag) stack.push(id);
    else if (text) {
      const target = stack.at(-1) || id;
      if (target) add(target===page ? file : file+'#'+target,text.replace(/<[^>]*>/g,'').replaceAll('&amp;','&'),group,
        page==='new-year-songs' ? 'Новый год Рождество зимние' : keywords[target] || '');
    } else stack.pop();
  }
  if(page==='piano-exercises') {
    for(const [,id,name,canvas] of html.matchAll(/<figure\b[^>]*id="([^"]+)"[^>]*data-study-title="([^"]+)"[^>]*>\s*(<canvas\b[^>]+>)/g)) {
      scores[id]=[attributes(canvas)];
      add(file+'#'+id,name,'Этюды','фортепиано MIDI техника');
    }
  }
  if (!['repertoire','arrangements'].includes(page) && !page.endsWith('songs')) continue;
  for (const [,tag,body] of html.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)) {
    const id = tag.match(/\bid="([^"]+)"/)[1];
    const parts = id.startsWith('song-')
      ? [{...attributes(tag),chart:body.match(/class="song-chart">([^<]+)/)[1]}]
      : [...body.matchAll(/<canvas\b[^>]*data-score="[^>]*>/g)].map(([canvas])=>attributes(canvas));
    if (!parts.length) throw Error('Нет нот для '+id);
    scores[id] = parts;
  }
}
const rows = data => data.map(r=>'  '+JSON.stringify(r)).join(',\n');
fs.writeFileSync('catalog.js','// Generated by build-catalog.js\nconst bookCatalog = [\n'+rows(entries)+
  '\n];\nconst bookTopics = [\n'+rows(topics)+'\n];\nconst bookDirectory = [\n'+rows(directory)+'\n];\n');
fs.writeFileSync('study-scores.js','// Generated by build-catalog.js\nconst studyScores = {\n'+
  Object.entries(scores).map(([id,parts])=>'  '+JSON.stringify(id)+':'+JSON.stringify(parts)).join(',\n')+'\n};\n');
