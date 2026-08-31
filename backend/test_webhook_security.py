"""
Webhook Security Verification Script
Tests that unsigned/fake webhooks are properly rejected.
"""
import sys
import os
sys.path.insert(0, os.path.dirname(__file__))

# Simulate env with a real-looking secret
os.environ["OMNIDIM_WEBHOOK_SECRET"] = "whsec_test_abcdef1234567890"
os.environ["STRIPE_WEBHOOK_SECRET"] = "whsec_stripe_test_secret_12345"

import hmac
import hashlib
from security import verify_webhook_signature, verify_omnidim_webhook

# ─── Test 1: Empty signature → REJECTED ───
print("TEST 1: Empty signature header")
body = b'{"event_type":"call.completed"}'
result = verify_webhook_signature(body, None, "whsec_test_abcdef1234567890")
print(f"  Result: {'REJECTED' if not result else 'ACCEPTED ❌'}")
assert not result, "FAIL: Empty signature was accepted"

# ─── Test 2: Wrong signature → REJECTED ───
print("TEST 2: Wrong signature")
result = verify_webhook_signature(body, "deadbeef_wrong_signature", "whsec_test_abcdef1234567890")
print(f"  Result: {'REJECTED' if not result else 'ACCEPTED ❌'}")
assert not result, "FAIL: Wrong signature was accepted"

# ─── Test 3: Correct signature → ACCEPTED ───
print("TEST 3: Valid HMAC-SHA256 signature")
correct_sig = hmac.new(
    b"whsec_test_abcdef1234567890",
    body,
    hashlib.sha256,
).hexdigest()
result = verify_webhook_signature(body, correct_sig, "whsec_test_abcdef1234567890")
print(f"  Result: {'ACCEPTED' if result else 'REJECTED ❌'}")
assert result, "FAIL: Valid signature was rejected"

# ─── Test 4: Empty secret → REJECTED (safe default) ───
print("TEST 4: Unconfigured secret (empty)")
result = verify_webhook_signature(body, correct_sig, "")
print(f"  Result: {'REJECTED' if not result else 'ACCEPTED ❌'}")
assert not result, "FAIL: Empty secret should reject"

# ─── Test 5: Fake OmniDimension webhook (no header) → REJECTED ───
print("TEST 5: OmniDimension webhook without signature header")

class FakeRequest:
    def __init__(self, headers=None):
        self.headers = headers or {}
        self.client = type('obj', (object,), {'host': '1.2.3.4'})()

result = verify_omnidim_webhook(body, FakeRequest({}))
print(f"  Result: {'REJECTED' if not result else 'ACCEPTED ❌'}")
assert not result, "FAIL: Unsigned OmniDimension webhook was accepted"

# ─── Test 6: Fake Stripe webhook (no Stripe-Signature header) → REJECTED ───
print("TEST 6: Stripe webhook without Stripe-Signature header")
from security import verify_stripe_webhook
result = verify_stripe_webhook(body, "")
print(f"  Result: {'REJECTED' if not result else 'ACCEPTED ❌'}")
assert not result, "FAIL: Unsigned Stripe webhook was accepted"

# ─── Test 7: Timing attack resistance (compare_digest) ───
print("TEST 7: hmac.compare_digest is used (constant-time)")
import inspect
source = inspect.getsource(verify_webhook_signature)
assert "compare_digest" in source, "FAIL: Not using constant-time comparison"
print("  Result: PASS (constant-time comparison confirmed)")

print("\n✅ ALL 7 WEBHOOK TESTS PASSED")
