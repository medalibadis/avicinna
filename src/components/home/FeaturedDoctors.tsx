'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { getLocalizedEntityPath, getLocalizedPath, locText } from '@/lib/i18nRoutes';
import type { Doctor } from '@/data/doctors';
import { Award, Building2, ArrowRight, ArrowLeft } from 'lucide-react';

export const FeaturedDoctors: React.FC<{ initialDoctors?: Doctor[] }> = ({
  initialDoctors = [],
}) => {
  const { t, language, direction } = useLanguage();
  const [selectedSpecialty, setSelectedSpecialty] = useState<string>('all');
  const isRtl = direction === 'rtl';

  const filterTabs = [
    { slug: 'all', label: t.doctors.filterAll },
    {
      slug: 'cardiac-surgery',
      label:
        language === 'ar'
          ? 'جراحة القلب'
          : language === 'fr'
          ? 'Chirurgie Cardiaque'
          : language === 'ru'
          ? 'Кардиохирургия'
          : 'Cardiology',
    },
    {
      slug: 'neurosurgery',
      label:
        language === 'ar'
          ? 'جراحة الأعصاب'
          : language === 'fr'
          ? 'Neurochirurgie'
          : language === 'ru'
          ? 'Нейрохирургия'
          : 'Neurosurgery',
    },
    {
      slug: 'orthopedics',
      label:
        language === 'ar'
          ? 'جراحة العظام'
          : language === 'fr'
          ? 'Orthopédie'
          : language === 'ru'
          ? 'Ортопедия'
          : 'Orthopedics',
    },
    {
      slug: 'oncology',
      label:
        language === 'ar'
          ? 'طب الأورام'
          : language === 'fr'
          ? 'Oncologie'
          : language === 'ru'
          ? 'Онкология'
          : 'Oncology',
    },
    {
      slug: 'organ-transplant',
      label:
        language === 'ar'
          ? 'زراعة الأعضاء'
          : language === 'fr'
          ? 'Greffe d’Organes'
          : language === 'ru'
          ? 'Трансплантация органов'
          : 'Organ Transplant',
    },
  ];

  const visibleDoctors = initialDoctors.filter((doc) => !doc.isHidden);
  const filteredDoctors = (
    selectedSpecialty === 'all'
      ? visibleDoctors
      : visibleDoctors.filter((doc) => doc.specialtySlug === selectedSpecialty)
  ).slice(0, 4);

  return (
    <section id="doctors" className="py-12 sm:py-20 bg-white dark:bg-[#080E1A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 bg-[#EAF6FF] dark:bg-sky-950/60 text-[#0097FB] dark:text-sky-400 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full mb-3 border border-[#0097FB]/20 dark:border-sky-500/30">
            {t.doctors.badge}
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-[#032654] dark:text-white tracking-tight mb-4">
            {t.doctors.title}
          </h2>
          <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-400 leading-relaxed">
            {t.doctors.subtitle}
          </p>
        </div>

        {/* Specialty Filter Tabs */}
        <div className="flex items-center sm:justify-center overflow-x-auto sm:flex-wrap no-scrollbar pb-2 sm:pb-0 gap-2 mb-8 sm:mb-12 px-2 sm:px-0 -mx-2 sm:mx-0">
          {filterTabs.map((tab) => {
            const isActive = selectedSpecialty === tab.slug;
            return (
              <button
                key={tab.slug}
                onClick={() => setSelectedSpecialty(tab.slug)}
                type="button"
                className={`px-3.5 sm:px-4 py-1.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-200 cursor-pointer shrink-0 whitespace-nowrap ${
                  isActive
                    ? 'bg-[#0097FB] text-white shadow-sm shadow-[#0097FB]/25 scale-105'
                    : 'bg-[#F4F7FA] dark:bg-slate-800 text-[#163B63] dark:text-slate-200 hover:bg-[#EAF6FF] dark:hover:bg-slate-700'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Responsive Doctor Grid: 2x2 paired grid on Mobile, 4-Column Grid on Desktop */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 md:gap-6 mb-8 sm:mb-12">
          {filteredDoctors.map((doctor, idx) => {
            const doctorHref = getLocalizedEntityPath('doctors', doctor, language);
            return (
              <div
                key={doctor.id}
                className="h-full transition-transform duration-300 hover:-translate-y-1.5"
              >
                <div className="bg-white dark:bg-slate-900 rounded-2xl sm:rounded-3xl overflow-hidden border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col group h-full">
                  <Link
                    href={doctorHref}
                    className="block relative h-40 sm:h-56 lg:h-64 overflow-hidden bg-slate-100 dark:bg-slate-800 cursor-pointer"
                    aria-label={locText(doctor.name, language)}
                  >
                    <img
                      src={doctor.image}
                      alt={`${locText(doctor.name, language)} - ${locText(doctor.specialtyName, language)} - ${locText(doctor.hospital, language)}`}
                      loading={idx < 2 ? 'eager' : 'lazy'}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute top-2 right-2 sm:top-3 sm:right-3 bg-[#0097FB] text-white text-[9.5px] sm:text-[11px] font-bold px-2 sm:px-3 py-0.5 sm:py-1 rounded-full shadow-md pointer-events-none max-w-[85%] truncate">
                      {locText(doctor.specialtyName, language)}
                    </div>
                    {typeof doctor.experienceYears === 'number' && doctor.experienceYears > 0 && (
                      <div className="hidden sm:flex absolute bottom-3 left-3 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md px-2.5 py-1 rounded-lg text-xs font-bold text-slate-800 dark:text-white items-center gap-1 shadow-sm border border-slate-100 dark:border-slate-800 pointer-events-none">
                        <Award className="w-3.5 h-3.5 text-[#0097FB]" />
                        <span>
                          +{doctor.experienceYears}{' '}
                          {language === 'ar'
                            ? 'سنة خبرة'
                            : language === 'fr'
                            ? 'ans exp.'
                            : language === 'ru'
                            ? 'лет опыта'
                            : 'Yrs Exp.'}
                        </span>
                      </div>
                    )}
                  </Link>

                  <div className="p-3 sm:p-5 flex-1 flex flex-col justify-between space-y-2.5 sm:space-y-4">
                    <div>
                      <Link href={doctorHref} className="block">
                        <h3 className="text-xs sm:text-lg font-bold text-[#032654] dark:text-white group-hover:text-[#0097FB] transition-colors leading-snug line-clamp-2">
                          {locText(doctor.name, language)}
                        </h3>
                      </Link>
                      <p className="text-[10.5px] sm:text-xs font-medium text-[#0097FB] mb-1 sm:mb-2 line-clamp-1">
                        {locText(doctor.title, language)}
                      </p>
                      <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#64748B] dark:text-slate-400 mb-3">
                        <Building2 className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                        <span className="truncate">{locText(doctor.hospital, language)}</span>
                      </div>
                      <p className="hidden sm:block text-xs text-[#64748B] dark:text-slate-400 line-clamp-2 leading-relaxed">
                        {locText(doctor.biography, language)}
                      </p>
                    </div>

                    <div className="pt-2 sm:pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 sm:gap-2">
                      <Link
                        href={doctorHref}
                        className="flex-1 text-center py-1.5 sm:py-2 px-2 sm:px-3 rounded-lg sm:rounded-xl bg-[#F4F7FA] dark:bg-slate-800 hover:bg-[#EAF6FF] dark:hover:bg-slate-700 text-[#163B63] dark:text-slate-200 hover:text-[#0097FB] dark:hover:text-sky-400 text-[11px] sm:text-xs font-bold transition-colors cursor-pointer"
                      >
                        {t.doctors.viewProfile}
                      </Link>
                      <Link
                        href={`${getLocalizedPath('/contact', language)}?doctor=${encodeURIComponent(doctor.slug)}`}
                        className="hidden sm:block flex-1 text-center py-2 px-3 rounded-xl bg-[#0097FB] hover:bg-[#0082d6] text-white text-xs font-bold transition-colors shadow-xs shadow-[#0097FB]/20 cursor-pointer"
                      >
                        {t.doctors.requestConsultation}
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <div className="text-center">
          <Link
            href={getLocalizedPath('/doctors', language)}
            className="inline-flex items-center gap-2 bg-[#032654] hover:bg-[#163B63] text-white font-bold text-sm px-8 py-4 rounded-full shadow-md shadow-[#032654]/20 transition-all duration-200"
          >
            <span>{t.doctors.allDoctorsCta}</span>
            {isRtl ? <ArrowLeft className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          </Link>
        </div>
      </div>
    </section>
  );
};
