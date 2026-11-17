import type {
  BrandConfig,
  ThemeConfig,
  NavigationConfig,
  HeroConfig,
  TrustConfig,
  ProgramConfig,
  TrainerConfig,
  MembershipConfig,
  FacilityConfig,
  ScheduleConfig,
  ContactConfig,
  JoinConfig,
  NewsletterConfig,
  SEOConfig,
  FeatureFlags,
  SiteConfig,
} from './types';

export const brandConfig: BrandConfig = {
  name: 'AURA FITNESS',
  description: 'Ultra-luxury, high-performance Gym & Fitness Club. World-class coaching, science-backed programming, and premium facilities.',
};

export const themeConfig: ThemeConfig = {
  mode: 'dark',
  colors: {
    primary: '#F97316',
    primaryForeground: '#0F172A',
    secondary: '#FB923C',
    secondaryForeground: '#0F172A',
    accent: '#22C55E',
    accentForeground: '#0F172A',
    background: '#0F172A',
    backgroundElevated: '#111827',
    foreground: '#F8FAFC',
    foregroundMuted: '#94A3B8',
    card: '#1E293B',
    cardForeground: '#F8FAFC',
    cardBorder: '#334155',
    surface: '#1E293B',
    surfaceForeground: '#F8FAFC',
    surfaceBorder: '#334155',
    muted: '#334155',
    mutedForeground: '#64748B',
    border: '#334155',
    borderStrong: '#475569',
    success: '#22C55E',
    successForeground: '#0F172A',
    warning: '#F59E0B',
    warningForeground: '#0F172A',
    destructive: '#EF4444',
    destructiveForeground: '#FFFFFF',
    ring: '#F97316',
    ringOffset: '#0F172A',
  },
  typography: {
    displayFont: 'Barlow Condensed, sans-serif',
    bodyFont: 'Barlow, sans-serif',
    monoFont: 'JetBrains Mono, monospace',
  },
  spacing: {
    base: 4,
    containerPadding: 24,
    containerPaddingLg: 32,
  },
  radius: {
    card: 16,
    button: 12,
    badge: 8,
    input: 10,
    image: 12,
  },
  shadows: {
    subtle: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    sm: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    md: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
    lg: '0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)',
    xl: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    '2xl': '0 25px 50px -12px rgb(0 0 0 / 0.25)',
  },
};

export const navigationConfig: NavigationConfig = {
  main: [
    { name: 'Programs', href: '/programs' },
    { name: 'Trainers', href: '/trainers' },
    { name: 'Classes', href: '/classes' },
    { name: 'Membership', href: '/membership' },
    { name: 'Facilities', href: '/facilities' },
  ],
  cta: {
    primary: { label: 'Get Started', href: '/join' },
    secondary: { label: 'Log In', href: '/login' },
  },
  mobile: [
    { name: 'Programs', href: '/programs' },
    { name: 'Trainers', href: '/trainers' },
    { name: 'Classes', href: '/classes' },
    { name: 'Membership', href: '/membership' },
    { name: 'Facilities', href: '/facilities' },
    { name: 'About', href: '/about' },
    { name: 'Contact', href: '/contact' },
  ],
};

export const heroConfig: HeroConfig = {
  headline: 'Train with Purpose.\nAchieve Beyond Limits.',
  subheadline: 'World-class coaching, science-backed programming, and a community that pushes you forward. This is fitness elevated.',
  primaryCTA: { label: 'Start Your Journey', href: '/join' },
  secondaryCTA: { label: 'Explore Programs', href: '/programs' },
  media: {
    type: 'image',
    src: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1920&q=80',
    alt: 'Athlete performing Olympic lift in premium gym facility',
    priority: true,
  },
  badges: [
    { label: 'Personal Coaching' },
    { label: '24 Weekly Classes' },
    { label: 'Open 5AM–11PM' },
  ],
  // Single source of truth for the hero rotator.
  slides: [
    {
      src: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1920',
      alt: 'Athlete performing Olympic lift in premium gym facility',
      headline: 'Train with Purpose.\nAchieve Beyond Limits.',
      subheadline: 'World-class coaching, science-backed programming, and a community that pushes you forward. This is fitness elevated.',
      primaryCTA: { label: 'Start Your Journey', href: '/join' },
      secondaryCTA: { label: 'Explore Programs', href: '/programs' },
      badges: [
        { label: 'Personal Coaching' },
        { label: '24 Weekly Classes' },
        { label: 'Open 5AM–11PM' },
      ],
    },
    {
      src: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1920',
      alt: 'Strength training area with Olympic platforms',
      headline: 'Build Raw Strength.\nMaster the Fundamentals.',
      subheadline: 'Olympic platforms, calibrated plates, and expert coaching. The strongest version of you starts here.',
      primaryCTA: { label: 'Join Strength Hall', href: '/programs?category=strength' },
      secondaryCTA: { label: 'View Facilities', href: '/facilities' },
      badges: [
        { label: 'Olympic Platforms' },
        { label: 'Calibrated Plates' },
        { label: 'Competition Grade' },
      ],
    },
    {
      src: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=1920',
      alt: 'Recovery suite with sauna and cold plunge',
      headline: 'Recover Like a Pro.\nAdapt Faster.',
      subheadline: 'Infrared sauna, cold plunge, compression therapy, and massage. Recovery is where growth happens.',
      primaryCTA: { label: 'Experience Recovery', href: '/facilities#recovery' },
      secondaryCTA: { label: 'Elite Membership', href: '/membership' },
      badges: [
        { label: 'Infrared Sauna' },
        { label: 'Cold Plunge' },
        { label: 'Compression Therapy' },
      ],
    },
  ],
  // Honest, verifiable metrics — derived from the data defined in this file.
  stats: [
    { value: '24', label: 'Weekly Classes' },
    { value: '7', label: 'Training Zones' },
    { value: '4', label: 'Expert Coaches' },
    { value: '5AM–11PM', label: 'Weekday Hours' },
  ],
};

export const trustConfig: TrustConfig = {
  headline: 'Why Members Choose Us',
  subheadline: 'Not just a gym. A performance ecosystem designed for results.',
  values: [
    {
      title: 'Expert Coaching',
      description: 'Certified trainers with advanced specializations in strength, conditioning, and rehabilitation.',
    },
    {
      title: 'Science-Based Programming',
      description: 'Periodized training plans built on exercise physiology research, not trends.',
    },
    {
      title: 'Premium Facilities',
      description: 'Olympic platforms, turf zones, recovery suites, and cutting-edge equipment.',
    },
    {
      title: 'Community Driven',
      description: 'Supportive environment where every member is known, not just a number.',
    },
  ],
};

export const programsConfig: ProgramConfig[] = [
  {
    slug: 'strength-foundations',
    title: 'Strength Foundations',
    shortDescription: 'Master the fundamental movement patterns and build a resilient base of strength.',
    description: 'A 12-week progressive program designed to teach proper technique on the squat, deadlift, press, and pull. Perfect for beginners or those returning to training after a break. Focuses on movement quality, structural balance, and sustainable progress.',
    category: 'strength',
    difficulty: 'beginner',
    duration: '12 weeks',
    frequency: '3–4 sessions/week',
    suitableFor: ['New to resistance training', 'Returning after extended break', 'Want to master technique'],
    features: [
      'Progressive linear periodization',
      'Video technique library included',
      'Weekly check-in with coach',
      'Mobility warm-up protocols',
      'Nutrition fundamentals guide',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1200',
      alt: 'Athlete performing back squat with proper form',
    },
    gallery: [
      { src: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1200', alt: 'Squat technique' },
      { src: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1200', alt: 'Deadlift setup' },
    ],
    cta: { label: 'View Program Details', href: '/programs/strength-foundations' },
  },
  {
    slug: 'powerbuilding',
    title: 'Powerbuilding',
    shortDescription: 'Combine powerlifting strength with bodybuilding aesthetics for complete physical development.',
    description: 'Hybrid program blending heavy compound lifts with targeted hypertrophy work. Designed for intermediate lifters who want to get stronger while building an impressive physique. Uses undulating periodization to manage fatigue.',
    category: 'strength',
    difficulty: 'intermediate',
    duration: '16 weeks',
    frequency: '4 sessions/week',
    suitableFor: ['1+ years training experience', 'Want strength and size', 'Comfortable with RPE/RIR'],
    features: [
      'Undulating periodization model',
      'Main lift + accessory structure',
      'Autoregulated progression',
      'Deload weeks programmed',
      'Peak week protocol included',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1200',
      alt: 'Athlete performing bench press',
    },
    cta: { label: 'View Program Details', href: '/programs/powerbuilding' },
  },
  {
    slug: 'functional-performance',
    title: 'Functional Performance',
    shortDescription: 'Train like an athlete. Improve movement quality, power output, and real-world capability.',
    description: 'Multi-planar training incorporating Olympic lifting variations, plyometrics, carries, and unilateral work. Builds transferable strength and reduces injury risk. Used by tactical athletes and weekend warriors alike.',
    category: 'functional',
    difficulty: 'intermediate',
    duration: '12 weeks',
    frequency: '3–4 sessions/week',
    suitableFor: ['Athletes and active adults', 'Want movement quality', 'Injury prevention focus'],
    features: [
      'Tri-planar movement patterns',
      'Power development protocols',
      'Unilateral strength emphasis',
      'Energy system conditioning',
      'Movement assessment included',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1200',
      alt: 'Athlete performing kettlebell flow',
    },
    cta: { label: 'View Program Details', href: '/programs/functional-performance' },
  },
  {
    slug: 'metabolic-conditioning',
    title: 'Metabolic Conditioning',
    shortDescription: 'High-intensity interval training scientifically designed for fat loss and conditioning.',
    description: 'Evidence-based HIIT protocols targeting both aerobic and anaerobic systems. Sessions range from 10–30 minutes with precise work:rest ratios. Includes heart rate zone guidance and recovery monitoring.',
    category: 'conditioning',
    difficulty: 'all-levels',
    duration: '8 weeks',
    frequency: '3 sessions/week',
    suitableFor: ['Time-efficient training', 'Fat loss goal', 'Cardiovascular health'],
    features: [
      'Mixed modality intervals',
      'Heart rate zone prescriptions',
      'RPE-based scaling options',
      'Recovery tracking',
      'Minimal equipment options',
    ],
image: {
      src: 'https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=1200',
      alt: 'Athlete performing battle rope intervals',
    },
    cta: { label: 'View Program Details', href: '/programs/metabolic-conditioning' },
  },
  {
    slug: 'mobility-restoration',
    title: 'Mobility Restoration',
    shortDescription: 'Systematic approach to restoring joint range of motion and movement capacity.',
    description: 'Daily 15-minute protocols targeting common restriction patterns: hips, thoracic spine, shoulders, ankles. Combines PAILs/RAILs, end-range isometrics, and controlled articular rotations. Ideal as standalone or training adjunct.',
    category: 'mobility',
    difficulty: 'beginner',
    duration: 'ongoing',
    frequency: 'Daily 15 min',
    suitableFor: ['Desk workers', 'Athletes with restrictions', 'Post-injury (cleared)'],
    features: [
      'Joint-by-joint approach',
      'CARs daily routine',
      'PAILs/RAILs progressions',
      'Pre/post training modules',
      'Progress tracking tools',
    ],
image: {
      src: 'https://images.unsplash.com/photo-1506126613408-eca07ce68773?q=80&w=1200',
      alt: 'Person performing hip mobility drill',
    },
    cta: { label: 'View Program Details', href: '/programs/mobility-restoration' },
  },
  {
    slug: 'group-strength',
    title: 'Group Strength',
    shortDescription: 'Coached small-group sessions combining strength, conditioning, and community energy.',
    description: 'Semi-private training (max 8) with individualized load selection within a shared program structure. Coach adjusts complexity and intensity per member. Progressive 6-week blocks with testing weeks.',
    category: 'group',
    difficulty: 'all-levels',
    duration: '6-week blocks',
    frequency: '2–3 sessions/week',
    suitableFor: ['Want coaching + community', 'Need accountability', 'Variable experience levels'],
    features: [
      'Max 8 participants',
      'Individualized load selection',
      'Progressive block structure',
      'In-session coaching cues',
      'Community challenges',
    ],
    image: {
      src: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=1200',
      alt: 'Small group training session',
    },
    cta: { label: 'View Program Details', href: '/programs/group-strength' },
  },
];

export const trainersConfig: TrainerConfig[] = [
  {
    slug: 'marcus-rodriguez',
    name: 'Marcus Rodriguez',
    role: 'Head Strength Coach',
    specializations: ['Powerlifting', 'Olympic Weightlifting', 'Athletic Development'],
    bio: 'Marcus has coached national-level powerlifters and Division I athletes. His approach blends conjugate periodization with velocity-based training. Former competitive powerlifter (1984lb total at 220). CSCS, USAW-L2, Certified Strength Coach.',
    certifications: ['CSCS', 'USAW Level 2', 'Precision Nutrition Level 1', 'FMS Level 2'],
    experience: '12+ years',
    clients: '500+',
    image: {
      src: '/trainers/marcus-rodriguez.jpg',
      alt: 'Marcus Rodriguez, Head Strength Coach',
    },
    social: {
      instagram: 'https://instagram.com',
      linkedin: 'https://linkedin.com',
    },
    programs: ['strength-foundations', 'powerbuilding'],
    cta: { label: 'Book Consultation', href: '/trainers/marcus-rodriguez' },
  },
  {
    slug: 'sarah-chen',
    name: 'Sarah Chen',
    role: 'Performance & Mobility Specialist',
    specializations: ['Movement Quality', 'Injury Prevention', 'Recovery Optimization'],
    bio: 'Sarah bridges the gap between rehabilitation and performance. Doctor of Physical Therapy with a focus on sports medicine. Uses DNS, FRC, and PRI frameworks. Former collegiate gymnast.',
    certifications: ['DPT', 'FRCms', 'DNS Certified', 'PRI Trained', 'SFMA'],
    experience: '8+ years',
    clients: '300+',
    image: {
      src: '/trainers/sarah-chen.jpg',
      alt: 'Sarah Chen, Performance & Mobility Specialist',
    },
    social: {
      instagram: 'https://instagram.com',
      twitter: 'https://twitter.com',
    },
    programs: ['mobility-restoration', 'functional-performance'],
    cta: { label: 'Book Assessment', href: '/trainers/sarah-chen' },
  },
  {
    slug: 'james-mitchell',
    name: 'James Mitchell',
    role: 'Conditioning & Metabolic Coach',
    specializations: ['HIIT Programming', 'Energy Systems', 'Fat Loss'],
    bio: 'James designs conditioning programs used by tactical athletes and endurance competitors. Masters in Exercise Physiology. Research background in metabolic flexibility and lactate kinetics. Former Marine Corps fitness instructor.',
    certifications: ['MS Exercise Physiology', 'NSCA-CPT', 'TSAC-F', 'Brett Jones StrongFirst'],
    experience: '10+ years',
    clients: '400+',
    image: {
      src: '/trainers/james-mitchell.jpg',
      alt: 'James Mitchell, Conditioning & Metabolic Coach',
    },
    social: {
      instagram: 'https://instagram.com',
      linkedin: 'https://linkedin.com',
    },
    programs: ['metabolic-conditioning', 'group-strength'],
    cta: { label: 'Book Consultation', href: '/trainers/james-mitchell' },
  },
  {
    slug: 'elena-vargas',
    name: 'Elena Vargas',
    role: 'Personal Training Director',
    specializations: ['Body Composition', 'Lifestyle Integration', 'Behavior Change'],
    bio: 'Elena specializes in sustainable transformations for busy professionals. Combines resistance training, habit-based nutrition, and stress management. 90%+ client retention rate. Precision Nutrition Master Coach.',
    certifications: ['PN Master Coach', 'NASM-CPT', 'CES', 'BBS', 'Sleep Science Coach'],
    experience: '15+ years',
    clients: '800+',
    image: {
      src: '/trainers/elena-vargas.jpg',
      alt: 'Elena Vargas, Personal Training Director',
    },
    social: {
      instagram: 'https://instagram.com',
      linkedin: 'https://linkedin.com',
    },
    programs: ['strength-foundations', 'group-strength'],
    cta: { label: 'Start Transformation', href: '/trainers/elena-vargas' },
  },
];

export const membershipConfig: MembershipConfig = {
  headline: 'Choose Your Path',
  subheadline: 'Transparent pricing. No hidden fees. Cancel anytime. All tiers include facility access.',
  tiers: [
    {
      id: 'essential',
      name: 'Essential',
      tagline: 'Full facility access for self-directed training',
      price: { monthly: 79, annual: 790, currency: 'USD' },
      features: [
        'Unlimited facility access during staffed hours',
        'All cardio and strength equipment',
        'Locker rooms and showers',
        'Member app with workout tracking',
        '2 guest passes/month',
        'Member pricing on workshops',
      ],
      limitations: ['Classes not included', 'Personal training not included'],
      cta: { label: 'Start Essential', href: '/join?plan=essential' },
    },
    {
      id: 'performance',
      name: 'Performance',
      tagline: 'Classes + coaching for guided progress',
      price: { monthly: 149, annual: 1490, currency: 'USD' },
      popular: true,
      features: [
        'Everything in Essential',
        'Unlimited group classes (all types)',
        'Monthly 30-min coach check-in',
        'Program library access',
        'InBody scans quarterly',
        '4 guest passes/month',
        'Priority class booking',
        'Recovery zone access',
      ],
      cta: { label: 'Start Performance', href: '/join?plan=performance' },
      highlight: 'Most Popular',
    },
    {
      id: 'elite',
      name: 'Elite',
      tagline: 'Complete coaching experience with personalization',
      price: { monthly: 299, annual: 2990, currency: 'USD' },
      features: [
        'Everything in Performance',
        'Weekly 1-on-1 coaching (30 min)',
        'Fully individualized programming',
        'Nutrition coaching included',
        'Monthly InBody + movement screen',
        'Unlimited guest privileges',
        'Extended-hours facility access (keycard)',
        'Concierge scheduling',
        'Quarterly goal review session',
      ],
      cta: { label: 'Apply for Elite', href: '/join?plan=elite' },
    },
  ],
  comparison: [
    { feature: 'Facility Access', tiers: { essential: true, performance: true, elite: true } },
    { feature: 'Group Classes', tiers: { essential: false, performance: true, elite: true } },
    { feature: 'Coach Check-ins', tiers: { essential: false, performance: 'Monthly', elite: 'Weekly' } },
    { feature: 'Personalized Program', tiers: { essential: false, performance: false, elite: true } },
    { feature: 'Nutrition Coaching', tiers: { essential: false, performance: false, elite: true } },
    { feature: 'Body Composition Scans', tiers: { essential: false, performance: 'Quarterly', elite: 'Monthly' } },
    { feature: 'Recovery Zone', tiers: { essential: false, performance: true, elite: true } },
    { feature: 'Extended Hours Access', tiers: { essential: false, performance: false, elite: true } },
    { feature: 'Guest Passes/mo', tiers: { essential: '2', performance: '4', elite: 'Unlimited' } },
  ],
  faq: [
    {
      question: 'Can I change tiers later?',
      answer: 'Yes. Upgrade anytime — prorated. Downgrade at next billing cycle. No penalties.',
    },
    {
      question: 'Is there a contract?',
      answer: 'Month-to-month for monthly plans. Annual plans save ~17% and auto-renew unless cancelled 30 days prior.',
    },
    {
      question: 'What if I travel?',
      answer: 'All tiers include reciprocal access at partner locations nationwide. Elite includes an extended partner network.',
    },
    {
      question: 'Are classes really unlimited?',
      answer: 'Yes. Performance and Elite members can book unlimited classes. Booking opens 7 days ahead (Performance) / 14 days (Elite).',
    },
    {
      question: 'What payment methods accepted?',
      answer: 'Major credit/debit cards, ACH for annual. HSA/FSA eligible with provider letter.',
    },
  ],
  guarantee: {
    title: '30-Day Experience Guarantee',
    description: 'If you\'re not satisfied within your first 30 days, we\'ll refund your first month — no questions asked.',
  },
};

export const facilitiesConfig: FacilityConfig[] = [
  {
    id: 'main-floor',
    name: 'Main Training Floor',
    category: 'training-floor',
    description: '15,000 sq ft of open training space with dedicated zones for every modality.',
    features: [
      '12 Olympic platforms with Eleiko bars/bumpers',
      '6 Power racks (Rogue, Sorinex)',
      'Dumbbells 5–150lb (Urethane)',
      'Cable stations (6 dual-adjustable)',
      'Plate-loaded leverage machines',
      'Turf sprint lane (30 yd)',
    ],
    images: [
      { src: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?q=80&w=1200', alt: 'Main training floor overview' },
      { src: 'https://images.unsplash.com/photo-1517836357463-d25dfeac3438?q=80&w=1200', alt: 'Olympic platforms' },
    ],
    capacity: '80 athletes',
    hours: '5AM–11PM daily',
  },
  {
    id: 'strength-hall',
    name: 'Strength Hall',
    category: 'strength',
    description: 'Dedicated heavy lifting area with competition-grade equipment.',
    features: [
      '4 Competition powerlifting combos',
      'Monolift, deadlift jacks, specialty bars',
      'Calibrated plates (kg & lb)',
      'Chalk stations, belt rack, wrist wraps',
      'Video analysis setup',
      'PR bell tradition',
    ],
    images: [
      { src: 'https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=1200', alt: 'Strength hall powerlifting area' },
    ],
    capacity: '24 lifters',
    hours: '5AM–11PM daily',
  },
  {
    id: 'functional-zone',
    name: 'Functional Training Zone',
    category: 'functional',
    description: 'Multi-modal space for kettlebells, calisthenics, strongman, and movement work.',
    features: [
      'Kettlebells 8–48kg (competition)',
      'Rings, parallel bars, climb rope',
      'Sled track (40 yd) with prowler sleds',
      'Sandbags, stones, yoke, farmers handles',
      'Wall balls, slam balls, plyo boxes',
      'Open floor for flow work',
    ],
    images: [
      { src: 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=1200', alt: 'Functional zone with kettlebells and sleds' },
    ],
    capacity: '30 athletes',
    hours: '5AM–11PM daily',
  },
  {
    id: 'recovery-suite',
    name: 'Recovery Suite',
    category: 'recovery',
    description: 'Evidence-based recovery modalities to accelerate adaptation and reduce soreness.',
    features: [
      'Normatec compression (4 units)',
      'Infrared sauna (2-person)',
      'Cold plunge (39°F, 2-person)',
      'Massage therapy rooms (3)',
      'Percussive therapy stations',
      'Compression boots + foam rolling zone',
    ],
    images: [
      { src: 'https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?q=80&w=1200', alt: 'Recovery suite with sauna and cold plunge' },
    ],
    capacity: '12 concurrent',
    hours: '6AM–10PM daily',
  },
  {
    id: 'studio-a',
    name: 'Studio A — Cycle & HIIT',
    category: 'studio',
    description: 'Premium cycling theater with performance metrics and immersive lighting.',
    features: [
      '30 Stages SC3 bikes with power meters',
      'Individual & leaderboard displays',
      'Surround sound, programmable lighting',
      'Climate controlled',
      'Shower-equipped changing',
    ],
    images: [
      { src: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=1200', alt: 'Cycling studio with bikes' },
    ],
    capacity: '30 riders',
    hours: 'Per class schedule',
  },
  {
    id: 'studio-b',
    name: 'Studio B — Strength & Mobility',
    category: 'studio',
    description: 'Versatile studio for coached strength, mobility, yoga, and specialty workshops.',
    features: [
      'Sprung hardwood floor',
      'Wall-mounted rigs (retractable)',
      'Mirror wall, ballet barres',
      'Prop storage (blocks, straps, bolsters)',
      'AV system for virtual programming',
    ],
    images: [
      { src: 'https://images.unsplash.com/photo-1571902943202-507ec2618e8f?q=80&w=1200', alt: 'Mobility studio with props' },
    ],
    capacity: '25 participants',
    hours: 'Per class schedule',
  },
  {
    id: 'amenities',
    name: 'Member Amenities',
    category: 'amenities',
    description: 'Premium amenities that make daily training seamless.',
    features: [
      'Luxury locker rooms (keyless entry)',
      'Rainfall showers, premium toiletries',
      'Towel service (Elite tier)',
      'Steam rooms (M/W)',
      'Hydration stations (filtered, chilled)',
      'Co-working lounge with WiFi',
      'Healthy café (protein, smoothies, bowls)',
    ],
    images: [
      { src: 'https://images.unsplash.com/photo-1556909114-f6e7ad7d3136?q=80&w=1200', alt: 'Premium locker room amenities' },
    ],
    hours: '5AM–11PM daily',
  },
];

export const scheduleConfig: ScheduleConfig = {
  // NOTE: `booked` values are legacy demo data. The classes page displays
  // LIVE availability from /api/bookings/availability and ignores this field.
  classes: [
    { id: 'c1', name: 'Strength Foundations', category: 'Strength', trainer: 'Marcus Rodriguez', day: 1, time: '06:00', duration: 60, intensity: 'moderate', capacity: 12, booked: 8, location: 'Strength Hall', description: 'Fundamental barbell technique and progressive loading' },
    { id: 'c2', name: 'Metabolic Conditioning', category: 'Conditioning', trainer: 'James Mitchell', day: 1, time: '07:00', duration: 45, intensity: 'high', capacity: 20, booked: 15, location: 'Main Floor', description: 'Mixed-modal intervals for conditioning' },
    { id: 'c3', name: 'Mobility Flow', category: 'Mobility', trainer: 'Sarah Chen', day: 1, time: '12:00', duration: 45, intensity: 'low', capacity: 20, booked: 12, location: 'Studio B', description: 'Joint mobility and movement preparation' },
    { id: 'c4', name: 'Olympic Weightlifting', category: 'Strength', trainer: 'Marcus Rodriguez', day: 1, time: '17:30', duration: 90, intensity: 'high', capacity: 8, booked: 6, location: 'Strength Hall', description: 'Snatch, clean & jerk technique' },
    { id: 'c5', name: 'Group Strength', category: 'Group', trainer: 'Elena Vargas', day: 1, time: '18:30', duration: 60, intensity: 'moderate', capacity: 12, booked: 10, location: 'Main Floor', description: 'Coached semi-private strength block' },
    { id: 'c6', name: 'HIIT Cycle', category: 'Conditioning', trainer: 'James Mitchell', day: 2, time: '06:00', duration: 45, intensity: 'very-high', capacity: 30, booked: 22, location: 'Studio A', description: 'Power-based interval cycling' },
    { id: 'c7', name: 'Functional Performance', category: 'Functional', trainer: 'Sarah Chen', day: 2, time: '07:00', duration: 60, intensity: 'high', capacity: 16, booked: 11, location: 'Functional Zone', description: 'Multi-planar power and stability' },
    { id: 'c8', name: 'Yoga for Athletes', category: 'Mobility', trainer: 'Sarah Chen', day: 2, time: '12:00', duration: 60, intensity: 'low', capacity: 25, booked: 18, location: 'Studio B', description: 'Recovery-focused yoga sequence' },
    { id: 'c9', name: 'Powerbuilding', category: 'Strength', trainer: 'Marcus Rodriguez', day: 2, time: '17:30', duration: 75, intensity: 'high', capacity: 10, booked: 7, location: 'Strength Hall', description: 'Strength + hypertrophy hybrid' },
    { id: 'c10', name: 'Metabolic Conditioning', category: 'Conditioning', trainer: 'James Mitchell', day: 2, time: '18:30', duration: 45, intensity: 'high', capacity: 20, booked: 14, location: 'Main Floor', description: 'Anaerobic capacity intervals' },
    { id: 'c11', name: 'Strength Foundations', category: 'Strength', trainer: 'Marcus Rodriguez', day: 3, time: '06:00', duration: 60, intensity: 'moderate', capacity: 12, booked: 9, location: 'Strength Hall', description: 'Fundamental barbell technique' },
    { id: 'c12', name: 'Mobility Flow', category: 'Mobility', trainer: 'Sarah Chen', day: 3, time: '12:00', duration: 45, intensity: 'low', capacity: 20, booked: 14, location: 'Studio B', description: 'Joint mobility and movement prep' },
    { id: 'c13', name: 'Group Strength', category: 'Group', trainer: 'Elena Vargas', day: 3, time: '18:30', duration: 60, intensity: 'moderate', capacity: 12, booked: 11, location: 'Main Floor', description: 'Semi-private coached session' },
    { id: 'c14', name: 'HIIT Cycle', category: 'Conditioning', trainer: 'James Mitchell', day: 4, time: '06:00', duration: 45, intensity: 'very-high', capacity: 30, booked: 25, location: 'Studio A', description: 'High-intensity interval cycling' },
    { id: 'c15', name: 'Functional Performance', category: 'Functional', trainer: 'Sarah Chen', day: 4, time: '07:00', duration: 60, intensity: 'high', capacity: 16, booked: 12, location: 'Functional Zone', description: 'Athletic movement patterns' },
    { id: 'c16', name: 'Olympic Weightlifting', category: 'Strength', trainer: 'Marcus Rodriguez', day: 4, time: '17:30', duration: 90, intensity: 'high', capacity: 8, booked: 5, location: 'Strength Hall', description: 'Advanced technique session' },
    { id: 'c17', name: 'Metabolic Conditioning', category: 'Conditioning', trainer: 'James Mitchell', day: 4, time: '18:30', duration: 45, intensity: 'high', capacity: 20, booked: 16, location: 'Main Floor', description: 'Threshold intervals' },
    { id: 'c18', name: 'Strength Foundations', category: 'Strength', trainer: 'Marcus Rodriguez', day: 5, time: '06:00', duration: 60, intensity: 'moderate', capacity: 12, booked: 8, location: 'Strength Hall', description: 'Week 3 progression' },
    { id: 'c19', name: 'Group Strength', category: 'Group', trainer: 'Elena Vargas', day: 5, time: '18:30', duration: 60, intensity: 'moderate', capacity: 12, booked: 9, location: 'Main Floor', description: 'End-of-week strength' },
    { id: 'c20', name: 'HIIT Cycle', category: 'Conditioning', trainer: 'James Mitchell', day: 6, time: '08:00', duration: 45, intensity: 'very-high', capacity: 30, booked: 28, location: 'Studio A', description: 'Weekend warrior special' },
    { id: 'c21', name: 'Mobility Restoration', category: 'Mobility', trainer: 'Sarah Chen', day: 6, time: '10:00', duration: 60, intensity: 'low', capacity: 25, booked: 20, location: 'Studio B', description: 'Weekly reset and recovery' },
    { id: 'c22', name: 'Open Gym + Coach', category: 'Strength', trainer: 'Marcus Rodriguez', day: 6, time: '12:00', duration: 120, intensity: 'moderate', capacity: 20, booked: 12, location: 'Main Floor', description: 'Supervised open training' },
    { id: 'c23', name: 'Yoga for Athletes', category: 'Mobility', trainer: 'Sarah Chen', day: 7, time: '09:00', duration: 75, intensity: 'low', capacity: 25, booked: 15, location: 'Studio B', description: 'Weekly recovery and reset' },
    { id: 'c24', name: 'Functional Performance', category: 'Functional', trainer: 'Sarah Chen', day: 7, time: '11:00', duration: 60, intensity: 'moderate', capacity: 16, booked: 10, location: 'Functional Zone', description: 'Movement quality focus' },
  ],
  categories: [
    { id: 'strength', name: 'Strength', color: 'var(--color-primary)' },
    { id: 'conditioning', name: 'Conditioning', color: 'var(--color-warning)' },
    { id: 'mobility', name: 'Mobility', color: 'var(--color-accent)' },
    { id: 'functional', name: 'Functional', color: 'var(--color-secondary)' },
    { id: 'group', name: 'Group', color: '#8B5CF6' },
  ],
  times: ['06:00', '07:00', '08:00', '09:00', '10:00', '11:00', '12:00', '17:30', '18:30'],
};

// PLACEHOLDER CONTACT DATA — replace before launch.
// phone: 555 number (reserved for fiction), email: RFC 2606 reserved domain.
// The address below is fictional; set the real location here.
export const contactConfig: ContactConfig = {
  headline: 'Get in Touch',
  subheadline: 'Questions about membership, training, or facilities? We\'d love to hear from you.',
  address: {
    street: '1250 Fitness Boulevard',
    city: 'San Francisco',
    state: 'CA',
    zip: '94105',
    country: 'USA',
  },
  phone: '+1 (555) 000-0000',
  email: 'contact@example.com',
  hours: {
    weekday: '5:00 AM – 11:00 PM',
    saturday: '6:00 AM – 10:00 PM',
    sunday: '7:00 AM – 9:00 PM',
  },
  social: [
    { name: 'Instagram', href: 'https://instagram.com', icon: 'instagram' },
    { name: 'Facebook', href: 'https://facebook.com', icon: 'facebook' },
    { name: 'Twitter', href: 'https://twitter.com', icon: 'twitter' },
    { name: 'YouTube', href: 'https://youtube.com', icon: 'youtube' },
  ],
  form: {
    fields: [
      { name: 'name', label: 'Full Name', type: 'text', required: true, placeholder: 'John Smith' },
      { name: 'email', label: 'Email Address', type: 'email', required: true, placeholder: 'john@email.com' },
      { name: 'phone', label: 'Phone Number', type: 'tel', required: false, placeholder: '+1 (555) 000-0000' },
      { name: 'inquiry', label: 'Inquiry Type', type: 'select', required: true, options: [
        { value: 'membership', label: 'Membership Questions' },
        { value: 'training', label: 'Personal Training' },
        { value: 'classes', label: 'Class Schedule' },
        { value: 'facilities', label: 'Facility Tour' },
        { value: 'corporate', label: 'Corporate Wellness' },
        { value: 'other', label: 'Other' },
      ]},
      { name: 'message', label: 'Message', type: 'textarea', required: true, placeholder: 'How can we help you?' },
    ],
    submitLabel: 'Send Message',
    successMessage: 'Thank you! We\'ll respond within 24 hours.',
  },
};

export const joinConfig: JoinConfig = {
  headline: 'Start Your Membership',
  subheadline: 'Choose a tier, complete the form, and begin training today. No commitment required to start.',
  steps: [
    {
      id: 'plan',
      title: 'Select Plan',
      description: 'Choose the membership tier that fits your goals.',
      fields: [
        { name: 'plan', label: 'Membership Plan', type: 'select', required: true, options: [
          { value: 'essential', label: 'Essential — $79/mo' },
          { value: 'performance', label: 'Performance — $149/mo (Popular)' },
          { value: 'elite', label: 'Elite — $299/mo' },
        ]},
        { name: 'billing', label: 'Billing Cycle', type: 'select', required: true, options: [
          { value: 'monthly', label: 'Monthly' },
          { value: 'annual', label: 'Annual (coming soon)' },
        ]},
      ],
    },
    {
      id: 'personal',
      title: 'Your Information',
      description: 'We\'ll create your member profile.',
      fields: [
        { name: 'firstName', label: 'First Name', type: 'text', required: true, placeholder: 'John' },
        { name: 'lastName', label: 'Last Name', type: 'text', required: true, placeholder: 'Smith' },
        { name: 'email', label: 'Email', type: 'email', required: true, placeholder: 'john@email.com' },
        { name: 'phone', label: 'Phone', type: 'tel', required: true, placeholder: '+1 (555) 000-0000' },
        { name: 'dob', label: 'Date of Birth', type: 'text', required: true, placeholder: 'MM/DD/YYYY' },
        { name: 'emergencyContact', label: 'Emergency Contact Name', type: 'text', required: true, placeholder: 'Jane Smith' },
        { name: 'emergencyPhone', label: 'Emergency Contact Phone', type: 'tel', required: true, placeholder: '+1 (555) 000-0001' },
      ],
    },
    {
      id: 'goals',
      title: 'Training Goals',
      description: 'Help us match you with the right coach and program.',
      fields: [
        { name: 'experience', label: 'Training Experience', type: 'select', required: true, options: [
          { value: 'beginner', label: 'Beginner (0–1 year)' },
          { value: 'intermediate', label: 'Intermediate (1–3 years)' },
          { value: 'advanced', label: 'Advanced (3+ years)' },
        ]},
        { name: 'goals', label: 'Primary Goals', type: 'select', required: true, options: [
          { value: 'strength', label: 'Build Strength' },
          { value: 'hypertrophy', label: 'Build Muscle' },
          { value: 'fat-loss', label: 'Lose Fat' },
          { value: 'conditioning', label: 'Improve Conditioning' },
          { value: 'mobility', label: 'Improve Mobility' },
          { value: 'performance', label: 'Athletic Performance' },
          { value: 'general', label: 'General Health' },
        ]},
        { name: 'injuries', label: 'Current Injuries/Limitations', type: 'textarea', required: false, placeholder: 'Any injuries or movement restrictions we should know about?' },
        { name: 'preferredTimes', label: 'Preferred Training Times', type: 'select', required: false, options: [
          { value: 'morning', label: 'Early Morning (5–8 AM)' },
          { value: 'midday', label: 'Midday (11 AM–2 PM)' },
          { value: 'evening', label: 'Evening (5–8 PM)' },
          { value: 'flexible', label: 'Flexible' },
        ]},
      ],
    },
    {
      id: 'review',
      title: 'Review & Confirm',
      description: 'Review your selections and submit.',
      fields: [],
    },
  ],
  benefits: [
    'No enrollment fee',
    'Cancel anytime (monthly plans)',
    '30-day experience guarantee',
    'Free facility tour before committing',
    'Member app access from day one',
  ],
  faq: [
    {
      question: 'Do I need to sign a long-term contract?',
      answer: 'No. Monthly plans are month-to-month. Annual plans offer savings but can be cancelled with 30 days notice.',
    },
    {
      question: 'Can I try before I commit?',
      answer: 'Yes. We offer a complimentary 7-day trial pass. Schedule a tour and we\'ll activate it for you.',
    },
    {
      question: 'What\'s the cancellation policy?',
      answer: 'Monthly: cancel anytime, effective end of billing period. Annual: 30-day notice, prorated refund for unused months.',
    },
    {
      question: 'Is personal training included?',
      answer: 'Performance tier includes monthly coach check-ins. Elite includes weekly 1-on-1 sessions. Personal training packages available separately for Essential.',
    },
  ],
};

export const newsletterConfig: NewsletterConfig = {
  title: 'Stay Updated',
  description: 'Get fitness tips, program updates, and exclusive offers.',
  placeholder: 'Enter your email',
  buttonText: 'Subscribe',
  successMessage: 'Check your inbox to confirm your subscription.',
};

export const seoConfig: SEOConfig = {
  title: 'Fitness Club — Premium Training, Expert Coaching, World-Class Facilities',
  description: 'Experience fitness elevated. Expert coaching, science-backed programs, and premium facilities in San Francisco. Start your 7-day trial today.',
  ogImage: 'https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=1200&q=80',
  twitterHandle: '@fitnessclub',
};

export const featureFlags: FeatureFlags = {
  enableScheduleBooking: false,
  enableTrainerBooking: false,
  enableNewsletter: true,
  enableBlog: false,
  enableVirtualTour: false,
  enableMemberPortal: false,
};

export const siteConfig: SiteConfig = {
  brand: brandConfig,
  theme: themeConfig,
  navigation: navigationConfig,
  hero: heroConfig,
  trust: trustConfig,
  programs: programsConfig,
  trainers: trainersConfig,
  membership: membershipConfig,
  facilities: facilitiesConfig,
  schedule: scheduleConfig,
  contact: contactConfig,
  join: joinConfig,
  newsletter: newsletterConfig,
  seo: seoConfig,
  features: featureFlags,
};

export const config = siteConfig;
export default siteConfig;