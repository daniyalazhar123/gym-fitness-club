/**
 * PII masking helpers for safe server-side logging.
 *
 * Formats:
 * - Emails: a***@b.com
 * - Phones: ***-***-1234
 * - Cards:  ****1234
 *
 * Never serializes raw Stripe customer/subscription objects or DB rows.
 */

const EMAIL_RE = /\b([a-zA-Z0-9._%+-])[a-zA-Z0-9._%+-]*@([a-zA-Z0-9.-]+\.[a-zA-Z]{2,})\b/g;
const CARD_CANDIDATE_RE = /(?<!\d)\d(?:[\d -]{11,21})\d(?!\d)/g;
const PHONE_CANDIDATE_RE = /(?<!\d)(?:\+\d{1,3}[-.\s]?)?\(?\d{2,4}\)?[-.\s]?\d{3,4}[-.\s]?\d{4}(?!\d)/g;

export function maskPii(text: string): string {
  if (!text) return '';

  let masked = text.replace(EMAIL_RE, '$1***@$2');

  masked = masked.replace(CARD_CANDIDATE_RE, (match) => {
    const digits = match.replace(/\D/g, '');
    if (digits.length >= 13 && digits.length <= 19) {
      return `****${digits.slice(-4)}`;
    }
    return match;
  });

  masked = masked.replace(PHONE_CANDIDATE_RE, (match) => {
    const digits = match.replace(/\D/g, '');
    if (digits.length >= 7 && digits.length <= 15) {
      return `***-***-${digits.slice(-4)}`;
    }
    return match;
  });

  return masked;
}

export function formatSafeError(error: unknown): string {
  if (error instanceof Error) {
    return maskPii(error.message);
  }
  if (typeof error === 'string') {
    return maskPii(error);
  }
  return 'Unexpected error';
}
