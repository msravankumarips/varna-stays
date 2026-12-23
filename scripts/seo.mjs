// Structured data (schema.org), sitemap.xml and robots.txt.
// Rule: only facts that are true and visible on the page. No made-up ratings, prices or contact details.
import { site, stays, reviews } from '../src/data.js';
import { guides } from '../src/guides.js';

export const SITE = 'https://varnastays.com';
const ORG = `${SITE}/#organization`;
const WEBSITE = `${SITE}/#website`;

// "<" is escaped so text can never close the script tag
export const jsonLd = (nodes) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@graph': nodes }).replace(/</g, '\\u003c')}</script>`;

export const organization = () => ({
  '@type': 'Organization',
  '@id': ORG,
  name: site.name,
  url: `${SITE}/`,
  logo: { '@type': 'ImageObject', url: `${SITE}/images/brand/logo-512.png`, width: 512, height: 512 },
  description: 'Boutique, fully furnished apartment stays in Hyderabad, India.',
  areaServed: { '@type': 'City', name: 'Hyderabad' },
  ...(site.contactConfirmed ? {
    email: site.email,
    telephone: site.phone,
    // only a real profile link, never the bare instagram.com placeholder
    ...(new URL(site.instagram).pathname.length > 1 ? { sameAs: [site.instagram] } : {}),
    contactPoint: { '@type': 'ContactPoint', contactType: 'reservations', telephone: site.phone, email: site.email, areaServed: 'IN' },
  } : {}),
});

export const website = () => ({ '@type': 'WebSite', '@id': WEBSITE, url: `${SITE}/`, name: site.name, inLanguage: 'en-IN', publisher: { '@id': ORG } });

// trail: [[name, path], ...] without Home
export const breadcrumbs = (trail) => ({
  '@type': 'BreadcrumbList',
  itemListElement: [['Home', '/'], ...trail].map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: SITE + path })),
});

export const faqPage = (faqs) => ({
  '@type': 'FAQPage',
  mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
});

export const stayList = () => ({
  '@type': 'ItemList',
  itemListElement: stays.map((s, i) => ({ '@type': 'ListItem', position: i + 1, name: s.name, url: `${SITE}/stays/${s.slug}` })),
});

export const vacationRental = (s) => {
  const url = `${SITE}/stays/${s.slug}`;
  // Google does not allow review markup for reviews copied from other sites, so Airbnb and Booking.com ones are shown on the page only.
  const real = reviews.filter((r) => r.stay === s.name && r.source === 'Direct' && !r.sample && r.date);
  const b = s.booking;
  return {
    '@type': 'VacationRental',
    '@id': `${url}#stay`,
    identifier: `varna-${s.slug}`,
    additionalType: 'Apartment',
    name: `${s.name} by ${site.name}`,
    description: s.blurb,
    url,
    image: s.images.map(([, img]) => `${SITE}/images/stays/${img}.webp`),
    brand: { '@type': 'Brand', name: site.name },
    address: { '@type': 'PostalAddress', streetAddress: s.area, addressLocality: 'Hyderabad', addressRegion: 'Telangana', addressCountry: 'IN' },
    latitude: s.geo[0],
    longitude: s.geo[1],
    ...(s.mapsUrl ? { hasMap: s.mapsUrl } : {}),
    checkinTime: b.checkin,
    checkoutTime: b.checkout,
    knowsLanguage: ['en-IN'],
    containsPlace: {
      '@type': 'Accommodation',
      additionalType: 'EntirePlace',
      occupancy: { '@type': 'QuantitativeValue', value: s.guests },
      numberOfBedrooms: b.bedrooms,
      numberOfBathroomsTotal: b.bathrooms,
      bed: b.beds.map(([typeOfBed, numberOfBeds]) => ({ '@type': 'BedDetails', numberOfBeds, typeOfBed })),
      amenityFeature: Object.entries(b.amenities).map(([name, value]) => ({ '@type': 'LocationFeatureSpecification', name, value })),
    },
    ...(real.length ? {
      aggregateRating: { '@type': 'AggregateRating', ratingValue: +(real.reduce((n, r) => n + r.rating, 0) / real.length).toFixed(1), reviewCount: real.length, bestRating: 5 },
      review: real.map((r) => ({ '@type': 'Review', datePublished: r.date, author: { '@type': 'Person', name: r.name }, reviewBody: r.text, reviewRating: { '@type': 'Rating', ratingValue: r.rating, bestRating: 5 } })),
    } : {}),
  };
};

// Nearby places by name and type, with the drive time from the stay. No coordinates: ours are only approximate.
const PLACE = { edu: 'CollegeOrUniversity', health: 'Hospital', food: 'Restaurant', cafe: 'CafeOrCoffeeShop', mart: 'GroceryStore', shop: 'ShoppingCenter', sights: 'TouristAttraction', gov: 'GovernmentOffice' };
const TYPE = { 'Gachibowli Stadium': 'StadiumOrArena', 'Rajiv Gandhi International Airport': 'Airport', 'Raidurg Metro Station': 'SubwayStation', 'HITEC City Metro Station (US visa biometrics centre)': 'SubwayStation' };
const ALSO = { 'Gachibowli Stadium': ['G. M. C. Balayogi Athletic Stadium', 'GMC Balayogi Sports Complex'], 'University of Hyderabad': ['HCU', 'UoH'], 'Indian School of Business (ISB)': ['ISB'], 'US Consulate, Nanakramguda': ['U.S. Consulate General Hyderabad'] };
const placeNode = (n) => ({ '@type': TYPE[n[0]] || PLACE[n[3]] || 'Place', name: n[0], ...(ALSO[n[0]] ? { alternateName: ALSO[n[0]] } : {}), address: { '@type': 'PostalAddress', addressLocality: 'Hyderabad', addressCountry: 'IN' } });

export const nearbyPlaces = (s) => ({
  '@type': 'ItemList',
  '@id': `${SITE}/stays/${s.slug}#nearby`,
  name: `Places near ${s.name}`,
  numberOfItems: s.nearby.length,
  itemListElement: [...s.nearby].sort((a, b) => a[1] - b[1]).map((n, i) => ({ '@type': 'ListItem', position: i + 1, description: `About ${n[1]} minutes by car from ${s.name}`, item: placeNode(n) })),
});

export const guidePage = (g, s) => {
  const names = [...new Set(g.sections.flatMap((x) => x.places || []))];
  return {
    '@type': 'WebPage',
    '@id': `${SITE}/${g.slug}`,
    url: `${SITE}/${g.slug}`,
    name: g.crumb,
    description: g.description,
    inLanguage: 'en-IN',
    isPartOf: { '@type': 'WebSite', '@id': WEBSITE, name: site.name, url: `${SITE}/` },
    about: { '@id': `${SITE}/stays/${s.slug}#stay`, '@type': 'Place', name: `${s.name} by ${site.name}`, url: `${SITE}/stays/${s.slug}` },
    mentions: names.map((x) => placeNode(s.nearby.find((n) => n[0] === x))),
  };
};

const xml = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

// Blog posts have their own always up-to-date sitemap: /blog-sitemap.xml, made by public/blog.php.
// Pages worth finding on Google.
// photos: { '/page': ['images/...'] } from scripts/images.mjs
export const sitemap = (photos) => {
  const pages = [
    '/',
    '/stays',
    ...stays.map((s) => `/stays/${s.slug}`),
    ...guides.map((g) => `/${g.slug}`),
    '/about',
    '/terms',
    '/privacy',
    '/imprint',
    '/contact',
    '/book',
  ];
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
${pages.map((p) => `  <url><loc>${xml(SITE + p)}</loc>${(photos[p] || []).map((i) => `<image:image><image:loc>${xml(`${SITE}/${i}`)}</image:loc></image:image>`).join('')}</url>`).join('\n')}
</urlset>
`;
};

export const robots = () => `User-agent: *\nAllow: /\n\nSitemap: ${SITE}/sitemap.xml\nSitemap: ${SITE}/blog-sitemap.xml\n`;
