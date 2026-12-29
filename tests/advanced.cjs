'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {advancedSections,advancedLessons,textures}=require('../advanced-data.js');

test('Продолжение курса · уроки и лаборатории',async t=>{
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:375,height:820}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.setDefaultTimeout(3000);
  const url=pathToFileURL(path.resolve(__dirname,'../advanced.html')).href;
  await page.goto(url+'#lesson-33');
  assert.ok((await page.locator('#heading').boundingBox()).y>=0);
  assert.match(await page.innerText('#panel h3'),/^33\./);
  const go=async id=>{
    await page.evaluate(id=>location.hash=id,id);
    await page.waitForFunction(id=>document.querySelector('#sections [aria-current]').id===id,id);
  };
  const play=async()=>{
    await page.evaluate(()=>{
      if(!byId('transport').hidden)byId('hear').click();
    });
    await page.waitForTimeout(35);
    assert.equal(await page.isVisible('#sound-error'),false,page.url());
    assert.ok(await page.evaluate(()=>document.body.scrollWidth<=innerWidth),page.url());
    await page.evaluate(()=>stopExample());
  };
  const change=async(index,option)=>page.locator('#panel select').nth(index).selectOption({index:option});
  assert.equal(advancedLessons.length,24);
  for(let i=0;i<24;i++) {
    await change(0,i);
    await page.waitForFunction(i=>document.querySelector('#panel h3').textContent.startsWith((25+i)+'.'),i);
    await play();
  }
  await go('lessons');
  await page.waitForFunction(()=>document.querySelector('#panel select').selectedIndex===0);
  for(const n of [60,62,64,65,64])await page.click('#manual [data-midi="'+n+'"]');
  assert.match(await page.innerText('#result'),/Верно/);
  for(const id of Object.keys(advancedSections).slice(1)) {
    await go(id);
    const count=await page.locator('#panel select').first().locator('option').count();
    if(id==='texture')assert.equal(count,textures.length);
    if(id==='glossary'){
      await page.fill('#panel input','staccato');
      assert.equal(await page.locator('.term').count(),1);
      await page.locator('.term button').first().click();
      continue;
    }
    for(let i=0;i<count;i++) {
      await change(0,i);
      if(id==='texture')await page.waitForFunction(i=>byId('example').textContent.includes(textures[i][0]),i);
      await play();
    }
    if(id==='harmony'){
      await change(0,0);
      await page.locator('.wheel button').nth(7).click();
      assert.match(await page.locator('#example canvas').first().getAttribute('aria-label'),/Db3\+F3\+Ab3/);
      await change(0,1);
      for(let i=0;i<12;i++)await page.locator('.wheel button').nth(i).click();
      await page.locator('#panel select').nth(1).selectOption({label:'13'});
      await change(2,6);
      await play();
    }
    if(id==='texture'){
      await page.locator('#example button').click();
      assert.equal(await page.locator('.hand-diagram .down').count(),2);
    }
    if(id==='drills'){
      for(let i=0;i<5;i++){
        await page.locator('#task button').first().click();
        await page.locator('#task button').first().click();
      }
      assert.match(await page.innerText('#task'),/из 5/);
    }
  }
  assert.deepEqual(errors,[]);
});
