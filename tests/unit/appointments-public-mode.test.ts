import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  from: vi.fn(),
  fetchManualSlots: vi.fn(),
  hasAppointmentConflict: vi.fn(),
}));

vi.mock('@/lib/supabase', () => ({ supabaseAdmin: { from: mocks.from } }));
vi.mock('@/lib/manual-slots.js', () => ({ fetchManualSlots: mocks.fetchManualSlots }));
vi.mock('@/lib/appointment-conflicts', () => ({ hasAppointmentConflict: mocks.hasAppointmentConflict }));
vi.mock('@/lib/resend', () => ({ sendEmail: vi.fn(), buildAppointmentConversationSubject: vi.fn() }));

type PostHandler = import('@/pages/api/appointments/index')['POST'];

async function book(scheduled_at: string): Promise<Response> {
  const { POST } = await import('@/pages/api/appointments/index');
  return POST({
    request: new Request('https://example.test/api/appointments/', {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-nf-client-connection-ip': '192.0.2.184' },
      body: JSON.stringify({
        patient_name: 'Patiente Test', patient_email: 'test@example.test', patient_phone: '0612345678',
        patient_postal_code: '75001', patient_city: 'Paris', patient_reason: 'Un motif de consultation',
        appointment_type: 'individual', appointment_mode: 'video', duration: 60,
        is_first_session: true, scheduled_at,
      }),
    }),
  } as Parameters<PostHandler>[0]);
}

describe('public video scheduling', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2027-01-01T10:00:00Z'));
    mocks.from.mockReset();
    mocks.fetchManualSlots.mockReset().mockResolvedValue([]);
    mocks.hasAppointmentConflict.mockReset().mockResolvedValue(true);
  });
  afterEach(() => vi.useRealTimers());

  it.each(['2027-01-05T09:00:00Z', '2027-01-06T09:00:00Z'])(
    'rejects video on a default cabinet day (%s)', async date => {
      const response = await book(date);
      expect(response.status).toBe(422);
      expect(await response.json()).toMatchObject({ field: 'scheduled_at', error: expect.stringContaining('téléconsultation') });
      expect(mocks.hasAppointmentConflict).not.toHaveBeenCalled();
      expect(mocks.from).not.toHaveBeenCalled();
    },
  );

  it('rejects video during a manual cabinet half-day', async () => {
    mocks.fetchManualSlots.mockResolvedValue([{ slot_date: '2027-01-04', period: 'morning' }]);
    const response = await book('2027-01-04T09:00:00Z');
    expect(response.status).toBe(422);
    expect(await response.json()).toMatchObject({ field: 'scheduled_at', error: expect.stringContaining('téléconsultation') });
    expect(mocks.hasAppointmentConflict).not.toHaveBeenCalled();
    expect(mocks.from).not.toHaveBeenCalled();
  });

  it('checks conflicts for an eligible video slot', async () => {
    const response = await book('2027-01-04T09:00:00Z');
    expect(response.status).toBe(409);
    expect(mocks.hasAppointmentConflict).toHaveBeenCalledOnce();
    expect(mocks.from).not.toHaveBeenCalled();
  });
});
