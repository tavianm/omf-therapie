import { eurosToCents } from '../../../config/pricing';
export const prerender = false;

import type { APIRoute } from 'astro';
import { createElement } from 'react';
import { supabaseAdmin } from '../../../lib/supabase';
import { calculatePrice } from '../../../lib/pricing';
import { sendEmail, buildAppointmentConversationSubject } from '../../../lib/resend';
import AppointmentRequestReceived from '../../../emails/AppointmentRequestReceived';
import AppointmentRequestNotification from '../../../emails/AppointmentRequestNotification';
import type { AppointmentType, AppointmentDuration, AppointmentMode } from '../../../types/appointment';
import { checkRateLimit, rateLimitResponse } from '../../../lib/rate-limit';
import { getParisISOWeekday, isWithinBusinessHours } from '../../../utils/date';
import { hasAppointmentConflict } from '../../../lib/appointment-conflicts';
import { isSchedulingConflictError } from '../../../lib/scheduling-settings';
import { isCabinetEligibleSlot, isPublicModeEligible } from '../../../lib/appointment-eligibility';
import {
  BOOKING_OPEN,
  BOOKING_PAUSED_MESSAGE,
} from '../../../config/booking.config';

// ---------------------------------------------------------------------------
// Validation helpers
// ---------------------------------------------------------------------------

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^(?:\+33|0033|0)[1-9](?:[0-9]{8})$/;
const POSTAL_RE = /^[0-9]{5}$/;

const VALID_TYPES = new Set<string>(['individual', 'couple', 'family']);
const VALID_MODES = new Set<string>(['in-person', 'video']);
const VALID_DURATIONS = new Set<number>([60, 90]);

function errorResponse(status: number, message: string, field?: string): Response {
  return new Response(JSON.stringify({ error: message, field }), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

// ---------------------------------------------------------------------------
// Validation helpers (fonctions locales supprimées — voir src/utils/date.ts)
// ---------------------------------------------------------------------------


// ---------------------------------------------------------------------------

export const POST: APIRoute = async ({ request }) => {
  // Pause des nouvelles demandes (congé maternité) — cf. booking.config.ts.
  // Refus avant TOUT effet de bord (parse, insertion, emails) : masquer le
  // wizard n'est pas une garantie (bundle en cache, appel direct). Le parcours
  // admin (/api/admin/appointments/) et la disponibilité restent ouverts.
  if (!BOOKING_OPEN) return errorResponse(503, BOOKING_PAUSED_MESSAGE);

  // 0. Rate limiting — 5 requêtes par IP sur 15 minutes
  // x-nf-client-connection-ip est défini exclusivement par Netlify (non falsifiable).
  // x-forwarded-for en fallback (leftmost = client-controlled, moins fiable).
  const clientIp =
    request.headers.get('x-nf-client-connection-ip') ??
    request.headers.get('x-forwarded-for')?.split(',').at(-1)?.trim() ??
    'unknown';
  const rl = checkRateLimit(clientIp, 'appointments', { limit: 5, windowSeconds: 900 });
  if (!rl.allowed) return rateLimitResponse(rl.resetAt);

  // 1. Parse body
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return errorResponse(400, 'Corps de requête JSON invalide');
  }

  // 2. Validation des champs
  const {
    patient_name,
    patient_email,
    patient_phone,
    patient_postal_code,
    patient_city,
    patient_reason,
    appointment_type,
    appointment_mode,
    duration,
    is_first_session,
    scheduled_at,
  } = body;

  if (!patient_name || typeof patient_name !== 'string' || patient_name.trim().length < 2 || patient_name.trim().length > 100)
    return errorResponse(422, 'Nom invalide (2-100 caractères requis)', 'patient_name');

  if (!patient_email || typeof patient_email !== 'string' || !EMAIL_RE.test(patient_email))
    return errorResponse(422, 'Adresse email invalide', 'patient_email');

  if (!patient_phone || typeof patient_phone !== 'string' || !PHONE_RE.test(patient_phone.replace(/\s/g, '')))
    return errorResponse(422, 'Numéro de téléphone français invalide', 'patient_phone');

  if (!patient_postal_code || typeof patient_postal_code !== 'string' || !POSTAL_RE.test(patient_postal_code))
    return errorResponse(422, 'Code postal invalide (5 chiffres)', 'patient_postal_code');

  if (!patient_city || typeof patient_city !== 'string' || patient_city.trim().length < 2 || patient_city.trim().length > 100)
    return errorResponse(422, 'Ville invalide', 'patient_city');

  if (!patient_reason || typeof patient_reason !== 'string' || patient_reason.trim().length < 10 || patient_reason.trim().length > 1500)
    return errorResponse(422, 'Le motif doit contenir entre 10 et 1500 caractères', 'patient_reason');

  if (!appointment_type || !VALID_TYPES.has(appointment_type as string))
    return errorResponse(422, 'Type de thérapie invalide', 'appointment_type');

  if (!appointment_mode || !VALID_MODES.has(appointment_mode as string))
    return errorResponse(422, 'Mode de consultation invalide', 'appointment_mode');

  if (!duration || !VALID_DURATIONS.has(duration as number))
    return errorResponse(422, 'Durée invalide (60 ou 90 minutes)', 'duration');

  if (typeof is_first_session !== 'boolean')
    return errorResponse(422, 'Champ première séance invalide', 'is_first_session');

  if (!scheduled_at || typeof scheduled_at !== 'string')
    return errorResponse(422, 'Date de rendez-vous manquante', 'scheduled_at');

  const scheduledDate = new Date(scheduled_at as string);
  if (isNaN(scheduledDate.getTime()))
    return errorResponse(422, 'Format de date invalide', 'scheduled_at');

  // La date doit être dans le futur (> now + 1h)
  if (scheduledDate.getTime() < Date.now() + 60 * 60 * 1000)
    return errorResponse(422, 'Le rendez-vous doit être pris au moins 1 heure à l\'avance', 'scheduled_at');

  // 3. Règles métier
  if (
    getParisISOWeekday(scheduledDate) > 5 ||
    !isWithinBusinessHours(scheduled_at, duration as number)
  )
    return errorResponse(422, 'Le créneau est en dehors des horaires d\'ouverture (8h-12h et 14h-19h).');

  // 4. Anti-doublon : vérifier qu'aucun rdv (incluant reports proposés) ne chevauche ce créneau
  const slotEnd = new Date(scheduledDate.getTime() + (duration as number) * 60 * 1000);

  try {
    const mode = appointment_mode as AppointmentMode;
    const isCabinet = await isCabinetEligibleSlot(scheduled_at);
    if (!isPublicModeEligible(mode, isCabinet)) {
      const message = mode === 'in-person'
        ? 'Les rendez-vous en présentiel ne sont pas disponibles sur ce créneau.'
        : 'Les rendez-vous en téléconsultation ne sont pas disponibles sur ce créneau.';
      return errorResponse(422, message, 'scheduled_at');
    }

    const hasConflict = await hasAppointmentConflict({
      slotStartIso: scheduledDate.toISOString(),
      slotEndIso: slotEnd.toISOString(),
    });

    if (hasConflict) {
      return errorResponse(409, 'Ce créneau n\'est plus disponible. Veuillez sélectionner un autre horaire.');
    }
  } catch (conflictError) {
    console.error('[appointments] Erreur vérification du créneau:', conflictError);
    return errorResponse(500, 'Erreur lors de la vérification du créneau');
  }

  // 5. Calcul du prix (en centimes)
  const pricing = calculatePrice(
    appointment_type as AppointmentType,
    duration as AppointmentDuration,
    is_first_session as boolean,
  );

  // 6. Insertion en base
  const { data: inserted, error: insertError } = await supabaseAdmin
    .from('appointments')
    .insert({
      patient_name: (patient_name as string).trim(),
      patient_email: (patient_email as string).toLowerCase().trim(),
      patient_phone: (patient_phone as string).replace(/\s/g, ''),
      patient_postal_code: patient_postal_code as string,
      patient_city: (patient_city as string).trim(),
      patient_reason: (patient_reason as string).trim(),
      appointment_type: appointment_type as AppointmentType,
      appointment_mode: appointment_mode as AppointmentMode,
      duration: duration as AppointmentDuration,
      is_first_session: is_first_session as boolean,
      base_price: eurosToCents(pricing.basePrice),
      discount: eurosToCents(pricing.discount),
      final_price: eurosToCents(pricing.finalPrice),
      scheduled_at: scheduledDate.toISOString(),
      status: 'pending',
    })
    .select()
    .single();

  if (insertError || !inserted) {
    console.error('[appointments] Erreur insertion:', insertError);
    // Trigger 015 : le créneau mord sur la marge d'une séance adjacente.
    if (isSchedulingConflictError(insertError)) {
      return errorResponse(409, 'Ce créneau vient d\'être pris ou tombe dans la marge entre les séances. Veuillez sélectionner un autre horaire.');
    }
    return errorResponse(500, 'Erreur lors de l\'enregistrement du rendez-vous');
  }

  // 7. Emails en parallèle — awaités pour éviter la fermeture anticipée
  // des connexions réseau lors de l'arrêt de la fonction Netlify.
  const baseUrl = import.meta.env.BETTER_AUTH_URL ?? 'https://omf-therapie.fr';

  await Promise.allSettled([
    sendEmail({
      to: inserted.patient_email,
      threadKey: `appointment:${inserted.id}:patient`,
      subject: buildAppointmentConversationSubject(
        'Votre demande de rendez-vous a bien été reçue',
        inserted.id,
      ),
      react: createElement(AppointmentRequestReceived, {
        patientName: inserted.patient_name,
        appointmentType: inserted.appointment_type,
        appointmentMode: inserted.appointment_mode,
        scheduledAt: inserted.scheduled_at,
        duration: inserted.duration,
        finalPrice: inserted.final_price,
        isFirstSession: inserted.is_first_session,
      }),
    }),
    sendEmail({
      to: import.meta.env.ADMIN_EMAIL,
      subject: `Nouvelle demande de rendez-vous — ${inserted.patient_name}`,
      react: createElement(AppointmentRequestNotification, {
        patientName: inserted.patient_name,
        patientEmail: inserted.patient_email,
        patientPhone: inserted.patient_phone,
        patientPostalCode: inserted.patient_postal_code,
        patientCity: inserted.patient_city,
        patientReason: inserted.patient_reason,
        appointmentType: inserted.appointment_type,
        appointmentMode: inserted.appointment_mode,
        scheduledAt: inserted.scheduled_at,
        duration: inserted.duration,
        finalPrice: inserted.final_price,
        isFirstSession: inserted.is_first_session,
        dashboardUrl: `${baseUrl}/mes-rdvs/`,
      }),
    }),
  ]);

  // 8. Réponse 201 — ne retourner que les champs utiles au patient
  // (jamais therapist_notes, stripe_*, video_link — champs admin-only)
  const publicAppointment = {
    id: inserted.id,
    patient_name: inserted.patient_name,
    patient_email: inserted.patient_email,
    appointment_type: inserted.appointment_type,
    appointment_mode: inserted.appointment_mode,
    duration: inserted.duration,
    is_first_session: inserted.is_first_session,
    final_price: inserted.final_price,
    scheduled_at: inserted.scheduled_at,
    status: inserted.status,
    created_at: inserted.created_at,
  };

  return new Response(
    JSON.stringify({
      appointment: publicAppointment,
      message: 'Votre demande a bien été enregistrée.',
    }),
    {
      status: 201,
      headers: { 'Content-Type': 'application/json' },
    },
  );
};
