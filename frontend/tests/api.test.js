import { describe, it, expect, vi, beforeEach } from 'vitest';

describe('api module', () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('adds JWT header when token exists', async () => {
    localStorage.setItem('leadops_token', 'test-token');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ services: [] }),
    });

    const { api } = await import('../src/js/api.js');
    await api('/admin-settings/');

    expect(fetch).toHaveBeenCalledWith(
      '/api/admin-settings/',
      expect.objectContaining({
        headers: expect.objectContaining({
          Authorization: 'Bearer test-token',
        }),
      })
    );
  });

  it('clears token on 401', async () => {
    localStorage.setItem('leadops_token', 'bad-token');
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: false,
      status: 401,
      json: async () => ({}),
    });

    const { api } = await import('../src/js/api.js');
    try {
      await api('/auth/me');
    } catch {}

    expect(localStorage.getItem('leadops_token')).toBeNull();
  });
});
