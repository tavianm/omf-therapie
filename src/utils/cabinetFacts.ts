import { CABINET_ADDRESS } from '../config/cabinet';
import { BASE_PRICES, FIRST_SESSION_DISCOUNT } from '../config/pricing';

const rates = Object.values(BASE_PRICES).flatMap(row => Object.values(row));
const facts = new Map<string, string | number>([
  ['cabinet.address', CABINET_ADDRESS],
  ['price.couple60', BASE_PRICES.couple[60]],
  ['price.couple90', BASE_PRICES.couple[90]],
  ['price.firstDiscount', FIRST_SESSION_DISCOUNT],
  ['price.min', Math.min(...rates)],
  ['price.max', Math.max(...rates)],
]);

// Keep article text, reading time and the rendered Markdown in sync.
export function expandCabinetFacts(
  text: string,
  format: 'text' | 'html' = 'text',
): string {
  return text.replace(
    /\{\{((?:cabinet|price)\.[\w.]+)\}\}/g,
    (_, key: string) => {
      const value = facts.get(key);
      if (value === undefined) throw new Error(`Unknown cabinet fact: ${key}`);
      const raw = String(value);
      return format === 'html'
        ? raw
            .replaceAll('&', '&amp;')
            .replaceAll('<', '&lt;')
            .replaceAll('>', '&gt;')
            .replaceAll('"', '&quot;')
            .replaceAll("'", '&#39;')
        : raw;
    },
  );
}
