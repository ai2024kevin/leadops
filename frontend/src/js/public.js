import { $, $$ } from './utils/dom.js';
import { api } from './api.js';
import { sessionId } from './tracker.js';

const form = $('#lead-form');
const successMsg = $('#success-msg');
const servicesGrid = $('#services-grid');
const serviceSelect = $('#service_id');

function restoreForm() {
  try {
    const saved = sessionStorage.getItem('leadops_form');
    if (saved) {
      const d = JSON.parse(saved);
      for (const [k, v] of Object.entries(d)) {
        const el = form.elements[k];
        if (el) el.value = v;
      }
    }
  } catch {}
}

function saveForm() {
  const d = {};
  for (const el of form.elements) {
    if (el.name) d[el.name] = el.value;
  }
  sessionStorage.setItem('leadops_form', JSON.stringify(d));
}

form.addEventListener('input', saveForm);

async function loadServices() {
  try {
    const { services } = await api('/admin-settings/');
    servicesGrid.innerHTML = '';
    if (services.length === 0) {
      servicesGrid.innerHTML =
        '<p style="grid-column:1/-1;text-align:center;color:var(--muted)">Услуги скоро появятся</p>';
    }
    for (const s of services) {
      const card = document.createElement('div');
      card.className = 'service-card card';
      card.innerHTML = `<h3>${s.name}</h3><p>${s.description || ''}</p><span class="budget">${s.budget_label || ''}</span>`;
      servicesGrid.appendChild(card);
    }
    serviceSelect.innerHTML = '<option value="">Без услуги</option>';
    for (const s of services) {
      serviceSelect.innerHTML += `<option value="${s.id}">${s.name}</option>`;
    }
  } catch {
    servicesGrid.innerHTML =
      '<p style="grid-column:1/-1;text-align:center;color:var(--bad)">Не удалось загрузить услуги</p>';
  }
}

let submitting = false;

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (submitting) return;
  const data = Object.fromEntries(new FormData(form));
  data.service_id = data.service_id ? parseInt(data.service_id) : null;
  data.session_id = sessionId;
  if (!data.phone && !data.email) {
    alert('Укажите телефон или email');
    return;
  }
  submitting = true;
  const btn = form.querySelector('button');
  btn.disabled = true;
  btn.textContent = 'Отправка...';
  try {
    await api('/applications/', { method: 'POST', body: JSON.stringify(data) });
    form.style.display = 'none';
    successMsg.classList.add('active');
    sessionStorage.removeItem('leadops_form');
  } catch (err) {
    alert(err.message || 'Ошибка отправки');
  } finally {
    submitting = false;
    btn.disabled = false;
    btn.textContent = 'Отправить заявку';
  }
});

restoreForm();
loadServices();
