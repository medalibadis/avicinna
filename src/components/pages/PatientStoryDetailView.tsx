'use client';

import React from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useData } from '@/context/DataContext';
import { getPatientName, type PatientStory } from '@/data/stories';
import type { HospitalPartner } from '@/data/hospitals';
import type { Treatment } from '@/data/treatments';
import type { Doctor } from '@/data/doctors';
import { getLocalizedEntityPath, getLocalizedPath, locText, locList } from '@/lib/i18nRoutes';
import {
  Calendar,
  Building2,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Clock,
  User,
  Quote,
  CheckCircle2,
  ShieldCheck,
  Stethoscope,
  PhoneCall,
  ExternalLink,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export function PatientStoryDetailView({
  initialStory,
  linkedHospital = null,
  linkedTreatment = null,
  linkedDoctors = [],
}: {
  initialStory?: PatientStory;
  linkedHospital?: HospitalPartner | null;
  linkedTreatment?: Treatment | null;
  linkedDoctors?: Doctor[];
}) {
  const params = useParams();
  const slug = (params?.slug as string) || initialStory?.slug || '';
  const { language, setLanguage, direction } = useLanguage();
  const { stories: patientStoriesData, hospitals, treatments, sections, settings } = useData();
  const ArrowIcon = direction === 'rtl' ? ChevronLeft : ChevronRight;

  const story =
    patientStoriesData.find((s) => s.id === initialStory?.id || s.slug === slug) ||
    initialStory;
  const phoneClean =
    (settings?.contact?.whatsapp || sections?.finalCta?.phone || '+90 544 282 27 69').replace(
      /[^0-9]/g,
      ''
    ) || '905442822769';

  if (!story) {
    return (
      <div className="pt-32 pb-20 text-center max-w-xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">
          {language === 'ar'
            ? 'لم يتم العثور على القصة المطلوبة'
            : language === 'fr'
            ? 'Témoignage introuvable'
            : language === 'ru'
            ? 'История пациента не найдена'
            : 'Story Not Found'}
        </h1>
        <Link
          href={getLocalizedPath('/patient-stories', language)}
          className="inline-flex items-center gap-2 bg-sky-500 text-white font-semibold px-6 py-2.5 rounded-full"
        >
          <span>
            {language === 'ar'
              ? 'العودة لقصص المرضى'
              : language === 'fr'
              ? 'Retour aux Témoignages'
              : language === 'ru'
              ? 'К историям пациентов'
              : 'Back to Patient Stories'}
          </span>
        </Link>
      </div>
    );
  }

  const content = {
    ar: {
      breadcrumbHome: 'الرئيسية',
      breadcrumbStories: 'تجارب المرضى',
      verifiedStory: 'تجربة مريض موثقة ومعتمدة',
      timelineHeading: 'الجدول الزمني للرحلة العلاجية في إسطنبول',
      experienceHeading: 'تفاصيل الرحلة والتعافي',
      hospitalLabel: 'المستشفى الشريك:',
      doctorLabel: 'الطبيب المعالج:',
      treatmentLabel: 'العلاج / التخصص:',
      sourceLabel: 'رابط المصدر الموثق:',
      viewSourceBtn: 'عرض المصدر الأصلي',
      stayLabel: 'مدة الإقامة في تركيا:',
      bookSimilarCta: 'هل تعاني من حالة مشابهة وترغب في استشارة الطبيب؟',
      bookSimilarSubtitle:
        'يمكنك إرسال تقاريرك الطبية لعرضها على نفس الفريق الجراحي والحصول على خطة علاجية مخصصة.',
      consultationBtn: 'طلب استشارة لحالتي',
      whatsappBtn: 'تواصل عبر واتساب',
    },
    en: {
      breadcrumbHome: 'Home',
      breadcrumbStories: 'Patient Stories',
      verifiedStory: 'Verified Patient Journey',
      timelineHeading: 'Step-by-Step Clinical Timeline in Istanbul',
      experienceHeading: 'The Treatment Experience & Recovery',
      hospitalLabel: 'Partner Hospital:',
      doctorLabel: 'Treating Physician:',
      treatmentLabel: 'Medical Treatment:',
      sourceLabel: 'Source Reference:',
      viewSourceBtn: 'Open Source Link',
      stayLabel: 'Duration of Stay in Turkey:',
      bookSimilarCta: 'Suffering From a Similar Condition?',
      bookSimilarSubtitle:
        'Submit your medical reports to have them reviewed by this surgical team for an individualized assessment.',
      consultationBtn: 'Request Case Consultation',
      whatsappBtn: 'Chat on WhatsApp',
    },
    fr: {
      breadcrumbHome: 'Accueil',
      breadcrumbStories: 'Témoignages de Patients',
      verifiedStory: 'Témoignage Vérifié et Conforme',
      timelineHeading: 'Chronologie du Séjour Médical à Istanbul',
      experienceHeading: 'Déroulement de l’Intervention & Rétablissement',
      hospitalLabel: 'Hôpital Partenaire :',
      doctorLabel: 'Chirurgien :',
      treatmentLabel: 'Traitement Médical :',
      sourceLabel: 'Lien Source Vérifié :',
      viewSourceBtn: 'Voir la source',
      stayLabel: 'Durée du Séjour en Turquie :',
      bookSimilarCta: 'Vous Souffrez d’une Pathologie Similaire ?',
      bookSimilarSubtitle:
        'Transmettez vos examens pour une étude personnalisée par la même équipe chirurgicale.',
      consultationBtn: 'Demander un Avis Médical',
      whatsappBtn: 'Échanger sur WhatsApp',
    },
    ru: {
      breadcrumbHome: 'Главная',
      breadcrumbStories: 'Истории пациентов',
      verifiedStory: 'Подтверждённая история пациента',
      timelineHeading: 'Этапы лечения и пребывания в Стамбуле',
      experienceHeading: 'История лечения и восстановления',
      hospitalLabel: 'Клиника-партнёр:',
      doctorLabel: 'Лечащий врач:',
      treatmentLabel: 'Лечение / Специализация:',
      sourceLabel: 'Проверенный источник:',
      viewSourceBtn: 'Открыть источник',
      stayLabel: 'Длительность пребывания в Турции:',
      bookSimilarCta: 'Похожая ситуация со здоровьем?',
      bookSimilarSubtitle:
        'Отправьте ваши медицинские документы для изучения этой же хирургической командой и составления плана лечения.',
      consultationBtn: 'Запросить консультацию',
      whatsappBtn: 'Написать в WhatsApp',
    },
  }[language];

  const patientDisplayName = getPatientName(story.patientName, language);
  const resolvedHospital =
    linkedHospital ||
    (story.sourceHospitalId ? hospitals.find((h) => h.id === story.sourceHospitalId) : undefined) ||
    hospitals.find(
      (h) =>
        h.name?.en?.toLowerCase() === story.hospital?.en?.toLowerCase() ||
        h.name?.ar === story.hospital?.ar
    ) ||
    null;
  const resolvedTreatment =
    linkedTreatment ||
    (story.treatmentSlug
      ? treatments.find(
          (t) =>
            t.slug === story.treatmentSlug ||
            t.slugs?.ar === story.treatmentSlug ||
            t.slugs?.en === story.treatmentSlug
        )
      : undefined) ||
    null;
  const treatmentHref = resolvedTreatment
    ? getLocalizedEntityPath('treatments', resolvedTreatment, language)
    : story.treatmentSlug
    ? getLocalizedPath(`/treatments/${encodeURIComponent(story.treatmentSlug)}`, language)
    : getLocalizedPath('/treatments', language);
  const hospitalHref = resolvedHospital
    ? getLocalizedEntityPath('hospitals', resolvedHospital, language)
    : null;
  const treatmentDisplay = locText(story.treatment, language);
  const hospitalDisplay =
    locText(resolvedHospital?.name, language) || locText(story.hospital, language);
  const storyTitle = locText(story.title, language);
  const storyCountry = locText(story.country, language);
  const storyDuration = locText(story.duration, language);
  const storyShort = locText(story.shortStory, language);
  const storyParagraphs = locList(story.fullExperience, language);
  const storyDoctorName = locText(story.doctorName, language);
  const storyImgAlt = `${patientDisplayName} - ${treatmentDisplay}${hospitalDisplay ? ` - ${hospitalDisplay}` : ''}`;

  return (
    <>
      <div className="pt-24 pb-16 bg-slate-50 dark:bg-slate-950 min-h-screen text-slate-800 dark:text-slate-100 transition-colors">
      {/* Breadcrumbs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        <div className="flex items-center gap-2 text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          <Link href={getLocalizedPath('/', language)} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
            {content.breadcrumbHome}
          </Link>
          <ArrowIcon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600" />
          <Link href={getLocalizedPath('/patient-stories', language)} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
            {content.breadcrumbStories}
          </Link>
          <ArrowIcon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600" />
          <span className="text-slate-900 dark:text-white font-semibold">{patientDisplayName}</span>
        </div>
      </div>

      {/* Story Hero */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-10 shadow-sm border border-slate-100 dark:border-slate-800 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-4">
            <div className="relative rounded-2xl overflow-hidden aspect-square bg-slate-100 dark:bg-slate-800 shadow-md">
              <img
                src={story.image}
                alt={storyImgAlt}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-3 left-3 rtl:left-auto rtl:right-3 bg-emerald-500 text-white text-[11px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>{content.verifiedStory}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-8 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href={treatmentHref}
                className="inline-flex items-center gap-2 text-blue-600 dark:text-sky-400 hover:bg-blue-100 dark:hover:bg-sky-900/60 text-xs font-bold uppercase tracking-wider bg-blue-50 dark:bg-sky-950/60 px-3 py-1 rounded-full border border-blue-100 dark:border-sky-900/50 transition-colors"
              >
                <Stethoscope className="w-3.5 h-3.5" />
                <span>{treatmentDisplay}</span>
              </Link>

              {/* Inline Language Switcher Pill */}
              <div dir="ltr" className="relative inline-flex items-center rounded-full border border-slate-200 dark:border-slate-700 bg-slate-100/90 dark:bg-slate-800/90 p-1 shadow-2xs">
                {(['fr', 'ar', 'en', 'ru'] as const).map((lang) => {
                  const isSelected = language === lang;
                  return (
                    <button
                      key={lang}
                      type="button"
                      onClick={() => setLanguage(lang)}
                      className={`relative px-3 py-0.5 rounded-full text-xs font-black uppercase transition-all duration-200 cursor-pointer select-none ${
                        isSelected
                          ? 'bg-[#0097FB] text-white shadow-md shadow-[#0097FB]/40 ring-1 ring-[#0097FB]/60'
                          : 'text-slate-700 dark:text-slate-300 hover:text-[#0097FB] dark:hover:text-sky-400 hover:bg-slate-200/60 dark:hover:bg-slate-700/60'
                      }`}
                    >
                      {isSelected && (
                        <motion.span
                          layoutId="story-active-lang-pill"
                          transition={{ type: 'spring', stiffness: 500, damping: 35 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#0097FB] to-[#0082d6] shadow-md shadow-[#0097FB]/40 -z-0 pointer-events-none"
                        />
                      )}
                      <span className="relative z-10">{lang}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={language}
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -4 }}
                transition={{ duration: 0.2 }}
                className="space-y-4"
              >
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-extrabold text-slate-900 dark:text-white leading-tight">
                  {storyTitle}
                </h1>

                <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 pt-2">
                  <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-700">
                    <User className="w-4 h-4 text-blue-500 dark:text-sky-400" />
                    <span className="font-semibold text-slate-800 dark:text-slate-200">{patientDisplayName}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-700">
                    <MapPin className="w-4 h-4 text-blue-500 dark:text-sky-400" />
                    <span>{storyCountry}</span>
                  </div>
                  <div className="flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/80 px-3 py-1.5 rounded-xl border border-slate-100 dark:border-slate-700">
                    <Clock className="w-4 h-4 text-blue-500 dark:text-sky-400" />
                    <span>{storyDuration}</span>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50/50 dark:bg-sky-950/40 border border-blue-100 dark:border-sky-900/50 flex items-start gap-3">
                  <Quote className="w-6 h-6 text-blue-400 dark:text-sky-400 shrink-0 mt-1" />
                  <p className="text-xs sm:text-sm text-blue-900 dark:text-sky-200 italic leading-relaxed">
                    {storyShort}
                  </p>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>

      {/* Main Story Narrative & Timeline */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Column (8 cols) */}
          <div className="lg:col-span-8 space-y-8">
            {/* Story Paragraphs */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-sky-500" />
                <span>{content.experienceHeading}</span>
              </h2>
              {storyParagraphs.map((paragraph, idx) => (
                <p
                  key={idx}
                  className="text-slate-700 dark:text-slate-300 leading-relaxed text-sm sm:text-base"
                >
                  {paragraph}
                </p>
              ))}
            </div>

            {/* Step-by-Step Timeline */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-100 dark:border-slate-800">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-sky-500" />
                <span>{content.timelineHeading}</span>
              </h2>

              <div className="relative border-r rtl:border-r ltr:border-l border-sky-200/80 dark:border-sky-800 mr-4 rtl:mr-4 rtl:ml-0 ltr:ml-4 ltr:mr-0 space-y-6">
                {(story.timeline || []).map((item, idx) => (
                  <div key={idx} className="relative pr-6 rtl:pr-6 rtl:pl-0 ltr:pl-6 ltr:pr-0">
                    <div className="absolute -right-2 rtl:-right-2 rtl:left-auto ltr:-left-2 ltr:right-auto top-1 w-4 h-4 rounded-full bg-sky-500 border-4 border-white dark:border-slate-900 shadow" />
                    <div className="font-bold text-sky-600 dark:text-sky-400 text-xs sm:text-sm">
                      {locText(item.step, language)}
                    </div>
                    <div className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 mt-0.5">
                      {locText(item.detail, language)}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar Column (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            {/* Clinical Summary */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-800 space-y-4">
              <h3 className="font-bold text-slate-900 dark:text-white text-sm border-b border-slate-100 dark:border-slate-800 pb-2">
                {language === 'ar'
                  ? 'بيانات الإجراء الطبي'
                  : language === 'fr'
                  ? 'Détails de l’Intervention'
                  : language === 'ru'
                  ? 'Детали лечения'
                  : 'Procedure Details'}
              </h3>
              <div className="space-y-3.5 text-xs sm:text-sm">
                <div>
                  <div className="text-slate-400 dark:text-slate-500 font-medium mb-1">{content.doctorLabel}</div>
                  {linkedDoctors.length > 0 ? (
                    <div className="space-y-2">
                      {linkedDoctors.map((doc) => {
                        const docName = locText(doc.name, language);
                        return (
                          <Link
                            key={doc.id}
                            href={getLocalizedEntityPath('doctors', doc, language)}
                            className="flex items-center gap-2.5 p-2 rounded-xl bg-slate-50 dark:bg-slate-800/70 hover:bg-sky-50 dark:hover:bg-sky-950/40 border border-slate-100 dark:border-slate-700/70 font-bold text-slate-800 dark:text-slate-200 hover:text-sky-600 transition-colors"
                          >
                            {doc.image && (
                              <img
                                src={doc.image}
                                alt={`${docName} - ${locText(doc.specialtyName, language)}`}
                                className="w-8 h-8 rounded-lg object-cover shrink-0"
                              />
                            )}
                            <span className="truncate flex-1">{docName}</span>
                            <ArrowIcon className="w-3.5 h-3.5 shrink-0 text-sky-500" />
                          </Link>
                        );
                      })}
                    </div>
                  ) : (
                    <div className="font-bold text-slate-800 dark:text-slate-200">
                      {storyDoctorName}
                    </div>
                  )}
                </div>

                <div>
                  <div className="text-slate-400 dark:text-slate-500 font-medium mb-0.5">{content.hospitalLabel}</div>
                  {hospitalHref ? (
                    <Link
                      href={hospitalHref}
                      className="inline-flex items-center gap-1.5 font-bold text-sky-600 dark:text-sky-400 hover:underline"
                    >
                      <Building2 className="w-4 h-4 shrink-0" />
                      <span>{hospitalDisplay}</span>
                    </Link>
                  ) : (
                    <div className="font-bold text-slate-800 dark:text-slate-200">{hospitalDisplay}</div>
                  )}
                </div>

                <div>
                  <div className="text-slate-400 dark:text-slate-500 font-medium mb-0.5">{content.treatmentLabel}</div>
                  <Link
                    href={treatmentHref}
                    className="inline-flex items-center gap-1.5 font-bold text-sky-600 dark:text-sky-400 hover:underline"
                  >
                    <Stethoscope className="w-4 h-4 shrink-0" />
                    <span>{treatmentDisplay}</span>
                  </Link>
                </div>

                <div>
                  <div className="text-slate-400 dark:text-slate-500 font-medium">{content.stayLabel}</div>
                  <div className="font-bold text-slate-800 dark:text-slate-200">{storyDuration}</div>
                </div>

                {story.sourceLink && (
                  <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                    <div className="text-slate-400 dark:text-slate-500 font-medium mb-1">{content.sourceLabel}</div>
                    <a
                      href={story.sourceLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-600 dark:text-sky-400 bg-sky-50 dark:bg-sky-950/50 hover:bg-sky-100 px-3 py-2 rounded-xl border border-sky-200/70 dark:border-sky-800/60 transition-colors"
                    >
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                      <span>{content.viewSourceBtn}</span>
                    </a>
                  </div>
                )}
              </div>
            </div>

            {/* Similar Case CTA */}
            <div className="bg-gradient-to-b from-[#021838] to-[#032654] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-sky-950">
              <h3 className="text-lg font-bold mb-2">{content.bookSimilarCta}</h3>
              <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
                {content.bookSimilarSubtitle}
              </p>
              <div className="space-y-3">
                <Link
                  href={`${getLocalizedPath('/contact', language)}?specialty=${encodeURIComponent(story.treatmentSlug)}`}
                  className="w-full inline-flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-sm"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{content.consultationBtn}</span>
                </Link>
                <a
                  href={`https://wa.me/${phoneClean}?text=${encodeURIComponent(`I read ${patientDisplayName}'s story and want to consult`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-wa-source={`story-${story.slug}`}
                  className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-sm"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>{content.whatsappBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}
