import { $ } from '../utils/dom.js';

const screens = new Map();
let currentScreen = null;
let onScreenChange = null;

export function registerScreen(id, renderFn) {
  screens.set(id, renderFn);
}

export function setScreenChangeHandler(fn) {
  onScreenChange = fn;
}

export function showScreen(id, data = null) {
  if (currentScreen === id) return;
  const el = $(`#screen-${id}`);
  if (!el) return;
  document
    .querySelectorAll('.screen.active')
    .forEach((s) => s.classList.remove('active'));
  el.classList.add('active');
  currentScreen = id;
  window.location.hash = `#${id}`;
  $('.crumb', document) && ($('.crumb').textContent = idLabels[id] || id);

  document.querySelectorAll('[data-nav]').forEach((b) => {
    b.classList.toggle('active', b.dataset.nav === id);
  });

  const renderFn = screens.get(id);
  if (renderFn) renderFn(data);
  if (onScreenChange) onScreenChange(id);
}

export function getCurrentScreen() {
  return currentScreen;
}

const idLabels = {
  dashboard: 'Дашборд',
  detail: 'Карточка заявки',
  services: 'Управление услугами',
  metrics: 'Метрики',
  login: 'Вход',
};

export function initRouter() {
  const hash = window.location.hash.replace('#', '');
  const screen = hash && screens.has(hash) ? hash : 'dashboard';
  showScreen(screen);
  window.addEventListener('hashchange', () => {
    const h = window.location.hash.replace('#', '');
    if (h) showScreen(h);
  });
}
