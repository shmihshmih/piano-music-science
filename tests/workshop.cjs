'use strict';
const {test}=require('node:test');
const assert=require('node:assert/strict');
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const {workshopLessons,workshopSections,authorStudies}=require('../workshop-data.js');

test('Уроки 49–96, композиторы и инструменты',async t=>{
  assert.equal(workshopLessons.length,48);
  assert.equal(authorStudies.length,10);
  const browser=await chromium.launch({channel:'chrome'});
  t.after(()=>browser.close());
  const page=await browser.newPage({viewport:{width:375,height:820}});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.stack));
  page.setDefaultTimeout(4000);
  const url=pathToFileURL(path.resolve(__dirname,'../advanced.html')).href;
  await page.goto(url+'#lesson-49');
  async function visit(id,title){
    await page.evaluate(id=>location.hash=id,id);
    await page.waitForFunction(title=>byId('panel').innerText.includes(title)||byId('heading').textContent===title,title);
    await page.evaluate(()=>{if(!byId('transport').hidden)byId('hear').click();});
    await page.waitForTimeout(38);
    assert.deepEqual(errors,[],id);
    assert.ok(await page.evaluate(()=>byId('sound-error').hidden&&document.body.scrollWidth<=innerWidth),id);
    await page.evaluate(()=>stopExample());
  }
  for(const [i,[name,,notes,,answer]] of workshopLessons.entries()){
    await visit('lesson-'+(49+i),name);
    if(i>=30&&i<=34){
      assert.equal(await page.isVisible('#example'),false);
      await page.getByText('Слушать начало',{exact:true}).click();
      await page.getByText('Открыть и послушать целиком',{exact:true}).click();
      assert.equal(await page.isVisible('#example'),true);
    }
    await page.evaluate(notes=>{
      for(const token of notes.split(/[ +]/)){
        const n=midiNumber(readScorePitch(token));
        document.querySelector('#manual [data-midi="'+n+'"]').click();
      }
    },notes);
    assert.match(await page.innerText('#result'),/Верно/);
    await page.getByRole('button',{name:answer,exact:true}).click();
    assert.match(await page.innerText('#task'),/Верно/);
  }
  await page.locator('textarea').first().fill('Моя пьеса');
  await page.reload();
  assert.equal(await page.locator('textarea').first().inputValue(),'Моя пьеса');
  for(const [i,[name,title]] of authorStudies.entries())await visit('author-'+i,name+' · '+title);
  for(const [id,title] of Object.entries(workshopSections)){
    await visit(id,title);
    if(['authors','workshop'].includes(id))continue;
    if(id==='knowledge'){
      const covered=await page.evaluate(()=>{
        const ids=new Set();
        const unit=byId('panel').querySelector('select');
        for(const option of unit.options){
          unit.value=option.value;unit.onchange();
          for(const link of byId('example').querySelectorAll('a[href*="#lesson-"]'))ids.add(link.hash);
        }
        return ids.size;
      });
      assert.equal(covered,96);
    }
    if(id==='routes'){
      await page.evaluate(()=>{
        const [from,to,path]=byId('panel').querySelectorAll('select');
        for(let i=0;i<24;i++)for(let j=0;j<3;j++){
          from.value=(i+1)%24;to.value=i;path.value=j;path.onchange();
          const label=byId('example').querySelector('canvas').getAttribute('aria-label');
          if(!label||/NaN|undefined/.test(label))throw Error(label);
        }
      });
    }
    for(const select of await page.locator('#panel select').all()) {
      await select.selectOption({index:await select.locator('option').count()-1});
    }
    await page.evaluate(()=>{if(!byId('transport').hidden)byId('hear').click();});
    if(id==='settings')await page.locator('#panel button').last().click();
    if(id==='contour')await page.locator('.contour').click();
    if(id==='structure')await page.locator('#panel button').first().click();
    if(id==='lattice')await page.locator('#manual [data-midi="60"]').click();
    await page.waitForTimeout(90);
    assert.deepEqual(errors,[],id);
    assert.ok(await page.evaluate(()=>byId('sound-error').hidden&&document.body.scrollWidth<=innerWidth),id);
  }
});

