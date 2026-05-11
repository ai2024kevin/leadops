import { api } from '../api.js';
import { $, createElement } from '../utils/dom.js';

let editingId = null;
let servicesCache = [];

function ensureModal() {
  if ($('#svc-modal')) return;
  const modal = document.createElement('div');
  modal.id = 'svc-modal';
  modal.className = 'modal-overlay';
  modal.innerHTML = `
    <div class="modal">
      <h3 id="svc-modal-title">Новая услуга</h3>
      <form id="svc-form" class="form-grid">
        <div class="field" style="grid-column:1/-1"><label>Название</label><input name="name" required /></div>
        <div class="field" style="grid-column:1/-1"><label>Описание</label><textarea name="description" rows="3"></textarea></div>
        <div class="field"><label>Статус</label><select name="status"><option value="draft">Черновик</option><option value="active">Активна</option><option value="archived">Архив</option></select></div>
        <div class="field"><label>Порядок</label><input name="sort_order" type="number" value="0" /></div>
        <div class="field" style="grid-column:1/-1"><label>Бюджет (лейбл)</label><input name="budget_label" placeholder="от 700 тыс ₽" /></div>
        <div style="grid-column:1/-1;display:flex;gap:12px;justify-content:flex-end;margin-top:8px">
          <button type="button" class="btn" id="btn-svc-cancel">Отмена</button>
          <button type="submit" class="btn btn-primary">Сохранить</button>
        </div>
      </form>
    </div>
  `;
  document.body.appendChild(modal);
  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });
  $('#btn-svc-cancel').addEventListener('click', closeModal);
  $('#svc-form').addEventListener('submit', saveService);
}

export async function renderServices() {
  ensureModal();
  await refreshList();
}

async function refreshList() {
  const el = $('#screen-services');
  el.innerHTML = '<p style="color:var(--muted)">Загрузка...</p>';

  const { services } = await api('/admin-settings/all');
  servicesCache = services;

  el.innerHTML = `
    <button class="btn btn-primary" id="btn-new-service" style="margin-bottom:16px">+ Новая услуга</button>
    <div id="services-list"></div>
  `;

  renderList(services);

  $('#btn-new-service').addEventListener('click', () => openModal(null));
}

function renderList(services) {
  const list = $('#services-list');
  if (!services.length) {
    list.innerHTML = '<p style="color:var(--muted)">Нет услуг</p>';
    return;
  }
  list.innerHTML = services
    .map(
      (s) => `
    <div class="service-row">
      <div class="info">
        <h4>${s.name} <span class="pill pill-${s.status === 'active' ? 'good' : s.status === 'draft' ? 'warn' : 'cold'}">${s.status}</span></h4>
        <p>${s.budget_label || s.description || ''}</p>
      </div>
      <div class="actions">
        <button class="btn btn-edit" data-id="${s.id}">Ред.</button>
        <button class="btn btn-delete" data-id="${s.id}">Удалить</button>
      </div>
    </div>
  `
    )
    .join('');

  list.querySelectorAll('.btn-edit').forEach((b) => {
    b.addEventListener('click', () => {
      const svc = services.find((s) => s.id === parseInt(b.dataset.id));
      if (svc) openModal(svc);
    });
  });

  list.querySelectorAll('.btn-delete').forEach((b) => {
    b.addEventListener('click', async () => {
      if (!confirm('Удалить услугу?')) return;
      await api(`/admin-settings/${b.dataset.id}`, { method: 'DELETE' });
      await refreshList();
    });
  });
}

function openModal(svc) {
  editingId = svc ? svc.id : null;
  const modal = $('#svc-modal');
  $('#svc-modal-title').textContent = svc
    ? 'Редактирование услуги'
    : 'Новая услуга';
  const form = $('#svc-form');
  form.name.value = svc ? svc.name : '';
  form.description.value = svc ? svc.description : '';
  form.status.value = svc ? svc.status : 'draft';
  form.sort_order.value = svc ? svc.sort_order : 0;
  form.budget_label.value = svc ? svc.budget_label : '';
  modal.classList.add('open');
}

function closeModal() {
  $('#svc-modal').classList.remove('open');
  editingId = null;
}

async function saveService(e) {
  e.preventDefault();
  const data = Object.fromEntries(new FormData($('#svc-form')));
  data.sort_order = parseInt(data.sort_order);
  if (editingId) {
    await api(`/admin-settings/${editingId}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  } else {
    await api('/admin-settings/', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }
  closeModal();
  await refreshList();
}
