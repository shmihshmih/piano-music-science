'use strict';
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
const assert=require('node:assert/strict');

async function buildWorkbook() {
  const browser=await chromium.launch({channel:'chrome',headless:true});
  try {
    const page=await browser.newPage();
    await page.goto(pathToFileURL(path.join(__dirname,'path.html')).href);
    await page.evaluate(()=>{
      window.print=()=>{};
      document.getElementById('all-sheets').click();
    });
    const data=await page.pdf({format:'A4',margin:{top:'14mm',bottom:'14mm',left:'16mm',right:'16mm'}});
    assert.equal(data.toString('latin1').match(/\/Type \/Page\b/g)?.length,8);
    await require('node:fs/promises').writeFile(path.join(__dirname,'assets','klavir-workbook.pdf'),data);
  } finally {await browser.close();}
}
buildWorkbook().catch(e=>{console.error(e);process.exitCode=1;});
