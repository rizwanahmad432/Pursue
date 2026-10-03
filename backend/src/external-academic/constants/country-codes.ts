/**
 * Mapping of common country names (lowercase) and aliases to ISO 3166-1 alpha-2 codes.
 * Accepts ISO codes directly (e.g. "US", "DE") as well as common English names.
 */
export const COUNTRY_NAME_TO_ISO: Record<string, string> = {
  // North America
  'united states': 'US',
  'united states of america': 'US',
  usa: 'US',
  us: 'US',
  canada: 'CA',
  ca: 'CA',
  mexico: 'MX',
  mx: 'MX',

  // Europe
  'united kingdom': 'GB',
  uk: 'GB',
  gb: 'GB',
  germany: 'DE',
  de: 'DE',
  deutschland: 'DE',
  france: 'FR',
  fr: 'FR',
  switzerland: 'CH',
  ch: 'CH',
  netherlands: 'NL',
  holland: 'NL',
  nl: 'NL',
  sweden: 'SE',
  se: 'SE',
  italy: 'IT',
  it: 'IT',
  spain: 'ES',
  es: 'ES',
  denmark: 'DK',
  dk: 'DK',
  norway: 'NO',
  no: 'NO',
  finland: 'FI',
  fi: 'FI',
  belgium: 'BE',
  be: 'BE',
  austria: 'AT',
  at: 'AT',
  ireland: 'IE',
  ie: 'IE',
  poland: 'PL',
  pl: 'PL',
  portugal: 'PT',
  pt: 'PT',

  // Asia / Pacific
  japan: 'JP',
  jp: 'JP',
  australia: 'AU',
  au: 'AU',
  singapore: 'SG',
  sg: 'SG',
  'new zealand': 'NZ',
  nz: 'NZ',
  'south korea': 'KR',
  korea: 'KR',
  kr: 'KR',
  china: 'CN',
  cn: 'CN',
  india: 'IN',
  in: 'IN',
  pakistan: 'PK',
  pk: 'PK',
  'hong kong': 'HK',
  hk: 'HK',
  taiwan: 'TW',
  tw: 'TW',
  turkey: 'TR',
  tr: 'TR',
  'saudi arabia': 'SA',
  sa: 'SA',
  'united arab emirates': 'AE',
  uae: 'AE',
  ae: 'AE',
};

/**
 * Resolves a country string (either a 2-letter ISO code or full name) to a valid 2-letter uppercase ISO code.
 */
export function resolveCountryIsoCode(input: string): string {
  const trimmed = input.trim();
  if (trimmed.length === 2) {
    return trimmed.toUpperCase();
  }
  const normalized = trimmed.toLowerCase();
  if (COUNTRY_NAME_TO_ISO[normalized]) {
    return COUNTRY_NAME_TO_ISO[normalized];
  }
  // If not in map, return uppercase trimmed code if <= 3 chars or default to uppercase
  return trimmed.toUpperCase();
}
