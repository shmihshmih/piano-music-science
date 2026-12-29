'use strict';

// Apply the saved palette before the browser paints the page.
(() => {
  const key = 'klavir-theme';
  const system = matchMedia('(prefers-color-scheme: dark)');
  const root = document.documentElement;
  const toggle = document.createElement('button');
  toggle.type = 'button';
  toggle.className = 'theme-toggle';

  function apply(preference) {
    const dark = preference === 'dark' || (preference !== 'light' && system.matches);
    root.dataset.theme = dark ? 'dark' : 'light';
    toggle.textContent = dark ? 'Светлая' : 'Тёмная';
    toggle.title = dark ? 'Включить светлую тему' : 'Включить тёмную тему';
    toggle.setAttribute('aria-label', toggle.title);
  }

  let saved;
  try { saved = localStorage.getItem(key); } catch { /* Storage may be disabled. */ }
  apply(saved);
  toggle.addEventListener('click', () => {
    saved = root.dataset.theme === 'dark' ? 'light' : 'dark';
    apply(saved);
    try { localStorage.setItem(key, saved); } catch { /* Keep the choice on this page. */ }
  });
  system.addEventListener('change', () => apply(saved));
  window.addEventListener('storage', event => {
    if (event.key === key || event.key === null) {
      saved = event.newValue;
      apply(saved);
    }
  });
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelector('.masthead > div').append(toggle);
  });
})();
