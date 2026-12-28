'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {readFile}=require('node:fs/promises');
const {chromium}=require('playwright');

test('Клавир · занятия и тренажёры',async t=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',err=>errors.push(err.message));
  page.setDefaultTimeout(4500);
  const root=pathToFileURL(path.resolve(__dirname,'..')+path.sep);
  const open=name=>page.goto(new URL(name,root).href);
  const click=id=>page.click('#'+id);
  const download=async id=>{
    const file=page.waitForEvent('download');
    await click(id);
    return readFile(await (await file).path());
  };
  await page.addInitScript(()=>{
    const port={id:'piano',name:'Piano',state:'connected'};
    navigator.requestMIDIAccess=async()=>({inputs:new Map([[port.id,port]])});
    window.pressMidi=m=>{
      port.onmidimessage({data:[144,m,75]});
      port.onmidimessage({data:[128,m,0]});
    };
  });

  await t.test('Свободный выбор занятия, старые отметки и переход с главной',async()=>{
    await open('index.html');
    await page.evaluate(()=>localStorage.setItem('klavir-path-v1',JSON.stringify({
      day:80,track:2,done:[1,80],passed:[3]
    })));
    await page.reload();
    assert.doesNotMatch(await page.innerText('body'),/180 занятий|Карта обучения|Продолжить обучение/);
    assert.ok(await page.evaluate(()=>!bookCatalog.some(([url,title])=>
      /#(roadmap|today)$/.test(url) || title.includes('180 занятий'))));
    await page.click('.hero a[href="session.html#lessons"]');
    assert.equal(await page.textContent('#topic option:checked'),'Педаль');
    assert.equal(await page.textContent('#phase option:checked'),'✓ Разбор');
    assert.equal(await page.inputValue('#track'),'2');
    assert.ok(await page.isChecked('#finish'));
    await page.selectOption('#phase','4');
    assert.ok(!await page.isChecked('#finish'));
    await page.selectOption('#track','3');
    await page.check('#finish');
    assert.equal(await page.inputValue('#phase'),'4');
    await page.reload();
    assert.equal(await page.inputValue('#track'),'3');
    assert.ok(await page.isChecked('#finish'));
    const journal=await page.locator('#agenda a').last().getAttribute('href');
    await open(journal);
    assert.equal(await page.inputValue('#work'),'Педаль · Без подсказок');
    await open('path.html#roadmap');
    await page.waitForURL('**/session.html#lessons');
    await page.uncheck('#finish');
    assert.deepEqual(await page.evaluate(()=>getLessonProgress()),{day:83,track:3,done:[1,80],passed:[3]});
  });

  await t.test('Все 180 занятий и творческие задания для четырёх ролей',async()=>{
    await open('session.html#lessons');
    assert.deepEqual(await page.evaluate(()=>{
      const broken=new Set(), titles=new Set();
      for (const topic of byId('topic').options) for (const phase of byId('phase').options) {
        byId('topic').value=topic.value;
        byId('phase').value=phase.value;
        for (const role of byId('track').options) {
          byId('track').value=role.value;
          byId('track').dispatchEvent(new Event('change'));
          const links=byId('agenda').querySelectorAll('a');
          if(links.length!==6 || !links[4].textContent.startsWith(role.textContent)) broken.add(topic.textContent);
          titles.add(new URL(links[5].href).searchParams.get('work'));
          for(const link of links) {
            const url=link.getAttribute('href').replace(/\?[^#]+/,'');
            const study=new URL(link.href).searchParams.get('study');
            if(!bookCatalog.some(([path])=>study?path.endsWith('#'+study):path===url)) broken.add(url);
          }
        }
      }
      return [byId('topic').length,byId('phase').length,byId('track').length,titles.size,...broken];
    }),[30,6,4,180]);
  });

  await t.test('Восемь экзаменов и печать тетради',async()=>{
    await open('session.html');
    await page.evaluate(()=>localStorage.setItem('klavir-path-v1',JSON.stringify({done:[1,80],passed:[3]})));
    await open('path.html?exam=4#exams');
    assert.equal(await page.inputValue('#exam'),'3');
    assert.match(await page.textContent('#passed'),/Эта ступень сдана/);
    for(let i=0;i<8;i++) {
      await page.selectOption('#exam',String(i));
      await page.locator('#questions select').first().selectOption('0');
      await page.locator('#questions select').last().selectOption('0');
      await page.check('#performed');
      await page.click('#exam-form button');
      assert.match(await page.textContent('#verdict'),/Зачёт/);
    }
    await page.reload();
    assert.match(await page.textContent('#passed'),/8 из 8/);
    assert.deepEqual(await page.evaluate(()=>getLessonProgress().done),[1,80]);
    await page.evaluate(()=>window.print=()=>{});
    await click('all-sheets');
    const pdf=await page.pdf({format:'A4'});
    assert.equal(pdf.toString('latin1').match(/\/Type \/Page\b/g).length,8);
  });

  await t.test('Редактор · мышь, MIDI, аккорды, лиги через такт и обмен файлами',async()=>{
    await open('editor.html');
    await click('midi-connect');
    await page.fill('#title','Дуэт & вариации');
    await page.click('#editor-keys [data-midi="60"]');
    await page.check('#stack');
    await page.evaluate(()=>[64,67].forEach(pressMidi));
    await page.uncheck('#stack');
    await click('rest');
    await page.selectOption('#length','h');
    await page.evaluate(()=>[62,62].forEach(pressMidi));
    await page.selectOption('#bar','0');
    await page.locator('#events button').nth(2).click();
    await click('tie');
    await page.selectOption('#side','1');
    await page.selectOption('#length','w');
    await page.evaluate(()=>pressMidi(48));
    await page.reload();
    const before=await page.evaluate(()=>sequence(true));
    assert.deepEqual(before.map(n=>[n.m,n.length]),[[60,1],[64,1],[67,1],[48,4],[62,4]]);
    const xml=await download('xml');
    assert.match(xml.toString(),/<chord\/>/);
    assert.match(xml.toString(),/<tied type="stop"\/>/);
    const midi=await download('midi');
    assert.equal(midi.toString('ascii',0,4),'MThd');
    assert.equal(midi.readUInt32BE(18),midi.length-22);
    await click('blank');
    await page.setInputFiles('#import',{name:'duet.musicxml',mimeType:'application/xml',buffer:xml});
    await page.waitForFunction(()=>byId('title').value==='Дуэт & вариации');
    assert.deepEqual(await page.evaluate(()=>sequence(true)),before);
    await page.setInputFiles('#import',{name:'bad.json',mimeType:'application/json',buffer:Buffer.from('{}')});
    await page.waitForFunction(()=>byId('file-status').textContent.includes('Не удалось'));
    assert.deepEqual(await page.evaluate(()=>sequence(true)),before);
    await click('midi-connect');
    await click('learn');
    await page.evaluate(()=>[48,60,67,64,62,69].forEach(pressMidi));
    assert.match(await page.textContent('#edit-status'),/Готово/);
    assert.deepEqual(await page.evaluate(()=>sequence(true)),before);
    await click('learn');
    await click('hear');
    await page.waitForFunction(()=>byId('hear').textContent==='Остановить');
    await click('hear');
    const pdf=await page.pdf({format:'A4'});
    assert.ok(pdf.length>3000);
  });

  await t.test('Диктанты всех видов и уровней, правильные ответы и длительности',async()=>{
    await open('ear.html');
    const bad=await page.evaluate(()=>{
      const failures=[];
      for(let i=0;i<8;i++) for(let j=0;j<3;j++) for(let n=0;n<10;n++) {
        byId('kind').selectedIndex=i;
        byId('difficulty').selectedIndex=j;
        generate();
        const {fields,meter,upper,lower}=exercise;
        const length=4*+meter[0]/+meter[2];
        for(const line of [upper,lower].filter(Boolean)) {
          let start=0;
          for(const note of parseVoice(line)) {
            if(note.bar) {
              if(note.beat-start!==length) failures.push([i,j,line]);
              start=note.beat;
            }
            if(note.pitch && !noteHeads(note).every(head=>Number.isFinite(midiNumber(head)))) failures.push([i,j,note]);
          }
        }
        byId('response').querySelectorAll('select').forEach((el,k)=>el.value=fields[k].correct);
        byId('verify').click();
        if(byId('solution').hidden) failures.push([i,j,'answer']);
      }
      return failures;
    });
    assert.deepEqual(bad,[]);
    await click('play-task');
    await page.waitForFunction(()=>byId('play-task').textContent==='Остановить');
    await click('play-task');
    await page.selectOption('#tune',{index:2});
    assert.ok(await page.isDisabled('#layer'));
    assert.equal(await page.locator('#steps details').count(),8);
  });

  await t.test('Ноты и пальцы, голоса, сравнение настроек, WAV и творческие задачи',async()=>{
    await open('hands.html');
    for(let i=0;i<7;i++) {
      await page.selectOption('#motion',String(i));
      await page.evaluate(()=>{for(let f=0;f<8;f++) paint(f,.5);});
      assert.doesNotMatch(await page.innerHTML('#hand-stage'),/undefined|NaN/);
    }
    await click('beginning');
    await click('run');
    await page.waitForFunction(()=>byId('run').textContent==='Остановить');
    await click('run');
    await open('theory.html');
    await click('chorale');
    await page.waitForFunction(()=>byId('chorale').textContent==='Остановить');
    await click('chorale');
    await open('writing.html');
    await click('keep');
    for(let i=0;i<8;i++){
      await page.selectOption('#mood',String(i));
      assert.ok(await page.evaluate(()=>theme(readSettings()).rows.every(r=>
        [r.upper,r.lower].every(line=>parseVoice(line).at(-1).beat===4))));
    }
    assert.match(await page.textContent('#comparison'),/Отличия/);
    await click('restore');
    assert.equal(await page.inputValue('#mood'),'0');
    const wav=await download('wave');
    assert.equal(wav.toString('ascii',0,4),'RIFF');
    assert.ok(wav.length>100000 && wav.subarray(44).some(b=>b));
    for(let i=0;i<5;i++){
      await page.selectOption('#challenge',String(i));
      await click('try');
      await page.waitForFunction(()=>byId('try').textContent==='Остановить');
      await click('try');
      await click('check');
      assert.ok(await page.textContent('#thought'));
    }
  });

  await t.test('Оценка сложности и сравнение закреплённых записей',async()=>{
    await open('training.html?study=arr-joy&hands=right#trainer');
    assert.match(await page.textContent('#difficulty-report'),/Сложность [1-5]\/5/);
    assert.equal(await page.evaluate(()=>[...collections].filter(([key])=>key.startsWith('Сложность')).flatMap(([,items])=>items).length),105);
    await click('midi-connect');
    for(let i=0;i<2;i++) {
      await click('start');
      await page.evaluate(()=>{pressMidi(88);exercise.events.forEach(n=>pressMidi(n.midi));});
      assert.ok(await page.locator('#coach a').count());
      await click('save-take');
    }
    await page.locator('#take-list .take-row').first().locator('button').last().click();
    await page.reload();
    assert.match(await page.textContent('#take-list'),/Открепить/);
    assert.match(await page.textContent('#difference'),/средняя атака/);
    await click('hear-a');
    await page.waitForFunction(()=>byId('hear-a').textContent==='Остановить');
    assert.deepEqual(errors,[]);
  });
});
