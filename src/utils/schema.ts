import {
  BUSINESS_HOURS,
  COMPANY_DESCRIPTION,
  COMPANY_NAME,
  CONTACT_INFO,
  GBP_PROFILE_URL,
  OWNER_IMAGE,
  SITE_URL,
  SOCIAL_LINKS,
} from '../config/global.config';
import { CABINET, CABINET_MAP_URL } from '../config/cabinet';
import type { BlogPost } from '../types/blog';

export interface FAQItem {
  question: string;
  answer: string;
}

const SAME_AS = [...SOCIAL_LINKS.map((l) => l.url), GBP_PROFILE_URL];
const CABINET_POSTAL_ADDRESS = {
  '@type': 'PostalAddress',
  name: `${CABINET.name}, ${CABINET.building}`,
  streetAddress: CABINET.street,
  addressLocality: CABINET.city,
  postalCode: CABINET.postalCode,
  addressCountry: 'FR',
};

const FRENCH_MONTHS: Record<string, string> = {
  janvier: '01',
  février: '02',
  mars: '03',
  avril: '04',
  mai: '05',
  juin: '06',
  juillet: '07',
  août: '08',
  septembre: '09',
  octobre: '10',
  novembre: '11',
  décembre: '12',
};

function parseFrenchDate(frenchDate: string): string {
  const fallback = new Date().toISOString().split('T')[0];
  const parts = frenchDate.trim().split(' ');
  if (parts.length !== 3) return fallback;
  const [day, monthName, year] = parts;
  const month = FRENCH_MONTHS[monthName.toLowerCase()];
  if (!month) return fallback;
  return `${year}-${month}-${day.padStart(2, '0')}`;
}

export function buildLocalBusinessSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'HealthAndBeautyBusiness',
    '@id': `${SITE_URL}/#business`,
    name: COMPANY_NAME,
    url: SITE_URL,
    priceRange: '€€',
    telephone: CONTACT_INFO.phoneE164,
    email: CONTACT_INFO.email,
    address: CABINET_POSTAL_ADDRESS,
    hasMap: CABINET_MAP_URL,
    openingHoursSpecification: BUSINESS_HOURS.hours.map((h) => ({
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Wednesday', 'Thursday'],
      opens: h.start.replace('h', ':00'),
      closes: h.end.replace('h', ':00'),
    })),
    description: COMPANY_DESCRIPTION,
    image: OWNER_IMAGE,
    sameAs: SAME_AS,
    // Real ratings from the therapist's Google Business Profile (verified 2026-07).
    // The site is SSG — re-sync these values periodically (e.g. each content release)
    // to avoid drift. Future enhancement: fetch live from GBP/Places API at build time.
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: '5.0',
      reviewCount: 16,
      bestRating: '5',
      worstRating: '1',
    },
  };
}

export function buildPersonSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: COMPANY_NAME,
    jobTitle: 'Psychopraticienne',
    url: SITE_URL,
    image: OWNER_IMAGE,
    worksFor: {
      '@id': `${SITE_URL}/#business`,
    },
    hasCredential: [
      {
        '@type': 'EducationalOccupationalCredential',
        credentialCategory: 'Formation TCCE',
        recognizedBy: {
          '@type': 'Organization',
          name: 'Institut de formation en psychothérapie',
        },
      },
    ],
    alumniOf: [
      {
        '@type': 'EducationalOrganization',
        name: 'Formation en Thérapies Comportementales, Cognitives et Émotionnelles (TCCE)',
      },
    ],
    knowsAbout: [
      'Thérapie individuelle',
      'Thérapie de couple',
      'Thérapie familiale',
      'Troubles alimentaires',
      "Gestion de l'anxiété",
      'Développement personnel',
    ],
    sameAs: SAME_AS,
  };
}

export function buildArticleSchema(post: BlogPost): Record<string, unknown> {
  const datePublished = parseFrenchDate(post.date);
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: post.title,
    description: post.excerpt,
    datePublished,
    dateModified: datePublished,
    wordCount: Math.round(post.content.length / 5),
    url: `${SITE_URL}/blog/${post.slug}`,
    image: post.imageUrl ?? OWNER_IMAGE,
    author: {
      '@type': 'Person',
      name: post.author.name,
    },
    publisher: {
      '@type': 'Organization',
      name: COMPANY_NAME,
      url: SITE_URL,
      logo: {
        '@type': 'ImageObject',
        url: 'https://omf-therapie.fr/assets/logo.png',
      },
    },
  };
}

export function buildServiceSchema(
  serviceName: string,
  description: string,
  url: string,
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: serviceName,
    description,
    url,
    provider: {
      '@type': 'HealthAndBeautyBusiness',
      name: COMPANY_NAME,
      url: SITE_URL,
      telephone: CONTACT_INFO.phoneE164,
      address: CABINET_POSTAL_ADDRESS,
    },
  };
}

export function buildFAQSchema(faqs: FAQItem[]): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };
}

export function buildBreadcrumbSchema(
  items: { name: string; url: string }[],
): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: item.url,
    })),
  };
}

export function buildWebSiteSchema(): Record<string, unknown> {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: 'OMF Thérapie — Oriane Montabonnet',
    url: 'https://omf-therapie.fr',
    potentialAction: {
      '@type': 'SearchAction',
      target: {
        '@type': 'EntryPoint',
        urlTemplate: 'https://omf-therapie.fr/blog?q={search_term_string}',
      },
      'query-input': 'required name=search_term_string',
    },
  };
}

export const FAQ_ITEMS: FAQItem[] = [
  {
    question:
      "Où se situe le cabinet d'Oriane Montabonnet à Castelnau-le-Lez ?",
    answer:
      `Je vous reçois au ${CONTACT_INFO.address}, les mercredis et jeudis sur rendez-vous. ${CABINET.access}`,
  },
  {
    question:
      'Comment prendre rendez-vous chez Oriane Montabonnet ?',
    answer:
      `Vous pouvez prendre rendez-vous sur ${SITE_URL}/rendez-vous/ ou me contacter au ${CONTACT_INFO.phone}.`,
  },
  {
    question:
      'Quelles thérapies sont proposées au cabinet ?',
    answer:
      "Je propose des accompagnements individuels, de couple et familiaux à Castelnau-le-Lez, près de Montpellier, incluant la gestion du stress, de l'anxiété, le développement personnel et le bien-être émotionnel.",
  },
  {
    question: "Quels sont les tarifs d'une séance de thérapie ?",
    answer:
      'Les tarifs varient selon le type de séance. Consultez la page Tarifs sur omf-therapie.fr pour connaître les honoraires en vigueur.',
  },
  {
    question:
      'Oriane Montabonnet accompagne-t-elle les patients de Castelnau-le-Lez, Lattes, Pérols et des communes voisines ?',
    answer:
      'Oui, mon cabinet de Castelnau-le-Lez accueille aussi les patients de Montpellier, de Lattes, de Pérols, de Juvignac, de Grabels et de Clapiers.',
  },
  {
    question:
      'La thérapie individuelle est-elle remboursée par la Sécurité sociale ?',
    answer:
      'Mes séances ne sont pas remboursées par la Sécurité sociale. Certaines mutuelles proposent cependant une prise en charge partielle — renseignez-vous auprès de la vôtre.',
  },
];
