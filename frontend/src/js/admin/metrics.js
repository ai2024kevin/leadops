import { api } from '../api.js';
import { $ } from '../utils/dom.js';

export async function renderMetrics() {
  const el = $('#screen-metrics');
  el.innerHTML = '<p style="color:var(--muted)">Загрузка...</p>';

  const [stats, { points }] = await Promise.all([
    api('/behavior-metrics/stats'),
    api('/behavior-metrics/heatmap'),
  ]);

  el.innerHTML = `
    <div class="dash-grid" style="margin-bottom:24px">
      <div class="panel span-3"><div style="font-size:13px;color:var(--muted)">Ср. время сегодня</div><div style="font-size:28px;font-weight:600">${Math.round(stats.avg_time_today_s)}с</div></div>
      <div class="panel span-3"><div style="font-size:13px;color:var(--muted)">Ср. время за неделю</div><div style="font-size:28px;font-weight:600">${Math.round(stats.avg_time_week_s)}с</div></div>
      <div class="panel span-3"><div style="font-size:13px;color:var(--muted)">Всего сессий</div><div style="font-size:28px;font-weight:600">${stats.total_sessions}</div></div>
      <div class="panel span-3"><div style="font-size:13px;color:var(--muted)">Конверсия</div><div style="font-size:28px;font-weight:600">${stats.conversion_rate}%</div></div>
    </div>

    <div class="panel" style="margin-bottom:24px">
      <h4 style="margin-bottom:12px">Глубина скролла (средняя)</h4>
      <div class="bar" style="height:16px"><i style="--w:${stats.depth_pct}%"></i></div>
      <div style="font-size:13px;color:var(--muted);margin-top:6px">${stats.depth_pct}%</div>
    </div>

    <div class="panel">
      <h4 style="margin-bottom:12px">Тепловая карта (24ч)</h4>
      <div class="heatmap" id="heatmap-container"></div>
    </div>
  `;

  const hm = $('#heatmap-container');

  // Схематичный макет публичной страницы
  const schema = document.createElement('div');
  schema.className = 'heatmap-schema';
  schema.innerHTML = `
    <div class="hm-nav">Навигация</div>
    <div class="hm-hero">Заголовок</div>
    <div class="hm-card">Услуга 1</div>
    <div class="hm-card">Услуга 2</div>
    <div class="hm-card">Услуга 3</div>
    <div class="hm-form">Форма заявки</div>
    <div class="hm-footer"></div>
  `;
  hm.appendChild(schema);

  for (const p of points) {
    const dot = document.createElement('div');
    dot.className = 'hotspot';
    dot.style.cssText = `--x:${p.x};--y:${p.y};--s:${Math.min(36, 12 + p.weight * 4)}px`;
    hm.appendChild(dot);
  }
}
