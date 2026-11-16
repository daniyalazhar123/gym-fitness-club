export interface BrandConfig {
  name: string;
  logo?: string;
  logoDark?: string;
  favicon?: string;
  description: string;
}

export interface ThemeConfig {
  mode: 'dark' | 'light' | 'system';
  colors: {
    primary: string;
    primaryForeground: string;
    secondary: string;
    secondaryForeground: string;
    accent: string;
    accentForeground: string;
    background: string;
    backgroundElevated: string;
    foreground: string;
    foregroundMuted: string;
    card: string;
    cardForeground: string;
    cardBorder: string;
    surface: string;
    surfaceForeground: string;
    surfaceBorder: string;
    muted: string;
    mutedForeground: string;
    border: string;
    borderStrong: string;
    success: string;
    successForeground: string;
    warning: string;
    warningForeground: string;
    destructive: string;
    destructiveForeground: string;
    ring: string;
    ringOffset: string;
  };
  typography: {
    displayFont: string;
    bodyFont: string;
    monoFont: string;
  };
  spacing: {
    base: number;
    containerPadding: number;
    containerPaddingLg: number;
  };
  radius: {
    card: number;
    button: number;
    badge: number;
    input: number;
    image: number;
  };
  shadows: {
    subtle: string;
    sm: string;
    md: string;
    lg: string;
    xl: string;
    '2xl': string;
  };
}

export interface NavigationConfig {
  main: NavigationItem[];
  cta: NavigationCTA;
  mobile: NavigationItem[];
}

export interface NavigationItem {
  name: string;
  href: string;
  external?: boolean;
}

export interface NavigationCTA {
  primary: {
    label: string;
    href: string;
  };
  secondary?: {
    label: string;
    href: string;
  };
}

export interface HeroConfig {
  headline: string;
  subheadline: string;
  primaryCTA: {
    label: string;
    href: string;
  };
  secondaryCTA?: {
    label: string;
    href: string;
  };
  media: {
    type: 'image' | 'video';
    src: string;
    alt: string;
    priority?: boolean;
  };
  badges?: HeroBadge[];
  /** Carousel slides — single source of truth for the hero rotator. */
  slides?: HeroSlide[];
  /** Trust metrics rendered under the hero. Values must be verifiable in this config. */
  stats?: HeroStat[];
}

export interface HeroBadge {
  label: string;
  icon?: string;
}

export interface HeroSlide {
  src: string;
  alt: string;
  headline: string;
  subheadline: string;
  primaryCTA: { label: string; href: string };
  secondaryCTA?: { label: string; href: string };
  badges: HeroBadge[];
}

export interface HeroStat {
  value: string;
  label: string;
}

export interface ValueProp {
  title: string;
  description: string;
  icon?: string;
}

export interface TrustConfig {
  headline: string;
  subheadline?: string;
  values: ValueProp[];
}

export interface ProgramConfig {
  slug: string;
  title: string;
  shortDescription: string;
  description: string;
  category: ProgramCategory;
  difficulty: DifficultyLevel;
  duration: string;
  frequency: string;
  suitableFor: string[];
  features: string[];
  image: {
    src: string;
    alt: string;
  };
  gallery?: { src: string; alt: string }[];
  cta: {
    label: string;
    href: string;
  };
}

export type ProgramCategory =
  | 'strength'
  | 'personal-training'
  | 'functional'
  | 'conditioning'
  | 'mobility'
  | 'group';

export type DifficultyLevel = 'beginner' | 'intermediate' | 'advanced' | 'all-levels';

export const PROGRAM_CATEGORIES: Record<ProgramCategory, { label: string; description: string }> = {
  strength: { label: 'Strength', description: 'Build muscle and power through progressive resistance training' },
  'personal-training': { label: 'Personal Training', description: 'One-on-one coaching tailored to your goals' },
  functional: { label: 'Functional Training', description: 'Improve real-world movement patterns and core stability' },
  conditioning: { label: 'Conditioning', description: 'Enhance cardiovascular endurance and metabolic conditioning' },
  mobility: { label: 'Mobility & Recovery', description: 'Increase range of motion and accelerate recovery' },
  group: { label: 'Group Training', description: 'Energetic coached sessions in a supportive community' },
};

export const DIFFICULTY_LEVELS: Record<DifficultyLevel, { label: string; description: string; color: string }> = {
  beginner: { label: 'Beginner', description: 'New to training or returning after a break', color: 'var(--color-accent)' },
  intermediate: { label: 'Intermediate', description: 'Consistent training experience, ready to progress', color: 'var(--color-primary)' },
  advanced: { label: 'Advanced', description: 'High training age, seeking peak performance', color: 'var(--color-warning)' },
  'all-levels': { label: 'All Levels', description: 'Scalable options for every experience level', color: 'var(--color-secondary)' },
};

export interface TrainerConfig {
  slug: string;
  name: string;
  role: string;
  specializations: string[];
  bio: string;
  certifications: string[];
  experience: string;
  clients: string;
  image: {
    src: string;
    alt: string;
  };
  social?: {
    instagram?: string;
    twitter?: string;
    linkedin?: string;
  };
  programs: string[];
  cta: {
    label: string;
    href: string;
  };
}

export interface MembershipTierConfig {
  id: string;
  name: string;
  tagline: string;
  price: {
    monthly: number;
    annual: number;
    currency: string;
  };
  popular?: boolean;
  features: string[];
  limitations?: string[];
  cta: {
    label: string;
    href: string;
  };
  highlight?: string;
}

export interface MembershipConfig {
  headline: string;
  subheadline: string;
  tiers: MembershipTierConfig[];
  comparison: MembershipComparisonRow[];
  faq: MembershipFAQ[];
  guarantee?: {
    title: string;
    description: string;
  };
}

export interface MembershipComparisonRow {
  feature: string;
  tiers: Record<string, boolean | string>;
}

export interface MembershipFAQ {
  question: string;
  answer: string;
}

export interface FacilityConfig {
  id: string;
  name: string;
  category: FacilityCategory;
  description: string;
  features: string[];
  images: { src: string; alt: string }[];
  capacity?: string;
  hours?: string;
}

export type FacilityCategory =
  | 'training-floor'
  | 'strength'
  | 'functional'
  | 'recovery'
  | 'studio'
  | 'amenities';

export const FACILITY_CATEGORIES: Record<FacilityCategory, { label: string; icon: string }> = {
  'training-floor': { label: 'Training Floor', icon: 'dumbbell' },
  strength: { label: 'Strength Area', icon: 'barbell' },
  functional: { label: 'Functional Zone', icon: 'kettlebell' },
  recovery: { label: 'Recovery Zone', icon: 'heart-pulse' },
  studio: { label: 'Studio', icon: 'users' },
  amenities: { label: 'Amenities', icon: 'shower-head' },
};

export interface ScheduleConfig {
  classes: ScheduleClass[];
  categories: ScheduleCategory[];
  times: string[];
}

export interface ScheduleClass {
  id: string;
  name: string;
  category: string;
  trainer: string;
  day: number;
  time: string;
  duration: number;
  intensity: IntensityLevel;
  capacity: number;
  booked: number;
  location: string;
  description: string;
}

export interface ScheduleCategory {
  id: string;
  name: string;
  color: string;
}

export type IntensityLevel = 'low' | 'moderate' | 'high' | 'very-high';

export const INTENSITY_LEVELS: Record<IntensityLevel, { label: string; color: string; description: string }> = {
  low: { label: 'Low', color: 'var(--color-accent)', description: 'Gentle, recovery-focused' },
  moderate: { label: 'Moderate', color: 'var(--color-primary)', description: 'Balanced effort and recovery' },
  high: { label: 'High', color: 'var(--color-warning)', description: 'Challenging, performance-focused' },
  'very-high': { label: 'Very High', color: 'var(--color-destructive)', description: 'Maximum intensity, peak effort' },
};

export interface ContactConfig {
  headline: string;
  subheadline: string;
  address: {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
  };
  phone: string;
  email: string;
  hours: {
    weekday: string;
    saturday: string;
    sunday: string;
  };
  social: SocialLink[];
  form: ContactFormConfig;
}

export interface SocialLink {
  name: string;
  href: string;
  icon: string;
}

export interface ContactFormConfig {
  fields: ContactFormField[];
  submitLabel: string;
  successMessage: string;
}

export interface ContactFormField {
  name: string;
  label: string;
  type: 'text' | 'email' | 'tel' | 'textarea' | 'select';
  required: boolean;
  placeholder?: string;
  options?: { value: string; label: string }[];
}

export interface JoinConfig {
  headline: string;
  subheadline: string;
  steps: JoinStep[];
  benefits: string[];
  faq: MembershipFAQ[];
}

export interface JoinStep {
  id: string;
  title: string;
  description: string;
  fields: ContactFormField[];
}

export interface NewsletterConfig {
  title: string;
  description: string;
  placeholder: string;
  buttonText: string;
  successMessage: string;
}

export interface SEOConfig {
  title: string;
  description: string;
  ogImage?: string;
  twitterHandle?: string;
  noIndex?: boolean;
}

export interface FeatureFlags {
  enableScheduleBooking: boolean;
  enableTrainerBooking: boolean;
  enableNewsletter: boolean;
  enableBlog: boolean;
  enableVirtualTour: boolean;
  enableMemberPortal: boolean;
}

export interface SiteConfig {
  brand: BrandConfig;
  theme: ThemeConfig;
  navigation: NavigationConfig;
  hero: HeroConfig;
  trust: TrustConfig;
  programs: ProgramConfig[];
  trainers: TrainerConfig[];
  membership: MembershipConfig;
  facilities: FacilityConfig[];
  schedule: ScheduleConfig;
  contact: ContactConfig;
  join: JoinConfig;
  newsletter: NewsletterConfig;
  seo: SEOConfig;
  features: FeatureFlags;
}