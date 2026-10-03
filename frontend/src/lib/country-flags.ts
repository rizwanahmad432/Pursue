/**
 * Country code to flag emoji and name mapping utilities
 */

const COUNTRY_NAME_TO_CODE: Record<string, string> = {
  'united states': 'US',
  'united states of america': 'US',
  'usa': 'US',
  'us': 'US',
  'united kingdom': 'GB',
  'uk': 'GB',
  'great britain': 'GB',
  'gb': 'GB',
  'canada': 'CA',
  'ca': 'CA',
  'germany': 'DE',
  'de': 'DE',
  'switzerland': 'CH',
  'ch': 'CH',
  'japan': 'JP',
  'jp': 'JP',
  'australia': 'AU',
  'au': 'AU',
  'singapore': 'SG',
  'sg': 'SG',
  'france': 'FR',
  'fr': 'FR',
  'netherlands': 'NL',
  'nl': 'NL',
  'sweden': 'SE',
  'se': 'SE',
  'south korea': 'KR',
  'korea': 'KR',
  'kr': 'KR',
  'china': 'CN',
  'cn': 'CN',
  'india': 'IN',
  'in': 'IN',
  'pakistan': 'PK',
  'pk': 'PK',
  'italy': 'IT',
  'it': 'IT',
  'spain': 'ES',
  'es': 'ES',
  'denmark': 'DK',
  'dk': 'DK',
  'norway': 'NO',
  'no': 'NO',
  'finland': 'FI',
  'fi': 'FI',
  'austria': 'AT',
  'at': 'AT',
  'ireland': 'IE',
  'ie': 'IE',
  'new zealand': 'NZ',
  'nz': 'NZ',
  'belgium': 'BE',
  'be': 'BE',
  'israel': 'IL',
  'il': 'IL',
  'brazil': 'BR',
  'br': 'BR',
  'taiwan': 'TW',
  'tw': 'TW',
  'hong kong': 'HK',
  'hk': 'HK',
};

const CODE_TO_FULL_NAME: Record<string, string> = {
  US: 'United States',
  GB: 'United Kingdom',
  CA: 'Canada',
  DE: 'Germany',
  CH: 'Switzerland',
  JP: 'Japan',
  AU: 'Australia',
  SG: 'Singapore',
  FR: 'France',
  NL: 'Netherlands',
  SE: 'Sweden',
  KR: 'South Korea',
  CN: 'China',
  IN: 'India',
  PK: 'Pakistan',
  IT: 'Italy',
  ES: 'Spain',
  DK: 'Denmark',
  NO: 'Norway',
  FI: 'Finland',
  AT: 'Austria',
  IE: 'Ireland',
  NZ: 'New Zealand',
  BE: 'Belgium',
  IL: 'Israel',
  BR: 'Brazil',
  TW: 'Taiwan',
  HK: 'Hong Kong',
};

/**
 * Converts ISO 2-letter country code or common country name to its Unicode flag emoji.
 * Uses regional indicator symbols: 'A' -> 0x1F1E6, offset = 127397.
 */
export function countryCodeToFlagEmoji(countryOrCode?: string | null): string {
  if (!countryOrCode || typeof countryOrCode !== 'string') return '';
  const trimmed = countryOrCode.trim();

  // If 2-letter ISO code
  if (/^[a-zA-Z]{2}$/.test(trimmed)) {
    return String.fromCodePoint(
      ...trimmed
        .toUpperCase()
        .split('')
        .map((c) => 127397 + c.charCodeAt(0))
    );
  }

  // Lookup in name-to-code map
  const cleanKey = trimmed.toLowerCase();
  const code = COUNTRY_NAME_TO_CODE[cleanKey];
  if (code) {
    return String.fromCodePoint(
      ...code
        .toUpperCase()
        .split('')
        .map((c) => 127397 + c.charCodeAt(0))
    );
  }

  return '';
}

/**
 * Extracts or resolves the 2-letter ISO country code.
 */
export function getCountryCode(countryOrCode?: string | null): string {
  if (!countryOrCode || typeof countryOrCode !== 'string') return '';
  const trimmed = countryOrCode.trim();
  if (/^[a-zA-Z]{2}$/.test(trimmed)) {
    return trimmed.toUpperCase();
  }
  const cleanKey = trimmed.toLowerCase();
  return COUNTRY_NAME_TO_CODE[cleanKey] || '';
}

/**
 * Returns flag emoji and friendly display name for a country.
 */
export function getCountryDisplay(countryOrCode?: string | null): {
  flag: string;
  name: string;
} {
  if (!countryOrCode || typeof countryOrCode !== 'string') {
    return { flag: '', name: 'Global' };
  }

  const trimmed = countryOrCode.trim();
  const flag = countryCodeToFlagEmoji(trimmed);

  // If input was a 2-letter code, translate to full name if known
  if (/^[a-zA-Z]{2}$/.test(trimmed)) {
    const fullName = CODE_TO_FULL_NAME[trimmed.toUpperCase()];
    return { flag, name: fullName || trimmed.toUpperCase() };
  }

  return { flag, name: trimmed };
}
