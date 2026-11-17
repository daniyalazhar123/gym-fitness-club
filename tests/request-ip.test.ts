/**
 * Unit tests for src/lib/request-ip.ts — the rate-limit identity function.
 *
 * Run: node --test --experimental-strip-types tests/request-ip.test.ts
 * These guard the rate-limit identity semantics:
 *  - trusted-proxy mode trusts platform headers only
 *  - untrusted mode NEVER trusts client headers (no single global bucket)
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { getClientIp } from '../src/lib/request-ip.ts';

function makeRequest(headers: Record<string, string>, cookies: Record<string, string> = {}) {
  const h = new Headers(headers);
  return {
    headers: h,
    cookies: {
      get: (name: string) =>
        name in cookies ? { name, value: cookies[name] } : undefined,
    },
  } as never;
}

test('TRUST_PROXY=true: x-real-ip (platform-set) is trusted', () => {
  process.env.TRUST_PROXY = 'true';
  const req = makeRequest({
    'x-real-ip': '203.0.113.7',
    'x-forwarded-for': '1.2.3.4, 10.0.0.9',
  });
  assert.equal(getClientIp(req), '203.0.113.7');
});

test('TRUST_PROXY=true: uses LAST x-forwarded-for entry (spoof-resistant)', () => {
  process.env.TRUST_PROXY = 'true';
  const req = makeRequest({ 'x-forwarded-for': '1.2.3.4, 198.51.100.2' });
  assert.equal(getClientIp(req), '198.51.100.2');
});

test('TRUST_PROXY=true: unknown-ip when no platform headers', () => {
  process.env.TRUST_PROXY = 'true';
  const req = makeRequest({});
  assert.equal(getClientIp(req), 'unknown-ip');
});

test('untrusted: client-supplied forwarding headers are IGNORED', () => {
  delete process.env.TRUST_PROXY;
  const req = makeRequest({
    'x-forwarded-for': '6.6.6.6',
    'x-real-ip': '6.6.6.6',
    'user-agent': 'attacker/1.0',
    'accept-language': 'en',
  });
  const identity = getClientIp(req);
  assert.ok(identity.startsWith('anon:'), 'falls back to anon bucket');
  assert.ok(!identity.includes('6.6.6.6'));
});

test('untrusted: session cookie yields deterministic per-user identity', () => {
  delete process.env.TRUST_PROXY;
  const a = makeRequest({ 'user-agent': 'ua' }, { 'aura_fitness.session_token': 'tok-A' });
  const a2 = makeRequest({ 'user-agent': 'ua' }, { 'aura_fitness.session_token': 'tok-A' });
  const b = makeRequest({ 'user-agent': 'ua' }, { 'aura_fitness.session_token': 'tok-B' });
  const idA = getClientIp(a);
  assert.equal(getClientIp(a2), idA, 'same session => same bucket');
  assert.notEqual(getClientIp(b), idA, 'different session => different bucket');
  assert.ok(idA.startsWith('session:'));
});

test('untrusted: two identical browser fingerprints share the anon bucket, different ones do not', () => {
  delete process.env.TRUST_PROXY;
  const x = makeRequest({ 'user-agent': 'Firefox/100', 'accept-language': 'en-US' });
  const y = makeRequest({ 'user-agent': 'Firefox/100', 'accept-language': 'en-US' });
  const z = makeRequest({ 'user-agent': 'Chrome/200', 'accept-language': 'en-US' });
  assert.equal(getClientIp(x), getClientIp(y));
  assert.notEqual(getClientIp(x), getClientIp(z));
});

test('fallback order: session cookie beats anon fingerprint', () => {
  delete process.env.TRUST_PROXY;
  const req = makeRequest(
    { 'user-agent': 'ua', 'accept-language': 'en' },
    { 'better-auth.session_token': 'legacy-cookie' }
  );
  assert.ok(getClientIp(req).startsWith('session:'));
});
