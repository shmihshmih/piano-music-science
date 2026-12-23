'use strict';

const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {readFile}=require('node:fs/promises');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const root=pathToFileURL(path.resolve(__dirname,'..')+path.sep);

test('Аккомпанемент · локальный файл в Chrome',async t=>{
  const browser=await chromium.launch({channel:'chrome',headless:true});
  t.after(()=>browser.close());
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.setDefaultTimeout(6000);
  await page.addInitScript(()=>{
    const port={id:'arrange',state:'connected',name:'Test'};
    navigator.requestMIDIAccess=async()=>({inputs:new Map([[port.id,port]])});
    window.midiTap=m=>{
      port.onmidimessage({data:[144,m,98]});
      port.onmidimessage({data:[128,m,0]});
    };
  });
  const open=file=>page.goto(new URL(file,root).href);
  await open('arrange.html');

  await t.test('40 рисунков и 30 занятий во всех тональностях, 10 стилей для каждой мелодии',async()=>{
    assert.equal(await page.locator('#pattern option').count(),40);
    assert.equal(await page.locator('#course-list details').count(),30);
    assert.equal(await page.locator('#presets button').count(),10);
    const bad=await page.evaluate(()=>{
      const issues=[];
      const defaults=arrangeConfig();
      const seen=new Set();
      function check(cfg) {
        const bars=arrangeBars(cfg);
        const error=b=>issues.push([cfg.source,cfg.lesson?.id||cfg.pattern,cfg.key,b.number]);
        for(const bar of bars) {
          for(const notes of [bar.left,bar.right]) {
            let at=0;
            for(const n of notes) {
              if(n.beat!==at)error(bar);
              if(!n.bar)at+=duration[n.value];
              if(n.pitch)for(const h of noteHeads(n)){
                if(!arrangeKeyboard.has(midiNumber(h))||!Number.isInteger(h.octave)||!(h.finger>=1&&h.finger<=5))error(bar);
              }
            }
            if(at!==bar.length||!notes.at(-1).bar)error(bar);
          }
          const hits=pianoAttacks(bar,cfg);
          if(hits.some(n=>!(n.start>=0&&n.end>n.start)))error(bar);
          const pitches=hand=>hits.filter(n=>n.hand===hand).map(n=>n.m);
          if(Math.max(...pitches('left'))>=Math.min(...pitches('right')))error(bar);
        }
        return bars;
      }
      for(const p of patterns)for(let key=0;key<12;key++){
        const bars=check({...defaults,key,pattern:p.id,feel:p.feel});
        if(key===0)seen.add(JSON.stringify(bars.map(b=>b.left)));
      }
      if(seen.size!==patterns.length)issues.push('Повторяющиеся рисунки');
      for(const lesson of arrangementLessons)for(let key=0;key<12;key++)
        check({...defaults,key,lesson,pattern:lesson.pattern});
      for(const source of ['example',...Object.keys(songKeys)]) {
        for(const p of patterns)for(const level of [0,1,2])
          check({...defaults,source,pattern:p.id,level,key:(level*5)%12});
        for(const style of arrangements)for(const right of ['melody','chords','free'])
          check({...defaults,source,right,style:style.id,pattern:style.pattern,harmony:style.harmony,bpm:style.bpm});
      }
      return issues.slice(0,10);
    });
    assert.deepEqual(bad,[]);
  });
  await t.test('Один пульс, три ритма, два подхода к басу и целые формы',async()=>{
    const result=await page.evaluate(()=>{
      const cfg=arrangeConfig();
      const down=arrangeBars({...cfg,pattern:'walk-down'});
      const lessonBars=id=>{
        const lesson=arrangementLessons.find(l=>l.id===id);
        return arrangeBars({...cfg,lesson,pattern:lesson.pattern});
      };
      return {
        late:['straight','swing','shuffle'].map(f=>performanceBeat(.5,f)),
        walk:scoreBars.slice(0,2).map((b,i)=>midiNumber(scoreBars[i+1].left[0])-midiNumber(b.left.at(-2))),
        down:down.map((b,i)=>midiNumber(b.left.at(-2))-midiNumber(down[(i+1)%4].left[0])),
        forms:['twelve','minor','jazzblues','aaba','rhythm'].map(id=>lessonBars(id).length),
        bridge:lessonBars('rhythm').slice(16,24).map(b=>b.chords[0].symbol),
        response:lessonBars('trading').slice(4).every(b=>b.right.every(n=>!n.pitch)),
        drop:lessonBars('drop').map(b=>pianoAttacks(b,cfg).map(n=>n.m).sort((a,b)=>a-b))
      };
    });
    assert.deepEqual(result.late,[.5,.6,2/3]);
    assert.deepEqual(result.walk,[1,1]);
    assert.deepEqual(result.down,[1,1,1,1]);
    assert.deepEqual(result.forms,[12,12,12,32,32]);
    assert.deepEqual(result.bridge,['E7','E7','A7','A7','D7','D7','G7','G7']);
    assert.ok(result.response);
    assert.deepEqual(result.drop.slice(0,2),[[60,64,67,71],[55,60,64,71]]);
  });
  await t.test('Песенник, вальс, одна петля и смена стиля без остановки',async()=>{
    await open('index.html#song-fir-tree');
    await page.waitForURL('**/new-year-songs.html#song-fir-tree');
    await page.click('#song-fir-tree a[href*="arrange.html"]');
    assert.equal(await page.getAttribute('#source-note a','href'),'new-year-songs.html#song-fir-tree');
    assert.equal(await page.inputValue('#source'),'fir-tree');
    assert.equal(await page.inputValue('#key'),'5');
    await page.selectOption('#pattern','waltz');
    assert.equal(await page.locator('#sheet canvas').count(),9);
    assert.equal(await page.evaluate(()=>scoreBars[0].length),1);
    await page.locator('#sheet button').nth(1).click();
    assert.equal(await page.inputValue('#from'),'1');
    assert.equal(await page.inputValue('#to'),'1');
    await page.selectOption('#loops','loop');
    await page.fill('#tempo','200');
    await page.click('#play');
    await page.waitForSelector('#sheet .now');
    await page.click('#presets [data-id="groove"]');
    await page.waitForFunction(()=>byId('position').textContent.includes('Круг 2'));
    assert.equal(await page.inputValue('#pattern'),'funk');
    assert.equal(await page.textContent('#play'),'Остановить');
    await page.click('#play');
    assert.equal(await page.locator('#sheet .now,.key.bass,.key.lit').count(),0);
    await page.click('#all-bars');
    assert.equal(await page.inputValue('#from'),'0');
    assert.equal(await page.inputValue('#to'),'8');
  });
  await t.test('Выбор урока и возврат, узкий экран, собственная мелодия',async()=>{
    await open('arrange.html#lesson-rhythm');
    await page.click('#lesson-rhythm button');
    assert.equal(await page.locator('#sheet canvas').count(),32);
    await page.click('#next');
    assert.match(await page.textContent('#lesson-heading'),/AABA/);
    await page.setViewportSize({width:375,height:820});
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    await page.click('#return');
    await page.selectOption('#source','own');
    await page.locator('#own-bars select').nth(1).selectOption('G4');
    assert.equal(await page.evaluate(()=>midiNumber(scoreBars[0].right[0])),67);
    await page.selectOption('#key','2');
    assert.equal(await page.evaluate(()=>midiNumber(scoreBars[0].right[0])),69);
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth));
    await page.setViewportSize({width:1280,height:840});
  });
  await t.test('MIDI · аккорд целиком, лишняя нота, отчёт после отсчёта',async()=>{
    await open('arrange.html');
    await page.selectOption('#pattern','block');
    await page.locator('#sheet button').first().click();
    await page.fill('#tempo','200');
    await page.click('#midi-connect');
    await page.click('#test-play');
    await page.waitForFunction(()=>playback?.checking && audio.currentTime>=playback.start);
    await page.evaluate(()=>{
      for(const n of playback.targets)midiTap(n.m);
      midiTap(81);
    });
    await page.waitForFunction(()=>!playback);
    assert.match(await page.textContent('#result'),/3 из 3.*Лишних · 1/);
  });
  await t.test('WAV · ровно один такт выбранной руки без щелчков',async()=>{
    await page.selectOption('#hands','left');
    await page.selectOption('#click','back');
    const dl=page.waitForEvent('download');
    await page.click('#save-wav');
    const bytes=await readFile(await (await dl).path());
    assert.equal(bytes.length,44+2*48000*4*60/200);
    assert.equal(bytes.readUInt32LE(24),48000);
    assert.ok(bytes.subarray(44).some(b=>b));
  });
  assert.deepEqual(errors,[]);
});
