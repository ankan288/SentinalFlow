// @vitest-environment node
import { afterEach, expect, it, vi } from 'vitest';
import { apiClient } from './client';

vi.mock('aws-amplify/auth', () => ({
  fetchAuthSession: async () => ({ tokens: { idToken: 'fixture' } }),
}));

afterEach(() => {
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

it.each(['get', 'post'] as const)('sets a 35 second deadline on %s', async (method) => {
  const controller = new AbortController();
  const timeout = vi.spyOn(AbortSignal, 'timeout').mockReturnValue(controller.signal);
  const request = vi.fn().mockResolvedValue(Response.json({ ok: true }));
  vi.stubGlobal('fetch', request);
  await expect(apiClient[method]('/sample')).resolves.toEqual({ ok: true });
  expect(timeout).toHaveBeenCalledWith(35_000);
  expect(request).toHaveBeenCalledWith(expect.any(String), expect.objectContaining({
    method: method.toUpperCase(),
    signal: controller.signal,
    headers: expect.objectContaining({ Authorization: 'fixture' }),
  }));
});

it('propagates timeouts without replaying a write', async () => {
  vi.spyOn(console, 'error').mockImplementation(() => {});
  const failure = new DOMException('Timed out', 'TimeoutError');
  const request = vi.fn().mockRejectedValue(failure);
  vi.stubGlobal('fetch', request);
  await expect(apiClient.post('/sample', { id: 10 })).rejects.toBe(failure);
  expect(request).toHaveBeenCalledTimes(1);
});
