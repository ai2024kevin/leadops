import { api } from '../api.js';
import { $, createElement } from '../utils/dom.js';
import { formatDate } from '../utils/format.js';
import { showScreen } from './router.js';

const tempLabels = { hot: 'Горячая', warm: 'Средняя', cold: 'Холодная' };

export async function renderDashboard() {
  const el = $('#screen-dashboard');
  el.innerHTML = '<p style="color:var(--muted)">Загрузка...</p>';

  const [{ items, total }, { services }] = await Promise.all([
    api('/applications/?limit=50&sort_by=created_at&order=desc'),
    api('/admin-settings/all'),
  ]);
  const serviceNames = Object.fromEntries(
    services.map((s) => [s.id, s.name])
  );

  const hotCount = items.filter((i) => i.lead_temperature === 'hot').length;
  const warmCount = items.filter((i) => i.lead_temperature === 'warm').length;
  const coldCount = items.filter((i) => i.lead_temperature === 'cold').length;
  const avgScore = items.length
    ? Math.round(items.reduce((s, i) => s + i.lead_score, 0) / items.length)
    : 0;

  el.innerHTML = '';
  el.innerHTML = `
    <div class="dash-grid" style="margin-bottom:24px">
      <div class="panel span-3"><div style="font-size:13px;color:var(--muted);text-transform:uppercase">Всего заявок</div><div style="font-size:32px;font-weight:600">${total}</div></div>
      <div class="panel span-3"><div style="font-size:13px;color:var(--muted);text-transform:uppercase">Горячих</div><div style="font-size:32px;font-weight:600"><span class="pill pill-hot" style="font-size:14px">${hotCount}</span></div></div>
      <div class="panel span-3"><div style="font-size:13px;color:var(--muted);text-transform:uppercase">Тёплых</div><div style="font-size:32px;font-weight:600"><span class="pill pill-warm" style="font-size:14px">${warmCount}</span></div></div>
      <div class="panel span-3"><div style="font-size:13px;color:var(--muted);text-transform:uppercase">Средний балл</div><div style="font-size:32px;font-weight:600">${avgScore}</div></div>
    </div>
    <div class="toolbar">
      <input type="text" id="dash-search" placeholder="Поиск по заявкам..." />
      <select id="dash-filter">
        <option value="">Все</option>
        <option value="hot">Горячие</option>
        <option value="warm">Тёплые</option>
        <option value="cold">Холодные</option>
      </select>
    </div>
    <div class="table-wrap" id="dash-table"></div>
  `;

  renderTable(items);

  const search = $('#dash-search');
  const filter = $('#dash-filter');
  let timeout;
  search.addEventListener('input', () => {
    clearTimeout(timeout);
    timeout = setTimeout(refresh, 300);
  });
  filter.addEventListener('change', refresh);

  async function refresh() {
    const q = search.value;
    const t = filter.value || undefined;
    const { items } = await api(
      `/applications/?limit=50&search=${encodeURIComponent(q)}${t ? '&temperature=' + t : ''}&sort_by=created_at&order=desc`
    );
    renderTable(items);
  }

  function renderTable(items) {
    const wrap = $('#dash-table');
    if (!items.length) {
      wrap.innerHTML =
        '<p style="color:var(--muted);padding:20px">Нет заявок</p>';
      return;
    }
    let html = `<table><thead><tr>
      <th>Имя</th><th>Компания</th><th>Температура</th><th>Балл</th><th>Услуга</th><th>Дата</th>
    </tr></thead><tbody>`;
    for (const a of items) {
      html += `<tr data-id="${a.id}">
        <td><strong>${a.name}</strong></td>
        <td>${a.company || '—'}</td>
        <td><span class="pill pill-${a.lead_temperature}">${tempLabels[a.lead_temperature]}</span></td>
        <td><strong>${a.lead_score}</strong></td>
        <td>${serviceNames[a.service_id] || '—'}</td>
        <td>${formatDate(a.created_at)}</td>
      </tr>`;
    }
    html += '</tbody></table>';
    wrap.innerHTML = html;
    wrap.querySelectorAll('tbody tr').forEach((row) => {
      row.addEventListener('click', () => showScreen('detail', row.dataset.id));
    });
  }
}
