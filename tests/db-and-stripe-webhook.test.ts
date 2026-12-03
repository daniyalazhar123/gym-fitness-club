import test from 'node:test';
import assert from 'node:assert/strict';
import * as fs from 'node:fs';
import * as path from 'node:path';
import * as crypto from 'node:crypto';
import Stripe from 'stripe';
import {
  sql,
  ensureSchema,
  claimStripeWebhookEvent,
  releaseStripeWebhookEvent,
  upsertMembershipFromSubscription,
  cancelMembershipBySubscriptionId,
  getMembershipByUserId,
} from '../src/lib/db.ts';

const repoRoot = process.cwd();
const dbTsPath = path.join(repoRoot, 'src', 'lib', 'db.ts');
const nextWebhookPath = path.join(repoRoot, 'src', 'app', 'api', 'webhooks', 'stripe', 'route.ts');

function loadDatabaseUrlIfNeeded(): void {
  if (process.env.DATABASE_URL) return;
  for (const rel of ['.env.local', '.env', path.join('backend', '.env')]) {
    const full = path.join(repoRoot, rel);
    if (!fs.existsSync(full)) continue;
    const lines = fs.readFileSync(full, 'utf-8').split(/\r?\n/);
    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const eq = trimmed.indexOf('=');
      if (eq === -1) continue;
      const key = trimmed.slice(0, eq).trim();
      let val = trimmed.slice(eq + 1).trim();
      if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
        val = val.slice(1, -1);
      }
      if (key === 'DATABASE_URL' && val) {
        process.env.DATABASE_URL = val;
        return;
      }
    }
  }
}

test('src/lib/db.ts uses CREATE UNIQUE INDEX for memberships_stripe_sub_id_idx', () => {
  const src = fs.readFileSync(dbTsPath, 'utf-8');
  assert.match(
    src,
    /CREATE\s+UNIQUE\s+INDEX\s+IF\s+NOT\s+EXISTS\s+memberships_stripe_sub_id_idx/i,
    'db.ts must define memberships_stripe_sub_id_idx as UNIQUE to match backend/database.py',
  );
  assert.doesNotMatch(
    src,
    /CREATE\s+INDEX\s+IF\s+NOT\s+EXISTS\s+memberships_stripe_sub_id_idx/i,
    'Non-unique memberships_stripe_sub_id_idx must not exist in db.ts',
  );
});

test('src/lib/db.ts does not contain dead createMembership helper', () => {
  const src = fs.readFileSync(dbTsPath, 'utf-8');
  assert.doesNotMatch(
    src,
    /function\s+createMembership\b/,
    'Dead createMembership helper must be removed from src/lib/db.ts',
  );
});

test('Next.js Stripe webhook route exists and verifies signature + idempotency', () => {
  assert.equal(
    fs.existsSync(nextWebhookPath),
    true,
    'src/app/api/webhooks/stripe/route.ts must exist',
  );
  const src = fs.readFileSync(nextWebhookPath, 'utf-8');
  assert.match(src, /constructEvent/, 'Webhook route must verify Stripe signature with constructEvent');
  assert.match(src, /stripe_webhook_events/, 'Webhook route must enforce idempotency via stripe_webhook_events');

  // Verify Stripe SDK constructEvent accepts valid HMAC and rejects forged signature
  const stripe = new Stripe('sk_test_verifier', { apiVersion: '2026-08-26.dahlia' });
  const secret = 'whsec_test_unit_secret_123456';
  const payload = JSON.stringify({
    id: 'evt_unit_test_1',
    object: 'event',
    type: 'customer.subscription.deleted',
    data: { object: { id: 'sub_unit_1', object: 'subscription' } },
  });

  const validHeader = stripe.webhooks.generateTestHeaderString({ payload, secret });
  const verified = stripe.webhooks.constructEvent(payload, validHeader, secret);
  assert.equal(verified.id, 'evt_unit_test_1');

  assert.throws(
    () => stripe.webhooks.constructEvent(payload, 't=123,v1=deadbeef', secret),
    Stripe.errors.StripeSignatureVerificationError,
  );
});

test('Next.js DB webhook idempotency + cancel and re-subscribe flow succeeds without crash', async () => {
  loadDatabaseUrlIfNeeded();
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL must be available for live Neon verification');

  await ensureSchema();

  const suffix = crypto.randomUUID().slice(0, 10);
  const eventId = `evt_nextjs_tdd_${suffix}`;
  const userId = `nextjs_user_${suffix}`;
  const sub1 = `sub_nextjs_1_${suffix}`;
  const sub2 = `sub_nextjs_2_${suffix}`;
  const today = new Date().toISOString().split('T')[0];
  const periodEndIso = new Date(Date.now() + 30 * 86400 * 1000).toISOString();
  const periodEndDate = periodEndIso.split('T')[0];

  try {
    // 1. Idempotency claim -> duplicate rejected -> release -> retry allowed
    const firstClaim = await claimStripeWebhookEvent(eventId, 'checkout.session.completed');
    assert.equal(firstClaim, true);
    const duplicateClaim = await claimStripeWebhookEvent(eventId, 'checkout.session.completed');
    assert.equal(duplicateClaim, false);
    await releaseStripeWebhookEvent(eventId);
    const retryClaim = await claimStripeWebhookEvent(eventId, 'checkout.session.completed');
    assert.equal(retryClaim, true);

    // 2. Initial subscription activation
    await upsertMembershipFromSubscription(sub1, {
      user_id: userId,
      customer_id: 'cus_nextjs_tdd',
      email: 'nextjs.tdd@example.com',
      plan: 'essential',
      status: 'active',
      billing_cycle: 'monthly',
      current_period_end: periodEndIso,
      price_cents: 7900,
      start_date: today,
      end_date: periodEndDate,
      next_billing_date: periodEndDate,
      payment_last_four: '4242',
    });

    const m1 = await getMembershipByUserId(userId);
    assert.ok(m1);
    assert.equal(m1.status, 'active');
    assert.equal(m1.stripe_subscription_id, sub1);

    // 3. Cancel subscription
    await cancelMembershipBySubscriptionId(sub1);
    const mCancelled = await getMembershipByUserId(userId);
    assert.ok(mCancelled);
    assert.equal(mCancelled.status, 'cancelled');

    // 4. Re-subscribe with new subscription ID for the SAME user_id -> must NOT crash
    await upsertMembershipFromSubscription(sub2, {
      user_id: userId,
      customer_id: 'cus_nextjs_tdd',
      email: 'nextjs.tdd@example.com',
      plan: 'elite',
      status: 'active',
      billing_cycle: 'monthly',
      current_period_end: periodEndIso,
      price_cents: 29900,
      start_date: today,
      end_date: periodEndDate,
      next_billing_date: periodEndDate,
      payment_last_four: '9999',
    });

    const mResub = await getMembershipByUserId(userId);
    assert.ok(mResub);
    assert.equal(mResub.status, 'active');
    assert.equal(mResub.stripe_subscription_id, sub2);
    assert.equal(mResub.plan, 'elite');
    assert.equal(mResub.price_cents, 29900);
  } finally {
    await sql`DELETE FROM memberships WHERE user_id = ${userId}`;
    await sql`DELETE FROM stripe_webhook_events WHERE event_id = ${eventId}`;
  }
});
