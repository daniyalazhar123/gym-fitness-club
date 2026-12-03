import test from 'node:test';
import assert from 'node:assert/strict';
import { maskPii, formatSafeError } from '../src/lib/pii.ts';

test('maskPii masks emails as a***@domain', () => {
  assert.equal(maskPii('Contact alice.smith@example.com immediately'), 'Contact a***@example.com immediately');
  assert.equal(maskPii('a@b.com'), 'a***@b.com');
});

test('maskPii masks phone numbers as ***-***-1234', () => {
  assert.equal(maskPii('Call +1 (415) 555-9876 now'), 'Call ***-***-9876 now');
  assert.equal(maskPii('Phone: 415-555-1234'), 'Phone: ***-***-1234');
});

test('maskPii masks 16-digit card numbers as ****1234', () => {
  assert.equal(maskPii('Card 4242 4242 4242 9988 declined'), 'Card ****9988 declined');
  assert.equal(maskPii('Card 4242-4242-4242-1122'), 'Card ****1122');
});

test('formatSafeError extracts message only and never dumps raw objects', () => {
  const fakeStripeErr = Object.assign(new Error('Customer john.doe@gym.com card 4242-4242-4242-7766 failed'), {
    raw: { customer: { email: 'john.doe@gym.com', phone: '415-555-0199' } },
  });
  const formatted = formatSafeError(fakeStripeErr);
  assert.equal(formatted, 'Customer j***@gym.com card ****7766 failed');
  assert.ok(!formatted.includes('john.doe'));
  assert.ok(!formatted.includes('0199'));
});
