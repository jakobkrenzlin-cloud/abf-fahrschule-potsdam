// Zentrale Unternehmensdaten für die strukturierten Daten (JSON-LD).
// Gleiche Werte wie im Google-Unternehmensprofil (abgelesen 02.12.2026). Der statische Block in
// index.html enthält dieselben Werte und muss bei Änderungen mitgepflegt werden.
// Keine Bewertungen ins Schema: Google lässt selbst vergebene Sterne für das eigene Unternehmen nicht zu.
import { LOGO_URL, PHONE_RAW, SITE_URL } from '@/components/lp/constants';

export const OFFICE_PHONE_RAW = '+4933196795854';
export const GOOGLE_PROFILE_URL = 'https://maps.google.com/?cid=5180617027863181540';

export const BUSINESS_SCHEMA = {
  '@type': ['DrivingSchool', 'LocalBusiness'],
  '@id': `${SITE_URL}/#drivingschool`,
  name: 'ABF Fahrschule Potsdam',
  legalName: 'ABF Bildungszentrum und Fahrschule GmbH',
  url: SITE_URL,
  telephone: OFFICE_PHONE_RAW,
  contactPoint: {
    '@type': 'ContactPoint',
    telephone: PHONE_RAW,
    contactType: 'customer service',
    availableLanguage: 'de',
  },
  email: 'potsdam@fahrschuleabf.de',
  image: `${SITE_URL}${LOGO_URL}`,
  logo: `${SITE_URL}${LOGO_URL}`,
  address: {
    '@type': 'PostalAddress',
    streetAddress: 'Tuchmacherstraße 45b',
    addressLocality: 'Potsdam',
    postalCode: '14482',
    addressRegion: 'Brandenburg',
    addressCountry: 'DE',
  },
  geo: { '@type': 'GeoCoordinates', latitude: 52.3958096, longitude: 13.0908149 },
  hasMap: GOOGLE_PROFILE_URL,
  sameAs: [GOOGLE_PROFILE_URL],
  openingHoursSpecification: [
    {
      '@type': 'OpeningHoursSpecification',
      dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
      opens: '12:00',
      closes: '18:00',
    },
  ],
  priceRange: '€€',
};
