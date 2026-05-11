import {
  checkAdmin,
  login,
  register,
  logout as doLogout,
  getMe,
} from './auth.js';
import { initRouter, registerScreen, showScreen } from './admin/router.js';
import { renderDashboard } from './admin/dashboard.js';
import { renderDetail } from './admin/detail.js';
import { renderServices } from './admin/services.js';
import { renderMetrics } from './admin/metrics.js';
import { initMobileMenu } from './admin/mobile-menu.js';
import { $ } from './utils/dom.js';

function isAdminPath() {
  return (
    window.location.pathname.startsWith('/admin') ||
    window.location.hash.startsWith('#')
  );
}

async function initAdmin() {
  registerScreen('dashboard', () => renderDashboard());
  registerScreen('detail', (id) => renderDetail(id));
  registerScreen('services', () => renderServices());
  registerScreen('metrics', () => renderMetrics());
  registerScreen('login', () => renderLogin());

  const hasToken = !!localStorage.getItem('leadops_token');
  let me = null;
  if (hasToken) {
    try {
      me = await getMe();
    } catch {
      localStorage.removeItem('leadops_token');
    }
  }

  if (me) {
    showAdminUI(me);
  } else {
    renderLogin();
  }

  initMobileMenu();
}

function showAdminUI(me) {
  document.body.classList.remove('login-mode');
  $('#public-entry').style.display = 'none';
  const adminEl = $('#admin-entry');
  adminEl.style.display = 'flex';

  $('#admin-name').textContent = me.name;
  $('#btn-logout').addEventListener('click', () => {
    doLogout();
    $('#admin-entry').style.display = 'none';
    $('#public-entry').style.display = '';
    renderLogin();
  });

  document.querySelectorAll('[data-nav]').forEach((b) => {
    b.addEventListener('click', () => {
      showScreen(b.dataset.nav);
    });
  });

  initRouter();
}

export async function renderLogin() {
  document.body.classList.add('login-mode');
  $('#admin-entry').style.display = 'flex';
  $('#public-entry').style.display = 'none';

  const el = $('#screen-login');
  if (!el) return;

  document
    .querySelectorAll('.screen.active')
    .forEach((s) => s.classList.remove('active'));
  el.classList.add('active');

  const hasAdmin = await checkAdmin();

  el.innerHTML = `
    <div style="max-width:400px;margin:0 auto;padding-top:60px">
      <h2 style="font-family:var(--font-display);font-size:28px;margin-bottom:24px">${hasAdmin ? 'Вход' : 'Регистрация администратора'}</h2>
      <form id="auth-form" class="form-grid" style="grid-template-columns:1fr">
        ${!hasAdmin ? '<div class="field"><label>Имя</label><input name="name" required /></div>' : ''}
        <div class="field"><label>Email</label><input name="email" type="email" required autocomplete="email" /></div>
        <div class="field"><label>Пароль</label><input name="password" type="password" required minlength="8" autocomplete="${hasAdmin ? 'current-password' : 'new-password'}" /></div>
        <button type="submit" class="btn btn-primary" style="width:100%">${hasAdmin ? 'Войти' : 'Создать администратора'}</button>
      </form>
      <p class="error" style="color:var(--bad);margin-top:12px;display:none" id="auth-error"></p>
    </div>
  `;

  $('#auth-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const errorEl = $('#auth-error');
    errorEl.style.display = 'none';
    try {
      if (hasAdmin) {
        await login(fd.get('email'), fd.get('password'));
      } else {
        await register(fd.get('name'), fd.get('email'), fd.get('password'));
      }
      const me = await getMe();
      showAdminUI(me);
      showScreen('dashboard');
    } catch (err) {
      errorEl.textContent = err.message;
      errorEl.style.display = 'block';
    }
  });
}

if (isAdminPath()) {
  initAdmin();
}
