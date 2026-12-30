import { getStripe, isStripeMock } from './stripe';
import type { Appointment } from '../types/appointment';

type StoredLink = Pick<Appointment, 'id'> &
  Partial<
    Pick<Appointment, 'stripe_payment_link_id' | 'stripe_payment_link_url'>
  >;

// Links created before #207 may still charge the full fare. Never resend
// a link for a partially credited session unless Stripe confirms its balance.
export async function verifyCreditLink(
  appt: StoredLink,
  due: number,
): Promise<void> {
  const id = appt.stripe_payment_link_id;
  if (!id || isStripeMock())
    throw new Error('Stripe payment link cannot be verified');
  const stripe = getStripe();
  if (!stripe) throw new Error('Stripe client unavailable');
  const link = await stripe.paymentLinks.retrieve(id, {
    expand: ['line_items'],
  });
  const items = link.line_items;
  if (
    !link.active ||
    link.url !== appt.stripe_payment_link_url ||
    link.metadata.appointment_id !== appt.id ||
    !items ||
    items.has_more ||
    items.data.length !== 1 ||
    items.data[0].currency !== 'eur' ||
    items.data[0].amount_total !== due
  ) {
    throw new Error(
      'Stripe payment link does not match the appointment balance',
    );
  }
}
