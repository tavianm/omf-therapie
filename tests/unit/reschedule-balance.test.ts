import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ReactElement } from 'react';

const h = vi.hoisted(() => ({
  row: {} as Record<string, unknown>,
  updates: [] as {
    patch: Record<string, unknown>;
    filters: [string, unknown][];
  }[],
  selects: [] as string[],
  loseClaim: false,
  sendEmail: vi.fn(),
  createPaymentLink: vi.fn(),
  getSession: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({
  supabaseAdmin: {
    from: () => {
      let patch: Record<string, unknown> | undefined;
      const filters: [string, unknown][] = [];
      const chain = {
        select: (columns = '*') => {
          h.selects.push(columns);
          return chain;
        },
        update: (value: Record<string, unknown>) => {
          patch = value;
          h.updates.push({ patch: value, filters });
          return chain;
        },
        eq: (column: string, value: unknown) => {
          filters.push([column, value]);
          return chain;
        },
        is: () => chain,
        single: async () => {
          if (!patch) return { data: { ...h.row }, error: null };
          if (h.loseClaim && patch.status === 'payment_pending')
            return { data: null, error: { code: 'PGRST116' } };
          h.row = { ...h.row, ...patch };
          return { data: { ...h.row }, error: null };
        },
        then: (resolve: (value: unknown) => void) =>
          resolve({ data: null, error: null }),
      };
      return chain;
    },
  },
}));
vi.mock('@/lib/auth', () => ({ auth: { api: { getSession: h.getSession } } }));
vi.mock('@/lib/authz', () => ({ isAdminSession: () => true }));
vi.mock('@/lib/secure-links', () => ({
  verifySecureLinkToken: () => true,
  createSecureLinkToken: () => 'token',
}));
vi.mock('@/lib/appointment-conflicts', () => ({
  hasAppointmentConflict: vi.fn().mockResolvedValue(false),
}));
vi.mock('@/lib/stripe', () => ({
  createAppointmentPaymentLink: h.createPaymentLink,
  getStripe: () => null,
}));
vi.mock('@/lib/resend', () => ({
  sendEmail: h.sendEmail,
  buildAppointmentConversationSubject: (s: string) => s,
}));
vi.mock('@/lib/google-calendar', () => ({
  createCalendarEvent: vi.fn().mockResolvedValue({ eventId: 'calendar' }),
  updateCalendarEvent: vi.fn().mockResolvedValue(undefined),
  deleteCalendarEvent: vi.fn(),
}));
vi.mock('@/lib/calendar-cache.js', () => ({
  invalidateAvailabilityCache: vi.fn().mockResolvedValue(undefined),
}));
vi.mock('@/lib/appointment-eligibility', () => ({
  isCancellableByTherapist: () => true,
  isCabinetEligibleSlot: () => true,
}));

import { PATCH } from '@/pages/api/appointments/[id]';
import PaymentRequest from '@/emails/PaymentRequest';

const id = '12345678-1234-4234-8234-123456789abc';
const future = '2099-06-10T12:00:00.000Z';

async function callPatch(body: Record<string, unknown>): Promise<Response> {
  return PATCH({
    request: new Request(`https://example.test/api/appointments/${id}/`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    }),
    params: { id },
  } as Parameters<typeof PATCH>[0]);
}

beforeEach(() => {
  vi.clearAllMocks();
  h.updates = [];
  h.selects = [];
  h.loseClaim = false;
  h.row = {
    id,
    patient_name: 'Jeanne Dupont',
    patient_email: 'jeanne@example.test',
    appointment_type: 'individual',
    appointment_mode: 'video',
    duration: 60,
    is_first_session: false,
    base_price: 6500,
    final_price: 6500,
    credit_applied: 2000,
    scheduled_at: '2099-06-01T12:00:00.000Z',
    rescheduled_to: future,
    status: 'rescheduled',
    google_calendar_event_id: 'calendar',
    therapist_notes: null,
  };
  h.getSession.mockResolvedValue(null);
  h.sendEmail.mockResolvedValue({ success: true });
  h.createPaymentLink.mockResolvedValue({
    id: 'pl_1',
    url: 'https://pay.example/link',
  });
});

const accept = () =>
  callPatch({ action: 'accept_reschedule', token: 'x'.repeat(32) });

describe('PATCH accept_reschedule — solde après avoir', () => {
  it('utilise le solde pour Stripe et le montant de la demande de paiement', async () => {
    const response = await accept();
    expect(response.status).toBe(200);
    expect(h.row).toMatchObject({ final_price: 6500, credit_applied: 2000 });
    expect((await accept()).status).toBe(409);
    expect(h.createPaymentLink).toHaveBeenCalledTimes(1);
    expect(h.sendEmail).toHaveBeenCalledTimes(1);
    expect(h.selects[0]).toContain('credit_applied');
    expect(h.createPaymentLink).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 4500 }),
    );
    const email = h.sendEmail.mock.calls[0][0] as {
      react: ReactElement<{ finalPrice: number; stripePaymentUrl: string }>;
    };
    expect(email.react.type).toBe(PaymentRequest);
    expect(email.react.props.finalPrice).toBe(4500);
    expect(email.react.props.stripePaymentUrl).toBe('https://pay.example/link');
    expect(h.updates[0].filters).toContainEqual(['status', 'rescheduled']);
  });

  it('conserve le tarif intégral sans avoir', async () => {
    h.row.credit_applied = 0;
    expect((await accept()).status).toBe(200);
    expect(h.createPaymentLink).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 6500 }),
    );
    expect(
      (
        h.sendEmail.mock.calls[0][0].react as ReactElement<{
          finalPrice: number;
        }>
      ).props.finalPrice,
    ).toBe(6500);
  });

  it('bloque une ancienne proposition portant déjà une référence de paiement', async () => {
    h.row.stripe_payment_intent_id = 'pi_paid';
    expect((await accept()).status).toBe(409);
    expect(h.selects[0]).toContain('stripe_payment_intent_id');
    expect(h.updates).toHaveLength(0);
    expect(h.createPaymentLink).not.toHaveBeenCalled();
  });

  it('refuse un solde nul avant toute mutation ou effet externe', async () => {
    h.row.credit_applied = 6500;
    expect((await accept()).status).toBe(409);
    expect(h.updates).toHaveLength(0);
    expect(h.createPaymentLink).not.toHaveBeenCalled();
    expect(h.sendEmail).not.toHaveBeenCalled();
  });

  it('refuse le rejeu concurrent sans créer de lien ni envoyer de courriel', async () => {
    h.loseClaim = true;
    expect((await accept()).status).toBe(409);
    expect(h.updates[0].filters).toContainEqual(['status', 'rescheduled']);
    expect(h.createPaymentLink).not.toHaveBeenCalled();
    expect(h.sendEmail).not.toHaveBeenCalled();
  });

  it('confirme le présentiel sans créer de lien de paiement', async () => {
    h.row.appointment_mode = 'in-person';
    expect((await accept()).status).toBe(200);
    expect(h.createPaymentLink).not.toHaveBeenCalled();
    expect(h.row.status).toBe('confirmed');
  });

  it('applique aussi le solde lors de la confirmation administrative du report', async () => {
    h.getSession.mockResolvedValue({ user: { id: 'admin' } });
    expect((await callPatch({ action: 'confirm' })).status).toBe(200);
    expect(h.createPaymentLink).toHaveBeenCalledWith(
      expect.objectContaining({ amount: 4500 }),
    );
    expect(h.sendEmail.mock.calls[0][0].react.props.finalPrice).toBe(4500);
  });

  it.each(['reschedule', 'confirm'])(
    'bloque %s sur une vidéo déjà réglée',
    async action => {
      h.row.status = 'payment_received';
      h.getSession.mockResolvedValue({ user: { id: 'admin' } });
      expect((await callPatch({ action, rescheduled_to: future })).status).toBe(
        409,
      );
      expect(h.updates).toHaveLength(0);
      expect(h.createPaymentLink).not.toHaveBeenCalled();
    },
  );

  it('déplace une séance déjà payée sans facturer à nouveau', async () => {
    h.row.status = 'payment_received';
    h.getSession.mockResolvedValue({ user: { id: 'admin' } });
    expect(
      (await callPatch({ action: 'reschedule_paid', rescheduled_to: future }))
        .status,
    ).toBe(200);
    expect(h.createPaymentLink).not.toHaveBeenCalled();
    expect(h.row.status).toBe('payment_received');
    expect(h.row.credit_applied).toBe(2000);
    expect(h.row.final_price).toBe(6500);
  });
});
