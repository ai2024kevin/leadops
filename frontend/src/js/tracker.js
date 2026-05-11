export const sessionId = crypto.randomUUID();
let timeOnPage = 0;
let clicksData = [];
let cursorData = [];
let lastCursorSave = 0;

const timeTimer = setInterval(() => {
  timeOnPage++;
}, 1000);

document.addEventListener('click', (e) => {
  const btn = e.target.closest('button, a, .btn');
  if (!btn) return;
  clicksData.push({
    label: (btn.textContent || '').trim().slice(0, 60),
    t: timeOnPage,
  });
});

document.addEventListener('mousemove', (e) => {
  const now = Date.now();
  if (now - lastCursorSave < 10000) return;
  lastCursorSave = now;
  cursorData.push({
    x: e.clientX / window.innerWidth,
    y: e.clientY / window.innerHeight,
    t: timeOnPage,
  });
});

function getDepth() {
  const h = document.documentElement.scrollHeight - window.innerHeight;
  return h > 0
    ? Math.round(
        ((window.scrollY + window.innerHeight) /
          document.documentElement.scrollHeight) *
          100
      )
    : 100;
}

function collectPayload() {
  return {
    application_id: null,
    session_id: sessionId,
    time_on_page_s: timeOnPage,
    buttons_clicked: JSON.stringify(clicksData),
    cursor_positions: JSON.stringify(cursorData),
    page_depth_pct: getDepth(),
  };
}

async function sendMetrics() {
  try {
    await fetch('/api/behavior-metrics/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(collectPayload()),
      keepalive: true,
    });
  } catch {}
}

window.addEventListener('beforeunload', () => {
  sendMetrics();
  clearInterval(timeTimer);
});

setInterval(sendMetrics, 60000);
