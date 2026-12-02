'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { useData } from '@/context/DataContext';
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
  Search,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
  Calendar,
  ShieldCheck,
  Stethoscope,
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

export function TreatmentsView() {
  const { language, direction } = useLanguage();
  const { treatments } = useData();
  const ArrowIcon = direction === 'rtl' ? ChevronLeft : ChevronRight;
  const [searchQuery, setSearchQuery] = useState('');

  const content = {
    ar: {
      badge: 'التخصصات الطبية المعتمدة',
      title: 'أفضل العمليات والعلاجات الطبية في إسطنبول',
      subtitle:
        'نربطكم بأقسام الجراحة المتقدمة في كبرى المشافي التركية المعتمدة دولياً (JCI)، المجهزة بأحدث الروبوتات الجراحية والمجالس الطبية الاستشارية.',
      searchPlaceholder: 'ابحث عن تخصص طبي أو عملية معينة (زراعة شعر، قلب، أسنان...)...',
      viewDetails: 'تفاصيل التخصص والإجراءات',
      bookConsultation: 'طلب تقييم مجاني',
      keyProcedures: 'أبرز الإجراءات:',
      whyTurkeyTitle: 'لماذا يختار المرضى تركيا للعلاج الطبي؟',
      whyTurkeyItems: [
        'أحدث غرف العمليات الهجينة والروبوتات الجراحية دافنشي وماكو',
        'أطباء استشاريون ذوو خبرة سريرية طويلة وعضوية جمعيات طبية دولية',
        'شفافية في خطط العلاج وتكلفة شاملة واضحة دون أي رسوم مخفية',
        'مرافقة لغوية ولوجستية متكاملة مع ترتيب الإقامة والتنقلات',
      ],
      noResults: 'لم يتم العثور على تخصصات تطابق بحثك.',
    },
    en: {
      badge: 'Accredited Medical Specialties',
      title: 'Premier Medical Treatments & Surgeries in Istanbul',
      subtitle:
        'Connecting international patients with cutting-edge surgical departments at JCI-accredited Turkish hospitals featuring advanced robotics and multidisciplinary boards.',
      searchPlaceholder: 'Search by medical specialty or procedure (Hair, Heart, Dental...)...',
      viewDetails: 'Specialty Details & Procedures',
      bookConsultation: 'Request Free Assessment',
      keyProcedures: 'Featured Procedures:',
      whyTurkeyTitle: 'Why International Patients Choose Turkey',
      whyTurkeyItems: [
        'State-of-the-art hybrid ORs, Da Vinci and MAKO surgical robots',
        'Experienced board-certified specialists across JCI-accredited centers',
        'Transparent written medical quotes and itemized treatment plans',
        'Seamless multilingual coordination with hotel lodging and airport transfers',
      ],
      noResults: 'No specialties matched your search.',
    },
    fr: {
      badge: 'Spécialités Médicales Agréées',
      title: 'Les Meilleurs Traitements et Chirurgies à Istanbul',
      subtitle:
        'Accédez aux départements chirurgicaux de pointe des hôpitaux accrédités JCI en Turquie, équipés de blocs opératoires hybrides et de robots chirurgicaux.',
      searchPlaceholder: 'Rechercher une spécialité (Greffe capillaire, Cardiologie, Dentaire...)...',
      viewDetails: 'Détails & Procédures',
      bookConsultation: 'Demander une Évaluation',
      keyProcedures: 'Principales Interventions :',
      whyTurkeyTitle: 'Pourquoi Choisir la Turquie pour se Soigner ?',
      whyTurkeyItems: [
        'Salles d’opération hybrides et robots chirurgicaux Da Vinci et MAKO',
        'Médecins et chirurgiens expérimentés au sein d’établissements accrédités JCI',
        'Devis médicaux détaillés et transparents sans frais cachés',
        'Prise en charge linguistique intégrale avec hébergement et transferts coordonnés',
      ],
      noResults: 'Aucune spécialité ne correspond à votre recherche.',
    },
    ru: {
      badge: 'Аккредитованные медицинские специализации',
      title: 'Ведущие направления лечения и хирургии в Стамбуле',
      subtitle:
        'Прямой доступ к высокотехнологичным хирургическим отделениям турецких клиник с аккредитацией JCI, оснащённых роботизированными системами и междисциплинарными консилиумами.',
      searchPlaceholder: 'Поиск по специализации или процедуре (онкология, кардиология, ортопедия)...',
      viewDetails: 'Подробнее и процедуры',
      bookConsultation: 'Бесплатная оценка',
      keyProcedures: 'Основные направления:',
      whyTurkeyTitle: 'Почему пациенты выбирают лечение в Турции',
      whyTurkeyItems: [
        'Гибридные операционные и роботизированные системы Da Vinci и MAKO',
        'Опытные сертифицированные специалисты в клиниках с аккредитацией JCI',
        'Прозрачная письменная смета и чёткий индивидуальный план лечения',
        'Полное языковое сопровождение, размещение в отелях и трансфер из аэропорта',
      ],
      noResults: 'По вашему запросу специализации не найдены.',
    },
  }[language];

  const filteredTreatments = treatments.filter((item) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    return (
      locText(item.title, language).toLowerCase().includes(q) ||
      locText(item.shortDescription, language).toLowerCase().includes(q) ||
      locList(item.procedures, language).some((p) => p.name.toLowerCase().includes(q))
    );
  });

  return (
    <div className="pt-24 pb-16 bg-slate-50 dark:bg-[#080E1A] min-h-screen transition-colors">
      <div className="bg-gradient-to-b from-[#021838] to-[#032654] text-white py-16 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="max-w-7xl mx-auto relative z-10 text-center max-w-3xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-sky-500/20 text-sky-300 text-xs font-semibold mb-4 border border-sky-500/30">
            <Sparkles className="w-3.5 h-3.5" />
            <span>{content.badge}</span>
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight">
            {content.title}
          </h1>
          <p className="mt-4 text-base sm:text-lg text-slate-300 leading-relaxed">{content.subtitle}</p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8 relative z-20">
        <div className="bg-white dark:bg-slate-900 rounded-3xl shadow-xl border border-slate-100 dark:border-slate-800 p-4">
          <div className="relative">
            <Search className="w-5 h-5 text-slate-400 absolute top-1/2 -translate-y-1/2 right-4 rtl:right-4 ltr:left-4 ltr:right-auto pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={content.searchPlaceholder}
              className="w-full py-3.5 px-12 rounded-2xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:outline-none focus:ring-2 focus:ring-sky-500 text-sm text-slate-900 dark:text-white"
            />
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        {filteredTreatments.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800">
            <Stethoscope className="w-12 h-12 text-slate-300 dark:text-slate-600 mx-auto mb-3" />
            <p className="text-slate-600 dark:text-slate-400 text-base">{content.noResults}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredTreatments.map((item) => {
              const IconComponent = iconMap[item.iconName] || Stethoscope;
              const treatmentHref = getLocalizedEntityPath('treatments', item, language);
              return (
                <motion.div
                  key={item.id}
                  whileHover={{ y: -5, transition: { duration: 0.2 } }}
                  className="bg-white dark:bg-slate-900 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-800 overflow-hidden hover:shadow-xl hover:border-sky-200 dark:hover:border-sky-500/40 transition-colors duration-300 flex flex-col group"
                >
                  <Link
                    href={treatmentHref}
                    className="relative h-56 overflow-hidden bg-slate-100 dark:bg-slate-800 block cursor-pointer"
                    aria-label={locText(item.title, language)}
                  >
                    <img
                      src={item.image}
                      alt={locText(item.title, language)}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                    <div className="absolute top-4 right-4 rtl:right-4 rtl:left-auto ltr:left-4 ltr:right-auto w-10 h-10 rounded-xl bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm text-sky-600 dark:text-sky-400 flex items-center justify-center shadow-md">
                      <IconComponent className="w-5 h-5" />
                    </div>
                    <div className="absolute bottom-4 left-4 right-4 text-white">
                      <h2 className="text-xl font-bold leading-snug">{locText(item.title, language)}</h2>
                    </div>
                  </Link>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div>
                      <Link href={treatmentHref} className="block cursor-pointer">
                        <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed line-clamp-3">
                          {locText(item.shortDescription, language)}
                        </p>
                      </Link>
                      <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800">
                        <div className="text-[11px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-2">
                          {content.keyProcedures}
                        </div>
                        <div className="space-y-1.5">
                          {locList(item.procedures, language).slice(0, 2).map((proc, pIdx) => (
                            <div key={pIdx} className="text-xs text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                              <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 flex-shrink-0" />
                              <span className="truncate">{proc.name}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="pt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-3">
                      <Link
                        href={getLocalizedEntityPath('treatments', item, language)}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-sky-50 dark:bg-sky-950/40 hover:bg-sky-500 text-sky-700 dark:text-sky-300 hover:text-white font-semibold text-xs transition-colors text-center flex items-center justify-center gap-1 cursor-pointer"
                      >
                        <span>{content.viewDetails}</span>
                        <ArrowIcon className="w-3.5 h-3.5" />
                      </Link>
                      <Link
                        href={`${getLocalizedPath('/contact', language)}?specialty=${encodeURIComponent(item.slug)}`}
                        className="py-2.5 px-3 rounded-xl bg-slate-900 dark:bg-sky-600 hover:bg-slate-800 dark:hover:bg-sky-500 text-white text-xs font-semibold transition-colors flex items-center justify-center cursor-pointer"
                        title={content.bookConsultation}
                      >
                        <Calendar className="w-4 h-4" />
                      </Link>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-16">
        <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 sm:p-12 shadow-sm border border-slate-100 dark:border-slate-800">
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mb-6 text-center">
            {content.whyTurkeyTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {content.whyTurkeyItems.map((item, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-sky-50 dark:bg-slate-800 text-sky-600 dark:text-sky-400 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <p className="text-xs sm:text-sm text-slate-700 dark:text-slate-300 font-medium leading-relaxed">{item}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

