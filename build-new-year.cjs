'use strict';

// Run with --russian for the anthem and folk songs. Both books use the scores on the page.
const { chromium } = require('playwright');
const { pathToFileURL } = require('node:url');
const path = require('node:path');
const assert = require('node:assert/strict');

async function build() {
  const collection = process.argv.includes('--russian') ? 'russian' : 'new-year';
  const browser = await chromium.launch({channel:'chrome',headless:true});
  try {
    const page = await browser.newPage();
    await page.goto(pathToFileURL(path.join(__dirname,collection+'-songs.html')).href);
    await page.emulateMedia({media:'print'});
    await page.addStyleTag({content:`
      @page { size:A4; margin:0; }
      body { margin:0; color:#182820; print-color-adjust:exact; }
      .sheet { width:210mm; height:296mm; padding:12mm 14mm 10mm; display:flex;
        flex-direction:column; break-after:page; }
      .sheet:last-child { break-after:auto; }
      .sheet header, .sheet footer { display:flex !important; justify-content:space-between;
        align-items:center; padding:0; font-size:9pt; font-weight:600; color:#285b47; }
      .sheet header { border-bottom:1pt solid #285b47; padding-bottom:2mm; }
      .sheet footer { padding-top:2mm; margin-top:4mm; }
      .sheet h1 { font-size:23pt; margin:5mm 0 1.5mm; letter-spacing:-.02em; }
      .sheet p { margin:0; font-size:10pt; line-height:1.45; }
      .sheet .systems { flex:1; display:flex; flex-direction:column; justify-content:space-evenly; }
      .sheet figure { margin:0; min-width:0; }
      .sheet .pair { display:grid; grid-template-columns:1fr 1fr; gap:4mm; }
      .sheet .edition { margin-top:3mm; }
      .sheet .edition p, .sheet .edition a { font-size:9pt; }
      .sheet .edition a { color:#285b47; text-decoration:underline; }
      .sheet figcaption span { position:absolute; transform:translateX(-22%); }
      .sheet figcaption { position:relative; display:flex; font:600 10pt/1.3 system-ui; margin-bottom:1.5mm; color:#285b47; }
      .sheet figcaption b { font-size:8pt; color:#576359; }
      .sheet .hint { background:#edf2eb; border-left:2pt solid #759480; padding:2mm 3mm; }
      .sheet canvas { width:100%; height:auto; }
    `});
    await page.evaluate(collection => {
      const group = document.getElementById(collection+'-songs');
      const book = 'Клавир · ' + group.querySelector('h1').textContent;
      const songs = [...group.querySelectorAll('article')];
      const sheets = [];
      const editions = songs.map(article => ({article, piano:false}));
      for (const article of songs.filter(a => a.dataset.piano)) editions.push({article, piano:true});
      for (const {article,piano} of editions) {
        const {keySigns, refrain} = article.dataset;
        const plan = songPlan(article);
        const title = article.querySelector('h2').textContent;
        const section = Number(refrain) - 1;
        // Keep the anthem's final two bars together and the birch song's three-bar phrases intact.
        const breaks = new Set(refrain ? [section] : []);
        if (article.id==='song-anthem') breaks.add(plan.bars.length-2);
        const rows = plan.ranges(article.id==='song-birch' ? 3 : 4, breaks);
        const pages = rows.length > 4 ? [
          [rows.filter(row => row.first < section), 'Куплет'],
          [rows.filter(row => row.first >= section), 'Припев']
        ] : [[rows, '']];
        for (const [systems,part] of pages) {
          const sheet = document.createElement('section');
          sheet.className = 'sheet';
          sheet.innerHTML = '<header><span></span><span></span></header>' +
            '<h1></h1><p class="credit"></p><div class="systems"></div><p class="hint"></p>' +
            '<div class="edition"></div><footer><span>Учебное переложение · аппликатура правой руки добавлена для занятий</span><span></span></footer>';
          sheet.querySelector('header span').textContent = book;
          const unit = plan.bars[0].quarters === 1.5 ? 'Четверть с точкой' : 'Четверть';
          sheet.querySelector('header span:last-child').textContent =
            unit + ' = ' + [...new Set(plan.bars.map(b => b.bpm))].join(' → ');
          sheet.querySelector('h1').textContent = title + (part ? ' · ' + part : '');
          sheet.querySelector('.credit').textContent = article.querySelector('.song-credit').textContent;
          sheet.querySelector('.hint').textContent = article.querySelector('.song-hint').textContent;
          const source = article.querySelector('.song-source').cloneNode(true);
          sheet.querySelector('.edition').append(article.querySelector('.song-edition p').cloneNode(true), source);
          for (const link of article.querySelectorAll('.song-melody, .song-lyrics')) {
            sheet.querySelector('.edition').append(' · ', link.cloneNode(true));
          }
          if (piano) {
            sheet.querySelector('header span').textContent = 'Клавир · Приложение · Фортепиано для двух рук';
            sheet.querySelector('.hint').textContent = article.dataset.pianoHint;
            sheet.querySelector('.edition p').textContent = collection==='russian'
              ? 'Партии обеих рук из печатных нот. Сравни верхний голос с мелодией в основной части сборника.'
              : 'Фортепианная партия по нотам «Ёлочки». Вокальную партию можно спеть по верхней строке учебного переложения.';
            sheet.querySelector('footer span').textContent = collection==='russian'
              ? 'Фортепиано · правая и левая руки' : 'Сопровождение для певца · правая и левая руки';
          } else if (plan.piano) {
            sheet.querySelector('.edition p').append(' Фортепианная партия для обеих рук приведена в приложении.');
          }
          const music = sheet.querySelector('.systems');
          for (const {first,end,label,meter} of systems) {
            const bars = plan.bars.slice(first, end);
            const top = plan.system(piano ? plan.piano : plan.tune, first, end);
            const low = plan.system(plan.bass, first, end);
            const short = bars.length === 1;
            const width = short ? 424 : top.length > 30 ? 1000 : 854;
            const height = plan.lowBass ? 210 : 184;
            const figure = document.createElement('figure');
            const caption = document.createElement('figcaption');
            const number = document.createElement('b');
            number.textContent = label.replace('Затакт и ', 'Затакт + ');
            caption.append(number);
            const canvas = document.createElement('canvas');
            canvas.width = width * 3;
            canvas.height = height * 3;
            const context = canvas.getContext('2d');
            context.scale(3,3);
            const atX = drawScore({width,height,dataset:{keySigns, song:'1'},getContext:()=>context,
              hasAttribute:key=>key==='data-key-signs' || (key==='data-continues' && end<plan.bars.length)},
              top, meter, low);
            for (const bar of piano ? [] : bars) {
              bar.names.forEach((name, i) => {
                if (name === '—') return;
                const symbol = document.createElement('span');
                const beat = bar.beat - bars[0].beat + i * bar.length / bar.names.length;
                symbol.style.left = atX(beat) / width * 100 + '%';
                symbol.textContent = name;
                caption.append(symbol);
              });
            }
            figure.append(caption,canvas);
            if (short) {
              if (!music.lastElementChild?.classList.contains('pair')) {
                const pair = document.createElement('div');
                pair.className = 'pair';
                music.append(pair);
              }
              music.lastElementChild.append(figure);
            } else music.append(figure);
          }
          sheets.push(sheet);
        }
      }
      sheets.forEach((s,i)=>s.querySelector('footer span:last-child').textContent=(i+1)+' / '+sheets.length);
      document.title=book+' для двух рук';
      document.body.replaceChildren(...sheets);
    },collection);
    const pages = await page.locator('.sheet').evaluateAll(sheets => sheets.map(el=>el.scrollHeight-el.clientHeight));
    assert.equal(pages.length,collection==='russian' ? 6 : 11);
    assert.ok(pages.every(px=>px<=1),'The score exceeds A4 height');
    const pdf = await page.pdf({preferCSSPageSize:true,printBackground:true});
    assert.equal(pdf.toString('latin1').match(/\/Type\s*\/Page\b/g).length,pages.length);
    require('node:fs').writeFileSync(path.join(__dirname,'assets',collection+'-piano.pdf'),pdf);
  } finally {
    await browser.close();
  }
}
build().catch(error=>{console.error(error);process.exitCode=1;});
