export interface Service {
  n: string;
  title: string;
  slug: string;
  /** route path, e.g. /services/social-media-marketing or /event-management */
  path: string;
  img: string;
  line: string;
  h1: [string, string];
  features: string[] | null;
  event?: boolean;
}

export const SERVICES: Service[] = [
  {
    n: '01', title: 'Premium Event Management', slug: 'event-management', path: '/event-management',
    img: 'service-event.webp', line: 'From concept to execution — we create unforgettable experiences. Corporate events, product launches, brand activations, and large-scale conferences managed with precision and creative flair.',
    h1: ['EVENT', 'MANAGEMENT'], features: null, event: true,
  },
  {
    n: '02', title: 'Social Media Marketing', slug: 'social-media-marketing', path: '/services/social-media-marketing',
    img: 'service-social.webp', line: 'Build an engaged community with strategic social media management and viral content across all platforms.',
    h1: ['SOCIAL MEDIA', 'MARKETING'],
    features: ['Content calendar planning & execution', 'Community engagement & growth strategies', 'Platform-specific content optimization', 'Analytics & performance reporting'],
  },
  {
    n: '03', title: 'Branding & Designing', slug: 'branding-designing', path: '/services/branding-designing',
    img: 'service-brand.webp', line: 'Craft a powerful brand identity with stunning visuals that resonate with your audience.',
    h1: ['BRANDING &', 'DESIGNING'],
    features: ['Logo design & brand guidelines', 'Visual identity systems', 'Marketing collateral design', 'UI/UX design services'],
  },
  {
    n: '04', title: 'Influencer Marketing', slug: 'influencer-marketing', path: '/services/influencer-marketing',
    img: 'service-influencer.webp', line: 'Leverage top influencers to amplify your brand reach and drive authentic engagement.',
    h1: ['INFLUENCER', 'MARKETING'],
    features: ['Influencer discovery & vetting', 'Campaign strategy & management', 'Performance tracking & ROI analysis', 'Long-term partnership building'],
  },
  {
    n: '05', title: 'Video Production', slug: 'video-production', path: '/services/video-production',
    img: 'service-video.webp', line: 'High-quality video content that tells your story and captivates your audience.',
    h1: ['VIDEO', 'PRODUCTION'],
    features: ['Concept development & scripting', 'Professional filming & lighting', 'Post-production & editing', 'Motion graphics & sound design'],
  },
  {
    n: '06', title: 'Performance Marketing', slug: 'performance-marketing', path: '/services/performance-marketing',
    img: 'service-performance.webp', line: 'Data-driven campaigns across Google, Meta, and TikTok that maximize your ROAS.',
    h1: ['PERFORMANCE', 'MARKETING'],
    features: ['Google Ads & Meta Ads management', 'TikTok & emerging platforms', 'Conversion tracking setup', 'Advanced bid optimization'],
  },
  {
    n: '07', title: 'App & Web Development', slug: 'app-web-development', path: '/services/app-web-development',
    img: 'service-web.webp', line: 'Lightning-fast, conversion-optimized websites and apps that turn visitors into customers.',
    h1: ['APP AND WEB', 'DEVELOPMENT'],
    features: ['Responsive web design', 'Progressive web apps (PWA)', 'E-commerce solutions', 'API integrations & custom backend'],
  },
  {
    n: '08', title: 'Google Analytics', slug: 'google-analytics', path: '/services/google-analytics',
    img: 'service-analytics.webp', line: 'Turn data into decisions with advanced analytics setup, tracking, and actionable insights.',
    h1: ['GOOGLE', 'ANALYTICS'],
    features: ['Google Analytics 4 setup & configuration', 'Custom event tracking', 'Conversion tracking & goals', 'Advanced reports & dashboards'],
  },
  {
    n: '09', title: 'SEO Optimization', slug: 'seo-optimization', path: '/services/seo-optimization',
    img: 'service-seo.webp', line: 'Dominate search rankings with data-driven SEO strategies and compelling content.',
    h1: ['SEO', 'OPTIMIZATION'],
    features: ['Technical SEO audit & fixes', 'On-page optimization', 'Content strategy & optimization', 'Link building campaigns'],
  },
];

export const EVENT_OFFER = [
  'Full event planning & coordination',
  'Venue sourcing & vendor management',
  'Technical production & AV',
  'On-site management & post-event analysis',
];

export const EVENT_TYPES: [string, string][] = [
  ['Corporate Events', 'Product launches, conferences, team building, award ceremonies'],
  ['Wedding & Engagement Events', 'Dream weddings, engagements, anniversaries, intimate ceremonies'],
  ['Live Entertainment & Concerts', 'Music festivals, live performances, theater productions, artist tours'],
  ['Private Parties & Celebrations', 'Birthdays, milestone celebrations, family gatherings, VIP events'],
];

export const CASE_STUDIES = [
  { tag: 'Lead Generation', big: '+340%', who: 'TechVenture Co.', text: 'Increase in qualified leads through targeted PPC campaigns' },
  { tag: 'Branding', big: '12x', who: 'StyleHouse', text: 'Return on ad spend within the first 90 days' },
  { tag: 'Publicity', big: '#1', who: 'FinanceHub', text: 'Google ranking for 25+ high-value keywords in 6 months' },
];

export function serviceBySlug(slug: string | undefined): Service | undefined {
  return SERVICES.find((s) => s.slug === slug);
}

export function imgUrl(img: string): string {
  return `${import.meta.env.BASE_URL}img/${img}`;
}
