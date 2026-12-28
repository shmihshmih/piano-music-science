'use strict';

const stepsPerBar = 16;
const tracks = [
  { key: 'kick', name: 'Kick', description: 'Бочка', color: '#d7ed9f' },
  { key: 'backbeat', name: 'Snare', description: 'Снейр', color: '#f1b08a' },
  { key: 'hat', name: 'Closed hat', description: 'Закрытый хэт', color: '#acdcd1' },
  { key: 'open', name: 'Open hat', description: 'Открытый хэт', color: '#9db9e4' },
  { key: 'perc', name: 'Perc', description: 'Перкуссия', color: '#d0b4e7' }
];

// Negative step numbers mark quieter hits. Each object is one bar.
const genres = [
  {
    name: 'Boom bap', group: 'Хип-хоп', bpm: 92, range: [85, 100], swing: 56, shuffle: 12, backbeat: 'snare',
    description: 'Снейр на второй и четвёртой долях. Бочка меняется между тактами, а тихие хэты подталкивают рисунок вперёд.',
    kit: 'Подойдут плотная короткая бочка, сухой снейр и хэт с мягкой атакой.',
    tip: 'Начни со снейра на 5 и 13. Добавь бочку, затем тихие хэты на чётных шагах. В конце второго такта попробуй тихий снейр на 16.',
    bars: [
      { kick: [1, 7, 9, 12], backbeat: [5, 13], hat: [1, 3, -4, 7, -8, 9, 11, -12, 15, -16], open: [], perc: [-10] },
      { kick: [1, 4, 7, 10, 15], backbeat: [5, 13, -16], hat: [1, 3, -4, 7, -8, 9, 11, -12, 15], open: [-14], perc: [-6] }
    ]
  },
  {
    name: 'Lo-fi hip-hop', group: 'Хип-хоп', bpm: 74, range: [65, 85], swing: 59, shuffle: 15, backbeat: 'snare',
    description: 'Медленный рисунок с мягкими хэтами, просторными паузами и небольшим свингом.',
    kit: 'Возьми округлую бочку, приглушённый снейр и тихий шейкер вместо яркого закрытого хэта.',
    tip: 'Попробуй убрать один хэт в каждом такте. Оставь место между ударами, особенно если мелодический сэмпл уже содержит перкуссию.',
    bars: [
      { kick: [1, 8, 11], backbeat: [5, 13], hat: [3, -4, 7, -10, 11, 15, -16], open: [], perc: [-6, -12] },
      { kick: [1, 7, 12], backbeat: [5, -12, 13], hat: [3, -4, 7, 11, -14, 15], open: [-16], perc: [-10] }
    ]
  },
  {
    name: 'Trap', group: 'Хип-хоп', bpm: 140, range: [130, 160], swing: 50, shuffle: 0, backbeat: 'clap',
    description: 'Поставь 140 BPM и считай крупные доли в темпе 70. Клэп на третьей доле подчёркивает ощущение половинного темпа.',
    kit: 'Возьми короткую бочку с отчётливой атакой, резкий клэп и лёгкий хэт. Длинный 808-бас удобно держать на отдельном пэде.',
    tip: 'Поставь клэп на шаг 9 обоих тактов. Для короткой дроби перед концом второго такта попробуй SUBSTEP на шаге 15.',
    bars: [
      { kick: [1, 4, 7, 12, 15], backbeat: [9], hat: [1, 3, 5, 7, 9, 11, 13, 15], open: [-6], perc: [-16] },
      { kick: [1, 6, 8, 11, 14], backbeat: [9], hat: [1, 3, 5, 7, 9, 11, 13, -14, 15, -16], open: [-12], perc: [-4] }
    ]
  },
  {
    name: 'UK Drill', group: 'Хип-хоп', bpm: 142, range: [135, 150], swing: 50, shuffle: 0, backbeat: 'snare',
    description: 'Снейр смещается с третьей доли в первом такте на четвёртую во втором. Акценты хэта идут через 3, 3 и 2 шага.',
    kit: 'Подойдут короткий удар бочки, хлёсткий снейр и сухой хэт. Между ударами оставь место скользящему 808.',
    tip: 'Сначала набери хэт на 1, 4, 7, 9, 12 и 15. Повтори рисунок во втором такте, затем добавь два тихих удара ближе к концу.',
    bars: [
      { kick: [1, 6, 11, 15], backbeat: [9], hat: [1, 4, 7, 9, 12, 15], open: [-3], perc: [-14] },
      { kick: [1, 4, 10, 12], backbeat: [13, -16], hat: [1, 4, 7, 9, 12, -14, 15, -16], open: [-5], perc: [-8] }
    ]
  },
  {
    name: 'Drift Phonk', group: 'Хип-хоп', bpm: 156, range: [140, 165], swing: 50, shuffle: 0,
    backbeat: 'snare', percussion: 'cowbell',
    description: 'Быстрая сетка, тяжёлая бочка и снейр на третьей доле. Ковбелл играет отдельный синкопированный рисунок.',
    kit: 'Для этого варианта возьми короткую перегруженную бочку, сухой снейр и ковбелл в духе 808 на пэде 5.',
    tip: 'Поставь снейр на 9, затем добавь ковбелл. Попробуй менять высоту отдельных ударов ковбелла через PITCH (CTRL 2) в TR-REC.',
    reference: ['SONAA о Drift Phonk', 'https://sonaa.ca/en/styles/bass/drift-phonk/'],
    bars: [
      { kick: [1, 4, 7, 11, 14], backbeat: [9], hat: [1, 3, -4, 5, 7, -8, 9, 11, 13, -14, 15, -16], open: [-6], perc: [1, 4, 7, 10, 13, 15] },
      { kick: [1, 6, 8, 12, 15], backbeat: [9, -16], hat: [1, 3, 5, -6, 7, 9, -10, 11, 13, 15, -16], open: [-12], perc: [1, 4, 7, 9, 12, 16] }
    ]
  },
  {
    name: 'G-funk', group: 'Хип-хоп', bpm: 96, range: [88, 104], swing: 55, shuffle: 10, backbeat: 'clap',
    description: 'Клэп держит вторую и четвёртую доли. Бочка то совпадает с закрытым хэтом, то опережает его на один шаг.',
    kit: 'Попробуй низкую бочку, хлопок с коротким эхом и негромкий металлический хэт.',
    tip: 'Сравни бочку на шагах 11 и 12 в соседних тактах. Сыграй бас вместе с ней, а последнюю ноту второго такта протяни до начала цикла.',
    bars: [
      { kick: [1, 4, 9, 11], backbeat: [5, 13], hat: [1, 3, 5, -6, 9, 11, 13, 15], open: [7], perc: [-8, 14] },
      { kick: [1, 7, 9, 12, 15], backbeat: [5, 13], hat: [1, 3, 5, -6, 7, 9, 11, 13, -16], open: [15], perc: [-4, 14] }
    ]
  },
  {
    name: 'Trip-hop', group: 'Хип-хоп', bpm: 78, range: [68, 90], swing: 54, shuffle: 8, backbeat: 'snare',
    description: 'Два близких удара бочки открывают цикл. Во втором такте бочка пропускает первую долю, и на ней остаётся один хэт.',
    kit: 'Возьми глухую бочку, шершавый снейр и приглушённый звук перкуссии.',
    tip: 'Сначала набери снейр на 5 и 13. Добавь тихий удар на 12 второго такта и послушай, как он подводит к основному.',
    bars: [
      { kick: [1, 3, 10], backbeat: [5, -8, 13], hat: [1, -3, 7, -9, 11, -15], open: [], perc: [-6, 16] },
      { kick: [4, 7, 11], backbeat: [5, -12, 13], hat: [1, -3, 7, -9, 11], open: [-15], perc: [2, -10] }
    ]
  },
  {
    name: 'Drum & Bass', group: 'Бас и брейки', bpm: 174, range: [160, 180], swing: 50, shuffle: 0, backbeat: 'snare',
    description: 'Бочка на первой доле и на «и» третьей, снейр на второй и четвёртой. Во втором такте есть дополнительная бочка.',
    kit: 'Выбери короткую бочку и пробивной снейр. Закрытый хэт должен читаться в быстром темпе, оставляя место снейру.',
    tip: 'Проверь основу без хэтов. Бочка на 1 и 11, снейр на 5 и 13. Затем добавь тихие удары снейра перед концом второго такта.',
    bars: [
      { kick: [1, 11], backbeat: [5, 13], hat: [1, 3, 5, -6, 7, 9, 11, -12, 13, 15], open: [], perc: [-8] },
      { kick: [1, 7, 11], backbeat: [5, -12, 13, -16], hat: [1, 3, 5, -6, 7, 9, 11, -12, 13], open: [15], perc: [-8] }
    ]
  },
  {
    name: 'Neurofunk', group: 'Бас и брейки', bpm: 172, range: [172, 176], swing: 50, shuffle: 0, backbeat: 'snare',
    description: 'Плотный DnB-рисунок. Снейр остаётся на второй и четвёртой долях, а вторая бочка смещается между тактами.',
    kit: 'Для основы возьми короткую бочку, плотный снейр и металлические хэты. Характерный подвижный бас с изменяющимся тембром добавь отдельно.',
    tip: 'Снейр на 5 и 13. Поставь вторую бочку на 8 в первом такте и на 11 во втором, затем сравни, как меняются паузы для баса.',
    reference: ['DnB Academy о нейрофанке', 'https://app.dnbacademy.net/learn/how-to-make-neuro-drum-and-bass-ableton'],
    bars: [
      { kick: [1, 8], backbeat: [5, 13], hat: [3, -4, 7, 9, -10, 11, -12, 15, -16], open: [-1], perc: [-6, -14] },
      { kick: [1, 11, 16], backbeat: [5, -12, 13], hat: [3, -4, 7, -8, 9, -10, 15], open: [11], perc: [-6, -14] }
    ]
  },
  {
    name: 'Jungle', group: 'Бас и брейки', bpm: 165, range: [160, 170], swing: 52, shuffle: 0, backbeat: 'snare',
    description: 'Брейк меняется от такта к такту. Тихие снейры связывают акценты, а несколько ударов смещены с привычной второй или четвёртой доли.',
    kit: 'Выбери акустическую бочку и несколько снейров из одного брейка или набора. Открытый хэт используй как короткий акцент.',
    tip: 'Перенеси оба такта. В первом снейры акцентированы на 5, 12 и 15, во втором — на 5, 10 и 13. Попробуй переставить два тихих удара, как если бы ты переставлял кусочки брейка.',
    reference: ['DnB Academy о нарезке брейков для Jungle', 'https://app.dnbacademy.net/learn/how-to-make-jungle'],
    bars: [
      { kick: [1, 3, 7, 11, 14], backbeat: [5, -8, 12, -14, 15], hat: [1, -2, 3, -4, 7, -8, 9, 11, -12, 13, -14, -16], open: [5, 15], perc: [-6, -10] },
      { kick: [1, 7, 9, 15, 16], backbeat: [5, -8, 10, -12, 13, -16], hat: [1, 3, -4, 5, -6, 7, -8, 9, 11, -12, 13, -14, -16], open: [15], perc: [-2, -11] }
    ]
  },
  {
    name: 'Dubstep', group: 'Бас и брейки', bpm: 140, range: [135, 145], swing: 50, shuffle: 0, backbeat: 'snare',
    description: 'Классический вариант в половинном пульсе. Тяжёлый снейр на третьей доле, редкие хэты и длинные паузы для баса.',
    kit: 'Подойдут плотная бочка, снейр с выраженным телом и короткий тёмный хэт.',
    tip: 'Начни со снейра на 9 в обоих тактах. Во втором такте поставь бочку на 7 и 14 после первого удара и послушай, как меняется ответ баса.',
    reference: ['Native Instruments о дубстепе', 'https://blog.native-instruments.com/how-to-make-dubstep/'],
    bars: [
      { kick: [1, 11], backbeat: [9], hat: [3, -6, 11, -15], open: [7], perc: [-14] },
      { kick: [1, 7, 14], backbeat: [9, -16], hat: [3, -6, 11, -15], open: [13], perc: [-4] }
    ]
  },
  {
    name: 'Breakbeat', group: 'Бас и брейки', bpm: 128, range: [115, 135], swing: 52, shuffle: 4, backbeat: 'snare',
    description: 'Снейр делит такт пополам, а бочка после второй доли сдвигается на одну шестнадцатую между повторами.',
    kit: 'Нарежь бочку, снейр и хэты из одного барабанного проигрыша. На пэд 5 положи короткий том.',
    tip: 'Сыграй первый такт дважды. Во втором проходе переставь бочку с 7 на 8 и добавь два удара тома в конце.',
    bars: [
      { kick: [1, 7, 10, 12], backbeat: [5, -9, 13], hat: [1, -2, 3, 5, 7, -8, 9, 13, 15], open: [11], perc: [-16] },
      { kick: [1, 8, 10, 15], backbeat: [5, -7, 13], hat: [1, 3, 5, -6, 9, -10, 11, 13], open: [7], perc: [14, 16] }
    ]
  },
  {
    name: 'Liquid DnB', group: 'Бас и брейки', bpm: 170, range: [165, 176], swing: 50, shuffle: 0, backbeat: 'snare',
    description: 'Быстрые восьмые хэта звучат поверх редких ударов бочки. Тихие снейры заполняют паузы между основными ударами.',
    kit: 'Подойдут короткая мягкая бочка, звонкий снейр и лёгкий шейкер на пэде 5.',
    tip: 'Считай по два шага на каждый удар хэта. Во втором такте замени последний закрытый хэт открытым и оставь шестнадцатый шаг для тихого снейра.',
    bars: [
      { kick: [1, 11], backbeat: [5, -8, 13], hat: [1, -3, 5, -7, 9, -11, 13, -15], open: [], perc: [-4, -10, -14] },
      { kick: [1, 10], backbeat: [5, -7, 13, -16], hat: [1, -3, 5, -7, 9, -11, 13], open: [15], perc: [-4, -12] }
    ]
  },
  {
    name: 'Big Room', group: 'EDM и рейв', bpm: 128, range: [126, 132], swing: 50, shuffle: 0,
    backbeat: 'clap', percussion: 'crash',
    description: 'Фестивальный дроп с бочкой на каждой доле и редкими добавочными ударами. Крэш подчёркивает начало фразы.',
    kit: 'Подойдут массивная бочка с низким хвостом, широкий клэп и крэш на пэде 5. Хэты добавь во втором такте.',
    tip: 'Бочка на 1, 5, 9, 13. Клэп на 5 и 13. Если растянешь этот рисунок на восемь тактов, оставь крэш в начале фразы.',
    reference: ['SONAA о Big Room House', 'https://sonaa.ca/en/styles/house/big-room-house/'],
    bars: [
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [], open: [], perc: [1] },
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [-6, -14], open: [3, 7, 11, 15], perc: [] }
    ]
  },
  {
    name: 'Eurodance', group: 'EDM и рейв', bpm: 138, range: [120, 150], swing: 50, shuffle: 0, backbeat: 'clap',
    description: 'Танцевальная основа в духе 90-х. Бочка на каждой доле, клэп на второй и четвёртой, открытый хэт на «и».',
    kit: 'Возьми яркий открытый хэт, короткий клэп и плотную бочку. Рисунок хорошо сочетается с октавным синтезаторным басом.',
    tip: 'Поставь открытый хэт на 3, 7, 11 и 15 в обоих тактах. Тихие клэпы на 12 и 16 второго такта работают как небольшая перебивка.',
    reference: ['Нико Том об истории и ритме Eurodance', 'https://www.nico-thom.info/Thom_2017_Eurodance.pdf#page=2'],
    bars: [
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [-2, -6, -10, -14], open: [3, 7, 11, 15], perc: [-8, -16] },
      { kick: [1, 5, 9, 13], backbeat: [5, -12, 13, -16], hat: [-2, -6, -10, -14], open: [3, 7, 11, 15], perc: [-4, -8] }
    ]
  },
  {
    name: 'Uplifting Trance', group: 'EDM и рейв', bpm: 138, range: [134, 142], swing: 50, shuffle: 0, backbeat: 'clap',
    description: 'Ровная бочка и открытый хэт между долями. Закрытые хэты добавляют движение, оставляя место арпеджио и мелодии.',
    kit: 'Выбери бочку с понятной атакой, воздушный открытый хэт и клэп. Между ударами бочки попробуй короткий синтезаторный бас.',
    tip: 'Собери цикл с нулевым SHUFFLE. Сохрани открытые хэты на 3, 7, 11 и 15. Во втором такте добавь тихий закрытый хэт на 16.',
    reference: ['EDMProd об ударных в трансе', 'https://www.edmprod.com/drums-guide/'],
    bars: [
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [1, -2, -4, 5, -6, -8, 9, -10, -12, 13, -14], open: [3, 7, 11, 15], perc: [-8] },
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [1, -2, -4, 5, -6, -8, 9, -10, -12, 13, -14, -16], open: [3, 7, 11, 15], perc: [-8, 12] }
    ]
  },
  {
    name: 'Future Bass', group: 'EDM и рейв', bpm: 150, range: [140, 160], swing: 53, shuffle: 6, backbeat: 'clap',
    description: 'Клэп на третьей доле даёт ощущение 75 BPM при сетке 150. Аккорды могут пульсировать в промежутках между ударами.',
    kit: 'Начни с короткой бочки, широкого клэпа и тихих хэтов. Синтезаторные аккорды вынеси на отдельные пэды.',
    tip: 'Поставь клэп на 9 в обоих тактах. Во втором оставь хэты на 13, 14 и 16 как короткий ответ перед новым кругом.',
    reference: ['EDMProd о Future Bass', 'https://www.edmprod.com/how-to-make-future-bass-like-flume/'],
    bars: [
      { kick: [1, 7, 12], backbeat: [9], hat: [3, -6, 7, 11, -14, 15], open: [1], perc: [-4, 16] },
      { kick: [1, 4, 8, 11, 15], backbeat: [9], hat: [3, -6, 7, 11, 13, -14, -16], open: [1], perc: [-8, 15] }
    ]
  },
  {
    name: 'House', group: 'Танцевальные', bpm: 124, range: [115, 130], swing: 50, shuffle: 0, backbeat: 'clap',
    description: 'Бочка на каждой доле, клэп на второй и четвёртой, открытый хэт между ударами бочки.',
    kit: 'Возьми упругую бочку, короткий клэп и открытый хэт, который успевает затихнуть до следующей доли.',
    tip: 'Начни с трёх дорожек. Бочка на 1, 5, 9 и 13, клэп на 5 и 13, открытый хэт на 3, 7, 11 и 15.',
    bars: [
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [-2, 5, -6, -10, 13, -14], open: [3, 7, 11, 15], perc: [-12] },
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [-2, 5, -6, -10, 13, -14, -16], open: [3, 7, 11, 15], perc: [-8, -12, 16] }
    ]
  },
  {
    name: 'Deep House', group: 'Танцевальные', bpm: 120, range: [115, 125], swing: 56, shuffle: 12, backbeat: 'clap',
    description: 'Ровные четверти бочки и открытый хэт между долями. Свинг особенно заметен по тихим закрытым хэтам.',
    kit: 'Возьми округлую бочку, мягкий клэп и короткую конгу на пятом пэде.',
    tip: 'Поставь свинг на 50%, затем верни 56%. Послушай, как меняется расстояние между открытым хэтом на 7 и закрытым на 8.',
    bars: [
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [-2, 5, -8, -10, 13, -16], open: [3, 7, 11, 15], perc: [4, -6, 12] },
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [-2, 5, -8, 9, -12, 13, -14], open: [3, 7, 11, 15], perc: [4, 10, -16] }
    ]
  },
  {
    name: 'Electro', group: 'Танцевальные', bpm: 130, range: [120, 138], swing: 50, shuffle: 0,
    backbeat: 'clap', percussion: 'cowbell',
    description: 'Ломаный рисунок бочки и короткие ответы ковбелла. В конце второго такта хэт замолкает на целую долю.',
    kit: 'Выбери электронную бочку с заметной атакой, сухой клэп и высокий ковбелл.',
    tip: 'Набери ковбелл на 3, 6 и 12. Во втором такте сдвинь последний удар на 14 и добавь ответ на 16.',
    bars: [
      { kick: [1, 4, 7, 11], backbeat: [5, 13], hat: [1, -2, 5, 7, -8, 9, -10, 13, 15, -16], open: [11], perc: [3, 6, 12] },
      { kick: [1, 4, 9, 12, 15], backbeat: [5, 13], hat: [1, -2, 5, -6, 9, -10, 11], open: [7], perc: [3, 6, 14, 16] }
    ]
  },
  {
    name: 'Techno', group: 'Танцевальные', bpm: 132, range: [120, 140], swing: 50, shuffle: 0, backbeat: 'clap',
    description: 'Ровная бочка держит все четыре доли. Движение дают шестнадцатые хэта и смещённые акценты перкуссии.',
    kit: 'Начни с глубокой бочки, металлических хэтов и короткого удара перкуссии. Открытый хэт добавь реже закрытого.',
    tip: 'Убавь закрытый хэт на чётных шагах. Оставь открытый на 7 и 15, чтобы эти места отличались от остального рисунка.',
    bars: [
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [1, -2, 3, -4, 5, -6, -8, 9, -10, 11, -12, 13, -14, -16], open: [7, 15], perc: [6, 12] },
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [1, -2, 3, -4, 5, -6, -8, 9, -10, 11, -12, 13, -14, -16], open: [7, 15], perc: [6, 12, -16] }
    ]
  },
  {
    name: 'UK Garage', group: 'Танцевальные', bpm: 132, range: [125, 140], swing: 58, shuffle: 14, backbeat: 'clap',
    description: 'В этом 2-step рисунке клэп держит вторую и четвёртую доли, а бочка пропускает доли и приходит между ними.',
    kit: 'Подойдут упругая бочка, сухой клэп или римшот и шуршащие закрытые хэты.',
    tip: 'Начни с бочки на 1 и 11. Послушай, как тихие хэты на 4 и 8 меняют ощущение от ровного клэпа.',
    bars: [
      { kick: [1, 11], backbeat: [5, 13], hat: [3, -4, -8, 9, -10, 11, -12, 15], open: [7], perc: [-6, 14] },
      { kick: [1, 7, 11, 15], backbeat: [5, 13], hat: [3, -4, -8, 9, -10, 11, -12, 15, -16], open: [-6], perc: [8, -14] }
    ]
  },
  {
    name: 'Reggaeton', group: 'Танцевальные', bpm: 96, range: [85, 105], swing: 50, shuffle: 0, backbeat: 'snare',
    description: 'Рисунок дембоу. Бочка держит четыре доли, снейр добавляет синкопы на шагах 4, 7, 12 и 15.',
    kit: 'Возьми короткий снейр или клэп, низкую бочку и лёгкий шейкер. Перкуссию можно заменить сэмплом конги.',
    tip: 'Сначала проверь только бочку и снейр. Во втором такте поменяй перкуссию, сохранив основной рисунок дембоу.',
    bars: [
      { kick: [1, 5, 9, 13], backbeat: [4, 7, 12, 15], hat: [3, -6, 7, 11, -14, 15], open: [], perc: [6, -10, 14] },
      { kick: [1, 5, 9, 13], backbeat: [4, 7, 12, 15], hat: [3, -6, 7, 11, -14, 15], open: [-8], perc: [6, 10, -16] }
    ]
  },
  {
    name: 'Afrobeats', group: 'Танцевальные', bpm: 108, range: [95, 115], swing: 54, shuffle: 8, backbeat: 'rim',
    description: 'Бочка, римшот и перкуссия отвечают друг другу. Шейкер или тихий хэт связывает синкопы.',
    kit: 'Подойдут мягкая бочка, деревянный римшот, короткая конга и шейкер на пэде закрытого хэта.',
    tip: 'В первом такте разнеси бочку на 1, 4 и 11, а римшот на 5, 8 и 14. Затем добавь перкуссию в промежутках и послушай, остались ли паузы.',
    bars: [
      { kick: [1, 4, 11], backbeat: [5, 8, 14], hat: [1, -2, 3, -4, -6, 7, -8, 9, -10, 11, -12, -14, 15, -16], open: [], perc: [6, 10, -13, 16] },
      { kick: [1, 6, 10, 15], backbeat: [5, 8, 14], hat: [1, -2, 3, -4, -6, 7, -8, 9, -10, 11, -12, -14, 15, -16], open: [], perc: [-4, 7, 12, -16] }
    ]
  },
  {
    name: 'Amapiano', group: 'Танцевальные', bpm: 112, range: [108, 115], swing: 56, shuffle: 12,
    backbeat: 'rim', percussion: 'logDrum',
    description: 'Ровная бочка в первом такте, шейкер шестнадцатыми и синкопы низкого log drum в промежутках.',
    kit: 'Возьми мягкую бочку, тихий римшот и шейкер на пэд 3. На пэд 5 положи короткий log drum.',
    tip: 'Перенеси рисунок log drum отдельно. В примере ритм слышен на одной ноте. На SP можно настроить высоту отдельных шагов под аккорды проекта.',
    reference: ['Roland о груве и log drum в Amapiano', 'https://articles.roland.com/production-hacks-creating-amapiano-tracks/'],
    bars: [
      { kick: [1, 5, 9, 13], backbeat: [5, -8, 13], hat: [1, -2, 3, -4, -5, -6, 7, -8, 9, -10, 11, -12, -13, -14, 15, -16], open: [-3, -11], perc: [4, 7, 11, -12, 16] },
      { kick: [1, 5, 10, 13], backbeat: [5, -8, 13], hat: [1, -2, 3, -4, -5, -6, 7, -8, 9, -10, 11, -12, -13, -14, 15, -16], open: [-7, -15], perc: [3, 6, -8, 12, 15] }
    ]
  },
  {
    name: 'Disco', group: 'Фанк и диско', bpm: 118, range: [108, 126], swing: 50, shuffle: 0, backbeat: 'snare',
    description: 'Бочка играет четверти, хэт открывается между ними и закрывается на следующей доле. В конце цикла звучит короткая дробь.',
    kit: 'Возьми акустическую бочку, яркий снейр, пару хэтов и бубен на пэде 5.',
    tip: 'Чередуй пэды 3 и 4 восьмыми. Во втором такте оставь последние три шага для снейра и вернись к закрытому хэту на «раз».',
    bars: [
      { kick: [1, 5, 9, 13], backbeat: [5, 13], hat: [1, 5, 9, 13], open: [3, 7, 11, 15], perc: [5, -8, 13, -16] },
      { kick: [1, 5, 9, 13], backbeat: [5, 13, -14, 15, 16], hat: [1, 5, 9, 13], open: [3, 7, 11], perc: [5, -8, 13] }
    ]
  },
  {
    name: 'Funk', group: 'Фанк и диско', bpm: 104, range: [90, 115], swing: 53, shuffle: 6, backbeat: 'snare',
    description: 'Тихие удары снейра чередуются с бочкой. Хэт подчёркивает начало каждой доли и открывается в разных местах двух тактов.',
    kit: 'Возьми короткую бочку, упругий снейр и пару хэтов с одинаковым тембром.',
    tip: 'Сначала оставь только громкие снейры на 5 и 13. Верни тихие на 4, 8 и 11 первого такта и сравни, как они звучат рядом с бочкой.',
    bars: [
      { kick: [1, 7, 10, 12], backbeat: [-4, 5, -8, -11, 13], hat: [1, -2, 3, 5, -6, 7, 9, -10, 11, 13, -14, -16], open: [15], perc: [] },
      { kick: [1, 3, 8, 11, 16], backbeat: [5, -6, -10, 13, -15], hat: [1, -2, 3, 5, -6, -8, 9, 11, -12, 13, 15], open: [7], perc: [] }
    ]
  },
  {
    name: 'Pop Rock', group: 'Рок', bpm: 112, range: [95, 125], swing: 50, shuffle: 0,
    backbeat: 'snare', percussion: 'crash',
    description: 'Восьмые хэта и снейр на «два» и «четыре». Крэш отмечает начало двухтактовой фразы.',
    kit: 'Подойдут живая бочка, снейр с коротким комнатным хвостом и крэш на пэде 5.',
    tip: 'Отбей правой рукой все нечётные шаги. На первом шаге замени хэт крэшем, а на 15 второго такта открой хэт.',
    bars: [
      { kick: [1, 9, 11], backbeat: [5, 13], hat: [3, 5, 7, 9, 11, 13, 15], open: [], perc: [1] },
      { kick: [1, 7, 9, 11], backbeat: [5, 13], hat: [1, 3, 5, 7, 9, 11, 13], open: [15], perc: [] }
    ]
  },
  {
    name: 'Punk Rock', group: 'Рок', bpm: 180, range: [160, 195], swing: 50, shuffle: 0,
    backbeat: 'snare', percussion: 'crash',
    description: 'Бочка и снейр сменяют друг друга каждые две шестнадцатые. Перед возвратом к началу снейр ускоряется вдвое.',
    kit: 'Подбери короткую бочку и резкий снейр. На пэде 5 оставь крэш с длинным затуханием.',
    tip: 'Разучи чередование на 90 BPM. Удвой темп до 180 и добавь последние три удара снейра на 14, 15 и 16.',
    bars: [
      { kick: [1, 5, 9, 13], backbeat: [3, 7, 11, 15], hat: [5, 9, 13], open: [], perc: [1] },
      { kick: [1, 5, 9, 13], backbeat: [3, 7, 11, 14, 15, 16], hat: [1, 5, 9], open: [13], perc: [] }
    ]
  },
  {
    name: 'One Drop', group: 'Регги и даб', bpm: 76, range: [65, 85], swing: 55, shuffle: 10, backbeat: 'rim',
    description: 'Бочка и римшот вместе на третьей доле. На первой доле каждого такта слышен только тихий хэт.',
    kit: 'Возьми глубокую бочку, деревянный римшот и шейкер с коротким шорохом.',
    tip: 'Сначала поставь бочку и римшот на 9. Вслух считай все четыре доли и сыграй короткие аккорды между ними на шагах 3, 7, 11 и 15.',
    bars: [
      { kick: [9], backbeat: [9], hat: [-1, 3, -5, 7, -9, 11, -13, 15], open: [], perc: [-4, -12] },
      { kick: [9], backbeat: [9, -16], hat: [-1, 3, -5, 7, -9, 11, -13], open: [15], perc: [-4, -8, -12] }
    ]
  },
  {
    name: 'Steppers', group: 'Регги и даб', bpm: 84, range: [75, 95], swing: 52, shuffle: 4, backbeat: 'rim',
    description: 'Бочка звучит на каждой доле, римшот выделяет третью. Во втором такте перкуссия отвечает на римшот.',
    kit: 'Подойдут тяжёлая бочка, короткий римшот и низкий том на пятом пэде.',
    tip: 'Сравни с One Drop при одинаковом темпе. Убери бочку на 1, 5 и 13, затем верни по одному удару и послушай, как меняется пульс.',
    bars: [
      { kick: [1, 5, 9, 13], backbeat: [9], hat: [3, -4, 7, 11, -12, 15], open: [], perc: [-6] },
      { kick: [1, 5, 9, 13], backbeat: [9], hat: [3, -4, 7, -8, 11], open: [15], perc: [12, -14, 16] }
    ]
  }
];

const soundNames = {
  snare: ['Snare', 'Снейр'],
  clap: ['Clap', 'Клэп'],
  rim: ['Rim', 'Римшот'],
  cowbell: ['Cowbell', 'Ковбелл'],
  crash: ['Crash', 'Крэш'],
  logDrum: ['Log drum', 'Лог-драм']
};
const hitMarks = ['·', '◌', '●'];
const hitNames = ['пауза', 'тихий удар', 'удар'];
const byId = id => document.getElementById(id);
const workspace = byId('patterns');
const genreList = byId('genre-list');
const genreSelect = byId('genre-select');
const gridScroll = workspace.querySelector('.grid-scroll');
const barTemplate = byId('bar-template').content.querySelector('table');
const tempo = byId('tempo');
const swing = byId('swing');
const play = byId('play');
const audioError = byId('sound-error');
const stepSheet = byId('step-sheet');
const copyResult = byId('copy-result');
const barButtons = [...workspace.querySelectorAll('[data-bar]')];
const drafts = new Map();
let genre = genres[0];
let draft;
let displayBar = '0';

function originalBars(preset) {
  return preset.bars.map(bar => tracks.map(({ key }) => {
    const hits = Array(stepsPerBar).fill(0);
    for (const step of bar[key]) hits[Math.abs(step) - 1] = step > 0 ? 2 : 1;
    return hits;
  }));
}

function trackSound(lane) {
  const { key } = tracks[lane];
  if (key === 'backbeat') return genre.backbeat;
  if (key === 'perc') return genre.percussion ?? key;
  return key;
}

function trackName(lane) {
  const { name, description } = tracks[lane];
  return soundNames[trackSound(lane)] ?? [name, description];
}

function markStep(button, bar, lane, index, hit) {
  button.dataset.hit = hit;
  button.textContent = hitMarks[hit];
  button.setAttribute('aria-pressed', String(hit !== 0));
  button.setAttribute('aria-label', `Такт ${bar + 1}, ${trackName(lane)[1]}, шаг ${index + 1}, ${hitNames[hit]}`);
}

function renderBar(bar) {
  const table = barTemplate.cloneNode(true);
  table.dataset.measure = bar;
  const label = `Такт ${bar + 1}`;
  if (displayBar === 'both') {
    const title = document.createElement('span');
    title.textContent = label;
    table.createCaption().append(title);
  } else {
    table.setAttribute('aria-label', label);
  }
  const grid = table.tBodies[0];
  for (const [lane, track] of tracks.entries()) {
    const row = grid.insertRow();
    row.style.setProperty('--lane-color', track.color);
    const header = document.createElement('th');
    header.className = 'lane';
    header.scope = 'row';
    header.textContent = trackName(lane)[0];
    const pad = document.createElement('small');
    pad.textContent = `Пэд ${lane + 1}`;
    header.append(pad);
    row.append(header);
    for (const [index, hit] of draft.bars[bar][lane].entries()) {
      const cell = row.insertCell();
      cell.dataset.step = index;
      if (index % 4 === 0) cell.className = 'beat-first';
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'step';
      button.dataset.lane = lane;
      markStep(button, bar, lane, index, hit);
      cell.append(button);
    }
  }
  return table;
}

function renderGrid() {
  const bars = displayBar === 'both' ? draft.bars.map((_,i)=>i) : [Number(displayBar)];
  gridScroll.replaceChildren(...bars.map(renderBar));
  producer.layers();
  paintPosition();
}

function formatShuffle(value) {
  return value > 0 ? `+${value}` : String(value);
}

function renderSheet() {
  producer.save();
  byId("sampler-length").textContent = draft.bars.length;
  byId('sampler-bpm').textContent = draft.bpm;
  const lines = [
    genre.name,
    `BPM ${draft.bpm} · 4/4 · тактов ${draft.bars.length} · TR-REC · SHUFFLE ${formatShuffle(genre.shuffle)}`
  ];
  draft.bars.forEach((bar, barIndex) => {
    lines.push('', `Такт ${barIndex + 1}`);
    bar.forEach((hits, lane) => {
      const regular = [];
      const quiet = [];
      hits.forEach((hit, index) => {
        if (hit === 2) regular.push(index + 1);
        if (hit === 1) quiet.push(index + 1);
      });
      const softer = quiet.length ? ` · тихо ${quiet.join(', ')}` : '';
      lines.push(`Пэд ${lane + 1} · ${trackName(lane)[0]}  ${regular.join(', ') || '—'}${softer}`);
    });
  });
  stepSheet.value = lines.join('\n');
  copyResult.textContent = '';
}

function selectBar(view) {
  displayBar = view;
  barButtons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.bar === view)));
  renderGrid();
}

function selectGenre(preset) {
  stopPlayback();
  audioError.hidden = true;
  genre = preset;
  producer.open();
  if(draft.bars.length===1)displayBar="0";
  byId('genre-title').textContent = genre.name;
  byId('genre-description').textContent = genre.description;
  byId('genre-range').textContent = `${genre.range.join('–')} BPM`;
  byId('genre-kit').textContent = genre.kit;
  byId('genre-tip').textContent = genre.tip;
  const reference = byId('genre-reference');
  reference.hidden = !genre.reference;
  if (genre.reference) {
    const [label, url] = genre.reference;
    const link = reference.querySelector('a');
    link.textContent = label;
    link.href = url;
  }
  byId('sampler-shuffle').textContent = formatShuffle(genre.shuffle);
  tempo.value = draft.bpm;
  swing.value = draft.swing;
  genreSelect.value = genre.name;
  genreList.querySelectorAll('button').forEach(button => {
    button.setAttribute('aria-pressed', String(button.dataset.genre === genre.name));
  });
  selectBar(displayBar === 'both' ? 'both' : '0');
  renderSheet();
}

function addGenreGroup(label) {
  const section = document.createElement('section');
  section.className = 'genre-group';
  const heading = document.createElement('h3');
  heading.textContent = label;
  const list = document.createElement('div');
  const options = document.createElement('optgroup');
  options.label = label;
  for (const preset of genres.filter(entry => entry.group === label)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'genre-button';
    button.dataset.genre = preset.name;
    button.append(preset.name);
    const bpm = document.createElement('span');
    bpm.className = 'genre-bpm';
    bpm.textContent = preset.bpm;
    button.append(bpm);
    button.addEventListener('click', () => selectGenre(preset));
    list.append(button);
    options.append(new Option(`${preset.name} · ${preset.bpm} BPM`, preset.name));
  }
  section.append(heading, list);
  genreList.append(section);
  genreSelect.append(options);
}

function bindSetting(input, key) {
  input.addEventListener('input', () => {
    const value = input.valueAsNumber;
    if (Number.isInteger(value) && value >= Number(input.min) && value <= Number(input.max)) {
      draft[key] = value;
      renderSheet();
    }
  });
  input.addEventListener('change', () => {
    const candidate = input.valueAsNumber;
    if (Number.isFinite(candidate)) {
      draft[key] = Math.min(Number(input.max), Math.max(Number(input.min), Math.round(candidate)));
    }
    input.value = draft[key];
    renderSheet();
  });
}

const steps = barTemplate.querySelector('.steps');
for (let index = 0; index < stepsPerBar; index++) {
  const header = document.createElement('th');
  header.scope = 'col';
  header.dataset.step = index;
  header.textContent = index + 1;
  steps.append(header);
}

for (const label of new Set(genres.map(preset => preset.group))) addGenreGroup(label);
genreSelect.addEventListener('change', () => selectGenre(genres.find(preset => preset.name === genreSelect.value)));
barButtons.forEach(button => button.addEventListener('click', () => selectBar(button.dataset.bar)));
bindSetting(tempo, 'bpm');
bindSetting(swing, 'swing');

gridScroll.addEventListener('click', event => {
  const button = event.target.closest('button[data-lane]');
  if (!button) return;
  const bar = Number(button.closest('table').dataset.measure);
  const lane = Number(button.dataset.lane);
  const index = Number(button.parentElement.dataset.step);
  const hits = draft.bars[bar][lane];
  producer.hit(bar,lane,index,event.shiftKey);
  markStep(button, bar, lane, index, hits[index]);
  renderSheet();
});

byId('reset').addEventListener('click', () => {
  producer.resetDrums();
  renderGrid();
  renderSheet();
});

byId('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(stepSheet.value);
    copyResult.textContent = 'Шаги скопированы.';
  } catch {
    stepSheet.focus();
    stepSheet.select();
    copyResult.textContent = 'Шаги выделены. Скопируй их обычной командой копирования.';
  }
});

function makeKit(context) {
  const tau = 2 * Math.PI;
  function sound(seconds, voice) {
    const buffer = context.createBuffer(1, Math.ceil(seconds * context.sampleRate), context.sampleRate);
    const samples = buffer.getChannelData(0);
    let smooth = 0;
    for (let index = 0; index < samples.length; index++) {
      const time = index / context.sampleRate;
      const noise = Math.random() * 2 - 1;
      smooth += (noise - smooth) * .32;
      const edgeFade = Math.min(1, time / .0015, (samples.length - 1 - index) / (context.sampleRate * .008));
      samples[index] = voice(time, noise, noise - smooth) * edgeFade;
    }
    return buffer;
  }
  const decay = (time, length) => Math.exp(-time / length);
  const burst = (time, start) => time >= start ? decay(time - start, .007) : 0;
  return {
    kick: sound(.32, (time, noise) => {
      const phase = tau * (47 * time + 112 * .025 * (1 - decay(time, .025)));
      return .85 * Math.sin(phase) * decay(time, .082) + .11 * noise * decay(time, .004);
    }),
    snare: sound(.2, (time, noise, high) =>
      (.32 * noise + .49 * high) * decay(time, .039) + .24 * Math.sin(tau * 178 * time) * decay(time, .023)),
    clap: sound(.23, (time, noise, high) =>
      (.37 * noise + .18 * high) * (burst(time, 0) + burst(time, .011) + burst(time, .022) + .4 * decay(time, .063))),
    rim: sound(.085, (time, noise) =>
      (.39 * Math.sin(tau * 835 * time) + .24 * Math.sin(tau * 1390 * time) + .1 * noise) * decay(time, .014)),
    hat: sound(.064, (time, noise, high) => .32 * high * decay(time, .015)),
    open: sound(.29, (time, noise, high) => .3 * high * decay(time, .085)),
    perc: sound(.13, (time, noise) =>
      (.23 * noise + .35 * Math.sin(tau * (380 * time - 230 * time * time))) * decay(time, .022)),
    cowbell: sound(.18, time => {
      const tone = .18 * Math.sign(Math.sin(tau * 540 * time)) + .15 * Math.sign(Math.sin(tau * 800 * time));
      return tone * decay(time, .044);
    }),
    crash: sound(.7, (time, noise, high) =>
      (.08 * noise + .31 * high) * (decay(time, .2) + .5 * decay(time, .024))),
    logDrum: sound(.32, time => {
      const modulator = 3.7 * decay(time, .033) * Math.sin(tau * 108 * time);
      return .52 * Math.sin(tau * 55 * time + modulator) * decay(time, .105);
    })
  };
}

const position = byId('playing-position');
let audio;
let kit;
let playback;
let request = 0;
let starting = false;

function setTransport(running) {
  play.textContent = running ? '■ Стоп' : '▶ Слушать';
  play.setAttribute('aria-pressed', String(running));
  byId("play-keys").textContent=play.textContent;
}

function paintPosition() {
  gridScroll.querySelectorAll('[data-current]').forEach(node => node.removeAttribute('data-current'));
  const current = playback?.current;
  producer.cursor(current);
  if (!current) {
    position.textContent = draft ? 'Тактов в цикле · ' + producer.sequence().length : '';
    return;
  }
  position.textContent = `${current.bank} · такт ${current.bar + 1} · шаг ${current.step+1}`;
  if(current.bank!==draft.active)return;
  const table = gridScroll.querySelector(`[data-measure="${current.bar}"]`);
  if (!table) return;
  const selector = `[data-step="${current.step}"]`;
  table.querySelectorAll(`th${selector}, ${selector} .step`).forEach(node => node.setAttribute('data-current', ''));
}

function schedule(state) {
  const now = audio.currentTime;
  if (state.nextTime < now) state.nextTime = now + .025;
  while (state.nextTime < now + .12) {
    const step = state.index % stepsPerBar;
    const sequence = producer.sequence();
    const {bank,bar} = sequence[Math.floor(state.index / stepsPerBar)];
    const time = state.nextTime;
    state.pending.push({ bank, bar, step, time });
    producer.soundStep(audio,kit,state.output,bank,bar,step,time);
    const pairFraction = (step % 2 === 0 ? draft.swing : 100 - draft.swing) / 100;
    state.nextTime += 30 / draft.bpm * pairFraction;
    state.index = (state.index + 1) % (sequence.length * stepsPerBar);
  }
}

function animate(state) {
  let updated = false;
  while (state.pending.length && state.pending[0].time <= audio.currentTime) {
    state.current = state.pending.shift();
    updated = true;
  }
  if (updated) paintPosition();
  state.frame = requestAnimationFrame(() => animate(state));
}

function stopPlayback() {
  producer.stopPreview();
  producer.disarm();
  request++;
  starting = false;
  if (playback) {
    clearInterval(playback.timer);
    cancelAnimationFrame(playback.frame);
    playback.output.disconnect();
    playback = undefined;
  }
  setTransport(false);
  paintPosition();
}

async function startPlayback() {
  producer.stopPreview();
  const token = ++request;
  starting = true;
  setTransport(true);
  audioError.hidden = true;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    audio ??= new Audio();
    if (audio.state !== 'running') await audio.resume();
    if (token !== request) return;
    kit ??= makeKit(audio);
    const output = audio.createGain();
    output.gain.value = .62;
    output.connect(audio.destination);
    const state = { output, nextTime: audio.currentTime + .045, index: 0, pending: [] };
    playback = state;
    starting = false;
    schedule(state);
    state.timer = setInterval(() => schedule(state), 25);
    animate(state);
  } catch {
    if (token !== request) return;
    stopPlayback();
    audioError.textContent = 'Звук не запустился. Проверь разрешение на звук в браузере и снова нажми «Слушать».';
    audioError.hidden = false;
  }
}

play.addEventListener('click', () => {
  if (playback || starting) stopPlayback();
  else startPlayback();
});
window.addEventListener('pagehide', stopPlayback);

const producer = createProducer();
setupBeatSchool(producer);
const studioTempo = Number(new URLSearchParams(location.search).get('lofi'));
if (studioTempo >= 40 && studioTempo <= 160) {
  genre = genres.find(item => item.name === 'Lo-fi hip-hop');

}
selectGenre(genre);
if(studioTempo>=40 && studioTempo<=160){ tempo.value=draft.bpm=studioTempo; renderSheet(); }
workspace.hidden = false;
