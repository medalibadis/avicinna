import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { getAllHospitals, getHospitalDoctorsGrouped } from '@/lib/cmsStore';
import {
  buildLanguageAlternates,
  findEntityByAnySlug,
  getEntitySlug,
  getLocalizedEntityPath,
  getLocalizedPath,
  getPublicBaseUrl,
  isValidLocale,
  locText,
} from '@/lib/i18nRoutes';
import { RegisterLocaleAlternates } from '@/context/LocaleAlternatesContext';
import { HospitalDetailView } from '@/components/pages/HospitalDetailView';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ lang: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) return { robots: { index: false, follow: false } };

  const hospital = findEntityByAnySlug(getAllHospitals(), slug);
  if (!hospital) {
    return {
      title: 'Hospital Not Found | AVICINNA',
      robots: { index: false, follow: false },
    };
  }

  const customSeo = hospital.seo?.[lang];
  const hTitle = locText(hospital.name, lang);
  const fallbackTitle =
    lang === 'ar'
      ? `${hospital.name.ar} | مستشفيات تركيا المعتمدة JCI - أفيسينا`
      : lang === 'fr'
      ? `${hTitle} | Hôpital Accrédité JCI Turquie - AVICINNA`
      : lang === 'ru'
      ? `${hTitle} | Клиника JCI в Турции - AVICINNA`
      : `${hTitle} | JCI-Accredited Hospital Turkey - AVICINNA`;
  const title = customSeo?.title?.trim() || fallbackTitle;
  const description =
    customSeo?.description?.trim() ||
    locText(hospital.description, lang) ||
    locText(hospital.type, lang);
  const alternates = buildLanguageAlternates({
    section: 'hospitals',
    entity: hospital,
    currentLang: lang,
  });

  const baseUrl = getPublicBaseUrl();
  const imgUrl = hospital.image.startsWith('http') ? hospital.image : `${baseUrl}${hospital.image}`;

  return {
    title,
    description,
    ...(customSeo?.focusKeyword ? { keywords: [customSeo.focusKeyword] } : {}),
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical as string,
      images: [{ url: imgUrl, width: 1200, height: 630, alt: hTitle }],
      type: 'website',
    },
  };
}

export default async function HospitalDetailPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) notFound();

  const hospital = findEntityByAnySlug(getAllHospitals(), slug);
  if (!hospital) notFound();

  const expectedSlug = getEntitySlug(hospital, lang);
  if (decodeURIComponent(slug) !== expectedSlug) {
    permanentRedirect(getLocalizedEntityPath('hospitals', hospital, lang));
  }

  const specialtyGroups = getHospitalDoctorsGrouped(hospital.id);
  const allHospitalSpecialties = Array.from(
    new Set([
      ...(hospital.specialties || []),
      ...specialtyGroups.map((g) => locText(g.specialtyName, lang, g.specialtySlug)),
    ])
  );

  const baseUrl = getPublicBaseUrl();
  const pageUrl = `${baseUrl}${getLocalizedEntityPath('hospitals', hospital, lang)}`;
  const imgUrl = hospital.image.startsWith('http') ? hospital.image : `${baseUrl}${hospital.image}`;
  const hospName = locText(hospital.name, lang);

  // Notice: ZERO AggregateRating / Review schema
  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Hospital',
        '@id': `${pageUrl}#hospital`,
        name: hospName,
        alternateName: [hospital.name.ar, hospital.name.en, hospital.name.fr, hospital.name.ru].filter(Boolean),
        description: locText(hospital.description, lang),
        image: imgUrl,
        url: pageUrl,
        address: {
          '@type': 'PostalAddress',
          streetAddress: locText(hospital.address, lang),
          addressLocality: locText(hospital.city, lang),
          addressCountry: 'TR',
        },
        medicalSpecialty: allHospitalSpecialties,
      },
      {
        '@type': 'BreadcrumbList',
        itemListElement: [
          {
            '@type': 'ListItem',
            position: 1,
            name: lang === 'ar' ? 'الرئيسية' : lang === 'fr' ? 'Accueil' : lang === 'ru' ? 'Главная' : 'Home',
            item: `${baseUrl}${getLocalizedPath('/', lang)}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: lang === 'ar' ? 'المستشفيات الشريكة' : lang === 'fr' ? 'Hôpitaux' : lang === 'ru' ? 'Клиники' : 'Hospitals',
            item: `${baseUrl}${getLocalizedPath('/hospitals', lang)}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: hospName,
            item: pageUrl,
          },
        ],
      },
    ],
  };

  return (
    <>
      <RegisterLocaleAlternates
        paths={{
          ar: getLocalizedEntityPath('hospitals', hospital, 'ar'),
          fr: getLocalizedEntityPath('hospitals', hospital, 'fr'),
          en: getLocalizedEntityPath('hospitals', hospital, 'en'),
          ru: getLocalizedEntityPath('hospitals', hospital, 'ru'),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <HospitalDetailView initialHospital={hospital} specialtyGroups={specialtyGroups} />
    </>
  );
}

