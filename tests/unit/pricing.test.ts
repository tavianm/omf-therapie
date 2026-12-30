import { describe, expect, it } from 'vitest';
import {
  BASE_PRICES,
  PRICE_GRID,
  FIRST_SESSION_DISCOUNT,
  SOLIDARITY_DISCOUNT,
  calculatePrice,
  centsToEuros,
  eurosToCents,
} from '../../src/config/pricing';
import { calculatePrice as serverCalculatePrice } from '../../src/lib/pricing';

describe('pricing contract', () => {
  it('keeps the existing grid and compatibility entry point', () => {
    expect(BASE_PRICES).toEqual({
      individual: { 60: 50, 90: 65 },
      couple: { 60: 75, 90: 90 },
      family: { 60: 85, 90: 100 },
    });
    expect(PRICE_GRID).toBe(BASE_PRICES);
    expect(serverCalculatePrice).toBe(calculatePrice);
    expect([FIRST_SESSION_DISCOUNT, SOLIDARITY_DISCOUNT]).toEqual([15, 10]);
  });
  it('prioritizes solidarity and preserves manual prices', () => {
    expect(calculatePrice('individual', 60, true, true).finalPrice).toBe(40);
    expect(calculatePrice('family', 120, true, true, 42.5).finalPrice).toBe(
      42.5,
    );
    expect(() => calculatePrice('family', 120, false)).toThrow();
  });
  it('converts euros and stored cents without losing fractional euros', () => {
    expect(eurosToCents(42.55)).toBe(4255);
    expect(centsToEuros(4255)).toBe(42.55);
  });
});

import { confirmationPriceCents } from '../../src/config/pricing';
import { formatPrice } from '../../src/emails/_helpers';
import { expandCabinetFacts } from '../../src/utils/cabinetFacts';
import { CABINET_ADDRESS } from '../../src/config/cabinet';

describe('public prices and stored quotes', () => {
  it('uses the same rates for articles, bookings and emails', () => {
    const quote = calculatePrice('couple', 60, true);
    expect(
      expandCabinetFacts(
        '{{cabinet.address}} {{price.couple60}} − {{price.firstDiscount}}',
      ),
    ).toBe(`${CABINET_ADDRESS} ${quote.basePrice} − ${quote.discount}`);
    expect(formatPrice(eurosToCents(quote.finalPrice))).toBe('60€');
    expect(() => expandCabinetFacts('{{price.unknown}}')).toThrow();
  });
  it('keeps the original base and discount even after a rate change', () => {
    const stored = {
      base_price: 6045,
      final_price: 4845,
      is_first_session: true,
    };
    expect(confirmationPriceCents(stored, true, false)).toEqual({
      discount: 1200,
      finalPrice: 4845,
    });
    expect(confirmationPriceCents(stored, false, false).finalPrice).toBe(6045);
    expect(confirmationPriceCents(stored, true, true).finalPrice).toBe(5045);
    expect(formatPrice(stored.final_price)).toBe('48.45€');
  });
  it('caps a requested discount at the manual price', () => {
    expect(
      confirmationPriceCents(
        { base_price: 700, final_price: 700, is_first_session: false },
        true,
        false,
      ),
    ).toEqual({ discount: 700, finalPrice: 0 });
  });
});
