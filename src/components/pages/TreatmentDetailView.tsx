'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { useData } from '@/context/DataContext';
import type { Treatment } from '@/data/treatments';
import { getLocalizedEntityPath, getLocalizedPath, locText, locList } from '@/lib/i18nRoutes';
import {
  HeartPulse,
  Brain,
  Activity,
  ShieldPlus,
  Sparkles,
  Smile,
  Microscope,
  FileCheck2,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Calendar,
  PhoneCall,
  ShieldCheck,
  Stethoscope,
  Building2,
  HelpCircle,
  ChevronDown,
  Star,
  Award,
} from 'lucide-react';

const iconMap: Record<string, React.FC<{ className?: string }>> = {
  HeartPulse,
  Brain,
  Activity,
  ShieldPlus,
  Sparkles,
  Smile,
  Microscope,
  FileCheck2,
};

export function TreatmentDetailView({
  initialTreatment,
  initialDoctors = [],
}: {
  initialTreatment?: Treatment;
  initialDoctors?: import('@/data/doctors').Doctor[];
}) {
  const params = useParams();
  const slug = (params?.slug as string) || initialTreatment?.slug || '';
  const { language, direction } = useLanguage();
  const { treatments: treatmentsData, sections, settings } = useData();
  const ArrowIcon = direction === 'rtl' ? ChevronLeft : ChevronRight;

  const [activeFaq, setActiveFaq] = useState<number | null>(0);

  const treatment =
    treatmentsData.find((item) => item.id === initialTreatment?.id || item.slug === slug) ||
    initialTreatment;
  const phoneClean =
    (settings?.contact?.whatsapp || sections?.finalCta?.phone || '+90 544 282 27 69').replace(
      /[^0-9]/g,
      ''
    ) || '905442822769';

  if (!treatment) {
    return (
      <div className="pt-32 pb-20 text-center max-w-xl mx-auto px-4">
        <h1 className="text-2xl font-bold text-slate-900 mb-4">
          {language === 'ar'
            ? 'لم يتم العثور على التخصص الطبي المطلوب'
            : language === 'fr'
            ? 'Spécialité introuvable'
            : language === 'ru'
            ? 'Специализация не найдена'
            : 'Specialty Not Found'}
        </h1>
        <Link
          href={getLocalizedPath('/treatments', language)}
          className="inline-flex items-center gap-2 bg-sky-500 text-white font-semibold px-6 py-2.5 rounded-full"
        >
          <span>
            {language === 'ar'
              ? 'العودة لقائمة التخصصات'
              : language === 'fr'
              ? 'Retour aux spécialités'
              : language === 'ru'
              ? 'К списку специализаций'
              : 'Back to Treatments'}
          </span>
        </Link>
      </div>
    );
  }

  const IconComponent = iconMap[treatment.iconName] || Stethoscope;
  const relatedDoctors = initialDoctors;

  const content = {
    ar: {
      breadcrumbHome: 'الرئيسية',
      breadcrumbTreatments: 'التخصصات الطبية',
      overviewHeading: 'نظرة طبية شاملة',
      conditionsHeading: 'الحالات التي يتم علاجها بنجاح',
      proceduresHeading: 'أبرز الإجراءات والتقنيات الجراحية المتاحة',
      whyTurkeyHeading: 'لماذا تختار تركيا وأفيسينا لهذا التخصص؟',
      doctorsHeading: 'الأطباء الاستشاريون المتخصصون',
      faqHeading: 'أسئلة شائعة حول هذا العلاج',
      requestConsultation: 'طلب تقييم وعرض سعر',
      whatsappBtn: 'استشارة واتساب فورة',
      viewDoctorProfile: 'الملف الطبي للطبيب',
      experienceYears: 'سنة خبرة',
    },
    en: {
      breadcrumbHome: 'Home',
      breadcrumbTreatments: 'Medical Specialties',
      overviewHeading: 'Clinical Overview',
      conditionsHeading: 'Conditions Successfully Treated',
      proceduresHeading: 'Featured Procedures & Surgical Techniques',
      whyTurkeyHeading: 'Why Choose Turkey & AVICINNA for This Treatment?',
      doctorsHeading: 'Specialist Consultant Physicians',
      faqHeading: 'Frequently Asked Questions',
      requestConsultation: 'Request Quote & Assessment',
      whatsappBtn: 'Direct WhatsApp Chat',
      viewDoctorProfile: 'View Medical Profile',
      experienceYears: 'Years Exp.',
    },
    fr: {
      breadcrumbHome: 'Accueil',
      breadcrumbTreatments: 'Spécialités Médicales',
      overviewHeading: 'Présentation Clinique',
      conditionsHeading: 'Pathologies Prises en Charge',
      proceduresHeading: 'Procédures & Interventions Disponibles',
      whyTurkeyHeading: 'Pourquoi Choisir la Turquie et AVICINNA ?',
      doctorsHeading: 'Chirurgiens & Spécialistes Référents',
      faqHeading: 'Questions Fréquentes',
      requestConsultation: 'Demander un Devis & Évaluation',
      whatsappBtn: 'Échanger par WhatsApp',
      viewDoctorProfile: 'Voir le Profil Médical',
      experienceYears: 'ans d’expérience',
    },
    ru: {
      breadcrumbHome: 'Главная',
      breadcrumbTreatments: 'Медицинские специализации',
      overviewHeading: 'Клинический обзор',
      conditionsHeading: 'Лечимые заболевания',
      proceduresHeading: 'Основные процедуры и хирургические методы',
      whyTurkeyHeading: 'Почему выбирают Турцию и AVICINNA',
      doctorsHeading: 'Ведущие профильные специалисты',
      faqHeading: 'Часто задаваемые вопросы',
      requestConsultation: 'Запросить смету и консультацию',
      whatsappBtn: 'Чат в WhatsApp',
      viewDoctorProfile: 'Профиль врача',
      experienceYears: 'лет опыта',
    },
  }[language];

  const treatmentTitle = locText(treatment.title, language);
  const treatmentShortDesc = locText(treatment.shortDescription, language);
  const treatmentOverview = locText(treatment.fullOverview, language);
  const conditionsList = locList(treatment.conditionsTreated, language);
  const proceduresList = locList(treatment.procedures, language);
  const whyTurkeyList = locList(treatment.whyTurkey, language);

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
            <Link href={getLocalizedPath('/treatments', language)} className="hover:text-sky-600 dark:hover:text-sky-400 transition-colors">
              {content.breadcrumbTreatments}
            </Link>
            <ArrowIcon className="w-3.5 h-3.5 text-slate-400 dark:text-slate-600" />
            <span className="text-slate-900 dark:text-white font-semibold">{treatmentTitle}</span>
          </div>
        </div>

        {/* Hero Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-2">
          <div className="relative rounded-3xl overflow-hidden bg-slate-900 text-white min-h-[380px] flex items-center p-8 sm:p-12 shadow-xl border border-slate-800">
            <img
              src={treatment.image}
              alt={treatmentTitle}
              className="absolute inset-0 w-full h-full object-cover opacity-25"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-slate-950 via-slate-900/90 to-transparent rtl:from-slate-950 rtl:via-slate-900/90 rtl:to-transparent" />

            <div className="relative z-10 max-w-2xl space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-sky-500/20 text-sky-400 border border-sky-400/30 flex items-center justify-center">
                <IconComponent className="w-6 h-6" />
              </div>

              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight">
                {treatmentTitle}
              </h1>

              <p className="text-slate-300 text-base sm:text-lg leading-relaxed">
                {treatmentShortDesc}
              </p>

              <div className="pt-4 flex flex-wrap gap-3">
                <Link
                  href={`${getLocalizedPath('/contact', language)}?specialty=${encodeURIComponent(treatment.slug)}`}
                  className="inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold px-6 py-3 rounded-full shadow-lg shadow-sky-500/20 transition-all text-sm"
                >
                  <Calendar className="w-4 h-4" />
                  <span>{content.requestConsultation}</span>
                </Link>
                <a
                  href={`https://wa.me/${phoneClean}?text=${encodeURIComponent(
                    language === 'ru'
                      ? `Информация о лечении: ${treatmentTitle}`
                      : `Information about ${treatment.title.en || treatmentTitle}`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  data-wa-source={`treatment-hero-${treatment.slug}`}
                  className="inline-flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold px-6 py-3 rounded-full shadow-lg transition-all text-sm"
                >
                  <PhoneCall className="w-4 h-4" />
                  <span>{content.whatsappBtn}</span>
                </a>
              </div>
            </div>
          </div>
        </div>

        {/* Content Body */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Main Column (8 cols) */}
            <div className="lg:col-span-8 space-y-8">
              {/* Clinical Overview */}
              <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <Activity className="w-5 h-5 text-sky-500 dark:text-sky-400" />
                  <span>{content.overviewHeading}</span>
                </h2>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed text-sm sm:text-base">
                  {treatmentOverview}
                </p>
              </div>

              {/* Conditions Treated */}
              <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-500 dark:text-emerald-400" />
                  <span>{content.conditionsHeading}</span>
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {conditionsList.map((cond, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-700/80 flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-200 font-medium"
                    >
                      <div className="w-2 h-2 rounded-full bg-emerald-500 mt-2 flex-shrink-0" />
                      <span>{cond}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Procedures List */}
              <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                  <Stethoscope className="w-5 h-5 text-sky-500 dark:text-sky-400" />
                  <span>{content.proceduresHeading}</span>
                </h2>
                <div className="space-y-4">
                  {proceduresList.map((proc, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-800/40 hover:bg-white dark:hover:bg-slate-800/80 hover:shadow-md transition-all space-y-1.5"
                    >
                      <div className="font-bold text-slate-900 dark:text-white text-base flex items-center justify-between">
                        <span>{proc.name}</span>
                        <span className="text-xs text-sky-600 dark:text-sky-400 font-semibold bg-sky-50 dark:bg-sky-950/60 border border-sky-200/60 dark:border-sky-900/60 px-2.5 py-0.5 rounded-full">
                          {language === 'ar'
                            ? 'إجراء متاح'
                            : language === 'fr'
                            ? 'Procédure Disponible'
                            : language === 'ru'
                            ? 'Доступная процедура'
                            : 'Available Procedure'}
                        </span>
                      </div>
                      <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                        {proc.desc}
                      </p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Why Turkey Points */}
              <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800">
                <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-4 flex items-center gap-2">
                  <ShieldCheck className="w-5 h-5 text-sky-500 dark:text-sky-400" />
                  <span>{content.whyTurkeyHeading}</span>
                </h2>
                <div className="space-y-3">
                  {whyTurkeyList.map((point, idx) => (
                    <div key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 dark:text-slate-300">
                      <CheckCircle2 className="w-4 h-4 text-sky-500 dark:text-sky-400 flex-shrink-0 mt-0.5" />
                      <span className="font-medium">{point}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* FAQ Accordion */}
              {treatment.faqs.length > 0 && (
                <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200/80 dark:border-slate-800">
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
                    <HelpCircle className="w-5 h-5 text-sky-500 dark:text-sky-400" />
                    <span>{content.faqHeading}</span>
                  </h2>
                  <div className="space-y-3">
                    {treatment.faqs.map((faq, idx) => {
                      const isOpen = activeFaq === idx;
                      return (
                        <div
                          key={idx}
                          className="border border-slate-200/80 dark:border-slate-800 rounded-2xl overflow-hidden"
                        >
                          <button
                            type="button"
                            onClick={() => setActiveFaq(isOpen ? null : idx)}
                            className="w-full px-5 py-4 text-start flex items-center justify-between gap-4 font-bold text-slate-800 dark:text-slate-200 hover:text-sky-600 dark:hover:text-sky-400 text-sm cursor-pointer"
                          >
                            <span>{locText(faq.question, language)}</span>
                            <ChevronDown
                              className={`w-4 h-4 text-slate-400 dark:text-slate-500 transition-transform duration-200 ${
                                isOpen ? 'rotate-180 text-sky-500 dark:text-sky-400' : ''
                              }`}
                            />
                          </button>
                          {isOpen && (
                            <div className="px-5 pb-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed border-t border-slate-100 dark:border-slate-800 pt-3">
                              {locText(faq.answer, language)}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Sidebar Column (4 cols) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Consultation Box */}
              <div className="bg-gradient-to-b from-[#021838] to-[#032654] text-white rounded-3xl p-6 sm:p-8 shadow-xl border border-sky-950/80">
                <h3 className="text-xl font-bold mb-2">{content.requestConsultation}</h3>
                <p className="text-xs sm:text-sm text-slate-300 mb-6 leading-relaxed">
                  {language === 'ar'
                    ? 'احصل على دراسة مجانية لتقاريرك الطبية وعرض سعر تفصيلي شامل الفندق والمواصلات في إسطنبول.'
                    : language === 'fr'
                    ? 'Bénéficiez d’une étude gratuite de votre dossier et d’un devis clair tout compris avec hébergement et transferts à Istanbul.'
                    : language === 'ru'
                    ? 'Получите бесплатную оценку ваших медицинских документов и подробный расчёт с трансфером и размещением в Стамбуле.'
                    : 'Receive a complimentary clinical evaluation and an all-inclusive quote covering accommodation and private transfers in Istanbul.'}
                </p>

                <div className="space-y-3">
                  <Link
                    href={`${getLocalizedPath('/contact', language)}?specialty=${encodeURIComponent(treatment.slug)}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-sm"
                  >
                    <Calendar className="w-4 h-4" />
                    <span>{content.requestConsultation}</span>
                  </Link>

                  <a
                    href={`https://wa.me/${phoneClean}?text=${encodeURIComponent(
                      language === 'ar'
                        ? `مرحباً، أود الاستفسار عن علاج ${treatment.title.ar} في تركيا.`
                        : language === 'fr'
                        ? `Bonjour, je souhaite des informations sur le traitement ${treatment.title.fr || treatment.title.en} en Turquie.`
                        : language === 'ru'
                        ? `Здравствуйте! Я хотел(а) бы узнать о лечении по направлению «${treatmentTitle}» в Турции.`
                        : `Hello, I would like to inquire about ${treatment.title.en} treatment in Turkey.`
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-wa-source={`treatment-sidebar-${treatment.slug}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold py-3 px-4 rounded-xl shadow-md transition-all text-sm"
                  >
                    <PhoneCall className="w-4 h-4" />
                    <span>{content.whatsappBtn}</span>
                  </a>
                </div>
              </div>

              {/* Related Specialist Doctors */}
              {relatedDoctors.length > 0 && (
                <div className="bg-white dark:bg-slate-900/90 rounded-3xl p-6 shadow-sm border border-slate-200/80 dark:border-slate-800 space-y-4">
                  <h3 className="font-bold text-slate-900 dark:text-white text-base border-b border-slate-100 dark:border-slate-800 pb-3">
                    {content.doctorsHeading}
                  </h3>

                  <div className="space-y-4">
                    {relatedDoctors.map((doc) => (
                      <div key={doc.id} className="flex items-center gap-3">
                        <img
                          src={doc.image}
                          alt={locText(doc.name, language)}
                          className="w-14 h-14 rounded-2xl object-cover flex-shrink-0 border border-slate-100 dark:border-slate-800"
                        />
                        <div className="flex-1 min-w-0">
                          <h4 className="font-bold text-slate-900 dark:text-white text-sm truncate">
                            {locText(doc.name, language)}
                          </h4>
                          <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                            {locText(doc.hospital, language)}
                          </p>
                          <Link
                            href={getLocalizedEntityPath('doctors', doc, language)}
                            className="text-xs text-sky-600 dark:text-sky-400 hover:text-sky-700 dark:hover:text-sky-300 font-semibold inline-flex items-center gap-1 mt-1"
                          >
                            <span>{content.viewDoctorProfile}</span>
                            <ArrowIcon className="w-3 h-3" />
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
