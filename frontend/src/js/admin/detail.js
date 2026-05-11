import { api } from '../api.js';
import { $ } from '../utils/dom.js';
import { formatDateTime } from '../utils/format.js';

const tempLabels = { hot: 'Горячая', warm: 'Средняя', cold: 'Холодная' };

export async function renderDetail(appId) {
  const el = $('#screen-detail');
  el.innerHTML = '<p style="color:var(--muted)">Загрузка...</p>';

  const app = await api(`/applications/${appId}`);
  const bd = app.score_breakdown || {};

  el.innerHTML = '';
  el.innerHTML = `
    <div class="score-box">
      <div class="score-num">${app.lead_score}</div>
      <div>
        <span class="pill pill-${app.lead_temperature}">${tempLabels[app.lead_temperature]}</span>
        <div style="margin-top:4px;font-size:14px">${app.priority_label}</div>
      </div>
    </div>

    <div class="panel" style="margin-bottom:20px">
      <h4 style="margin-bottom:12px">Данные заявки</h4>
      <dl class="kv">
        <dt>Имя</dt><dd>${app.name}</dd>
        <dt>Телефон</dt><dd>${app.phone || '—'}</dd>
        <dt>Email</dt><dd>${app.email || '—'}</dd>
        <dt>Компания</dt><dd>${app.company || '—'}</dd>
        <dt>Размер</dt><dd>${app.company_size || '—'}</dd>
        <dt>Роль</dt><dd>${app.role || '—'}</dd>
        <dt>Бюджет</dt><dd>${app.budget || '—'}</dd>
        <dt>Срок</dt><dd>${app.deadline || '—'}</dd>
        <dt>Источник</dt><dd>${app.source || '—'}</dd>
        <dt>Задача</dt><dd>${app.task || '—'}</dd>
        <dt>Создана</dt><dd>${formatDateTime(app.created_at)}</dd>
      </dl>
    </div>

    <div class="panel" style="margin-bottom:20px">
      <h4 style="margin-bottom:12px">Детали скоринга</h4>
      <div style="display:flex;flex-direction:column;gap:10px">
        <div><span style="font-size:13px;color:var(--muted)">Бюджет</span><div class="bar"><i style="--w:${((bd.budget || 0) / 30) * 100}%"></i></div><span style="font-size:13px">${bd.budget || 0}/30</span></div>
        <div><span style="font-size:13px;color:var(--muted)">Роль</span><div class="bar"><i style="--w:${((bd.role || 0) / 25) * 100}%"></i></div><span style="font-size:13px">${bd.role || 0}/25</span></div>
        <div><span style="font-size:13px;color:var(--muted)">Размер компании</span><div class="bar"><i style="--w:${((bd.company_size || 0) / 20) * 100}%"></i></div><span style="font-size:13px">${bd.company_size || 0}/20</span></div>
        <div><span style="font-size:13px;color:var(--muted)">Срок</span><div class="bar"><i style="--w:${((bd.deadline || 0) / 15) * 100}%"></i></div><span style="font-size:13px">${bd.deadline || 0}/15</span></div>
        <div><span style="font-size:13px;color:var(--muted)">Задача</span><div class="bar"><i style="--w:${((bd.task || 0) / 10) * 100}%"></i></div><span style="font-size:13px">${bd.task || 0}/10</span></div>
      </div>
    </div>

    <div class="panel">
      <h4 style="margin-bottom:8px">Рекомендация</h4>
      <p style="color:var(--muted)">Отдел: <strong>${app.recommended_department}</strong></p>
      <p style="color:var(--muted)">Персональный менеджер: <strong>${app.requires_personal_manager ? 'Да' : 'Нет'}</strong></p>
    </div>

    <div style="margin-top:20px;display:flex;gap:12px;flex-wrap:wrap">
      <button class="btn" id="btn-back">← Назад к дашборду</button>
      <button class="btn" id="btn-archive" style="background:var(--paper);color:var(--fg)">Архивировать</button>
      <button class="btn" id="btn-delete" style="background:color-mix(in oklch, var(--bad), transparent 92%);color:var(--bad)">Удалить</button>
    </div>
    <p class="error" id="detail-error" style="color:var(--bad);margin-top:8px;display:none"></p>
  `;

  $('#btn-back').addEventListener('click', () => {
    window.location.hash = '#dashboard';
  });

  $('#btn-archive').addEventListener('click', async () => {
    if (!confirm('Архивировать заявку? Она будет скрыта из общего списка.')) return;
    const btn = $('#btn-archive');
    btn.disabled = true;
    btn.textContent = 'Архивация...';
    try {
      await api(`/applications/${appId}/archive`, { method: 'PATCH' });
      window.location.hash = '#dashboard';
    } catch (err) {
      const errorEl = $('#detail-error');
      errorEl.textContent = err.message;
      errorEl.style.display = 'block';
      btn.disabled = false;
      btn.textContent = 'Архивировать';
    }
  });

  $('#btn-delete').addEventListener('click', async () => {
    if (!confirm('Удалить заявку безвозвратно? Это действие нельзя отменить.')) return;
    const btn = $('#btn-delete');
    btn.disabled = true;
    btn.textContent = 'Удаление...';
    try {
      await api(`/applications/${appId}`, { method: 'DELETE' });
      window.location.hash = '#dashboard';
    } catch (err) {
      const errorEl = $('#detail-error');
      errorEl.textContent = err.message;
      errorEl.style.display = 'block';
      btn.disabled = false;
      btn.textContent = 'Удалить';
    }
  });
}
