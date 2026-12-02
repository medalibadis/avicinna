'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import type { Doctor } from '@/data/doctors';
import type { DoctorHospitalFacet, DoctorSpecialtyFacet } from '@/lib/db';
import { getLocalizedEntityPath, getLocalizedPath, locText, locList } from '@/lib/i18nRoutes';
import {
  Search,
  Building2,
  Stethoscope,
  Award,
  ChevronLeft,
  ChevronRight,
  Calendar,
} from 'lucide-react';

interface DoctorsDirectoryClientProps {
  initialDoctors: Doctor[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  initialSearch?: string;
  initialSpecialty?: string;
  initialHospital?: string;
  specialtyFacets: DoctorSpecialtyFacet[];
  hospitalFacets: DoctorHospitalFacet[];
}

export function DoctorsDirectoryClient({
  initialDoctors,
  total,
  page,
  totalPages,
  initialSearch = '',
  initialSpecialty = 'all',
  initialHospital = 'all',
  specialtyFacets,
  hospitalFacets,
}: DoctorsDirectoryClientProps) {
  const { language, direction } = useLanguage();
  const router = useRouter();
  const ArrowIcon = direction === 'rtl' ? ChevronLeft : ChevronRight;
  const PrevIcon = direction === 'rtl' ? ChevronRight : ChevronLeft;
  const NextIcon = direction === 'rtl' ? ChevronLeft : ChevronRight;

  const [searchInput, setSearchInput] = useState(initialSearch);
  const baseDoctorsPath = getLocalizedPath('/doctors', language);

  useEffect(() => {
    setSearchInput(initialSearch);
  }, [initialSearch]);

  const buildPageHref = (overrides: {
    page?: number;
    specialty?: string;
    hospital?: string;
    search?: string;
  }) => {
    const params = new URLSearchParams();
    const nextSearch = overrides.search !== undefined ? overrides.search : initialSearch;
    const nextSpec = overrides.specialty !== undefined ? overrides.specialty : initialSpecialty;
    const nextHosp = overrides.hospital !== undefined ? overrides.hospital : initialHospital;
    const nextPage = overrides.page !== undefined ? overrides.page : 1;

    if (nextSearch.trim()) params.set('search', nextSearch.trim());
    if (nextSpec && nextSpec !== 'all') params.set('specialty', nextSpec);
    if (nextHosp && nextHosp !== 'all') params.set('hospital', nextHosp);
    if (nextPage > 1) params.set('page', String(nextPage));

    const qs = params.toString();
    return qs ? `${baseDoctorsPath}?${qs}` : baseDoctorsPath;
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    router.push(buildPageHref({ search: searchInput, page: 1 }));
  };

  const content = {
    ar: {
      searchPlaceholder: 'ابحث باسم الطبيب، التخصص، أو المستشفى...',
      searchBtn: 'بحث',
      allSpecialties: 'جميع التخصصات',
      allHospitals: 'جميع المستشفيات',
      experienceYears: 'سنة خبرة',
      viewProfile: 'عرض الملف الطبي الكامل',
      bookAppointment: 'حجز استشارة مجانية',
      noResults: 'لم يتم العثور على أطباء يطابقون بحثك. يرجى تجربة كلمات بحث أخرى.',
      showing: 'عرض',
      of: 'من أصل',
      doctorsCount: 'طبيباً استشارياً',
      pageLabel: (p: number, tp: number) => `صفحة ${p} من ${tp}`,
      prev: 'السابق',
      next: 'التالي',
      clearFilters: 'مسح الفلاتر',
    },
    en: {
      searchPlaceholder: 'Search by doctor name, specialty, or hospital...',
      searchBtn: 'Search',
      allSpecialties: 'All Specialties',
      allHospitals: 'All Hospitals',
      experienceYears: 'Years Exp.',
      viewProfile: 'View Full Medical Profile',
      bookAppointment: 'Book Free Consultation',
      noResults: 'No physicians matched your search criteria. Please try another term.',
      showing: 'Showing',
      of: 'of',
      doctorsCount: 'specialist physicians',
      pageLabel: (p: number, tp: number) => `Page ${p} of ${tp}`,
      prev: 'Previous',
      next: 'Next',
      clearFilters: 'Reset filters',
    },
    fr: {
      searchPlaceholder: 'Rechercher par nom, spécialité ou hôpital...',
      searchBtn: 'Rechercher',
      allSpecialties: 'Toutes les Spécialités',
      allHospitals: 'Tous les Hôpitaux',
      experienceYears: 'ans d’expérience',
      viewProfile: 'Voir le Profil Médical',
      bookAppointment: 'Prendre Rendez-vous',
      noResults: 'Aucun médecin ne correspond à votre recherche. Essayez d’autres mots-clés.',
      showing: 'Affichage de',
      of: 'sur',
      doctorsCount: 'médecins spécialistes',
      pageLabel: (p: number, tp: number) => `Page ${p} sur ${tp}`,
      prev: 'Précédent',
      next: 'Suivant',
      clearFilters: 'Réinitialiser',
    },
    ru: {
      searchPlaceholder: 'Поиск по имени врача, специализации или клинике...',
      searchBtn: 'Поиск',
      allSpecialties: 'Все специализации',
      allHospitals: 'Все клиники',
      experienceYears: 'лет опыта',
      viewProfile: 'Профиль врача',
      bookAppointment: 'Запись на консультацию',
      noResults: 'По вашему запросу врачи не найдены. Попробуйте изменить параметры поиска.',
      showing: 'Показано',
      of: 'из',
      doctorsCount: 'врачей-специалистов',
      pageLabel: (p: number, tp: number) => `Страница ${p} из ${tp}`,
      prev: 'Назад',
      next: 'Вперёд',
      clearFilters: 'Сбросить фильтры',
    },
  }[language];

  // Build windowed SSR page numbers for clean crawling
  const pageNumbers = React.useMemo(() => {
    const pages: number[] = [];
    const start = Math.max(1, page - 2);
    const end = Math.min(totalPages, page + 2);
    if (start > 1) {
      pages.push(1);
      if (start > 2) pages.push(-1);
    }
    for (let i = start; i <= end; i += 1) pages.push(i);
    if (end < totalPages) {
      if (end < totalPages - 1) pages.push(-2);
      pages.push(totalPages);
    }
    return pages;
  }, [page, totalPages]);

  return (
    <>
      {/* Filter and Search Bar Ribbon */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            {/* Search Form */}
            <form onSubmit={handleSearchSubmit} className="lg:col-span-6 relative flex gap-2">
              <div className="relative flex-1">
                <Search className="w-5 h-5 text-slate-400 absolute top-1/2 -translate-y-1/2 right-4 rtl:right-4 ltr:left-4 ltr:right-auto pointer-events-none" />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  placeholder={content.searchPlaceholder}
                  className="w-full py-3 px-12 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 focus:bg-white dark:focus:bg-slate-800 text-sm text-slate-900 dark:text-white placeholder:text-slate-400 transition-all"
                />
              </div>
              <button
                type="submit"
                className="px-5 py-3 rounded-2xl bg-sky-500 hover:bg-sky-600 text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shrink-0"
              >
                {content.searchBtn}
              </button>
            </form>

            {/* Hospital Dropdown */}
            <div className="lg:col-span-3">
              <select
                value={initialHospital}
                aria-label={content.allHospitals}
                onChange={(e) => router.push(buildPageHref({ hospital: e.target.value, page: 1 }))}
                className="w-full py-3 px-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-white cursor-pointer"
              >
                <option value="all">{content.allHospitals}</option>
                {hospitalFacets.map((h) => (
                  <option key={h.id} value={h.id}>
                    {locText(h.name, language, h.id)} ({h.count})
                  </option>
                ))}
              </select>
            </div>

            {/* Specialty Dropdown (includes all 58+ specialties cleanly) */}
            <div className="lg:col-span-3">
              <select
                value={initialSpecialty}
                aria-label={content.allSpecialties}
                onChange={(e) => router.push(buildPageHref({ specialty: e.target.value, page: 1 }))}
                className="w-full py-3 px-4 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 text-sm font-semibold text-slate-800 dark:text-white cursor-pointer"
              >
                <option value="all">{content.allSpecialties}</option>
                {specialtyFacets.map((sp) => (
                  <option key={sp.slug} value={sp.slug}>
                    {locText(sp.name, language, sp.slug)} ({sp.count})
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Crawl-Friendly Specialty Filter Links */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-thin">
            <Link
              href={buildPageHref({ specialty: 'all', page: 1 })}
              className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                initialSpecialty === 'all'
                  ? 'bg-sky-500 text-white shadow-sm'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {content.allSpecialties}
            </Link>
            {specialtyFacets.slice(0, 15).map((item) => (
              <Link
                key={item.slug}
                href={buildPageHref({ specialty: item.slug, page: 1 })}
                className={`px-4 py-1.5 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap transition-colors ${
                  initialSpecialty === item.slug
                    ? 'bg-sky-500 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {locText(item.name, language, item.slug)} ({item.count})
              </Link>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium pt-1">
            <div>
              {content.showing}{' '}
              <span className="font-bold text-slate-800 dark:text-white">{initialDoctors.length}</span>{' '}
              {content.of}{' '}
              <span className="font-bold text-slate-800 dark:text-white">{total}</span>{' '}
              {content.doctorsCount}
              {totalPages > 1 ? ` — ${content.pageLabel(page, totalPages)}` : ''}
            </div>
            {(initialSearch || initialSpecialty !== 'all' || initialHospital !== 'all') && (
              <Link
                href={baseDoctorsPath}
                className="text-sky-600 dark:text-sky-400 font-bold hover:underline"
              >
                {content.clearFilters}
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Doctors Grid (SSR-Rendered Page of Doctors) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        {initialDoctors.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
            <Stethoscope className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-slate-600 dark:text-slate-400 text-base">{content.noResults}</p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {initialDoctors.map((doctor) => {
                const doctorHref = getLocalizedEntityPath('doctors', doctor, language);
                const docName = locText(doctor.name, language);
                const docSpec = locText(doctor.specialtyName, language);
                const docHosp = locText(doctor.hospital, language);
                const docTitle = locText(doctor.title, language);
                const docExpertise = locList(doctor.areasOfExpertise, language);
                const altText = `${docName} - ${docSpec}${docHosp ? ` - ${docHosp}` : ''}`;

                return (
                  <div
                    key={doctor.id}
                    className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden hover:shadow-xl hover:border-sky-200 dark:hover:border-sky-500/40 transition-colors duration-300 flex flex-col group"
                  >
                    <Link
                      href={doctorHref}
                      className="relative h-64 overflow-hidden bg-slate-100 dark:bg-slate-800 block cursor-pointer flex items-center justify-center"
                      aria-label={docName}
                    >
                      {doctor.image ? (
                        <img
                          src={doctor.image}
                          alt={altText}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                          loading="lazy"
                        />
                      ) : (
                        <Stethoscope className="w-14 h-14 text-slate-400" />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />

                      {typeof doctor.experienceYears === 'number' && doctor.experienceYears > 0 && (
                        <div className="absolute top-4 left-4 rtl:left-auto rtl:right-4 bg-white/95 dark:bg-slate-900/90 backdrop-blur-sm text-slate-900 dark:text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                          <span>
                            {doctor.experienceYears} {content.experienceYears}
                          </span>
                        </div>
                      )}
                    </Link>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <Link href={doctorHref} className="block cursor-pointer">
                          <div className="text-xs font-bold text-sky-600 dark:text-sky-400 uppercase tracking-wider mb-1">
                            {docSpec}
                          </div>
                          <h2 className="text-xl font-bold text-slate-900 dark:text-white group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                            {docName}
                          </h2>
                          {docTitle && (
                            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">
                              {docTitle}
                            </p>
                          )}
                        </Link>

                        {docHosp && (
                          <div className="mt-3 flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-300">
                            <Building2 className="w-4 h-4 text-sky-500 flex-shrink-0" />
                            <span className="truncate">{docHosp}</span>
                          </div>
                        )}

                        {docExpertise.length > 0 && (
                          <div className="mt-3 flex flex-wrap gap-1.5">
                            {docExpertise
                              .slice(0, 2)
                              .map((area, areaIdx) => (
                                <span
                                  key={areaIdx}
                                  className="bg-slate-50 dark:bg-slate-800 border border-slate-100 dark:border-slate-700 text-slate-600 dark:text-slate-300 text-[11px] px-2 py-0.5 rounded-md"
                                >
                                  {area}
                                </span>
                              ))}
                          </div>
                        )}
                      </div>

                      <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                        <Link
                          href={doctorHref}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-500 text-sky-700 dark:text-sky-300 hover:text-white font-semibold text-xs transition-colors text-center flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <span>{content.viewProfile}</span>
                          <ArrowIcon className="w-3.5 h-3.5" />
                        </Link>
                        <Link
                          href={`${getLocalizedPath('/contact', language)}?doctor=${encodeURIComponent(doctor.slug)}`}
                          className="py-2.5 px-3 rounded-xl bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-xs font-semibold transition-colors flex items-center justify-center cursor-pointer"
                          title={content.bookAppointment}
                        >
                          <Calendar className="w-4 h-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Crawl-Friendly SSR Pagination Links */}
            {totalPages > 1 && (
              <nav
                aria-label="Pagination"
                className="mt-12 flex flex-wrap items-center justify-center gap-2"
              >
                {page > 1 && (
                  <Link
                    href={buildPageHref({ page: page - 1 })}
                    rel="prev"
                    className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:border-sky-400"
                  >
                    <PrevIcon className="w-4 h-4" />
                    <span>{content.prev}</span>
                  </Link>
                )}

                {pageNumbers.map((num, idx) =>
                  num < 0 ? (
                    <span key={`sep-${idx}`} className="px-2 text-slate-400 font-bold">
                      …
                    </span>
                  ) : (
                    <Link
                      key={num}
                      href={buildPageHref({ page: num })}
                      aria-current={num === page ? 'page' : undefined}
                      className={`min-w-[40px] h-10 px-3 inline-flex items-center justify-center rounded-xl text-xs sm:text-sm font-bold border transition-colors ${
                        num === page
                          ? 'bg-sky-500 border-sky-500 text-white shadow-sm'
                          : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-sky-400'
                      }`}
                    >
                      {num}
                    </Link>
                  )
                )}

                {page < totalPages && (
                  <Link
                    href={buildPageHref({ page: page + 1 })}
                    rel="next"
                    className="inline-flex items-center gap-1 px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:border-sky-400"
                  >
                    <span>{content.next}</span>
                    <NextIcon className="w-4 h-4" />
                  </Link>
                )}
              </nav>
            )}
          </>
        )}
      </div>
    </>
  );
}
