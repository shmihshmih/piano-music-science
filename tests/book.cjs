'use strict';

// Optional browser checks. Run with Node.js, Playwright and local Chrome.
const { chromium } = require('playwright');
const { test } = require('node:test');
const assert = require('node:assert/strict');
const { readFile } = require('node:fs/promises');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const root = pathToFileURL(path.resolve(__dirname, '..') + path.sep);

test('Клавир · локальный учебник', async t => {
  const browser = await chromium.launch({ channel: 'chrome', headless: true });
  t.after(() => browser.close());
  const page = await browser.newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  const open = file => page.goto(new URL(file, root).href);
  const click = id => page.locator('#' + id).click();
  const select = (id, value) => page.selectOption('#' + id, String(value));
  page.setDefaultTimeout(5000);

  await t.test('Тема следует системной настройке и запоминает выбор между страницами', async () => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await open('index.html');
    const palette = () => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
    assert.equal(await palette(), 'dark');
    await page.getByRole('button', { name: 'Включить светлую тему' }).click();
    assert.equal(await palette(), 'light');
    await open('beats.html');
    assert.equal(await palette(), 'light');
    await page.getByRole('button', { name: 'Включить тёмную тему' }).click();
    await page.emulateMedia({ colorScheme: 'light' });
    await open('course.html');
    assert.equal(await palette(), 'dark');
    await page.evaluate(() => localStorage.removeItem('klavir-theme'));
  });

  await t.test('Оглавление, якоря, поиск и ширина страниц', async () => {
    await open('index.html');
    const topics = await page.evaluate(()=>bookTopics.map(([file])=>file));
    const directions = ['Пианино','Биты','Гитара','Теория'];
    assert.deepEqual(await page.locator('.directions a').allTextContents(),directions);
    const links = await page.locator('.atlas a').evaluateAll(items=>items.map(a=>a.getAttribute('href')));
    assert.ok(topics.every(file=>links.includes(file)));
    await page.click('.masthead .book-open');
    assert.deepEqual(await page.locator('.book-list a').evaluateAll(items=>items.map(a=>a.getAttribute('href'))),links);
    for(const id of ['keys','rhythm','strings','general']){
      await page.click('[data-group="guide-'+id+'"]');
      const section = await page.locator('#guide-'+id+' a').evaluateAll(items=>items.map(a=>a.getAttribute('href')));
      assert.deepEqual(await page.locator('.book-list a').evaluateAll(items=>items.map(a=>a.getAttribute('href'))),section);
    }
    await page.click('[data-group="guide-strings"]');
    await page.fill('#book-query','песни');
    assert.ok(await page.locator('.book-list a[href="guitar.html#songs"]').count());
    assert.ok(await page.locator('.book-list a[href="guitar.html#acoustic"]').count());
    assert.equal(await page.locator('.book-list a[href^="songs.html"]').count(),0);
    await page.keyboard.press('Escape');
    assert.equal(await page.locator('article').count(),0);
    const urls = await page.evaluate(() => bookCatalog.map(([url]) => url));
    for (const file of new Set(['index.html',...topics,...urls.map(url => url.split('#')[0]),'scores.html'])) {
      await open(file);
      if (topics.includes(file)) {
        assert.equal(await page.locator('main h1').count(),1,file);
        assert.equal(await page.locator('.directions [aria-current="location"]').count(),1,file);
        assert.ok(await page.locator('.masthead a[href="index.html"]').count(),file);
      }
      const anchors = urls.filter(url => url.startsWith(file+'#')).map(url => url.split('#')[1]);
      const missing = await page.evaluate(ids => ids.filter(id =>
        !document.getElementById(id) && ![...document.querySelectorAll('#mode option')].some(o => o.value===id)
      ), anchors);
      assert.deepEqual(missing, [], file);
      for (const width of [375,1280]) {
        await page.setViewportSize({ width, height: 800 });
        assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth), file);
      }
    }
    await page.locator('.masthead .book-open').click();
    await page.fill('#book-query', 'первые шаги в джазе');
    await page.locator('.book-list a').first().click();
    await page.waitForSelector('#jazz:visible');
    assert.equal(page.url(),new URL('course.html#jazz',root).href);
  });

  await t.test('Старые закладки, прогресс курса и переход к сыгранной ноте', async () => {
    await open('index.html#lesson-14');
    await page.waitForURL('**/course.html#lesson-14');
    await page.waitForSelector('#lesson-14:visible');
    await page.check('#step-5 .stage-check input');
    await page.click('.brand');
    assert.equal(await page.textContent('#progress strong'),'1 из 8');
    await page.click('#keys [data-midi="65"]');
    await page.click('#keys [data-midi="66"]');
    await click('map-link');
    assert.match(await page.textContent('#map-note'),/F4/);
    await page.click('.directions a[href="index.html#guide-general"]');
    await page.click('#guide-general a[href="practice.html"]');
    await click('start-practice');
    await page.click('#full-keys [data-midi="60"]');
    await page.click('#full-keys [data-midi="62"]');
    assert.match(await page.textContent('#practice-progress'),/Ноты 2 из/);
    await click('map-link');
    assert.match(await page.textContent('#map-note'),/D4/);
    await open('index.html#notation-sharp');
    await page.waitForURL('**/notation.html#notation-sharp');
    await page.waitForSelector('#notation-sharp:visible');
  });

  await t.test('Барабанные паттерны · оба такта, редактирование и воспроизведение', async () => {
    await open('beats.html?lofi=82');
    assert.equal(await page.inputValue('#tempo'),'82');
    assert.equal(await page.locator('.genre-button').count(),31);
    assert.equal(await page.locator('#genre-select option').count(),31);
    const invalid = await page.evaluate(() => genres.filter(preset => preset.bars.length!==2 ||
      preset.bars.some(bar => tracks.some(({key}) => {
        const steps=bar[key].map(Math.abs);
        return new Set(steps).size!==steps.length || steps.some(i=>!Number.isInteger(i) || i<1 || i>16);
      }))).map(preset=>preset.name));
    assert.deepEqual(invalid,[]);

    const view = value => page.click(`.bar-buttons [data-bar="${value}"]`);
    const tables = page.locator('table.grid');
    assert.equal(await tables.count(),1);
    assert.equal(await tables.getAttribute('aria-label'),'Такт 1');
    await view('1');
    assert.equal(await tables.getAttribute('aria-label'),'Такт 2');
    await view('both');
    await page.click('[data-genre="Funk"]');
    assert.deepEqual(await tables.locator('caption').allTextContents(),['Такт 1','Такт 2']);
    assert.equal(await tables.locator('.step').count(),160);
    const original = await page.inputValue('#step-sheet');
    const kick = bar => page.locator(`[data-measure="${bar}"] [data-step="1"] [data-lane="0"]`);
    await kick(1).click();
    assert.equal(await kick(0).getAttribute('data-hit'),'0');
    assert.equal(await kick(1).getAttribute('data-hit'),'2');
    await view('1');
    await kick(1).click();
    await view('both');
    assert.equal(await kick(1).getAttribute('data-hit'),'1');
    const sheet = await page.inputValue('#step-sheet');
    assert.equal(sheet.split('Такт 2')[0], original.split('Такт 2')[0]);
    assert.match(sheet.split('Такт 2')[1],/Kick .*тихо 2/);
    await click('reset');
    assert.equal(await page.inputValue('#step-sheet'),original);
    await page.fill('#tempo','200');
    await click('play');
    for (const bar of [0,1]) {
      await page.waitForSelector(`[data-measure="${bar}"] th[data-current]`);
      assert.equal(await page.locator('.step[data-current]').count(),5);
    }
    await click('play');
    assert.equal(await page.locator('[data-current]').count(),0);
    await page.setViewportSize({width:375,height:800});
    await select('genre-select','One Drop');
    assert.ok(await page.evaluate(() => {
      const scroller = document.querySelector('.grid-scroll');
      scroller.scrollLeft = scroller.scrollWidth;
      const [first,second] = [...scroller.querySelectorAll('.grid')].map(e=>e.getBoundingClientRect());
      return first.bottom<=second.top && first.left===second.left && scroller.scrollLeft>0 &&
        document.body.scrollWidth<=innerWidth;
    }));
    await page.setViewportSize({width:1280,height:800});
  });

  await t.test('Упражнения и стили имеют полные такты', async () => {
    await open('school.html');
    const drills = await page.evaluate(() => skills.flatMap(([, ,...levels]) =>
      levels.map(([,up,low]) => [up,low].map(voice => parseVoice(voice+' |').at(-1).beat))));
    assert.equal(drills.length, 20);
    assert.ok(drills.flat().every(beats => beats===4));
    await open('studio.html');
    const lengths = await page.evaluate(() => styles.map(([, ,up,low]) => [up,low].map(
      voice => parseVoice(voice).filter(note => note.bar).map(note => note.beat))));
    assert.equal(lengths.length,12);
    for (const hands of lengths) assert.deepEqual(hands, [[4,8],[4,8]]);
  });

  await t.test('Новогодние песни, гимн и народные песни · размер, аппликатура, партии и проигрывание', async () => {
    const checkSongs = () => page.evaluate(() => {
      const bad = [];
      // Expected lengths are in quarters, including each written pickup and partial bar.
      const fill = (n, v) => Array(n).fill(v);
      const expected = {
        'little-tree': [2, 'A4', fill(12,2), ['2/4']],
        'fir-tree': [-1, 'C4', [.5,...fill(7,2),1.5], ['2/4']],
        'forest-scent': [-1, 'C4', [...fill(8,3),1.5,3], ['6/8','3/8','6/8']],
        winter: [1, 'B3', [...fill(12,3),...fill(4,4)], ['3/4','4/4']],
        jingle: [-4, 'Eb4', fill(32,2), ['2/4']],
        deck: [-1, 'C5', fill(16,4), ['4/4']],
        wish: [1, 'D4', [1,...fill(7,3),2,1,...fill(7,3),2], ['3/4']],
        auld: [-1, 'C4', [.5,...fill(7,2),1.5,.5,...fill(8,2)], ['2/4']],
        anthem: [0, 'G4', [.5,...fill(21,4)], ['4/4']],
        birch: [1, 'B4', fill(12,2), ['2/4']],
        garden: [1, 'G4', fill(8,2), ['2/4']],
        seni: [0, 'G4', [1,...fill(7,2),1], ['2/4']]
      };
      const originalDraw = window.drawScore;
      try {
        for (const article of document.querySelectorAll('#new-year-songs article, #russian-songs article')) {
          const id = article.id.slice(5);
          const [key, start, lengths, meters] = expected[id];
          const plan = songPlan(article);
          const melody = plan.tune;
          const source = article.querySelector('.song-source');
          if (Number(article.dataset.keySigns)!==key || melody[0].pitch+melody[0].octave!==start ||
              melody.some(n => n.pitch && !(n.finger>=1 && n.finger<=5)) ||
              !source?.href.startsWith('https://') || plan.bars.length!==lengths.length) bad.push(id);
          if (article.closest('#russian-songs')) {
            const lyrics = article.querySelector('.song-lyrics');
            if (!lyrics?.href.startsWith('https://') || lyrics.href===source.href) bad.push(id+' lyrics');
          }
          if (['little-tree','fir-tree','garden'].includes(id) && (!plan.piano?.some(n=>n.chord) ||
              !article.querySelector('option[value="piano"]'))) bad.push(id+' piano');
          if (id==='anthem' && (plan.bars[9].number!==9 || !melody.at(-4).tie ||
              melody.at(-4).pitch!=='C' || melody.at(-4).octave!==5)) bad.push('anthem ending');
          if (id==='garden' && plan.piano.some((n,i)=>n.pitch &&
              noteMidi(noteHeads(n).at(-1))!==noteMidi(melody[i]))) bad.push('garden tune');
          if (id==='forest-scent' && Math.abs(plan.time-19)>1e-6) bad.push('6/8 pulse');
          if (id==='winter' && (Math.abs(plan.seconds(36)-36*60/76)>1e-6 ||
              Math.abs(plan.time-plan.seconds(36)-16*60/124)>1e-6 ||
              !plan.system(melody,12,16)[0].tieIn || !plan.system(melody,8,12).at(-2).tieOut)) bad.push('winter transition');
          if (id==='jingle' && melody.find(n=>n.beat===32 && n.pitch)?.pitch!=='C') bad.push('1857 chorus');
          const select = article.querySelector('select');
          for (const option of select.options) {
            let first = 0;
            const changes = [];
            window.drawScore = (canvas,top,time,lower) => {
              if (changes.at(-1)!==time) changes.push(time);
              if (Boolean(lower)!==(select.value!=='solo')) bad.push(id+' hands');
              const ends = top.filter(n=>n.bar);
              if (!ends.length || time!==plan.bars[first]?.meter) bad.push(id+' meter');
              for (const voice of [top,lower].filter(Boolean)) {
                const bars = voice.filter(n=>n.bar);
                if (bars.length!==ends.length || bars.some((n,i)=>n.beat-(bars[i-1]?.beat||0)!==lengths[first+i]))
                  bad.push(id+' '+select.value);
              }
              first += ends.length;
              originalDraw(canvas,top,time,lower);
            };
            select.value=option.value;
            select.dispatchEvent(new Event('change'));
            if (first!==lengths.length || changes.join()!==meters.join()) bad.push(id+' systems');
          }
        }
      } finally { window.drawScore=originalDraw; }
      return bad;
    });
    for (const [collection,count] of [['russian-songs',4],['new-year-songs',8]]) {
      await open(collection+'.html');
      assert.equal(await page.locator('#'+collection+' article').count(),count);
      assert.deepEqual(await checkSongs(),[]);
    }
    const attacks = await page.evaluate(() => {
      const plan = songPlan(document.querySelector('#song-winter'));
      const originalTone = window.tone;
      const events = [];
      try {
        window.tone = (midi,start,length) => events.push({midi,start,length});
        playVoice(plan.tune,0,plan.seconds,null);
      } finally { window.tone = originalTone; }
      return events.filter(event=>event.midi===76);
    });
    // The E crossing the 3/4 to 4/4 boundary sounds once, at the preceding tempo.
    assert.equal(attacks.length,2);
    assert.ok(Math.abs(attacks[0].start - 35.5*60/76)<1e-6);
    assert.ok(Math.abs(attacks[0].length - (.5*60/76 + .43*60/124))<1e-6);
    for (const [file,pages] of [['new-year-piano',11],['auld-lang-syne-1849',3],['pierpont-1857',4],['russian-piano',6]]) {
      const pdf = await readFile(new URL('assets/'+file+'.pdf',root));
      assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length,pages);
    }
    await page.selectOption('#song-wish select','bass');
    const slow = page.locator('#song-wish .controls button').nth(1);
    await slow.click();
    await page.waitForSelector('#song-wish .song-line.current');
    await slow.click();
    assert.equal(await page.locator('#song-wish .current').count(),0);
    await page.setViewportSize({width:375,height:800});
    await page.waitForFunction(()=>document.querySelectorAll('#song-wish .song-line').length===16);
    await page.setViewportSize({width:1280,height:800});
  });

  await t.test('Гимн и народные песни · поиск, проигрывание и тренажёр', async () => {
    await open('index.html');
    await page.click('.masthead .book-open');
    await page.fill('#book-query','гимн Александров');
    await page.click('.book-list a[href="russian-songs.html#song-anthem"]');
    await page.waitForURL('**/russian-songs.html#song-anthem');
    assert.deepEqual(await page.locator('#song-anthem h3').allTextContents(),['Куплет','Припев']);
    await page.selectOption('#song-garden select','piano');
    const play = page.locator('#song-garden .controls button').first();
    await play.click();
    await page.waitForSelector('#song-garden .song-line.current');
    await play.click();
    await page.click('#song-birch .study-link');
    await page.waitForSelector('#study-panel');
    assert.equal(await page.inputValue('#work-select'),'song-birch');
    assert.equal(await page.getAttribute('#lesson-back','href'),'russian-songs.html#song-birch');
    await select('hands','left');
    await select('to-bar',2);
    assert.deepEqual(await page.evaluate(()=>exercise.events.map(n=>[n.midi,n.beats])),[[40,6],[47,6]]);
  });

  await t.test('Обращения сохраняют состав и выбранный бас', async () => {
    await open('studio.html');
    const issues = await page.evaluate(() => {
      const bad = [];
      for (const root of roots) chordTypes.forEach(([, , ,steps],kind) => {
        const pitches = steps.map(step => (midiOf(root,4)+step)%12);
        steps.forEach((_,i) => {
          const chord = buildChord(root,kind,i);
          const written = [chord.lower,...chord.upper].map(n => midiNumber(readScorePitch(n)));
          if (written.join()!==chord.keys.join() || written[0]%12!==pitches[i] ||
              written.map(n => n%12).sort().join()!==[...pitches].sort().join()) bad.push(chord.symbol);
        });
      });
      return bad;
    });
    assert.deepEqual(issues, []);
    await select('root','G');
    await select('kind',8);
    await select('inversion',1);
    assert.match(await page.textContent('#symbol'), /^G7\/B/);
  });

  await t.test('Редактор восстанавливает черновик и отдаёт звучащий WAV', async () => {
    await open('studio.html');
    await click('variation');
    await click('save-song');
    await page.reload();
    await click('load-song');
    assert.ok(await page.isChecked('#variation'));
    const next = page.waitForEvent('download');
    await click('wav');
    const wave = await readFile(await (await next).path());
    assert.equal(wave.toString('ascii',0,4),'RIFF');
    assert.equal(wave.readUInt32LE(24),48000);
    assert.equal(wave.readUInt16LE(34),16);
    assert.equal(wave.length,44+2*Math.round(48000*8*240/74));
    assert.ok(wave.subarray(44).some(b => b!==0));
  });

  await t.test('Перенос гаммы и пьесы сохраняет все ноты', async () => {
    for (const kind of ['scale','piece']) {
      await open('practice.html');
      await select('practice-kind',kind);
      if (kind==='piece') await select('practice-piece','joy');
      else {
        await select('practice-mode','melodic');
        await select('practice-tonic','C#');
        await select('practice-degree',6);
      }
      const notes = await page.evaluate(() => practiceNotes.map(noteMidi));
      await click('timed-practice');
      await page.waitForURL('**/training.html?*#trainer');
      assert.deepEqual(await page.evaluate(() => exercise.events.map(n => n.midi)), notes);
    }
  });

  await t.test('MIDI, разбор ошибки и явное сохранение в дневнике', async () => {
    await page.addInitScript(() => {
      const port = {id:'test',state:'connected',name:'Test'};
      navigator.requestMIDIAccess = async () => ({inputs:new Map([[port.id,port]])});
      window.playTestNote = (midi,velocity) => {
        port.onmidimessage({data:[144,midi,velocity]});
        port.onmidimessage({data:[144,midi,0]});
      };
    });
    await open('training.html#both');
    await click('midi-connect');
    await click('start');
    await page.evaluate(() => exercise.events.forEach(n => playTestNote(n.midi,70)));
    assert.match(await page.textContent('#summary'),/ошибочных нажатий 0/);
    await page.selectOption('#pace',{index:1});
    await click('start');
    await page.waitForFunction(() => !!attempt);
    await page.evaluate(() => {
      attempt.origin = performance.now()-180;
      playTestNote(attempt.targets[0].midi,70);
      playTestNote(81,70);
    });
    await click('finish');
    const review = await page.textContent('#review');
    for (const pattern of [/пропуск/,/позже/,/Лишние/]) assert.match(review,pattern);
    await click('diary-link');
    assert.equal(await page.inputValue('#achieved'),'60');
    assert.equal(await page.locator('#history p').count(),0);
    await page.fill('#spent','10');
    await page.locator('#entry [type=submit]').click();
    await page.reload();
    assert.match(await page.textContent('#collection'),/60 BPM/);
  });

  await t.test('Карта 52 белых клавиш · одна вертикаль для двух станов и пианино', async () => {
    await open('piano.html#clef-map');
    await page.waitForSelector('#map-selection');
    assert.equal(await page.locator('#map-keys .white-key').count(),52);
    assert.equal(await page.locator('#map-keys .black-key, #map-sign').count(),0);
    assert.equal(await page.locator('#full-keys .black-key').count(),36);
    assert.equal(await page.locator('#full-keys .key').count(),88);
    assert.match(await page.textContent('#map-treble'),/1-я добавочная снизу/);
    assert.match(await page.textContent('#map-bass'),/1-я добавочная сверху/);
    assert.ok(await page.evaluate(()=>byId('map-scroll').scrollWidth<=byId('map-scroll').clientWidth));
    await click('map-next');
    assert.match(await page.textContent('#map-note'),/D4/);
    assert.equal(await page.getAttribute('#map-keys [aria-pressed=true]','data-midi'),'62');
    assert.match(await page.textContent('#map-treble'),/Под 1-й линией/);
    await click('map-prev');
    assert.match(await page.textContent('#map-note'),/C4/);
    await page.click('#full-keys [data-midi="61"]');
    assert.match(await page.textContent('#full-key-sound'),/C♯4/);
    assert.match(await page.textContent('#map-note'),/C4/);
    await click('midi-connect');
    await page.evaluate(()=>playTestNote(53,76));
    assert.match(await page.textContent('#map-bass'),/4-я линия/);
    await page.evaluate(()=>playTestNote(54,76));
    assert.match(await page.textContent('#map-note'),/F3/);
    for (const width of [1280,375]) {
      if (width===375) await click('map-zoom');
      await page.setViewportSize({width,height:800});
      const bad=await page.evaluate(()=>{
        const issues=[];
        const notes=byId('map-staves');
        const scroller=byId('map-scroll').getBoundingClientRect();
        const middle=rect=>rect.left+rect.width/2;
        const markers=[...document.querySelectorAll('.map-staff-area i')];
        for (let midi=21;midi<=108;midi++) {
          if ([1,3,6,8,10].includes(midi%12)) continue;
          selectMapNote(midi);
          const pressed=byId('map-keys').querySelector('[aria-pressed=true]');
          if (+pressed.dataset.midi!==midi) issues.push('Клавиша '+midi);
          const x=middle(pressed.getBoundingClientRect());
          const [top,bottom]=markers.map(el=>el.getBoundingClientRect());
          if (x<scroller.left || x>scroller.right || Math.abs(middle(top)-x)>1 ||
              Math.abs(middle(bottom)-x)>1 || bottom.top<=top.bottom) issues.push(midi);
          const rect=notes.getBoundingClientRect();
          for(const marker of [top,bottom]) {
            const y=marker.top+marker.height/2;
            const pixel=notes.getContext('2d').getImageData((x-rect.left)*notes.width/rect.width,(y-rect.top)*notes.height/rect.height,1,1).data;
            if(pixel[3]!==255 || pixel[1]>100) issues.push('Пустой стан '+midi);
            notes.dispatchEvent(new MouseEvent('click',{clientX:x,clientY:y}));
            if(pressed.getAttribute('aria-pressed')!=='true') issues.push('Выбор '+midi);
          }
        }
        return issues;
      });
      assert.deepEqual(bad,[]);
    }
    assert.ok(await page.isDisabled('#map-next'));
    await select('map-octave',21);
    assert.ok(await page.isDisabled('#map-prev'));
    await click('map-c4');
    await page.locator('#map-keys [aria-pressed=true]').press('ArrowRight');
    assert.match(await page.textContent('#map-note'),/D4/);
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    await page.setViewportSize({width:1280,height:800});
    const pdf=await readFile(new URL('assets/clef-map.pdf',root));
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length,1);
  });

  await t.test('Из карточки к нотам · две руки, лиги, затакты, перенос и границы клавиатуры', async () => {
    let studyLinks=0;
    for (const collection of ['piano-exercises','repertoire','songs','kids-songs','new-year-songs','russian-songs','arrangements']) {
      await open(collection+'.html');
      studyLinks+=await page.locator('.study-link').count();
    }
    assert.equal(studyLinks,105);
    await page.click('#arr-joy .study-link');
    await page.waitForSelector('#study-panel');
    assert.equal(await page.evaluate(()=>exercise.events.length),19);
    const report=await page.evaluate(()=>{
      const bad=[];
      let checked=0;
      for (const item of repertoire) {
        byId('shelf').value=item.section;
        selectShelf();
        byId('work-select').value=item.id;
        selectWork();
        for(const part in studyScores[item.id]) {
          byId('player').value=part;
          selectPart();
          byId('to-bar').value=piecePlan.bars.length-1;
          const original=studyTask().events.map(n=>n.midi);
          for(const shift of [0,5,-5]) {
            byId('shift').value=shift;
            newTask();
            checked++;
            if(!exercise.events.length || exercise.events.length!==original.length ||
              exercise.events.some((n,i)=>n.midi!==original[i]+shift || !keyMap.has(n.midi) ||
                !(n.beats>0 && n.beat>=0 && n.beat+n.beats<=exercise.beats+1e-6)) ||
              exercise.notes.some(v=>v && v.at(-1).beat!==exercise.beats) ||
              byId('example').children.length!==piecePlan.bars.length) bad.push([item.id,part,shift]);
          }
        }
      }
      return {checked,bad};
    });
    assert.deepEqual(report,{checked:321,bad:[]});
    await open('training.html?study=song-winter&from=11&to=12&hands=right#trainer');
    assert.deepEqual(await page.evaluate(()=>exercise.measures.map(b=>b.meter)),['3/4','4/4']);
    assert.deepEqual(await page.evaluate(()=>exercise.events.filter(e=>e.midi===76).map(n=>n.beats)),[1]);
    await open('training.html?study=fur-elise#trainer');
    assert.deepEqual(await page.evaluate(()=>exercise.measures.map(b=>b.beat)),[0,.5,2,3.5]);
    await select('hands','left');
    await select('to-bar',0);
    assert.ok(await page.isDisabled('#start'));
    await click('whole');
    assert.ok(await page.isEnabled('#start'));
    await open('training.html?study=arr-joy&shift=5&hands=right&transpose=1#trainer');
    assert.match(await page.getAttribute('#example canvas:first-of-type','aria-label'),/E4/);
    assert.equal(await page.evaluate(()=>exercise.events[0].midi),69);
    await click('start');
    await click('finish');
    assert.match(await page.getAttribute('#example canvas:first-of-type','aria-label'),/A4/);
  });

  await t.test('Скрытые ноты, запись MIDI, повтор проблемного такта из дневника',async()=>{
    await open('training.html?study=arr-joy&from=1&to=2&view=blind&hands=right#trainer');
    await click('midi-connect');
    await click('start');
    assert.equal(await page.locator('#example .covered').count(),2);
    await page.evaluate(()=>{
      for(const n of exercise.events) {
        if(n.beat===4) playTestNote(85,77);
        playTestNote(n.midi,72);
      }
    });
    assert.equal(await page.locator('#example .covered').count(),0);
    assert.match(await page.textContent('#coach'),/Такт 3/);
    await click('replay');
    await page.waitForFunction(()=>byId('replay').textContent==='Остановить');
    await click('replay');
    await click('save-take');
    const downloaded=page.waitForEvent('download');
    await click('download-take');
    const midi=await readFile(await (await downloaded).path());
    assert.equal(midi.toString('ascii',0,4),'MThd');
    assert.equal(midi.toString('ascii',14,18),'MTrk');
    assert.equal(midi.readUInt32BE(18),midi.length-22);
    assert.deepEqual([...midi.subarray(-4)],[0,255,47,0]);
    await click('diary-link');
    await page.fill('#spent','12');
    await page.click('#entry [type=submit]');
    await page.reload();
    assert.match(await page.textContent('#skill-map'),/89/);
    await page.click('#revisions a');
    await page.waitForSelector('#study-panel');
    assert.deepEqual(await page.evaluate(()=>[field('from-bar'),field('to-bar'),field('hands'),field('view')]),['2','2','right','blind']);
    assert.match(await page.textContent('#take-list'),/9 нот/);
  });

  await t.test('Проверка атак, педали и игра под вторую партию',async()=>{
    await open('training.html#balance');
    await click('midi-connect');
    await click('start');
    await page.evaluate(()=>exercise.events.forEach(n=>playTestNote(n.midi,n.hand==='right'?90:40)));
    assert.equal(await page.evaluate(()=>JSON.parse(new URL(byId('diary-link').href).searchParams.get('skills')).touch),100);
    await open('training.html#pedal');
    await click('start');
    await page.waitForFunction(()=>attempt);
    await page.evaluate(()=>{
      for(const beat of [0,2,4,6,8]) {
        attempt.origin=performance.now()-(beat+.1)*attempt.beatMs;
        if(beat) pedalEvent(false);
        if(beat<8) pedalEvent(true);
      }
    });
    await click('finish');
    assert.equal(await page.evaluate(()=>JSON.parse(new URL(byId('diary-link').href).searchParams.get('skills')).pedal),100);
    await open('training.html?study=arr-joy&hands=left&pace=timed&from=0&to=0#trainer');
    await page.evaluate(()=>{
      const original=window.studyAudio;
      window.studyAudio=(events,...args)=>{window.partnerNotes=events.map(n=>n.midi);original(events,...args);};
    });
    await click('start');
    await page.waitForFunction(()=>attempt);
    assert.deepEqual(await page.evaluate(()=>window.partnerNotes),[64,64,65,67]);
    assert.deepEqual(await page.evaluate(()=>attempt.targets.map(n=>n.midi)),[48]);
    await click('finish');
  });

  await t.test('Пение, слух, композиция и слои партитуры',async()=>{
    await open('listening.html');
    const detected=await page.evaluate(()=>[82.4,110,220,440,523,880].map(hz=>
      pitchHz(Float32Array.from({length:4096},(_,i)=>Math.sin(i*2*Math.PI*hz/48000)),48000)-hz));
    assert.ok(detected.every(d=>Math.abs(d)<.1));
    assert.ok(await page.evaluate(()=>pitchHz(new Float32Array(4096),44100)===undefined));
    await page.evaluate(()=>{
      // Feed the microphone controller a locally synthesized C4 in place of hardware.
      Object.defineProperty(navigator,'mediaDevices',{value:{getUserMedia:async()=>{
        const oscillator=audio.createOscillator();
        oscillator.frequency.value=261.626;
        const output=audio.createMediaStreamDestination();
        oscillator.connect(output);
        oscillator.start();
        oscillator.stop(audio.currentTime+3);
        window.testStream=output.stream;
        return output.stream;
      }}});
    });
    await click('mic');
    await page.waitForFunction(()=>byId('voice-state').textContent.includes('Все звуки спеты'));
    assert.ok(await page.evaluate(()=>!window.testStream.active));
    await page.evaluate(()=>{
      byId('choices').children[mistake].click();
      byId('harmonies').querySelectorAll('select').forEach((el,i)=>el.value=progression[i]);
    });
    assert.match(await page.textContent('#finding'),/Верно/);
    await click('compare');
    assert.equal((await page.textContent('#match')).split('✓').length,5);
    await click('demo');
    await click('reply-play');
    await page.waitForFunction(()=>byId('reply-play').textContent==='Остановить');
    await open('analysis.html');
    for(let i=0;i<8;i++) {
      await select('piece',i);
      await click('play');
      await page.waitForSelector('#cursor:visible');
      await click('play');
    }
    await open('sound.html#effects');
    await click('wet');
    await page.waitForFunction(()=>byId('wet').textContent==='Остановить');
    await click('flat');
    await click('wet');
    await click('quiz-noise');
    await page.waitForFunction(()=>byId('quiz-noise').textContent==='Остановить');
  });

  await t.test('Группа · модели левой руки, 12 тональностей, дорожка WAV',async()=>{
    await open('ensemble.html');
    const bad=await page.evaluate(()=>{
      const issues=[];
      for(const item of byId('pattern').options) for(const key of byId('harmony').options) {
        item.selected=key.selected=true;
        const {top,low,size}=modelNotes();
        if([top,low].some(n=>parseVoice(n).at(-1).beat!==size)) issues.push(item.textContent);
      }
      for(const key of byId('key').options) for(const form of byId('form').options) {
        key.selected=form.selected=true;
        updateBand();
        if(changes.some(c=>c.keys.some(isNaN))) issues.push(form.textContent);
      }
      return issues;
    });
    assert.deepEqual(bad,[]);
    await click('capture');
    await click('band-play');
    await page.waitForFunction(()=>byId('band-play').textContent==='Остановить');
    await page.evaluate(()=>{
      session.start=audio.currentTime;
      byId('band-keys').querySelector('[data-midi="60"]').click();
    });
    await click('band-play');
    assert.equal(await page.evaluate(()=>solo[0].m),60);
    await select('stem',1);
    const downloaded=page.waitForEvent('download');
    await click('export-band');
    const wav=await readFile(await (await downloaded).path());
    assert.equal(wav.length,44+2*Math.round(48000*4*240/82));
    assert.ok(wav.subarray(44).some(b=>b!==0));
  });
  assert.deepEqual(errors,[]);
});
