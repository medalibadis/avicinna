import React from 'react';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { getDoctorFacets, queryDoctors } from '@/lib/cmsStore';
import {
  buildLanguageAlternates,
  getLocalizedEntityPath,
  getLocalizedPath,
  getPublicBaseUrl,
  isValidLocale,
  locText,
} from '@/lib/i18nRoutes';
import { DoctorsDirectoryClient } from '@/components/doctors/DoctorsDirectoryClient';
import { Sparkles } from 'lucide-react';
import type { Locale } from '@/types/cms';

export const dynamic = 'force-dynamic';

const metaByLang: Record<
  Locale,
  { title: string; description: string; badge: string; h1: string; sub: string; crumb: string }
> = {
  ar: {
    title: 'أفضل أطباء وجراحين في تركيا | نخبة استشاريي إسطنبول - AVICINNA',
    description:
      'تعرف على نخبة الأطباء والبروفيسورات الاستشاريين في أفضل مستشفيات إسطنبول المعتمدة دولياً JCI عبر جميع التخصصات الجراحية.',
    badge: 'الكادر الطبي الاستشاري',
    h1: 'نخبة أطباء وجراحي تركيا المعتمدين',
    sub: 'تعرف على الأطباء والبروفيسورات الأكثر خبرة في إسطنبول عبر مختلف التخصصات الطبية والجراحية.',
    crumb: 'الأطباء والجراحون',
  },
  fr: {
    title: 'Meilleurs Médecins & Professeurs Chirurgiens en Turquie | AVICINNA',
    description:
      'Découvrez nos chirurgiens et professeurs experts exerçant dans les hôpitaux accrédités JCI à Istanbul dans chaque spécialité médicale.',
    badge: 'Corps Médical & Professeurs',
    h1: 'Nos Chirurgiens & Spécialistes Agréés en Turquie',
    sub: 'Consultez les profils de nos chirurgiens et professeurs les plus expérimentés à Istanbul.',
    crumb: 'Médecins & Chirurgiens',
  },
  en: {
    title: 'Top Physicians & Board-Certified Surgeons in Turkey | AVICINNA',
    description:
      'Explore Turkey’s leading medical faculty and board-certified surgeons across JCI-accredited hospitals in Istanbul.',
    badge: 'Consulting Medical Faculty',
    h1: 'Turkey’s Premier Certified Surgeons & Professors',
    sub: 'Meet Istanbul’s leading board-certified specialists and surgeons across accredited partner hospitals.',
    crumb: 'Doctors & Surgeons',
  },
  ru: {
    title: 'Ведущие врачи и профессора хирургии в Турции | AVICINNA',
    description:
      'Познакомьтесь с ведущими профессорами и профильными хирургами клиник Стамбула, аккредитованных JCI.',
    badge: 'Врачебный состав',
    h1: 'Ведущие сертифицированные врачи и профессора Турции',
    sub: 'Опытные хирурги и специалисты узкого профиля в аккредитованных клиниках Стамбула.',
    crumb: 'Врачи и хирурги',
  },
};

export async function generateMetadata({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{ page?: string; specialty?: string; hospital?: string; search?: string }>;
}): Promise<Metadata> {
  const { lang } = await params;
  if (!isValidLocale(lang)) return { robots: { index: false, follow: false } };
  const sp = await searchParams;
  const page = Math.max(1, Number(sp?.page || '1') || 1);
  const m = metaByLang[lang];
  const bareWithPage = page > 1 ? `/doctors?page=${page}` : '/doctors';

  return {
    title: page > 1 ? `${m.title} — Page ${page}` : m.title,
    description: m.description,
    alternates: buildLanguageAlternates({ barePath: bareWithPage, currentLang: lang }),
  };
}

export default async function DoctorsPage({
  params,
  searchParams,
}: {
  params: Promise<{ lang: string }>;
  searchParams: Promise<{
    page?: string;
    specialty?: string;
    hospital?: string;
    search?: string;
    q?: string;
  }>;
}) {
  const { lang } = await params;
  if (!isValidLocale(lang)) notFound();

  const sp = await searchParams;
  const page = Math.max(1, Number(sp?.page || '1') || 1);
  const specialty = sp?.specialty || 'all';
  const hospital = sp?.hospital || 'all';
  const search = (sp?.search || sp?.q || '').trim();
  const limit = 24;

  const queryRes = queryDoctors({
    page,
    limit,
    specialty,
    hospital,
    search,
    includeHidden: Boolean(search),
  });
  const facets = getDoctorFacets({ includeHidden: false });

  const baseUrl = getPublicBaseUrl();
  const m = metaByLang[lang];
  const pageUrl = `${baseUrl}${getLocalizedPath(page > 1 ? `/doctors?page=${page}` : '/doctors', lang)}`;

  const doctorsSchema = {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'MedicalWebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: m.title,
        description: m.description,
        inLanguage: lang,
        publisher: {
          '@id': 'https://avicinna.com/#organization',
        },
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
            name: m.crumb,
            item: `${baseUrl}${getLocalizedPath('/doctors', lang)}`,
          },
        ],
      },
      {
        '@type': 'ItemList',
        numberOfItems: queryRes.total,
        itemListElement: queryRes.items.map((doc, idx) => ({
          '@type': 'ListItem',
          position: (queryRes.page - 1) * queryRes.limit + idx + 1,
          item: {
            '@type': 'Physician',
            name: locText(doc.name, lang),
            url: `${baseUrl}${getLocalizedEntityPath('doctors', doc, lang)}`,
            ...(doc.image ? { image: doc.image } : {}),
            ...(locText(doc.title, lang) ? { jobTitle: locText(doc.title, lang) } : {}),
            medicalSpecialty: locText(doc.specialtyName, lang),
            ...(locText(doc.hospital, lang)
              ? {
                  hospitalAffiliation: {
                    '@type': 'Hospital',
                    name: locText(doc.hospital, lang),
                  },
                }
              : {}),
          },
        })),
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(doctorsSchema) }}
      />
      <div className="pt-24 pb-16 bg-slate-50 dark:bg-[#080E1A] min-h-screen transition-colors">
        <div className="bg-gradient-to-b from-[#021838] to-[#032654] text-white py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />
          <div className="max-w-7xl mx-auto relative z-10 text-center max-w-3xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-semibold mb-4 border border-sky-500/30">
              <Sparkles className="w-3.5 h-3.5" />
              <span>{m.badge}</span>
            </div>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
              {m.h1}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">{m.sub}</p>
          </div>
        </div>

        <DoctorsDirectoryClient
          initialDoctors={queryRes.items}
          total={queryRes.total}
          page={queryRes.page}
          limit={queryRes.limit}
          totalPages={queryRes.totalPages}
          initialSearch={search}
          initialSpecialty={specialty}
          initialHospital={hospital}
          specialtyFacets={facets.specialties}
          hospitalFacets={facets.hospitals}
        />
      </div>
    </>
  );
}
