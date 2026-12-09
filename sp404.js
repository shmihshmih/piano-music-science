'use strict';

function searchKey(value) {
  return value.toLowerCase().replaceAll('ё', 'е')
    .replace(/[^a-zа-я0-9]+|(?<=[a-zа-я])(?=[0-9])|(?<=[0-9])(?=[a-zа-я])/g, ' ')
    .trim();
}

for (const section of document.querySelectorAll('[data-lookup]')) {
  const search = section.querySelector('[data-search]');
  const category = section.querySelector('[data-category-select]');
  const count = section.querySelector('[data-count]');
  const empty = section.querySelector('[data-empty]');
  const groups = [...section.querySelectorAll('.reference-group')].map(group => {
    const title = group.querySelector('h3').textContent;
    category.add(new Option(title, group.id));
    const entries = [...group.querySelectorAll('[data-entry]')].map(entry => ({
      entry,
      key: ` ${searchKey(`${entry.textContent} ${entry.dataset.aliases ?? ''}`)} `
    }));
    return { group, entries };
  });

  function filter() {
    const terms = searchKey(search.value).split(' ').filter(Boolean)
      .map(term => /^\d+$/.test(term) ? ` ${term} ` : term);
    let matches = 0;
    for (const { group, entries } of groups) {
      const inCategory = !category.value || category.value === group.id;
      let any = false;
      for (const { entry, key } of entries) {
        const match = inCategory && terms.every(term => key.includes(term));
        entry.hidden = !match;
        if (match) {
          matches++;
          any = true;
        }
      }
      group.hidden = !any;
    }
    count.textContent = `Найдено ${matches}`;
    empty.hidden = matches > 0;
  }

  search.addEventListener('input', filter);
  category.addEventListener('change', filter);
  section.querySelector('[data-controls]').hidden = false;
  filter();
}
