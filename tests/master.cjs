'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const {chromium}=require('playwright');

test('Мастерство пианиста',async t=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',error=>errors.push(error.message));
  page.setDefaultTimeout(4500);
  const root=pathToFileURL(path.resolve(__dirname,'..')+path.sep);
  const open=name=>page.goto(new URL(name,root).href);
  const click=id=>page.click('#'+id);
  await page.addInitScript(()=>{
    const port={id:'piano',state:'connected',name:'Piano'};
    navigator.requestMIDIAccess=async()=>({inputs:new Map([[port.id,port]])});
    window.midiTap=(key,velocity=75)=>{
      port.onmidimessage({data:[144,key,velocity]});
      port.onmidimessage({data:[128,key,0]});
    };
  });

  await t.test('Семь экзаменов, замена программы, дневник и сохранение',async()=>{
    await open('master.html');
    assert.equal(await page.locator('#grade-buttons button').count(),7);
    await page.selectOption('#response','1');
    await page.click('#grade-exam button:first-child');
    assert.match(await page.textContent('#exam-result'),/три задания/);
    const result=await page.evaluate(()=>{
      const broken=[];
      for(let i=0;i<7;i++) {
        byId('grade-buttons').children[i].click();
        for(const a of document.querySelectorAll('#grade-tasks a,#my-pieces a')) {
          const href=a.getAttribute('href').replace(/\?[^#]+/,'');
          if(href.startsWith('#')?!byId(href.slice(1)):!bookCatalog.some(([url])=>url===href)) broken.push(href);
        }
        byId('grade-tasks').querySelectorAll('input').forEach(box=>box.click());
        byId('response').value=grades[i][6];
        byId('performed').click();
        byId('grade-exam').requestSubmit();
      }
      return [byId('class-progress').value,...broken];
    });
    assert.deepEqual(result,[28]);
    await page.reload();
    assert.match(await page.textContent('#class-count'),/7 из 7/);
    await page.locator('#my-pieces select').first().selectOption('bach-invention');
    assert.match(await page.textContent('#class-count'),/6 из 7/);
    await page.reload();
    assert.equal(await page.locator('#my-pieces select').first().inputValue(),'bach-invention');
    await click('lesson-diary');
    assert.match(await page.inputValue('#work'),/7 класс/);
    assert.match(await page.inputValue('#notes'),/Инвенция/);
  });

  await t.test('Технический зачёт, возврат из тренажёра и сохранение лучшего результата',async()=>{
    await open('master.html#grades');
    await page.locator('#grade-buttons button').nth(3).click();
    await click('tech-test');
    await page.waitForSelector('#example canvas');
    assert.equal(await page.inputValue('#pace'),'timed');
    assert.equal(await page.evaluate(()=>exercise.events.length),4);
    await page.evaluate(()=>{
      const a=attempt=makeAttempt(60000/numeric('tempo'),0);
      a.targets.forEach(n=>Object.assign(n,{actual:n.beat*a.beatMs,error:0,length:n.beats*a.beatMs,velocity:75}));
      finishAttempt();
    });
    await page.click('#performance .exercise a');
    await page.waitForSelector('#tech-result');
    assert.match(await page.textContent('#tech-result'),/100%.*Зачёт получен/);
    await open('master.html?grade=4&points=45#grades');
    await page.reload();
    assert.match(await page.textContent('#tech-result'),/45%.*100%/);
    assert.match(await page.textContent('#grade-title'),/^4 класс/);
  });

  await t.test('Фильтры, ссылка на каждую локальную партитуру и независимые пометки',async()=>{
    await open('master.html#etudes');
    const info=await page.evaluate(()=>{
      let count=0,local=0;
      const invalid=[];
      for(const b of byId('shelves').children) {
        b.click();
        if(byId('edition-link').hostname!=='imslp.org') invalid.push(b.value);
        for(const o of byId('etude-number').options) {
          count++;
          if(!o.textContent.includes('офлайн')) continue;
          byId('etude-number').value=o.value;
          byId('etude-number').onchange();
          const [source,score,study]=byId('local-score').children;
          if(!studyScores[new URL(study.href).searchParams.get('study')]) invalid.push(study.href);
          if(chapterLink(source.hash.slice(1))!==source.getAttribute('href')||!score.search.includes('piece='))invalid.push(o.text);
          local++;
        }
      }
      return [count,local,...invalid];
    });
    assert.deepEqual(info,[418,9]);
    await page.selectOption('#etude-level','5');
    assert.equal(await page.locator('#shelves button').count(),2);
    await page.selectOption('#etude-skill','Координация');
    assert.ok(await page.isHidden('#edition'));
    await click('all-etudes');
    await page.click('#shelves button[value="2"]');
    await page.selectOption('#etude-number','60');
    await page.selectOption('#etude-status',{index:2});
    await page.reload();
    assert.equal(await page.inputValue('#etude-number'),'60');
    assert.equal(await page.inputValue('#etude-status'),'Выучено');
    await page.selectOption('#etude-number','59');
    assert.equal(await page.inputValue('#etude-status'),'В планах');
  });

  await t.test('Семь трактовок, 12 стилей, все такты и режимы памяти',async()=>{
    await open('master.html#phrasing');
    for(let i=0;i<7;i++) {
      await page.selectOption('#interpretation',String(i));
      for(const id of ['plain','expressive']) {
        await click(id);
        await page.waitForFunction(id=>byId(id).textContent==='Остановить',id);
        await click(id);
      }
    }
    assert.deepEqual(await page.evaluate(()=>{
      const bad=[];
      for(const o of byId('style-choice').options) {
        byId('style-choice').value=o.value;
        byId('style-choice').dispatchEvent(new Event('change'));
        for(const id of ['style-demo','style-next']) {
          const link=byId(id).getAttribute('href');
          if(!bookCatalog.some(([url])=>url===link)) bad.push(link);
        }
        byId('style-done').click();
      }
      for(const o of byId('memory-piece').options) {
        byId('memory-piece').value=o.value;
        byId('memory-piece').dispatchEvent(new Event('change'));
        for(const bar of byId('memory-bar').options) {
          byId('memory-bar').value=bar.value;
          byId('memory-bar').dispatchEvent(new Event('change'));
          const first=parseVoice(studyScores[o.value][0].score.split('|')[+bar.value]).find(n=>n.pitch);
          byId('first-pitch').value=midiNumber(first);
          byId('recall-test').click();
          if(!byId('recall-result').textContent.startsWith('Верно')) bad.push([o.value,bar.value]);
        }
      }
      return [byId('style-choice').length,byId('memory-mode').length,...bad];
    }),[12,9]);
    await page.reload();
    assert.match(await page.textContent('#style-count'),/12 из 12/);
    await page.selectOption('#memory-mode','6');
    await click('lot');
    assert.equal(await page.getAttribute('#cue-card','aria-hidden'),'true');
    const bar=await page.inputValue('#memory-bar');
    await click('stage-practice');
    assert.equal(await page.inputValue('#from-bar'),bar);
    assert.equal(await page.inputValue('#view'),'blind');
  });

  await t.test('Позиции, клавиши, границы стана, подмена и аппликатура',async()=>{
    await open('hands.html#drills');
    const issues=await page.evaluate(()=>{
      const invalid=[];
      for(const id in pianoDrills) {
        for(const span of [2,4]) {
          const frames=makeDrill(id,span);
          const task=techniqueTask({id,span,frames});
          if(!task.events.length || task.events.some(e=>!(e.midi>=21&&e.midi<=108))) invalid.push(id);
          if(id==='switch' && !task.events.every(e=>e.beats===2))invalid.push('tie');
          drawDrillScore(byId('drill-score'),frames);
          for(const c of byId('drill-score').querySelectorAll('canvas')) {
            if(c.notePositions.some(n=>n.y<20||n.y>c.height-22)) invalid.push([id,span]);
          }
          byId('drill').value=id;
          byId('drill').dispatchEvent(new Event('change'));
          byId('next-step').click();
          if(/undefined|NaN/.test(byId('positions').innerHTML))invalid.push(id);
        }
      }
      return [Object.keys(pianoDrills).length,...invalid];
    });
    assert.deepEqual(issues,[16]);
    await page.selectOption('#drill','black');
    await page.selectOption('#span','4');
    await page.locator('#assignment select').nth(1).selectOption('2');
    await click('original');
    assert.equal(await page.locator('#assignment select').nth(1).inputValue(),'1');
    await click('original');
    await click('animate');
    await page.waitForFunction(()=>+byId('drill-position').value>1);
    await click('animate');
    await click('check-drill');
    await page.waitForSelector('#example canvas');
    assert.equal(await page.evaluate(()=>exercise.frames[0][0].f),2);
    assert.equal(await page.evaluate(()=>exercise.events.length),114);
    await click('midi-connect');
    await page.uncheck('#midi-sound');
    await click('start');
    await page.evaluate(()=>exercise.events.forEach(n=>midiTap(n.midi,n.hand==='right'?86:45)));
    assert.match(await page.textContent('#performance'),/Баланс · 100%/);
    assert.equal(await page.locator('#performance rect').count(),114);
    await page.selectOption('#performance select','left');
    assert.match(await page.textContent('#performance'),/Баланс · 0%/);
    await click('save-take');
    await click('start');
    await page.evaluate(()=>exercise.events.forEach(n=>midiTap(n.midi)));
    await click('save-take');
    assert.equal(await page.locator('#take-graphs svg').count(),2);
    await click('diary-link');
    assert.match(await page.textContent('#measurement'),/100%/);
    assert.match(await page.evaluate(()=>measured.resume),/drill=black.*edit=/);
  });

  await t.test('Отклонения от пульса, пропуски и отметки на нотах',async()=>{
    await open('training.html?study=arr-joy&hands=right&from=0&to=0&pace=timed#trainer');
    assert.deepEqual(await page.evaluate(()=>{
      const a=attempt=makeAttempt(1000,0);
      [0,800,2080].forEach((actual,i)=>{
        const n=a.targets[i];
        Object.assign(n,{actual,error:actual-n.beat*1000,velocity:69,length:1000});
        a.record.push({midi:n.midi,at:actual,target:n,velocity:69});
      });
      finishAttempt();
      const c=byId('example').querySelector('canvas'), ctx=c.getContext('2d');
      return c.notePositions.map(n=>{
        const pixels=ctx.getImageData(n.x-11,n.y-9,22,18).data;
        const colors=new Set();
        for(let i=0;i<pixels.length;i+=4) colors.add(Array.from(pixels.slice(i,i+3)).join());
        return ['8,115,74','188,96,7','181,39,48'].findIndex(color=>colors.has(color));
      });
    }),[-1,0,1,0,2]); // The unselected bass is drawn first and stays unmarked.
    assert.match(await page.textContent('#performance'),/ускорение на 200 мс/);
    assert.match(await page.textContent('#performance'),/замедление на 280 мс/);
    await open('training.html?scale=major&root=C&degree=0#trainer');
    assert.ok(await page.evaluate(()=>[...byId('example').querySelectorAll('canvas')].every(c=>c.notePositions.length)));
  });

  await t.test('Схема, частоты и узкий экран',async()=>{
    await open('sound.html#instrument');
    await page.click('#motion-steps button:last-child');
    assert.match(await page.textContent('#phase'),/отскочил/);
    await page.selectOption('#piano-type',{index:2});
    assert.equal(await page.getAttribute('#type-test a','href'),'training.html#velocity');
    await page.selectOption('#resonator','880');
    assert.match(await page.textContent('#resonance-readout'),/4-я гармоника.*Разница · 0/);
    for(const url of ['master.html','sound.html#instrument','training.html?drill=black&span=4#trainer','hands.html?drill=thirds#drills']) {
      await open(url);
      await page.setViewportSize({width:360,height:720});
      assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),url);
    }
    assert.deepEqual(errors,[]);
  });
});
