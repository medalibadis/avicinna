import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  getAllHospitals,
  getAllStories,
  getAllTreatments,
  getDoctorsByIds,
} from '@/lib/cmsStore';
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
import { PatientStoryDetailView } from '@/components/pages/PatientStoryDetailView';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ lang: string; slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) return { robots: { index: false, follow: false } };

  const story = findEntityByAnySlug(getAllStories(), slug);
  if (!story) {
    return {
      title: 'Patient Story Not Found | AVICINNA',
      robots: { index: false, follow: false },
    };
  }

  const customSeo = story.seo?.[lang];
  const stTitle = locText(story.title, lang);
  const title = customSeo?.title?.trim() || `${stTitle} | AVICINNA`;
  const description = customSeo?.description?.trim() || locText(story.shortStory, lang);
  const alternates = buildLanguageAlternates({
    section: 'patient-stories',
    entity: story,
    currentLang: lang,
  });

  return {
    title,
    description,
    ...(customSeo?.focusKeyword ? { keywords: [customSeo.focusKeyword] } : {}),
    alternates,
    openGraph: {
      title,
      description,
      url: alternates.canonical as string,
      images: [{ url: story.image, width: 1200, height: 630, alt: stTitle }],
      type: 'article',
    },
  };
}

export default async function PatientStoryDetailPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isValidLocale(lang)) notFound();

  const story = findEntityByAnySlug(getAllStories(), slug);
  if (!story) notFound();

  const expectedSlug = getEntitySlug(story, lang);
  if (decodeURIComponent(slug) !== expectedSlug) {
    permanentRedirect(getLocalizedEntityPath('patient-stories', story, lang));
  }

  const allHospitals = getAllHospitals();
  const linkedHospital =
    (story.sourceHospitalId
      ? allHospitals.find((h) => h.id === story.sourceHospitalId)
      : undefined) ||
    allHospitals.find(
      (h) =>
        h.name?.en?.toLowerCase() === story.hospital?.en?.toLowerCase() ||
        h.name?.ar === story.hospital?.ar
    ) ||
    null;

  const allTreatments = getAllTreatments();
  const linkedTreatment =
    (story.treatmentSlug
      ? allTreatments.find(
          (t) =>
            t.slug === story.treatmentSlug ||
            t.slugs?.ar === story.treatmentSlug ||
            t.slugs?.en === story.treatmentSlug
        )
      : undefined) || null;

  const linkedDoctors =
    Array.isArray(story.doctorIds) && story.doctorIds.length > 0
      ? getDoctorsByIds(story.doctorIds)
      : [];

  const baseUrl = getPublicBaseUrl();
  const pageUrl = `${baseUrl}${getLocalizedEntityPath('patient-stories', story, lang)}`;

  // Notice: ZERO Review / Rating schema
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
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
        name: lang === 'ar' ? 'قصص المرضى' : lang === 'fr' ? 'Témoignages' : lang === 'ru' ? 'Истории пациентов' : 'Patient Stories',
        item: `${baseUrl}${getLocalizedPath('/patient-stories', lang)}`,
      },
      {
        '@type': 'ListItem',
        position: 3,
        name: locText(story.title, lang),
        item: pageUrl,
      },
    ],
  };

  return (
    <>
      <RegisterLocaleAlternates
        paths={{
          ar: getLocalizedEntityPath('patient-stories', story, 'ar'),
          fr: getLocalizedEntityPath('patient-stories', story, 'fr'),
          en: getLocalizedEntityPath('patient-stories', story, 'en'),
          ru: getLocalizedEntityPath('patient-stories', story, 'ru'),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }}
      />
      <PatientStoryDetailView
        initialStory={story}
        linkedHospital={linkedHospital}
        linkedTreatment={linkedTreatment}
        linkedDoctors={linkedDoctors}
      />
    </>
  );
}

