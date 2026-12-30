/**
 * Grille tarifaire OMF Thérapie
 * Tarifs en vigueur pour les séances de thérapie.
 */

export type AppointmentType = 'individual' | 'couple' | 'family';
/** Standard durations used by the patient booking flow — do not extend. */
export type AppointmentDuration = 60 | 90;
/** Any positive integer duration in minutes — used by the admin flow only. */
export type AdminDuration = number;
export type AppointmentMode = 'in-person' | 'video';

export interface PricingResult {
  /** Prix de base en euros */
  basePrice: number;
  /** Remise en euros (0, 10 ou 15) */
  discount: number;
  /** Prix final à payer */
  finalPrice: number;
  /** Label lisible, ex: "65€ (–15€ première séance)" ou "65€" */
  label: string;
}

// ---------------------------------------------------------------------------
// Grille tarifaire
// ---------------------------------------------------------------------------

/** Prix de base par type × durée (en euros) */
export const BASE_PRICES: Record<
  AppointmentType,
  Record<AppointmentDuration, number>
> = {
  individual: { 60: 50, 90: 65 },
  couple: { 60: 75, 90: 90 },
  family: { 60: 85, 90: 100 },
};

/** Backward-compatible name for the price grid, in euros. */
export const PRICE_GRID = BASE_PRICES;

/** Convert euros to integer cents at storage/payment boundaries. */
export function eurosToCents(euros: number): number {
  return Math.round(euros * 100);
}

/** Convert stored cents to euros for pricing calculations. */
export function centsToEuros(cents: number): number {
  return cents / 100;
}

/** Réduction première séance (en euros) */
export const FIRST_SESSION_DISCOUNT = 15;

/** Réduction tarif solidaire (RSA / ASS / Étudiant) en euros */
export const SOLIDARITY_DISCOUNT = 10;

// ---------------------------------------------------------------------------
// Fonctions pures
// ---------------------------------------------------------------------------

/**
 * Calcule le tarif d'une séance.
 *
 * Les remises sont mutuellement exclusives : `isSolidarity` est prioritaire.
 * Si `overridePrice` est fourni (flux admin), il court-circuite la grille tarifaire :
 * aucune remise n'est appliquée et le prix final est exactement `overridePrice`.
 *
 * @param type           - Type de thérapie
 * @param duration       - Durée en minutes (60 ou 90 pour le flux patient)
 * @param isFirstSession - Appliquer la réduction première séance (−15€)
 * @param isSolidarity   - Appliquer le tarif solidaire (−10€, RSA/ASS/Étudiant)
 * @param overridePrice  - Tarif manuel en euros (admin uniquement) — ignore la grille
 */
export function calculatePrice(
  type: AppointmentType,
  duration: number,
  isFirstSession: boolean,
  isSolidarity = false,
  overridePrice?: number,
): PricingResult {
  if (overridePrice !== undefined) {
    return {
      basePrice: overridePrice,
      discount: 0,
      finalPrice: overridePrice,
      label: `${overridePrice}€ (tarif manuel)`,
    };
  }

  const basePrice = BASE_PRICES[type]?.[duration as AppointmentDuration];
  if (basePrice === undefined) {
    throw new Error(
      `Durée ${duration} min non couverte par la grille tarifaire — utiliser overridePrice`,
    );
  }
  const discount = isSolidarity
    ? SOLIDARITY_DISCOUNT
    : isFirstSession
      ? FIRST_SESSION_DISCOUNT
      : 0;
  const finalPrice = basePrice - discount;

  const label = isSolidarity
    ? `${finalPrice}€ (–${discount}€ tarif solidaire)`
    : discount > 0
      ? `${finalPrice}€ (–${discount}€ première séance)`
      : `${finalPrice}€`;

  return { basePrice, discount, finalPrice, label };
}

/**
 * Retourne le label lisible d'un type de thérapie.
 *
 * @example getTypeLabel('individual') // → 'Thérapie individuelle'
 */
export function getTypeLabel(type: AppointmentType): string {
  const labels: Record<AppointmentType, string> = {
    individual: 'Thérapie individuelle',
    couple: 'Thérapie de couple',
    family: 'Thérapie familiale',
  };
  return labels[type];
}

/**
 * Retourne le label lisible d'un mode de consultation.
 *
 * @example getModeLabel('in-person') // → 'Présentiel (cabinet)'
 * @example getModeLabel('video')     // → 'Téléconsultation'
 */
export function getModeLabel(mode: AppointmentMode): string {
  const labels: Record<AppointmentMode, string> = {
    'in-person': 'Présentiel (cabinet)',
    video: 'Téléconsultation',
  };
  return labels[mode];
}

interface StoredQuote {
  base_price: number;
  final_price: number;
  is_first_session: boolean;
}

// Confirmation starts from the original quote, including custom durations.
// Both admin clients submit their default flags even when nothing changed.
export function confirmationPriceCents(
  quote: StoredQuote,
  firstSession: boolean,
  solidarity: boolean,
) {
  const unchanged = firstSession === quote.is_first_session && !solidarity;
  const requested = solidarity
    ? SOLIDARITY_DISCOUNT
    : firstSession
      ? FIRST_SESSION_DISCOUNT
      : 0;
  const finalPrice = unchanged
    ? quote.final_price
    : Math.max(0, quote.base_price - eurosToCents(requested));
  return { discount: quote.base_price - finalPrice, finalPrice };
}
