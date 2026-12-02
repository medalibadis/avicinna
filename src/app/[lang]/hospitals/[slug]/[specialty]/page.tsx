import React from 'react';
import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import {
  getAllHospitals,
  getHospitalDoctorsGrouped,
  getHospitalSpecialtyDoctors,
} from '@/lib/cmsStore';
import {
  findEntityByAnySlug,
  getEntitySlug,
  getLocalizedEntityPath,
  getLocalizedPath,
  getPublicBaseUrl,
  isValidLocale,
  locText,
} from '@/lib/i18nRoutes';
import { RegisterLocaleAlternates } from '@/context/LocaleAlternatesContext';
import { HospitalSpecialtyView } from '@/components/pages/HospitalSpecialtyView';

export const dynamic = 'force-dynamic';

type Props = {
  params: Promise<{ lang: string; slug: string; specialty: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug, specialty } = await params;
  if (!isValidLocale(lang)) return { robots: { index: false, follow: false } };

  const hospital = findEntityByAnySlug(getAllHospitals(), slug);
  if (!hospital) {
    return { title: 'Specialty Not Found | AVICINNA', robots: { index: false, follow: false } };
  }

  const cleanSpec = decodeURIComponent(specialty).trim().toLowerCase();
  const { doctors, specialtyName } = getHospitalSpecialtyDoctors(hospital.id, cleanSpec);
  if (!specialtyName && doctors.length === 0) {
    return { title: 'Specialty Not Found | AVICINNA', robots: { index: false, follow: false } };
  }

  const hospName = locText(hospital.name, lang);
  const specLabel = locText(specialtyName, lang, cleanSpec);

  const title =
    lang === 'ar'
      ? `أطباء ${specLabel} في ${hospName} | AVICINNA`
      : lang === 'fr'
      ? `Médecins ${specLabel} à ${hospName} | AVICINNA`
      : lang === 'ru'
      ? `Врачи (${specLabel}) — ${hospName} | AVICINNA`
      : `${specLabel} Doctors at ${hospName} | AVICINNA`;

  const description =
    lang === 'ar'
      ? `قائمة الأطباء والاستشاريين المتخصصين في ${specLabel} داخل ${hospName} في إسطنبول (${doctors.length} طبيب).`
      : lang === 'fr'
      ? `Liste des médecins et chirurgiens spécialisés en ${specLabel} à ${hospName} (${doctors.length} praticiens).`
      : lang === 'ru'
      ? `Список профильных врачей и хирургов направления «${specLabel}» в клинике ${hospName}, Стамбул (${doctors.length} специалистов).`
      : `Browse board-certified ${specLabel} specialists and surgeons practicing at ${hospName} (${doctors.length} physicians).`;

  const pathAr = `${getLocalizedEntityPath('hospitals', hospital, 'ar')}/${encodeURIComponent(cleanSpec)}`;
  const pathFr = `${getLocalizedEntityPath('hospitals', hospital, 'fr')}/${encodeURIComponent(cleanSpec)}`;
  const pathEn = `${getLocalizedEntityPath('hospitals', hospital, 'en')}/${encodeURIComponent(cleanSpec)}`;
  const pathRu = `${getLocalizedEntityPath('hospitals', hospital, 'ru')}/${encodeURIComponent(cleanSpec)}`;
  const baseUrl = getPublicBaseUrl();
  const canonicalUrl = `${baseUrl}${lang === 'ar' ? pathAr : lang === 'fr' ? pathFr : lang === 'ru' ? pathRu : pathEn}`;

  return {
    title,
    description,
    alternates: {
      canonical: canonicalUrl,
      languages: {
        ar: `${baseUrl}${pathAr}`,
        fr: `${baseUrl}${pathFr}`,
        en: `${baseUrl}${pathEn}`,
        ru: `${baseUrl}${pathRu}`,
        'x-default': `${baseUrl}${pathAr}`,
      },
    },
    robots: doctors.length > 0 ? { index: true, follow: true } : { index: false, follow: true },
  };
}

export default async function HospitalSpecialtyPage({ params }: Props) {
  const { lang, slug, specialty } = await params;
  if (!isValidLocale(lang)) notFound();

  const hospital = findEntityByAnySlug(getAllHospitals(), slug);
  if (!hospital) notFound();

  const cleanSpec = decodeURIComponent(specialty).trim().toLowerCase();
  const expectedHospitalSlug = getEntitySlug(hospital, lang);
  if (decodeURIComponent(slug) !== expectedHospitalSlug) {
    permanentRedirect(
      `${getLocalizedEntityPath('hospitals', hospital, lang)}/${encodeURIComponent(cleanSpec)}`
    );
  }

  const { doctors, specialtyName } = getHospitalSpecialtyDoctors(hospital.id, cleanSpec);
  if (!specialtyName && doctors.length === 0) notFound();

  const allGroups = getHospitalDoctorsGrouped(hospital.id);
  const otherSpecialties = allGroups.filter((g) => g.specialtySlug !== cleanSpec);

  const pathAr = `${getLocalizedEntityPath('hospitals', hospital, 'ar')}/${encodeURIComponent(cleanSpec)}`;
  const pathFr = `${getLocalizedEntityPath('hospitals', hospital, 'fr')}/${encodeURIComponent(cleanSpec)}`;
  const pathEn = `${getLocalizedEntityPath('hospitals', hospital, 'en')}/${encodeURIComponent(cleanSpec)}`;
  const pathRu = `${getLocalizedEntityPath('hospitals', hospital, 'ru')}/${encodeURIComponent(cleanSpec)}`;

  const baseUrl = getPublicBaseUrl();
  const hospUrl = `${baseUrl}${getLocalizedEntityPath('hospitals', hospital, lang)}`;
  const pageUrl = `${baseUrl}${lang === 'ar' ? pathAr : lang === 'fr' ? pathFr : lang === 'ru' ? pathRu : pathEn}`;
  const hospName = locText(hospital.name, lang);
  const resolvedSpecName = specialtyName || { ar: cleanSpec, en: cleanSpec, fr: cleanSpec, ru: cleanSpec };
  const specLabel = locText(resolvedSpecName, lang, cleanSpec);

  const schema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'Hospital',
        '@id': `${hospUrl}#hospital`,
        name: hospName,
        url: hospUrl,
        medicalSpecialty: specLabel,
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
            item: hospUrl,
          },
          {
            '@type': 'ListItem',
            position: 4,
            name: specLabel,
            item: pageUrl,
          },
        ],
      },
      {
        '@type': 'ItemList',
        itemListElement: doctors.map((doc, idx) => ({
          '@type': 'ListItem',
          position: idx + 1,
          item: {
            '@type': 'Physician',
            name: locText(doc.name, lang),
            url: `${baseUrl}${getLocalizedEntityPath('doctors', doc, lang)}`,
            ...(doc.image ? { image: doc.image } : {}),
            medicalSpecialty: locText(doc.specialtyName, lang, specLabel),
            hospitalAffiliation: {
              '@type': 'Hospital',
              name: hospName,
            },
          },
        })),
      },
    ],
  };

  return (
    <>
      <RegisterLocaleAlternates paths={{ ar: pathAr, fr: pathFr, en: pathEn, ru: pathRu }} />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <HospitalSpecialtyView
        hospital={hospital}
        specialtySlug={cleanSpec}
        specialtyName={resolvedSpecName}
        doctors={doctors}
        otherSpecialties={otherSpecialties}
      />
    </>
  );
}
