# Integration

## External services

- `src/lib/supabase.ts` serves appointment and credit persistence through Supabase/PostgREST.
- `src/lib/stripe.ts` creates payment links for video appointments; `api/stripe-webhook` records completed payment.
- `src/lib/google-calendar.ts` reads availability and creates calendar events; a local mock provides fictional in-person slots on Wednesdays and Thursdays.
- `src/lib/resend.ts` sends production email; development routes mail through Mailpit using Nodemailer.
- Sentry records production errors when its DSN is configured.

## Calling conventions

- Rescheduled video appointments must deduct applied credits from the Stripe balance.
- Verify existing payment links before sending reminders when partial credits apply.
- Never charge an already paid appointment again.
- Keep service credentials in environment variables, never in client code.
- Stripe simulation requires the local mock configuration and a valid mock webhook token.
- Paid appointment changes must preserve credit and payment invariants; use the established appointment actions rather than direct status changes.
