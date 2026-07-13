import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';

const OLD_ENV = process.env;

async function loadModule(env) {
  vi.resetModules();
  process.env = { ...OLD_ENV, ...env };
  return import('./db-wake.js');
}

beforeEach(() => {
  vi.stubGlobal('fetch', vi.fn(() => Promise.resolve({ ok: true })));
});

afterEach(() => {
  process.env = OLD_ENV;
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('triggerRestore', () => {
  it('does nothing when the project ref / restore URL are missing', async () => {
    const { triggerRestore } = await loadModule({
      FULLSTACK_PROJECT_REF: '',
      FULLSTACK_RESTORE_API_URL: '',
    });
    triggerRestore();
    expect(fetch).not.toHaveBeenCalled();
  });

  it('POSTs to the restore URL with the project ref when configured', async () => {
    const { triggerRestore } = await loadModule({
      FULLSTACK_PROJECT_REF: 'proj-123',
      FULLSTACK_RESTORE_API_URL: 'https://restore.example/api',
    });
    triggerRestore();

    expect(fetch).toHaveBeenCalledTimes(1);
    const [url, options] = fetch.mock.calls[0];
    expect(url).toBe('https://restore.example/api');
    expect(options.method).toBe('POST');
    expect(options.headers['Content-Type']).toBe('application/json');
    expect(JSON.parse(options.body)).toEqual({ project_ref: 'proj-123' });
  });

  it('de-duplicates concurrent restore triggers', async () => {
    const { triggerRestore } = await loadModule({
      FULLSTACK_PROJECT_REF: 'proj-123',
      FULLSTACK_RESTORE_API_URL: 'https://restore.example/api',
    });
    triggerRestore();
    triggerRestore();
    triggerRestore();
    expect(fetch).toHaveBeenCalledTimes(1);
  });

  it('allows another restore after the cooldown window elapses', async () => {
    vi.useFakeTimers();
    const { triggerRestore } = await loadModule({
      FULLSTACK_PROJECT_REF: 'proj-123',
      FULLSTACK_RESTORE_API_URL: 'https://restore.example/api',
    });
    triggerRestore();
    expect(fetch).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(60000);
    triggerRestore();
    expect(fetch).toHaveBeenCalledTimes(2);
  });

  it('swallows fetch rejections without throwing', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('network'))));
    const { triggerRestore } = await loadModule({
      FULLSTACK_PROJECT_REF: 'proj-123',
      FULLSTACK_RESTORE_API_URL: 'https://restore.example/api',
    });
    expect(() => triggerRestore()).not.toThrow();
  });
});
