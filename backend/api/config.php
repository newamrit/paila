<?php
/**
 * Paila Nepal API — configuration
 * Edit the DB constants to match your cPanel MySQL database.
 */

const DB_HOST = 'localhost';
const DB_NAME = 'pailanepal_db';          // cPanel database name
const DB_USER = 'pailanepal_user';        // cPanel database user
const DB_PASS = 'CHANGE_ME_STRONG_PASS';  // cPanel database password

/** Secret used to sign admin auth tokens — change to a long random string. */
const TOKEN_SECRET = 'change-me-to-a-long-random-string-64-chars-minimum';
const TOKEN_TTL    = 43200; // 12 hours

/** Allowed CORS origins. Lock to your domain in production. */
const CORS_ORIGINS = ['*'];

/** Fallback site settings, merged with whatever is stored in the `settings` table. */
const DEFAULT_SETTINGS = [
  'siteName'    => 'Paila Nepal',
  'tagline'     => 'Treks · Tours · Safaris',
  'logoUrl'     => '',
  'stampLogo'   => '',   /* emblem inside the rotating stamp; falls back to logoUrl */
  'heroKicker'  => 'Chabahil · Kathmandu · Est. 2012',
  'heroTitle'   => 'The Himalaya keeps its promises. So do we.',
  'heroSub'     => 'Paila means “step” in Nepali. One honest step at a time, our Sherpa and Tamang guides have walked 4,800+ travellers to the roof of the world — and home again.',
  'phone'       => '+977 1 4481 762',
  'whatsapp'    => '9779801234567',
  'email'       => 'namaste@pailanepal.com',
  'address'     => 'Paila House, Chabahil Marg, Chabahil, Kathmandu 44600, Nepal',
  'hours'       => 'Sun – Fri · 9:00 – 18:00 NPT',
  'license'     => 'Govt. Reg. No. 1287/069 · TAAN #2214 · NMA #0451',
  'facebook'    => 'https://facebook.com/pailanepal',
  'instagram'   => 'https://instagram.com/pailanepal',
  'youtube'     => 'https://youtube.com/@pailanepal',
  'years'       => 12,
  'trekkers'    => 4800,
  'routes'      => 60,
  'successRate' => 98,
  'tickerText'  => 'BOOKINGS OPEN FOR SPRING 2026 — EBC & ANNAPURNA DEPARTURES FILLING',
  'sections'    => [
    'ticker' => true, 'bookingCta' => true,
    'pagePackages' => true, 'pageBlogs' => true, 'pageAbout' => true, 'pageContact' => true,
    'searchWidget' => true, 'marquee' => true, 'featured' => true, 'programs' => true,
    'whyUs' => true, 'testimonials' => true, 'faq' => true, 'homeBlogs' => true, 'cta' => true,
    'flags' => true, 'skyline' => true, 'footerSocials' => true, 'whatsapp' => true,
  ],
  'homeHeadings' => [
    'featured'     => ['kicker' => 'Featured trails',      'title' => 'Routes our guides ::never tire of.',        'sub' => ''],
    'programs'     => ['kicker' => 'Customized programs',  'title' => 'Built for ::groups, not just travellers.',  'sub' => 'Two fully customisable formats — one for students, one for teams.'],
    'whyUs'        => ['kicker' => 'Why Paila',            'title' => 'Born on the trail, ::not in a brochure.',   'sub' => 'Paila (पाइला) means “step”.'],
    'testimonials' => ['kicker' => 'Trail words',          'title' => 'Voices from ::4,000 metres up.',            'sub' => 'Every quote below came home with muddy boots.'],
    'faq'          => ['kicker' => 'Good questions',       'title' => 'Asked at ::5,364 m, answered at the desk.', 'sub' => 'The things every traveller wants to know before the Lukla flight.'],
    'homeBlogs'    => ['kicker' => 'Trail journal',        'title' => 'Notes from ::the teahouse table.',          'sub' => 'Gear lists, permit truths and food arguments.'],
  ],
  'marqueeItems'  => [
    'Everest Base Camp · 5,364 m', 'Thorong La Pass · 5,416 m', 'Kyanjin Ri · 4,773 m',
    'Poon Hill Sunrise · 3,210 m', 'Chitwan Safari · 415 m', 'Lo Manthang · 3,840 m',
    'Kala Patthar · 5,545 m', 'Gokyo Ri · 5,357 m',
  ],
  'footerBlurb'   => 'Government-licensed trekking & tour agency walking travellers through Nepal since 2012. One honest paila at a time.',
  'footerCredit'  => 'Made with ♥ in Chabahil, Kathmandu · 5,364 m above sea-level dreams',
  'ctaLabel'      => 'Book a Trip',
  'faqs'          => [
    ['q' => 'Do I need a visa to visit Nepal?', 'a' => 'Most nationalities get a visa on arrival at Kathmandu airport (USD 30 for 15 days). Bring two passport photos and cash.'],
    ['q' => 'How hard is the Everest Base Camp trek?', 'a' => 'It is a long walk, not a climb. If you can hike 5–6 hours a day with a daypack, you can do it.'],
    ['q' => 'What is included in the package price?', 'a' => 'Permits, all trail meals, teahouse lodging, guide and insured porters, airport transfers and a duffel bag.'],
    ['q' => 'Do I need travel insurance?', 'a' => 'Yes — insurance covering emergency helicopter evacuation up to 5,500 m is mandatory.'],
    ['q' => 'How do I pay and what is the cancellation policy?', 'a' => 'A 20% deposit confirms your booking; the rest is due before departure. Free cancellation up to 30 days out.'],
  ],
  'whyPoints'     => [
    ['icon' => 'shield', 'title' => 'Licensed, born-here guides', 'desc' => 'Every lead guide is government-licensed, wilderness first-aid trained and grew up on the trail you are booking.'],
    ['icon' => 'users',  'title' => 'Small groups, real pace',    'desc' => 'Max 10 trekkers per departure. We acclimatise properly — summit success beats summit selfies.'],
    ['icon' => 'heart',  'title' => 'Fair, all-in pricing',       'desc' => 'Permits, oxygen, porter insurance and teahouses included. No trail-side surprises, ever.'],
    ['icon' => 'phone',  'title' => '24/7 rescue desk',           'desc' => 'A Chabahil desk that never sleeps, helicopter evacuation tie-ups and daily check-ins from the trail.'],
  ],
];
