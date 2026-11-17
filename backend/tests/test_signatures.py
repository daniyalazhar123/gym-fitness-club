"""
Standard-library unit tests for webhook signature verification helpers.
Run: backend\\venv\\Scripts\\python.exe -m unittest discover backend/tests
No external dependencies beyond the installed stripe SDK.
"""
import json
import os
import sys
import time
import unittest
from types import SimpleNamespace

sys.path.insert(0, os.path.join(os.path.dirname(__file__), ".."))

import stripe  # noqa: E402
from config import get_settings  # noqa: E402
from security import verify_stripe_webhook, verify_omnidim_webhook  # noqa: E402

STRIPE_SECRET = "whsec_unittest_secret"
OMNIDIM_SECRET = "omnidim_unittest_secret"


def sign_stripe(payload: bytes, secret: str, ts: int | None = None) -> str:
    ts = ts if ts is not None else int(time.time())
    sig = stripe.WebhookSignature._compute_signature(f"{ts}.{payload.decode()}", secret)
    return f"t={ts},v1={sig}"


def configure_secrets():
    os.environ["STRIPE_WEBHOOK_SECRET"] = STRIPE_SECRET
    os.environ["OMNIDIM_WEBHOOK_SECRET"] = OMNIDIM_SECRET
    get_settings.cache_clear()


class StripeSignatureTests(unittest.TestCase):
    def setUp(self):
        configure_secrets()

    def tearDown(self):
        get_settings.cache_clear()

    def test_valid_signature_accepted(self):
        body = json.dumps({"id": "evt_x", "type": "checkout.session.completed", "data": {"object": {}}}).encode()
        self.assertTrue(verify_stripe_webhook(body, sign_stripe(body, STRIPE_SECRET)))

    def test_invalid_signature_rejected(self):
        body = b'{"id": "evt_x"}'
        self.assertFalse(verify_stripe_webhook(body, "t=1,v1=deadbeef"))

    def test_replay_outside_tolerance_rejected(self):
        body = b'{"id": "evt_old"}'
        stale = int(time.time()) - 3600
        self.assertFalse(verify_stripe_webhook(body, sign_stripe(body, STRIPE_SECRET, stale)))

    def test_wrong_secret_rejected(self):
        body = b'{"id": "evt_y"}'
        forged = sign_stripe(body, "whsec_other")
        self.assertFalse(verify_stripe_webhook(body, forged))


class OmnidimSignatureTests(unittest.TestCase):
    def setUp(self):
        configure_secrets()

    def tearDown(self):
        get_settings.cache_clear()

    def test_valid_signature_accepted(self):
        body = b'{"event": "call.ended"}'
        request = SimpleNamespace(headers={"X-Webhook-Signature": "t=1,v1=forged"})
        # Use the same helper the module uses for the expected digest.
        from security import verify_webhook_signature
        import hmac
        import hashlib
        good = hmac.new(OMNIDIM_SECRET.encode(), body, hashlib.sha256).hexdigest()
        self.assertFalse(verify_omnidim_webhook(body, request))
        ok_request = SimpleNamespace(headers={"X-Webhook-Signature": good})
        self.assertTrue(verify_omnidim_webhook(body, ok_request))
        self.assertFalse(verify_webhook_signature(body, "t=1,v1=forged", OMNIDIM_SECRET))


if __name__ == "__main__":
    unittest.main()
