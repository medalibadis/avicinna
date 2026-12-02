import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  getAllHospitals,
  getColleagueDoctors,
  getDoctorBySlugOrId,
} from '@/lib/cmsStore';
import {
  buildLanguageAlternates,
  getEntitySlug,
  getLocalizedEntityPath,
  getLocalizedPath,
  getPublicBaseUrl,
  isValidLocale,
  locText,
} from '@/lib/i18nRoutes';
import { RegisterLocaleAlternates } from '@/context/LocaleAlternatesContext';
import { DoctorDetailView } from '@/components/pages/DoctorDetailView';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ lang: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) return { robots: { index: false, follow: false } };

  const doctor = getDoctorBySlugOrId(decodeURIComponent(slug));
  if (!doctor) {
    return {
      title: 'Physician Not Found | AVICINNA',
      robots: { index: false, follow: false },
    };
  }

  const customSeo = doctor.seo?.[lang];
  const docName = locText(doctor.name, lang);
  const specName = locText(doctor.specialtyName, lang);
  const hospName = locText(doctor.hospital, lang);

  const fallbackTitle =
    lang === 'ar'
      ? `${docName} | ${specName} في تركيا - أفيسينا`
      : lang === 'fr'
      ? `${docName} | ${specName} à Istanbul`
      : lang === 'ru'
      ? `${docName} | ${specName} в Стамбуле - AVICINNA`
      : `${docName} | ${specName} in Istanbul - AVICINNA`;
  const title = customSeo?.title?.trim() || fallbackTitle;
  const fallbackDesc = `${locText(doctor.title, lang)} — ${hospName}.`;
  const description = customSeo?.description?.trim() || fallbackDesc;
  const alternates = buildLanguageAlternates({
    section: 'doctors',
    entity: doctor,
    currentLang: lang,
  });

  const altText = `${docName} - ${specName} - ${hospName}`;

  return {
    title,
    description,
    ...(customSeo?.focusKeyword ? { keywords: [customSeo.focusKeyword] } : {}),
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical as string,
      ...(doctor.image ? { images: [{ url: doctor.image, width: 800, height: 800, alt: altText }] } : {}),
      type: 'profile',
    },
  };
}

export default async function DoctorDetailPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) notFound();

  const doctor = getDoctorBySlugOrId(decodeURIComponent(slug));
  if (!doctor) notFound();

  const expectedSlug = getEntitySlug(doctor, lang);
  if (decodeURIComponent(slug) !== expectedSlug) {
    permanentRedirect(getLocalizedEntityPath('doctors', doctor, lang));
  }

  const colleagueDoctors = getColleagueDoctors(doctor, 6);
  const hospitalsList = getAllHospitals();
  const linkedHospital =
    hospitalsList.find(
      (h) => h.id === doctor.hospitalId || h.slug === doctor.hospitalSlug
    ) || null;

  const baseUrl = getPublicBaseUrl();
  const pageUrl = `${baseUrl}${getLocalizedEntityPath('doctors', doctor, lang)}`;
  const hospUrl = linkedHospital
    ? `${baseUrl}${getLocalizedEntityPath('hospitals', linkedHospital, lang)}`
    : undefined;

  // Notice: ZERO AggregateRating schema
  const physicianSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Physician',
        '@id': `${pageUrl}#physician`,
        name: locText(doctor.name, lang),
        ...(locText(doctor.title, lang) ? { jobTitle: locText(doctor.title, lang) } : {}),
        medicalSpecialty: locText(doctor.specialtyName, lang),
        ...(doctor.image ? { image: doctor.image } : {}),
        url: pageUrl,
        ...(locText(doctor.hospital, lang)
          ? {
              hospitalAffiliation: {
                '@type': 'Hospital',
                name: locText(doctor.hospital, lang),
                ...(hospUrl ? { url: hospUrl } : {}),
              },
            }
          : {}),
        ...(doctor.languages?.length ? { knowsLanguage: doctor.languages } : {}),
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
            name: lang === 'ar' ? 'الأطباء والجراحون' : lang === 'fr' ? 'Médecins' : lang === 'ru' ? 'Врачи' : 'Doctors',
            item: `${baseUrl}${getLocalizedPath('/doctors', lang)}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: locText(doctor.name, lang),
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
          ar: getLocalizedEntityPath('doctors', doctor, 'ar'),
          fr: getLocalizedEntityPath('doctors', doctor, 'fr'),
          en: getLocalizedEntityPath('doctors', doctor, 'en'),
          ru: getLocalizedEntityPath('doctors', doctor, 'ru'),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(physicianSchema) }}
      />
      <DoctorDetailView
        initialDoctor={doctor}
        colleagueDoctors={colleagueDoctors}
        linkedHospital={linkedHospital}
      />
    </>
  );
}

