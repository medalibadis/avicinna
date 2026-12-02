'use client';

import React from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import type { HospitalPartner } from '@/data/hospitals';
import type { Doctor } from '@/data/doctors';
import type { HospitalSpecialtyGroup } from '@/lib/db';
import type { LocalizedString } from '@/types/cms';
import { getLocalizedEntityPath, getLocalizedPath, locText } from '@/lib/i18nRoutes';
import {
  Building2,
  Stethoscope,
  MapPin,
  ShieldCheck,
  Award,
  ChevronLeft,
  ChevronRight,
  Calendar,
  ArrowLeft,
  ArrowRight,
  Layers,
} from 'lucide-react';

export function HospitalSpecialtyView({
  hospital,
  specialtySlug,
  specialtyName,
  doctors,
  otherSpecialties = [],
}: {
  hospital: HospitalPartner;
  specialtySlug: string;
  specialtyName: LocalizedString;
  doctors: Doctor[];
  otherSpecialties?: HospitalSpecialtyGroup[];
}) {
  const { language, direction } = useLanguage();
  const isRtl = direction === 'rtl';
  const BreadcrumbArrow = isRtl ? ChevronLeft : ChevronRight;
  const ActionArrow = isRtl ? ArrowLeft : ArrowRight;

  const hospName = locText(hospital.name, language);
  const specName = locText(specialtyName, language, specialtySlug);
  const hospCity = locText(hospital.city, language);
  const hospPath = getLocalizedEntityPath('hospitals', hospital, language);

  const labels = {
    ar: {
      home: 'الرئيسية',
      hospitals: 'المستشفيات',
      badge: `${doctors.length} طبيب استشاري`,
      title: `أطباء ${specName} في ${hospName}`,
      subtitle: `تعرّف على الأطباء والاستشاريين المتخصصين في ${specName} داخل ${hospName} (${hospCity}).`,
      backToHospital: `العودة إلى صفحة ${hospName}`,
      allDoctors: 'دليل جميع الأطباء',
      otherSpecs: `تخصصات أخرى في ${hospName}`,
      viewProfile: 'عرض الملف الطبي',
      bookBtn: 'حجز استشارة',
      expUnit: 'سنة خبرة',
      noDoctors: 'لا توجد ملفات أطباء منشورة حالياً لهذا التخصص في هذا المستشفى.',
    },
    fr: {
      home: 'Accueil',
      hospitals: 'Hôpitaux',
      badge: `${doctors.length} médecins spécialistes`,
      title: `${specName} à ${hospName}`,
      subtitle: `Découvrez les médecins et chirurgiens spécialisés en ${specName} exerçant au sein de ${hospName}.`,
      backToHospital: `Retour à ${hospName}`,
      allDoctors: 'Annuaire complet des médecins',
      otherSpecs: `Autres spécialités à ${hospName}`,
      viewProfile: 'Voir le profil médical',
      bookBtn: 'Prendre rendez-vous',
      expUnit: 'ans d’exp.',
      noDoctors: 'Aucun médecin publié dans cette spécialité pour cet hôpital.',
    },
    en: {
      home: 'Home',
      hospitals: 'Hospitals',
      badge: `${doctors.length} specialists`,
      title: `${specName} Doctors at ${hospName}`,
      subtitle: `Meet our board-certified ${specName} specialists and surgeons practicing at ${hospName}.`,
      backToHospital: `Back to ${hospName}`,
      allDoctors: 'Browse All Doctors',
      otherSpecs: `Other Specialties at ${hospName}`,
      viewProfile: 'View Medical Profile',
      bookBtn: 'Book Consultation',
      expUnit: 'yrs exp.',
      noDoctors: 'No visible physicians listed for this specialty at this hospital.',
    },
    ru: {
      home: 'Главная',
      hospitals: 'Клиники',
      badge: `Специалистов: ${doctors.length}`,
      title: `Врачи направления «${specName}» в ${hospName}`,
      subtitle: `Познакомьтесь с сертифицированными врачами и хирургами отделения «${specName}» в клинике ${hospName} (${hospCity}).`,
      backToHospital: `Вернуться в ${hospName}`,
      allDoctors: 'Все врачи клиник',
      otherSpecs: `Другие специализации в ${hospName}`,
      viewProfile: 'Профиль врача',
      bookBtn: 'Записаться на консультацию',
      expUnit: 'лет опыта',
      noDoctors: 'В этой клинике пока нет опубликованных врачей данной специализации.',
    },
  }[language];

  return (
    <div className="pt-24 pb-20 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-100 transition-colors">
      {/* Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <Link href={getLocalizedPath('/', language)} className="hover:text-sky-600 dark:hover:text-sky-400">
            {labels.home}
          </Link>
          <BreadcrumbArrow className="w-3.5 h-3.5 text-slate-400" />
          <Link href={getLocalizedPath('/hospitals', language)} className="hover:text-sky-600 dark:hover:text-sky-400">
            {labels.hospitals}
          </Link>
          <BreadcrumbArrow className="w-3.5 h-3.5 text-slate-400" />
          <Link href={hospPath} className="hover:text-sky-600 dark:hover:text-sky-400">
            {hospName}
          </Link>
          <BreadcrumbArrow className="w-3.5 h-3.5 text-slate-400" />
          <span className="text-slate-900 dark:text-white font-bold">{specName}</span>
        </nav>
      </div>

      {/* Hero Header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-gradient-to-br from-[#021838] to-[#04336c] text-white rounded-3xl p-6 sm:p-10 shadow-xl border border-sky-500/20">
          <div className="flex flex-wrap items-center gap-2.5 mb-3">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>{hospital.accreditationBadge}</span>
            </span>
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-500/20 border border-sky-400/30 text-sky-300 text-xs font-bold">
              <Stethoscope className="w-3.5 h-3.5" />
              <span>{labels.badge}</span>
            </span>
          </div>

          <h1 className="text-2xl sm:text-4xl font-extrabold leading-tight">{labels.title}</h1>
          <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-3xl leading-relaxed">{labels.subtitle}</p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <Link
              href={hospPath}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs sm:text-sm font-bold border border-white/20 transition-colors"
            >
              <Building2 className="w-4 h-4 text-sky-300" />
              <span>{labels.backToHospital}</span>
            </Link>
            <div className="inline-flex items-center gap-1.5 text-xs text-slate-300">
              <MapPin className="w-4 h-4 text-sky-400" />
              <span>{hospCity}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Doctors Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        {doctors.length === 0 ? (
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-12 text-center border border-slate-200 dark:border-slate-800 space-y-4">
            <Stethoscope className="w-10 h-10 text-slate-400 mx-auto" />
            <p className="text-slate-600 dark:text-slate-300 font-semibold">{labels.noDoctors}</p>
            <Link
              href={getLocalizedPath('/doctors', language)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 text-white text-sm font-bold"
            >
              <span>{labels.allDoctors}</span>
              <ActionArrow className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {doctors.map((doc) => {
              const docName = locText(doc.name, language);
              const docSpec = locText(doc.specialtyName, language, specName);
              const docTitle = locText(doc.title, language);
              const doctorHref = getLocalizedEntityPath('doctors', doc, language);
              const altText = `${docName} - ${docSpec} - ${hospName}`;

              return (
                <div
                  key={doc.id}
                  className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200/80 dark:border-slate-800 overflow-hidden shadow-sm hover:shadow-xl transition-all flex flex-col group"
                >
                  <Link href={doctorHref} className="relative h-60 bg-slate-100 dark:bg-slate-800 overflow-hidden block">
                    {doc.image ? (
                      <img
                        src={doc.image}
                        alt={altText}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center">
                        <Stethoscope className="w-12 h-12 text-slate-400" />
                      </div>
                    )}
                    {typeof doc.experienceYears === 'number' && doc.experienceYears > 0 && (
                      <div className="absolute top-3 left-3 rtl:left-auto rtl:right-3 bg-white/95 dark:bg-slate-900/90 text-slate-900 dark:text-white px-3 py-1 rounded-full text-xs font-bold shadow-sm flex items-center gap-1">
                        <Award className="w-3.5 h-3.5 text-sky-600" />
                        <span>+{doc.experienceYears} {labels.expUnit}</span>
                      </div>
                    )}
                  </Link>

                  <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="text-xs font-bold text-sky-600 dark:text-sky-400 mb-1">{docSpec}</div>
                      <Link href={doctorHref}>
                        <h2 className="text-lg font-extrabold text-slate-900 dark:text-white group-hover:text-sky-600 transition-colors">
                          {docName}
                        </h2>
                      </Link>
                      {docTitle && (
                        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 line-clamp-2">{docTitle}</p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                      <Link
                        href={doctorHref}
                        className="flex-1 py-2.5 px-3 rounded-xl bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-500 text-sky-700 dark:text-sky-300 hover:text-white font-bold text-xs text-center inline-flex items-center justify-center gap-1 transition-colors"
                      >
                        <span>{labels.viewProfile}</span>
                        <ActionArrow className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`${getLocalizedPath('/contact', language)}?doctor=${encodeURIComponent(doc.slug)}`}
                        className="py-2.5 px-3 rounded-xl bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 text-white text-xs font-bold inline-flex items-center justify-center"
                        title={labels.bookBtn}
                      >
                        <Calendar className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Sibling Specialties at this Hospital */}
        {otherSpecialties.length > 0 && (
          <div className="mt-14 bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200/80 dark:border-slate-800 shadow-sm">
            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
              <Layers className="w-5 h-5 text-sky-500" />
              <span>{labels.otherSpecs}</span>
            </h2>
            <div className="flex flex-wrap gap-2.5">
              {otherSpecialties.map((g) => (
                <Link
                  key={g.specialtySlug}
                  href={`${hospPath}/${encodeURIComponent(g.specialtySlug)}`}
                  className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800 hover:bg-sky-50 dark:hover:bg-sky-950/50 border border-slate-200 dark:border-slate-700 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 hover:text-sky-600 transition-colors"
                >
                  <span>{locText(g.specialtyName, language, g.specialtySlug)}</span>
                  <span className="px-2 py-0.5 rounded-full bg-white dark:bg-slate-900 text-[11px] font-bold text-sky-600 border border-slate-200 dark:border-slate-700">
                    {g.doctors.length}
                  </span>
                </Link>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
