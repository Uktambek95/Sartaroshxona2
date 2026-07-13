import { describe, it, expect, beforeEach, vi } from 'vitest';

const h = vi.hoisted(() => {
  const state = { result: { data: null, error: null }, calls: {} };
  const makeBuilder = () => {
    const builder = {};
    ['select', 'order', 'insert', 'update', 'delete', 'eq', 'single'].forEach((m) => {
      builder[m] = (...args) => {
        (state.calls[m] ||= []).push(args);
        return builder;
      };
    });
    // Make the builder awaitable so `await query` resolves to the configured result.
    builder.then = (resolve) => resolve(state.result);
    return builder;
  };
  const from = (...args) => {
    (state.calls.from ||= []).push(args);
    return makeBuilder();
  };
  return { state, from };
});

vi.mock('./db-client.js', () => ({ default: { from: h.from } }));

import handler from './materials.js';

function mockReq(overrides = {}) {
  return { method: 'GET', query: {}, body: {}, ...overrides };
}

function mockRes() {
  const res = {};
  res.statusCode = null;
  res.body = undefined;
  res.headers = {};
  res.setHeader = vi.fn((k, v) => {
    res.headers[k] = v;
  });
  res.status = vi.fn((code) => {
    res.statusCode = code;
    return res;
  });
  res.json = vi.fn((body) => {
    res.body = body;
    return res;
  });
  res.end = vi.fn(() => res);
  return res;
}

beforeEach(() => {
  h.state.result = { data: null, error: null };
  h.state.calls = {};
});

describe('materials API handler', () => {
  it('sets CORS headers on every request', async () => {
    const res = mockRes();
    await handler(mockReq(), res);
    expect(res.headers['Access-Control-Allow-Origin']).toBe('*');
    expect(res.headers['Access-Control-Allow-Methods']).toContain('GET');
    expect(res.headers['Access-Control-Allow-Headers']).toContain('Content-Type');
  });

  it('short-circuits OPTIONS preflight with 204', async () => {
    const res = mockRes();
    await handler(mockReq({ method: 'OPTIONS' }), res);
    expect(res.status).toHaveBeenCalledWith(204);
    expect(res.end).toHaveBeenCalled();
    expect(res.json).not.toHaveBeenCalled();
  });

  it('GET returns all materials ordered by category and id', async () => {
    const data = [{ id: 1, category: 'brick' }];
    h.state.result = { data, error: null };
    const res = mockRes();
    await handler(mockReq({ method: 'GET', query: {} }), res);

    expect(h.state.calls.from[0]).toEqual(['materials']);
    expect(h.state.calls.select[0]).toEqual(['*']);
    expect(h.state.calls.order).toEqual([
      ['category', { ascending: true }],
      ['id', { ascending: true }],
    ]);
    expect(h.state.calls.eq).toBeUndefined();
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.body).toEqual(data);
  });

  it('GET filters by category when a concrete category is provided', async () => {
    h.state.result = { data: [], error: null };
    const res = mockRes();
    await handler(mockReq({ method: 'GET', query: { category: 'floor' } }), res);
    expect(h.state.calls.eq[0]).toEqual(['category', 'floor']);
  });

  it('GET does not filter when category is "all"', async () => {
    h.state.result = { data: [], error: null };
    const res = mockRes();
    await handler(mockReq({ method: 'GET', query: { category: 'all' } }), res);
    expect(h.state.calls.eq).toBeUndefined();
  });

  it('POST inserts the material and returns it with 201', async () => {
    const created = { id: 5, name: "G'isht" };
    h.state.result = { data: created, error: null };
    const body = {
      category: 'brick',
      name: "G'isht",
      unit: 'dona',
      min_price: 1,
      max_price: 3,
      avg_price: 2,
      recommendation: 'r',
      alternative: 'a',
      icon: '🧱',
    };
    const res = mockRes();
    await handler(mockReq({ method: 'POST', body }), res);

    expect(h.state.calls.insert[0][0]).toEqual(body);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.body).toEqual(created);
  });

  it('PUT updates the material by id and returns 200', async () => {
    const updated = { id: 7, name: 'new' };
    h.state.result = { data: updated, error: null };
    const res = mockRes();
    await handler(mockReq({ method: 'PUT', body: { id: 7, name: 'new' } }), res);

    expect(h.state.calls.update).toBeDefined();
    expect(h.state.calls.eq[0]).toEqual(['id', 7]);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.body).toEqual(updated);
  });

  it('DELETE removes the material by id and returns { ok: true }', async () => {
    h.state.result = { data: null, error: null };
    const res = mockRes();
    await handler(mockReq({ method: 'DELETE', body: { id: 9 } }), res);

    expect(h.state.calls.delete).toBeDefined();
    expect(h.state.calls.eq[0]).toEqual(['id', 9]);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.body).toEqual({ ok: true });
  });

  it('responds 405 for unsupported methods', async () => {
    const res = mockRes();
    await handler(mockReq({ method: 'PATCH' }), res);
    expect(res.status).toHaveBeenCalledWith(405);
    expect(res.body).toEqual({ error: 'Method not allowed' });
  });

  it('responds 500 with the error message when the query errors', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    h.state.result = { data: null, error: new Error('db down') };
    const res = mockRes();
    await handler(mockReq({ method: 'GET', query: {} }), res);
    expect(res.status).toHaveBeenCalledWith(500);
    expect(res.body).toEqual({ error: 'db down' });
  });
});
