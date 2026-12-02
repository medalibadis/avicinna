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
  const docName = doctor.name[lang] || doctor.name.en || doctor.name.ar;
  const specName = doctor.specialtyName[lang] || doctor.specialtyName.en || doctor.specialtyName.ar;
  const hospName = doctor.hospital[lang] || doctor.hospital.en || doctor.hospital.ar;

  const fallbackTitle =
    lang === 'ar'
      ? `${doctor.name.ar} | ${doctor.specialtyName.ar} في تركيا - أفيسينا`
      : lang === 'fr'
      ? `${doctor.name.fr || doctor.name.en} | ${doctor.specialtyName.fr || doctor.specialtyName.en} à Istanbul`
      : `${doctor.name.en} | ${doctor.specialtyName.en} in Istanbul - AVICINNA`;
  const title = customSeo?.title?.trim() || fallbackTitle;
  const fallbackDesc = `${doctor.title[lang] || doctor.title.en} — ${hospName}.`;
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
        name: doctor.name[lang] || doctor.name.en,
        ...(doctor.title[lang] || doctor.title.en
          ? { jobTitle: doctor.title[lang] || doctor.title.en }
          : {}),
        medicalSpecialty: doctor.specialtyName[lang] || doctor.specialtyName.en,
        ...(doctor.image ? { image: doctor.image } : {}),
        url: pageUrl,
        ...(doctor.hospital[lang] || doctor.hospital.en
          ? {
              hospitalAffiliation: {
                '@type': 'Hospital',
                name: doctor.hospital[lang] || doctor.hospital.en,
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
            name: lang === 'ar' ? 'الرئيسية' : lang === 'fr' ? 'Accueil' : 'Home',
            item: `${baseUrl}${getLocalizedPath('/', lang)}`,
          },
          {
            '@type': 'ListItem',
            position: 2,
            name: lang === 'ar' ? 'الأطباء والجراحون' : lang === 'fr' ? 'Médecins' : 'Doctors',
            item: `${baseUrl}${getLocalizedPath('/doctors', lang)}`,
          },
          {
            '@type': 'ListItem',
            position: 3,
            name: doctor.name[lang] || doctor.name.en,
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

