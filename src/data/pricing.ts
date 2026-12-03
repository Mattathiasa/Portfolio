// Single source of truth for every number the /estimate page shows.
// Editable from Admin -> Pricing, which overrides this via content/pricing.

export interface PriceFeature {
  id: string;
  label: string;
  note?: string;
  usd: number;
}

export interface PriceTier {
  id: string;
  label: string;
  note?: string;
  factor: number;
}

export interface ProjectTypeConfig {
  id: string;
  label: string;
  blurb: string;
  baseUsd: number;
  perUnitUsd: number;
  unitLabel: string;      // 'pages' | 'screens' | 'modules'
  unitLabelOne: string;   // singular, for the slider readout
  minUnits: number;
  maxUnits: number;
  defaultUnits: number;
  weeksBase: number;
  weeksPerUnit: number;
  mobile?: boolean;       // only mobile types show the platform choice
}

export interface PricingConfig {
  usdToEtb: number;
  rangeSpread: number;    // 0.18 = ±18%
  disclaimer: string;
  projectTypes: ProjectTypeConfig[];
  features: PriceFeature[];
  designTiers: PriceTier[];
  timelineTiers: PriceTier[];
  platformTiers: PriceTier[];
  maintenance: PriceFeature[];
}

export const DEFAULT_PRICING: PricingConfig = {
  usdToEtb: 160,
  rangeSpread: 0.18,
  disclaimer:
    'Indicative only. The final quote depends on scope detail, integrations and design complexity — we settle it on a short call.',

  projectTypes: [
    {
      id: 'website',
      label: 'Website',
      blurb: 'Marketing site, landing page or portfolio. Content-driven, few moving parts.',
      baseUsd: 450, perUnitUsd: 60, unitLabel: 'pages', unitLabelOne: 'page',
      minUnits: 1, maxUnits: 12, defaultUnits: 5,
      weeksBase: 2, weeksPerUnit: 0.3,
    },
    {
      id: 'webapp',
      label: 'Web app',
      blurb: 'Logged-in product with real data — dashboards, bookings, internal tools.',
      baseUsd: 900, perUnitUsd: 90, unitLabel: 'screens', unitLabelOne: 'screen',
      minUnits: 3, maxUnits: 25, defaultUnits: 8,
      weeksBase: 4, weeksPerUnit: 0.4,
    },
    {
      id: 'mobile',
      label: 'Mobile app',
      blurb: 'iOS and/or Android, built with Flutter or React Native and shipped to the stores.',
      baseUsd: 1200, perUnitUsd: 100, unitLabel: 'screens', unitLabelOne: 'screen',
      minUnits: 3, maxUnits: 25, defaultUnits: 8,
      weeksBase: 5, weeksPerUnit: 0.4,
      mobile: true,
    },
    {
      id: 'system',
      label: 'Full system',
      blurb: 'Several connected parts — web + mobile + admin, roles, reporting. Like the Ahaw build.',
      baseUsd: 2000, perUnitUsd: 200, unitLabel: 'modules', unitLabelOne: 'module',
      minUnits: 2, maxUnits: 12, defaultUnits: 4,
      weeksBase: 8, weeksPerUnit: 1,
    },
  ],

  features: [
    { id: 'auth',        label: 'Accounts & user roles',    note: 'Sign-in, permissions, admin vs member',       usd: 180 },
    { id: 'payments',    label: 'Payments',                 note: 'Stripe, Telebirr or Chapa checkout',          usd: 250 },
    { id: 'admin',       label: 'Admin dashboard',          note: 'Manage content and users without a developer', usd: 300 },
    { id: 'cms',         label: 'Content editing (CMS)',    note: 'Edit text and images yourself',               usd: 200 },
    { id: 'realtime',    label: 'Chat or push notifications', note: 'Live messaging, alerts',                    usd: 280 },
    { id: 'maps',        label: 'Maps & location',          note: 'Pins, routes, nearby search',                 usd: 150 },
    { id: 'uploads',     label: 'File & media uploads',     note: 'Photos, documents, video',                    usd: 120 },
    { id: 'i18n',        label: 'Multi-language',           note: 'Amharic + English, or more',                  usd: 150 },
    { id: 'offline',     label: 'Offline support',          note: 'Keeps working with no connection',            usd: 200 },
    { id: 'integrations', label: 'Third-party integrations', note: 'Connect to an API or system you already use', usd: 180 },
    { id: 'analytics',   label: 'Analytics & reports',      note: 'Charts, exports, usage numbers',              usd: 160 },
    { id: 'ai',          label: 'AI features',              note: 'Chat assistant, search, generation',          usd: 350 },
  ],

  designTiers: [
    { id: 'template', label: 'Template-based', note: 'Clean and fast, built on a proven layout', factor: 1 },
    { id: 'custom',   label: 'Custom design',  note: 'Designed around your brand',               factor: 1.25 },
    { id: 'premium',  label: 'Premium + motion', note: 'Bespoke design with animation',          factor: 1.5 },
  ],

  timelineTiers: [
    { id: 'standard', label: 'Standard', note: 'Normal pace',                   factor: 1 },
    { id: 'rush',     label: 'Rush',     note: 'Roughly 30% faster, prioritised', factor: 1.3 },
  ],

  platformTiers: [
    { id: 'ios',     label: 'iOS only',     factor: 1 },
    { id: 'android', label: 'Android only', factor: 1 },
    { id: 'both',    label: 'Both',         note: 'One codebase, two stores',    factor: 1.35 },
  ],

  maintenance: [
    { id: 'none',  label: 'None',      note: 'Hand over and you take it from there', usd: 0 },
    { id: 'm3',    label: '3 months',  note: 'Hosting, fixes and small tweaks',      usd: 300 },
    { id: 'm12',   label: '12 months', note: 'A full year of support',               usd: 1000 },
  ],
};
