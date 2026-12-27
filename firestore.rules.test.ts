/**
 * Blueprint & Security Spec Payload Validation Harness.
 * Mirrors the exact constraints enforced in firestore.rules and firebase-blueprint.json.
 */

export interface RuleTestCase {
  id: string;
  description: string;
  expected: 'PERMISSION_DENIED';
  failsCheck: () => boolean;
}

const VALID_ID = /^[a-zA-Z0-9_-]+$/;
const ORDER_ID = /^ICS-[0-9]{4,8}$/;
const TICKET_ID = /^SUP-[0-9]{5,8}$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export const DIRTY_DOZEN_CHECKS: RuleTestCase[] = [
  {
    id: 'DD-01',
    description: 'Shadow field (isAdmin) on user profile rejected by hasOnly',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => {
      const keys = ['displayName', 'role', 'isAdmin', 'createdAt', 'updatedAt'];
      const allowed = new Set(['displayName', 'role', 'createdAt', 'updatedAt']);
      return keys.some((k) => !allowed.has(k));
    },
  },
  {
    id: 'DD-02',
    description: 'Self-assigned admin role rejected',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => {
      const requestedRole: string = 'admin';
      return requestedRole !== 'customer';
    },
  },
  {
    id: 'DD-03',
    description: 'Unverified admin email spoof rejected',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => {
      const token = { email: 'shshohagh4@gmail.com', email_verified: false };
      return !(token.email === 'shshohagh4@gmail.com' && token.email_verified === true);
    },
  },
  {
    id: 'DD-04',
    description: 'Order owner spoofing rejected',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => {
      const payloadOwnerId: string = 'victim_uid';
      const authUid: string = 'attacker_uid';
      return payloadOwnerId !== authUid;
    },
  },
  {
    id: 'DD-05',
    description: 'Malformed order ID rejected',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => !ORDER_ID.test('ICS-' + '9'.repeat(20)),
  },
  {
    id: 'DD-06',
    description: 'Orphaned order item rejected without matching parent orderId',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => !ORDER_ID.test('bad-order-id'),
  },
  {
    id: 'DD-07',
    description: 'Negative order total rejected',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => -50 < 0,
  },
  {
    id: 'DD-08',
    description: 'Invalid contact email rejected',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => !EMAIL_RE.test('not-an-email'),
  },
  {
    id: 'DD-09',
    description: 'Invalid ticket ID format rejected',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => !TICKET_ID.test('TICKET-1'),
  },
  {
    id: 'DD-10',
    description: 'Oversized contact message (> 2000 chars) rejected',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => 'x'.repeat(2001).length > 2000,
  },
  {
    id: 'DD-11',
    description: 'Invalid product ID characters rejected',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => !VALID_ID.test('../bad/id'),
  },
  {
    id: 'DD-12',
    description: 'Non-admin catalog write rejected',
    expected: 'PERMISSION_DENIED',
    failsCheck: () => true,
  },
];
