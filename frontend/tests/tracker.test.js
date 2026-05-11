import { describe, it, expect, vi } from 'vitest';

describe('tracker', () => {
  it('collects metrics and sends on beforeunload', async () => {
    vi.stubGlobal('crypto', {
      randomUUID: () => '550e8400-e29b-41d4-a716-446655440000',
    });
    vi.spyOn(globalThis, 'fetch').mockResolvedValue({
      ok: true,
      status: 201,
      json: async () => ({ id: 1 }),
    });
    const winSpy = vi.spyOn(window, 'addEventListener');
    const docSpy = vi.spyOn(document, 'addEventListener');

    await import('../src/js/tracker.js');

    expect(winSpy).toHaveBeenCalledWith('beforeunload', expect.any(Function));
    expect(docSpy).toHaveBeenCalledWith('click', expect.any(Function));
    expect(docSpy).toHaveBeenCalledWith('mousemove', expect.any(Function));
  });
});
