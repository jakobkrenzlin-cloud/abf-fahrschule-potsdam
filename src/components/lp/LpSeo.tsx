import React from 'react';
import { Helmet } from 'react-helmet-async';
import { OFFER } from '@/config/offer';
import { BUSINESS_SCHEMA } from '@/config/business';
import { SITE_URL, type Faq } from './constants';

interface LpSeoProps {
  title: string;
  description: string;
  path: string;
  faqs: Faq[];
}

const localBusiness = {
  '@context': 'https://schema.org',
  ...BUSINESS_SCHEMA,
  areaServed: [
    { '@type': 'City', name: 'Potsdam' },
    { '@type': 'Place', name: 'Potsdam-Babelsberg' },
    { '@type': 'City', name: 'Werder (Havel)' },
    { '@type': 'City', name: 'Teltow' },
    { '@type': 'City', name: 'Kleinmachnow' },
  ],
};


const LpSeo: React.FC<LpSeoProps> = ({ title, description, path, faqs }) => {
  const url = `${SITE_URL}${path}`;
  const price = path === '/anmeldung' ? OFFER.pkwGrundbetrag
    : path === '/anmeldungmotorrad' ? OFFER.motorradGrundbetrag
    : path === '/b196' ? OFFER.b196Festpreis : undefined;
  const businessSchema = {
    ...localBusiness,
    ...(price === undefined ? {} : {
      makesOffer: {
        '@type': 'Offer',
        name: path === '/b196' ? 'B196 – Festpreis' : `${OFFER.label} – Grundbetrag`,
        price: String(price),
        priceCurrency: 'EUR',
        url,
        ...(path !== '/b196' && OFFER.endDate ? { priceValidUntil: OFFER.endDate } : {}),
      },
    }),
  };
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map((f) => ({
      '@type': 'Question',
      name: f.question,
      acceptedAnswer: { '@type': 'Answer', text: f.answer },
    })),
  };

  return (
    <Helmet>
      <title>{title}</title>
      <meta name="description" content={description} />
      <link rel="canonical" href={url} />
      <meta property="og:type" content="website" />
      <meta property="og:url" content={url} />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:locale" content="de_DE" />
      <meta property="og:site_name" content="ABF Fahrschule Potsdam" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:url" content={url} />
      <meta name="twitter:title" content={title} />
      <meta name="twitter:description" content={description} />
      
      <script type="application/ld+json">
        {JSON.stringify(businessSchema)}
      </script>
      <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
    </Helmet>
  );
};

export default LpSeo;
