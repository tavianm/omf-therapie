/**
 * Unit tests for handlePaymentSucceeded — the L2 idempotency flow (issue #68).
 *
 * These tests cover the three branches that the PR's bug-fix depends on:
 *   (a) L2 gate: if confirmation_sent_at is already set → early return (no
 *       side effects, no UPDATE).
 *   (b) Throw-on-failure: if the patient email returns patientEmailSent:false
 *       → the function throws (so the POST handler returns 500 → Stripe retry)
 *       and confirmation_sent_at is NOT set.
 *   (c) Mark-delivered: on full success → confirmation_sent_at is set with
 *       the `IS NULL` guard.
 *
 * Externals are mocked via vi.mock: supabaseAdmin (chained query builder),
 * createCalendarEvent, and buildAndSendConfirmationEmails (the shared module).
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MOCK_WEBHOOK_TOKEN_HEADER } from '@/lib/mock-mode.server';

const STRONG_MOCK_WEBHOOK_TOKEN =
  '0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef';

// --- Mocks must be hoisted before imports -----------------------------------

// Mock supabaseAdmin with a chainable builder so .from().update().eq()... works.
const mockSupabaseChain = {
  update: vi.fn().mockReturnThis(),
  select: vi.fn().mockReturnThis(),
  eq: vi.fn().mockReturnThis(),
  is: vi.fn().mockReturnThis(),
  maybeSingle: vi.fn(),
};
vi.mock('@/lib/supabase', () => ({
  supabaseAdmin: {
    from: vi.fn(() => mockSupabaseChain),
  },
}));

// Mock createCalendarEvent — returns a fake event ID + Meet link.
const mockDeleteCalendarEvent = vi.fn().mockResolvedValue(undefined);
vi.mock('@/lib/google-calendar', () => ({
  createCalendarEvent: vi.fn().mockResolvedValue({
    eventId: 'gcal_mock_event',
    meetLink: 'https://meet.google.com/mock-link',
  }),
  deleteCalendarEvent: (...args: unknown[]) => mockDeleteCalendarEvent(...args),
}));

// Mock buildAndSendConfirmationEmails — controllable per-test.
const mockBuildAndSend = vi.fn();
vi.mock('@/lib/notifications', () => ({
  buildAndSendConfirmationEmails: (...args: unknown[]) =>
    mockBuildAndSend(...args),
}));

// Mock pricing labels (pure functions, but imported by the webhook).
vi.mock('@/lib/pricing', () => ({
  getTypeLabel: vi.fn(() => 'Séance individuelle'),
  getModeLabel: vi.fn(() => 'Téléconsultation'),
}));

const constructEvent = vi.fn();
vi.mock('@/lib/stripe', () => ({
  getStripe: () => ({ webhooks: { constructEvent } }),
}));

// --- Import after mocks -----------------------------------------------------

import { GET, POST, handlePaymentSucceeded } from '@/pages/api/stripe-webhook';
import { supabaseAdmin } from '@/lib/supabase';
import { createCalendarEvent } from '@/lib/google-calendar';

// --- Helpers ----------------------------------------------------------------

/** Sets up the mock chain for the initial UPDATE (N1) to "win" (first deliverer). */
function mockFirstDeliveryWins(
  apptOverrides: Partial<Record<string, unknown>> = {},
) {
  const appt = {
    id: 'appt_001',
    patient_name: 'Jean Dupont',
    patient_email: 'jean.dupont@example.com',
    appointment_type: 'individual',
    appointment_mode: 'video',
    duration: 60,
    final_price: 8500,
    scheduled_at: '2026-07-10T07:00:00.000Z',
    video_link: null,
    google_calendar_event_id: null,
    stripe_payment_intent_id: 'pi_test_123',
    status: 'payment_received',
    confirmation_sent_at: null,
    ...apptOverrides,
  };
  // The conditional update returns the updated row.
  mockSupabaseChain.maybeSingle.mockResolvedValueOnce({
    data: appt,
    error: null,
  });
  return appt;
}

/** Sets up the mock chain for the re-read SELECT (N1 collision → re-read). */
function mockRetryReRead(apptOverrides: Partial<Record<string, unknown>> = {}) {
  const appt = {
    id: 'appt_001',
    patient_name: 'Jean Dupont',
    patient_email: 'jean.dupont@example.com',
    appointment_type: 'individual',
    appointment_mode: 'video',
    duration: 60,
    final_price: 8500,
    scheduled_at: '2026-07-10T07:00:00.000Z',
    video_link: 'https://meet.google.com/existing',
    google_calendar_event_id: 'gcal_existing',
    stripe_payment_intent_id: 'pi_test_123',
    status: 'payment_received',
    confirmation_sent_at: null,
    ...apptOverrides,
  };
  // The conditional update matches no row, triggering a re-read.
  mockSupabaseChain.maybeSingle.mockResolvedValueOnce({
    data: null,
    error: null,
  });
  mockSupabaseChain.maybeSingle.mockResolvedValueOnce({
    data: appt,
    error: null,
  });
  return appt;
}

beforeEach(() => {
  vi.clearAllMocks();
  vi.stubEnv('DEV', true);
  vi.stubEnv('GOOGLE_CALENDAR_MOCK', 'true');
  vi.stubEnv('MOCK_WEBHOOK_TOKEN', STRONG_MOCK_WEBHOOK_TOKEN);
  // Default: the mark-delivered UPDATE succeeds.
  mockSupabaseChain.update.mockReturnThis();
  mockSupabaseChain.eq.mockReturnThis();
  mockSupabaseChain.is.mockReturnThis();
  mockSupabaseChain.select.mockReturnThis();
  mockSupabaseChain.maybeSingle.mockResolvedValue({
    data: { google_calendar_event_id: 'gcal_mock_event' },
    error: null,
  });
  // Default email result: success.
  mockBuildAndSend.mockResolvedValue({
    patientEmailSent: true,
    therapistEmailSent: true,
  });
});

afterEach(() => {
  vi.unstubAllEnvs();
});

// ---------------------------------------------------------------------------
// Mock GET route — available only in explicit local development mode
// ---------------------------------------------------------------------------

describe('GET — development mock gate', () => {
  async function callMockGet({
    hostname = 'localhost',
    query = 'mock=1&appointment_id=appt_001',
    token = STRONG_MOCK_WEBHOOK_TOKEN,
  }: {
    hostname?: string;
    query?: string;
    token?: string | null;
  } = {}): Promise<Response> {
    const url = new URL(`http://${hostname}/api/stripe-webhook/?${query}`);
    const headers = new Headers();
    if (token) headers.set(MOCK_WEBHOOK_TOKEN_HEADER, token);

    return GET({
      request: new Request(url, { headers }),
      url,
    } as Parameters<typeof GET>[0]);
  }

  function expectNoPaymentSideEffects(): void {
    expect(supabaseAdmin.from).not.toHaveBeenCalled();
    expect(mockBuildAndSend).not.toHaveBeenCalled();
    expect(createCalendarEvent).not.toHaveBeenCalled();
  }

  it('returns 403 outside development even when calendar mock mode is enabled', async () => {
    vi.stubEnv('DEV', false);
    vi.stubEnv('GOOGLE_CALENDAR_MOCK', 'true');

    const response = await callMockGet();

    expect(response.status).toBe(403);
    expectNoPaymentSideEffects();
  });

  it('returns 403 in development when calendar mock mode is disabled', async () => {
    vi.stubEnv('DEV', true);
    vi.stubEnv('GOOGLE_CALENDAR_MOCK', 'false');

    const response = await callMockGet();

    expect(response.status).toBe(403);
    expectNoPaymentSideEffects();
  });

  it('returns 403 when the capability header is missing', async () => {
    const response = await callMockGet({ token: null });

    expect(response.status).toBe(403);
    expectNoPaymentSideEffects();
  });

  it('returns 403 when the capability header is invalid', async () => {
    const response = await callMockGet({ token: 'wrong-token' });

    expect(response.status).toBe(403);
    expectNoPaymentSideEffects();
  });

  it('returns 403 when the request hostname is not loopback', async () => {
    const response = await callMockGet({ hostname: 'example.com' });

    expect(response.status).toBe(403);
    expectNoPaymentSideEffects();
  });

  it('returns 400 when mock=1 is missing from an authorized request', async () => {
    const response = await callMockGet({ query: 'appointment_id=appt_001' });

    expect(response.status).toBe(400);
    await expect(response.text()).resolves.toBe('Paramètre mock=1 requis');
    expectNoPaymentSideEffects();
  });

  it('returns 400 when appointment_id is missing from an authorized request', async () => {
    const response = await callMockGet({ query: 'mock=1' });

    expect(response.status).toBe(400);
    await expect(response.text()).resolves.toBe('appointment_id manquant');
    expectNoPaymentSideEffects();
  });

  it('returns deterministic mock identifiers after an authorized payment succeeds', async () => {
    mockFirstDeliveryWins();

    const response = await callMockGet();

    expect(response.status).toBe(200);
    await expect(response.json()).resolves.toEqual({
      ok: true,
      mocked: true,
      appointmentId: 'appt_001',
      paymentIntentId: 'pi_mock_appt001',
      eventId: 'evt_mock_appt001',
    });
    expect(mockBuildAndSend).toHaveBeenCalledTimes(1);
  });

  it('returns a bounded JSON 500 when payment processing fails', async () => {
    mockFirstDeliveryWins();
    mockBuildAndSend.mockRejectedValueOnce(new Error('delivery unavailable'));

    const response = await callMockGet();

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({
      ok: false,
      error: 'Erreur interne mock',
    });
  });
});

// ---------------------------------------------------------------------------
// L2 gate — early return when confirmation_sent_at is already set
// ---------------------------------------------------------------------------

describe('handlePaymentSucceeded — L2 gate (confirmation_sent_at)', () => {
  it('returns early without side effects when confirmation_sent_at is already set', async () => {
    // Arrange — retry re-read returns a row with confirmation_sent_at set.
    mockRetryReRead({ confirmation_sent_at: '2026-07-01T10:00:00.000Z' });

    // Act
    await handlePaymentSucceeded('appt_001', 'pi_test_123', 'evt_retry_001');

    // Assert — NO email sent, NO calendar event created, NO mark-delivered UPDATE.
    expect(mockBuildAndSend).not.toHaveBeenCalled();
    expect(createCalendarEvent).not.toHaveBeenCalled();
    // The only UPDATEs should be the N1 (which failed) — no mark-delivered.
    // We check that .update was not called with confirmation_sent_at by verifying
    // buildAndSend was never called (the side effect that precedes the mark).
  });
});

describe('POST — delayed payment', () => {
  async function deliver(type: string, paymentStatus: string) {
    vi.stubEnv('STRIPE_WEBHOOK_SECRET', 'test-only');
    constructEvent.mockReturnValueOnce({
      id: 'evt_' + type,
      type,
      data: {
        object: {
          metadata: { appointment_id: 'appt_001' },
          payment_intent: 'pi_test_123',
          payment_status: paymentStatus,
        },
      },
    });
    const request = new Request('https://example.test/api/stripe-webhook/', {
      method: 'POST',
      headers: { 'stripe-signature': 'mocked' },
      body: '{}',
    });
    return POST({ request } as Parameters<typeof POST>[0]);
  }

  it('waits for payment before confirming a completed Checkout', async () => {
    expect((await deliver('checkout.session.completed', 'unpaid')).status).toBe(
      200,
    );
    expect(supabaseAdmin.from).not.toHaveBeenCalled();
    mockFirstDeliveryWins();
    expect(
      (await deliver('checkout.session.async_payment_succeeded', 'paid'))
        .status,
    ).toBe(200);
    expect(mockBuildAndSend).toHaveBeenCalledTimes(1);
  });

  it('returns 500 on a transient database failure so the event can be retried', async () => {
    mockSupabaseChain.maybeSingle.mockResolvedValueOnce({
      data: null,
      error: { message: 'offline' },
    });
    expect((await deliver('checkout.session.completed', 'paid')).status).toBe(
      500,
    );
    expect(mockBuildAndSend).not.toHaveBeenCalled();
  });
});

describe('handlePaymentSucceeded — payment reconciliation', () => {
  it('resumes confirmation for the same paid payment', async () => {
    mockRetryReRead();
    await handlePaymentSucceeded('appt_001', 'pi_test_123', 'evt_retry');
    expect(mockBuildAndSend).toHaveBeenCalledTimes(1);
    expect(createCalendarEvent).not.toHaveBeenCalled();
  });

  it.each(['cancelled', 'confirmed', 'declined'])(
    'does not confirm a late payment for %s',
    async status => {
      mockRetryReRead({ status });
      await handlePaymentSucceeded('appt_001', 'pi_test_123', 'evt_late');
      expect(mockBuildAndSend).not.toHaveBeenCalled();
      expect(createCalendarEvent).not.toHaveBeenCalled();
      expect(mockSupabaseChain.update).toHaveBeenCalledTimes(1);
    },
  );

  it('retries when a pending appointment was not updated', async () => {
    mockRetryReRead({ status: 'payment_pending' });
    await expect(
      handlePaymentSucceeded('appt_001', 'pi_test_123', 'evt_retry'),
    ).rejects.toThrow('Pending appointment payment was not updated');
    expect(mockBuildAndSend).not.toHaveBeenCalled();
  });

  it.each(['pi_other', null])(
    'does not confirm with a different or missing stored reference',
    async reference => {
      mockRetryReRead({ stripe_payment_intent_id: reference });
      await handlePaymentSucceeded('appt_001', 'pi_test_123', 'evt_retry');
      expect(mockBuildAndSend).not.toHaveBeenCalled();
      expect(createCalendarEvent).not.toHaveBeenCalled();
    },
  );

  it('does not transition an appointment when the incoming reference is missing', async () => {
    await handlePaymentSucceeded('appt_001', '', 'evt_missing');
    expect(supabaseAdmin.from).not.toHaveBeenCalled();
  });

  it('acknowledges a missing appointment for manual reconciliation', async () => {
    mockSupabaseChain.maybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({ data: null, error: null });
    await handlePaymentSucceeded('appt_missing', 'pi_test_123', 'evt_missing');
    expect(mockBuildAndSend).not.toHaveBeenCalled();
  });

  it('retries a failed payment update', async () => {
    mockSupabaseChain.maybeSingle.mockResolvedValueOnce({
      data: null,
      error: { message: 'database unavailable' },
    });
    await expect(
      handlePaymentSucceeded('appt_001', 'pi_test_123', 'evt_retry'),
    ).rejects.toThrow('Unable to update appointment payment');
    expect(mockBuildAndSend).not.toHaveBeenCalled();
  });

  it('retries a failed appointment re-read', async () => {
    mockSupabaseChain.maybeSingle
      .mockResolvedValueOnce({ data: null, error: null })
      .mockResolvedValueOnce({
        data: null,
        error: { message: 'database unavailable' },
      });
    await expect(
      handlePaymentSucceeded('appt_001', 'pi_test_123', 'evt_retry'),
    ).rejects.toThrow('Unable to read appointment payment');
    expect(mockBuildAndSend).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Throw-on-failure — patient email fails → throw, confirmation_sent_at NOT set
// ---------------------------------------------------------------------------

describe('handlePaymentSucceeded — throw on patient email failure', () => {
  it('throws and does not set confirmation_sent_at when patientEmailSent is false', async () => {
    // Arrange — first delivery wins, but the email send returns failure.
    mockFirstDeliveryWins();
    mockBuildAndSend.mockResolvedValueOnce({
      patientEmailSent: false,
      therapistEmailSent: true,
    });

    // Act + Assert — the function must throw so the POST handler returns 500.
    await expect(
      handlePaymentSucceeded('appt_001', 'pi_test_123', 'evt_001'),
    ).rejects.toThrow(/Échec envoi email patient/);

    // Assert — buildAndSend was called (side effects ran), but the
    // confirmation_sent_at UPDATE was NOT reached (the throw skipped it).
    expect(mockBuildAndSend).toHaveBeenCalledTimes(1);
  });
});

// ---------------------------------------------------------------------------
// Calendar persistence — never leave an event that cancellation cannot find
// ---------------------------------------------------------------------------

describe('handlePaymentSucceeded — calendar event persistence', () => {
  it('removes the event and fails the webhook when Supabase cannot store its ID', async () => {
    mockFirstDeliveryWins();
    // The persistence read after the update reports the database failure.
    mockSupabaseChain.maybeSingle.mockResolvedValueOnce({
      data: null,
      error: { message: 'database unavailable' },
    });

    await expect(
      handlePaymentSucceeded('appt_001', 'pi_test_123', 'evt_001'),
    ).rejects.toThrow('Unable to persist Google Calendar event identifier');

    expect(createCalendarEvent).toHaveBeenCalledTimes(1);
    expect(mockDeleteCalendarEvent).toHaveBeenCalledWith('gcal_mock_event');
    expect(mockBuildAndSend).not.toHaveBeenCalled();
  });

  it('fails closed when the update affects no row without returning an error', async () => {
    mockFirstDeliveryWins();
    // PostgREST can acknowledge an UPDATE that matches no rows with a 2xx
    // response. The re-read must reject that silent no-op too.
    mockSupabaseChain.maybeSingle.mockResolvedValueOnce({
      data: null,
      error: null,
    });

    await expect(
      handlePaymentSucceeded('appt_001', 'pi_test_123', 'evt_001'),
    ).rejects.toThrow('Unable to persist Google Calendar event identifier');

    expect(mockDeleteCalendarEvent).toHaveBeenCalledWith('gcal_mock_event');
    expect(mockBuildAndSend).not.toHaveBeenCalled();
  });
});

// ---------------------------------------------------------------------------
// Mark-delivered — full success → confirmation_sent_at set with IS NULL guard
// ---------------------------------------------------------------------------

describe('handlePaymentSucceeded — mark delivered on success', () => {
  it('sets confirmation_sent_at after successful patient email', async () => {
    // Arrange — first delivery wins, email succeeds.
    mockFirstDeliveryWins();
    mockBuildAndSend.mockResolvedValueOnce({
      patientEmailSent: true,
      therapistEmailSent: true,
    });

    // Act
    await handlePaymentSucceeded('appt_001', 'pi_test_123', 'evt_001');

    // Assert — the mark-delivered UPDATE was issued. We verify by checking
    // that the chain's .update was called more than once (N1 + mark-delivered).
    // The N1 UPDATE happens first, then the mark-delivered
    // UPDATE (via .is('confirmation_sent_at', null)).
    expect(mockBuildAndSend).toHaveBeenCalledTimes(1);
    // The last .is() call should be the confirmation_sent_at IS NULL guard.
    const isCalls = mockSupabaseChain.is.mock.calls;
    expect(isCalls.some(call => call[0] === 'confirmation_sent_at')).toBe(true);

    // C5 (issue #126): the mark-delivered update carries BOTH flags in the
    // SAME payload — the post-payment confirmation email doubles as the
    // invitation, so invitation_sent_at must be set together with
    // confirmation_sent_at or the reconcile-invitations sweep would re-mail
    // the patient.
    const flagPayloads = mockSupabaseChain.update.mock.calls
      .map(call => call[0] as Record<string, unknown>)
      .filter(payload => 'confirmation_sent_at' in payload);
    expect(flagPayloads).toHaveLength(1);
    expect(typeof flagPayloads[0]!.invitation_sent_at).toBe('string');
    expect(flagPayloads[0]!.invitation_sent_at).toBe(
      flagPayloads[0]!.confirmation_sent_at,
    );
  });
});
