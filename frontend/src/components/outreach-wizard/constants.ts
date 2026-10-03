export const TARGET_DEGREES = [
  { value: 'PhD', label: 'PhD / Doctorate' },
  { value: 'Masters', label: 'Master’s Degree (MS / MSc / MRes)' },
  { value: 'Bachelors', label: 'Bachelor’s Degree (Undergraduate Research)' },
];

export const TARGET_FIELDS = [
  'Machine Learning',
  'Artificial Intelligence',
  'Robotics',
  'Computer Systems',
  'Natural Language Processing',
  'Computer Vision',
  'Bioinformatics',
  'Computational Biology',
  'Distributed Systems',
  'Quantum Computing',
  'Physics',
  'Reinforcement Learning',
  'Control Systems',
  'Cybersecurity',
  'Data Science',
  'Human-Computer Interaction',
  'Software Engineering',
  'Biomedical Engineering',
  'Neuroscience',
  'Materials Science',
];

export interface CountryOption {
  name: string;
  code: string;
  flag: string;
}

export const COUNTRIES_LIST: CountryOption[] = [
  { name: 'United States', code: 'US', flag: '🇺🇸' },
  { name: 'Germany', code: 'DE', flag: '🇩🇪' },
  { name: 'United Kingdom', code: 'GB', flag: '🇬🇧' },
  { name: 'Canada', code: 'CA', flag: '🇨🇦' },
  { name: 'Switzerland', code: 'CH', flag: '🇨🇭' },
  { name: 'Japan', code: 'JP', flag: '🇯🇵' },
  { name: 'Australia', code: 'AU', flag: '🇦🇺' },
  { name: 'Singapore', code: 'SG', flag: '🇸🇬' },
  { name: 'France', code: 'FR', flag: '🇫🇷' },
  { name: 'Netherlands', code: 'NL', flag: '🇳🇱' },
  { name: 'Sweden', code: 'SE', flag: '🇸🇪' },
  { name: 'South Korea', code: 'KR', flag: '🇰🇷' },
  { name: 'China', code: 'CN', flag: '🇨🇳' },
  { name: 'India', code: 'IN', flag: '🇮🇳' },
  { name: 'Pakistan', code: 'PK', flag: '🇵🇰' },
  { name: 'Italy', code: 'IT', flag: '🇮🇹' },
  { name: 'Spain', code: 'ES', flag: '🇪🇸' },
  { name: 'Denmark', code: 'DK', flag: '🇩🇰' },
  { name: 'Norway', code: 'NO', flag: '🇳🇴' },
  { name: 'Finland', code: 'FI', flag: '🇫🇮' },
  { name: 'Austria', code: 'AT', flag: '🇦🇹' },
  { name: 'Ireland', code: 'IE', flag: '🇮🇪' },
  { name: 'New Zealand', code: 'NZ', flag: '🇳🇿' },
];
