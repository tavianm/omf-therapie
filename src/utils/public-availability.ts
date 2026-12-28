export const PUBLIC_SEARCH_WEEKS = 8;
export const PUBLIC_DISPLAY_WEEKS = 4;

const DAY_MS = 24 * 60 * 60 * 1000;
const SEARCH_DAYS = PUBLIC_SEARCH_WEEKS * 7;

export function getPublicAvailabilityRange(now: Date) {
  const start = new Date(now);
  start.setUTCHours(0, 0, 0, 0);

  return {
    start,
    // Cover the search horizon of any request made on the same UTC day.
    end: new Date(start.getTime() + (SEARCH_DAYS + 1) * DAY_MS),
    searchEnd: new Date(now.getTime() + SEARCH_DAYS * DAY_MS),
  };
}

export function buildPublicAvailabilityCacheKey(
  mode: string,
  duration: number,
  rangeStart: Date,
): string {
  return `public:${mode}:${duration}:${rangeStart.toISOString().slice(0, 10)}`;
}
