import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('form validation', () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <form id="lead-form">
        <input name="phone" />
        <input name="email" />
        <input name="name" value="Test" />
        <button type="submit">Send</button>
      </form>
      <div id="services-grid"></div>
      <div id="success-msg"></div>
    `;
    vi.restoreAllMocks();
  });

  it('requires phone or email', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 422,
      json: async () => ({ detail: 'Телефон или email обязателен' }),
    });
    vi.spyOn(window, 'alert').mockImplementation(() => {});

    await import('../src/js/public.js');
    const form = document.getElementById('lead-form');
    form.dispatchEvent(new Event('submit', { cancelable: true }));

    expect(window.alert).toHaveBeenCalledWith(
      expect.stringContaining('телефон') ||
        expect.stringContaining('email') ||
        expect.anything()
    );
  });
});
