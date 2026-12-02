// ============================================================================
// FILE: src/components/public/LuxuryPatientHeroAndJourney.tsx
// Purpose:
// 1. Replaces static blue Hero (image_77bf06) with Ambient Auto-Playing Video +
//    Interactive Live Autocomplete Search Dock + Staggered Glass Trust Pills
// 2. Replaces cramped 8-step cards (image_77bba3) with an Interactive
//    Scroll-Linked & Clickable Patient Journey Showcase
// ============================================================================
'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Search,
  Sparkles,
  Calendar,
  ArrowLeft,
  ArrowRight,
  ShieldCheck,
  MessageCircle,
  FileText,
  Stethoscope,
  CreditCard,
  Plane,
  HeartHandshake,
  Activity,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  UserCheck,
  Building2,
} from 'lucide-react';
import Link from 'next/link';
import { useRef } from 'react';
import type { Locale } from '@/types/cms';
import { locText } from '@/lib/i18nRoutes';

export function LuxuryCinemaHero({ locale = 'ar' }: { locale?: Locale }) {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const isRTL = locale === 'ar';

  const quickSpecialties =
    locale === 'ar'
      ? ['جراحة الأورام والسرطان', 'جراحة القلب والأوعية', 'جراحة المخ والأعصاب', 'زراعة الأعضاء', 'الروبوت الجراحي Da Vinci']
      : locale === 'fr'
      ? ['Oncologie & Cancer', 'Chirurgie Cardiaque', 'Neurochirurgie', 'Greffe d’Organes', 'Chirurgie Robotique']
      : locale === 'ru'
      ? ['Онкология', 'Кардиохирургия', 'Нейрохирургия', 'Трансплантация органов', 'Роботическая хирургия Da Vinci']
      : ['Medical Oncology', 'Cardiovascular Surgery', 'Neurosurgery', 'Organ Transplant', 'Robotic Surgery'];

  return (
    <section
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative flex min-h-[92dvh] w-full items-center justify-center overflow-hidden bg-[#050C18] pt-28 pb-20 text-white"
    >
      {/* 1. AUTO-PLAYING AMBIENT MEDICAL VIDEO BACKGROUND */}
      <div className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
        <video
          autoPlay
          loop
          muted
          playsInline
          className="h-full w-full scale-105 object-cover opacity-35 filter saturate-125"
        >
          <source
            src="https://assets.mixkit.co/videos/preview/mixkit-doctors-walking-in-a-modern-hospital-corridor-41446-large.mp4"
            type="video/mp4"
          />
        </video>

        {/* Multi-layer Cinema Vignette Scrim & Ambient Gradients */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050C18]/90 via-[#07162C]/75 to-[#050C18]" />
        <div className="absolute -top-32 left-1/2 h-[480px] w-[880px] -translate-x-1/2 rounded-full bg-sky-500/15 blur-[140px]" />
        <div className="absolute bottom-0 right-1/4 h-72 w-72 rounded-full bg-teal-500/10 blur-[100px]" />
      </div>

      {/* 2. FOREGROUND CONTENT WITH STAGGERED SPRING CHOREOGRAPHY */}
      <div className="relative z-10 mx-auto max-w-5xl px-4 text-center sm:px-6">
        {/* Animated Eyebrow Pill */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 340, damping: 28 }}
          className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-sky-400/30 bg-sky-500/10 px-4 py-1.5 text-xs font-bold text-sky-300 backdrop-blur-md shadow-sm"
        >
          <Sparkles className="h-3.5 w-3.5 text-teal-400 animate-spin" style={{ animationDuration: '6s' }} />
          <span>
            {locale === 'ar' ? (
              <>
                <span className="hidden md:inline">وجهتكم الأولى للرعاية الصحية المتقدمة في إسطنبول</span>
                <span className="md:hidden">رعاية طبية موثوقة في إسطنبول</span>
              </>
            ) : locale === 'fr' ? (
              <>
                <span className="hidden md:inline">Votre Destination d’Excellence Médicale à Istanbul</span>
                <span className="md:hidden">Soins d’Élite à Istanbul</span>
              </>
            ) : locale === 'ru' ? (
              <>
                <span className="hidden md:inline">Ваш центр передовой медицины с аккредитацией JCI в Стамбуле</span>
                <span className="md:hidden">Надёжная медицина в Стамбуле</span>
              </>
            ) : (
              <>
                <span className="hidden md:inline">Your Premier Destination for JCI Healthcare in Istanbul</span>
                <span className="md:hidden">Trusted Care in Istanbul</span>
              </>
            )}
          </span>
        </motion.div>

        {/* Balanced Hero Headline */}
        <motion.h1
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28, delay: 0.06 }}
          className="mx-auto max-w-4xl text-3xl font-black leading-[1.18] tracking-tight text-balance sm:text-5xl lg:text-6xl"
        >
          {locale === 'ar' ? (
            <>
              <span className="hidden md:inline">
                أفضل المستشفيات وأشهر الأطباء في تركيا{' '}
                <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                  لرعايتكم الصحية
                </span>{' '}
                بأحدث الاعتمادات العالمية
              </span>
              <span className="md:hidden">
                أفضل مستشفيات تركيا{' '}
                <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                  لرعايتكم الصحية
                </span>
              </span>
            </>
          ) : locale === 'fr' ? (
            <>
              <span className="hidden md:inline">
                Les Meilleurs Hôpitaux & Chirurgiens de Turquie{' '}
                <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                  Pour Votre Santé
                </span>
              </span>
              <span className="md:hidden">
                Hôpitaux d’Élite en Turquie pour{' '}
                <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                  Votre Santé
                </span>
              </span>
            </>
          ) : locale === 'ru' ? (
            <>
              <span className="hidden md:inline">
                Ведущие клиники JCI и известные хирурги Турции{' '}
                <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                  для вашего выздоровления
                </span>
              </span>
              <span className="md:hidden">
                Лучшие клиники Турции для{' '}
                <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                  вашего здоровья
                </span>
              </span>
            </>
          ) : (
            <>
              <span className="hidden md:inline">
                Turkey’s Premier JCI Hospitals & World-Renowned Surgeons{' '}
                <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                  For Your Recovery
                </span>
              </span>
              <span className="md:hidden">
                Top Hospitals in Turkey for{' '}
                <span className="bg-gradient-to-r from-sky-400 via-cyan-300 to-teal-300 bg-clip-text text-transparent">
                  Your Care
                </span>
              </span>
            </>
          )}
        </motion.h1>

        {/* Subtitle */}
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 320, damping: 28, delay: 0.12 }}
          className="mx-auto mt-4 max-w-2xl text-xs sm:text-base leading-relaxed text-slate-300 text-pretty"
        >
          {locale === 'ar' ? (
            <>
              <span className="hidden md:inline">
                نربطكم بأعلى المستشفيات المعتمدة دولياً (JCI) ونخبة الجراحين الاستشاريين في تركيا، مع مرافقة علاجية ولوجستية شاملة واستشارة مجانية فورية.
              </span>
              <span className="md:hidden">
                مستشفيات معتمدة دولياً (JCI) واستشارة مجانية فورية.
              </span>
            </>
          ) : locale === 'fr' ? (
            <>
              <span className="hidden md:inline">
                Accédez aux centres hospitaliers accrédités JCI et aux professeurs les plus réputés d’Istanbul avec un accompagnement complet 24/7.
              </span>
              <span className="md:hidden">
                Hôpitaux agréés JCI & consultation gratuite immédiate.
              </span>
            </>
          ) : locale === 'ru' ? (
            <>
              <span className="hidden md:inline">
                Прямой доступ к клиникам с аккредитацией JCI и сертифицированным профессорам в Стамбуле с полным сопровождением и бесплатной оценкой случая за 24 часа.
              </span>
              <span className="md:hidden">
                Клиники с аккредитацией JCI и бесплатная консультация врача.
              </span>
            </>
          ) : (
            <>
              <span className="hidden md:inline">
                Direct access to JCI-accredited hospitals and board-certified professors in Istanbul with coordinated logistics and free 24h medical evaluation.
              </span>
              <span className="md:hidden">
                JCI-accredited hospitals & instant free consultation.
              </span>
            </>
          )}
        </motion.p>

        {/* INTERACTIVE GLASSMORPHIC SEARCH DOCK WITH SPECIALTY PILLS */}
        <motion.div
          initial={{ opacity: 0, y: 22, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: 'spring', stiffness: 340, damping: 28, delay: 0.18 }}
          className="relative mx-auto mt-9 max-w-2xl"
        >
          <div
            className={`flex items-center gap-2 rounded-full border bg-white/95 dark:bg-slate-900/95 p-2 text-slate-900 dark:text-white shadow-2xl transition-all duration-300 backdrop-blur-xl ${
              searchFocused
                ? 'border-sky-400 ring-4 ring-sky-500/25'
                : 'border-white/20 shadow-black/40'
            }`}
          >
            <Search className="ms-3 h-5 w-5 shrink-0 text-sky-600 dark:text-sky-400" />
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setTimeout(() => setSearchFocused(false), 200)}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                locale === 'ar'
                  ? 'ابحث عن طبيب، مستشفى، أو تخصص طبي (مثال: أجيبادم، أورام)...'
                  : locale === 'fr'
                  ? 'Rechercher un chirurgien, un hôpital ou une spécialité...'
                  : locale === 'ru'
                  ? 'Поиск врача, клиники или специализации (напр. Acıbadem, онкология)...'
                  : 'Search by surgeon, hospital, or procedure (e.g. CyberKnife, Acıbadem)...'
              }
              className="w-full bg-transparent px-2 py-2 text-sm font-medium text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none"
            />
            <Link
              href={searchQuery ? `/treatments?search=${encodeURIComponent(searchQuery)}` : '/treatments'}
              className="shrink-0 rounded-full bg-gradient-to-r from-sky-600 to-teal-600 px-6 py-2.5 text-xs font-bold text-white shadow-md shadow-sky-600/25 active:scale-95 transition-all"
            >
              {locale === 'ar' ? 'بحث سريع' : locale === 'fr' ? 'Rechercher' : locale === 'ru' ? 'Поиск' : 'Quick Search'}
            </Link>
          </div>

          {/* Interactive Quick-Filter Specialty Chips */}
          <div className="mt-3.5 flex flex-wrap items-center justify-center gap-2">
            {quickSpecialties.map((chip) => (
              <motion.button
                key={chip}
                type="button"
                whileHover={{ y: -2, scale: 1.03 }}
                whileTap={{ scale: 0.96 }}
                onClick={() => setSearchQuery(chip)}
                className="rounded-full border border-white/15 bg-white/5 px-3.5 py-1 text-xs font-medium text-slate-200 backdrop-blur-md transition-colors hover:border-sky-400/50 hover:bg-sky-500/15 hover:text-white cursor-pointer"
              >
                {chip}
              </motion.button>
            ))}
          </div>
        </motion.div>

        {/* Primary Dual CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.25 }}
          className="mt-8 flex flex-wrap items-center justify-center gap-4"
        >
          <motion.a
            href="#consultation-form"
            whileHover={{ scale: 1.04, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-sky-500 to-teal-500 px-7 py-3.5 text-sm font-bold text-white shadow-lg shadow-sky-500/25"
          >
            <Calendar className="h-4 w-4" />
            <span>
              {locale === 'ar'
                ? 'احصل على استشارة مجانية'
                : locale === 'fr'
                ? 'Consultation Gratuite'
                : locale === 'ru'
                ? 'Бесплатная консультация'
                : 'Get Free Medical Evaluation'}
            </span>
          </motion.a>

          <motion.a
            href="#specialties"
            whileHover={{ scale: 1.03, y: -2 }}
            whileTap={{ scale: 0.97 }}
            className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-7 py-3.5 text-sm font-bold text-white backdrop-blur-md hover:bg-white/10"
          >
            <span>
              {locale === 'ar'
                ? 'اكتشف تخصصاتنا'
                : locale === 'fr'
                ? 'Découvrir nos Spécialités'
                : locale === 'ru'
                ? 'Направления лечения'
                : 'Explore Specialties'}
            </span>
            {isRTL ? <ArrowLeft className="h-4 w-4" /> : <ArrowRight className="h-4 w-4" />}
          </motion.a>
        </motion.div>

        {/* Luxury Trust Badges Row */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.35 }}
          className="mt-12 flex flex-wrap items-center justify-center gap-6 sm:gap-10 border-t border-white/10 pt-8 text-xs text-slate-300"
        >
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
            <span>
              {locale === 'ar'
                ? 'مستشفيات معتمدة دولياً JCI'
                : locale === 'fr'
                ? 'Hôpitaux accrédités JCI'
                : locale === 'ru'
                ? 'Клиники с аккредитацией JCI'
                : 'JCI Accredited Hospitals'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <UserCheck className="h-4 w-4 text-sky-400" />
            <span>
              {locale === 'ar'
                ? 'كبار الجراحين الاستشاريين'
                : locale === 'fr'
                ? 'Chirurgiens spécialistes'
                : locale === 'ru'
                ? 'Сертифицированные хирурги'
                : 'Board-Certified Surgeons'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-teal-400" />
            <span>
              {locale === 'ar'
                ? 'مرافقة طبية وإقامة منظمة'
                : locale === 'fr'
                ? 'Séjour et coordination complète'
                : locale === 'ru'
                ? 'Сопровождение и проживание'
                : 'Coordinated Stay & Care'}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-cyan-400" />
            <span>
              {locale === 'ar'
                ? 'رد طبي خلال 24 ساعة'
                : locale === 'fr'
                ? 'Réponse médicale sous 24h'
                : locale === 'ru'
                ? 'Ответ врача за 24 часа'
                : '24h Medical Response'}
            </span>
          </div>
        </motion.div>
      </div>
    </section>
  );
}

/**
 * INTERACTIVE 8-STEP PATIENT JOURNEY SHOWCASE (Fixes cramped row in image_77bba3)
 */
const JOURNEY_STEPS = [
  {
    num: '01',
    icon: MessageCircle,
    title: { ar: 'تواصل معنا', fr: 'Contact Initial', en: 'Initial Contact', ru: 'Первый контакт' },
    desc: {
      ar: 'تواصل فوري مع منسق طبي يتحدث لغتك عبر واتساب أو الموقع على مدار الساعة.',
      fr: 'Échange immédiat avec un coordinateur médical dédié dans votre langue 24/7.',
      en: 'Instant connection with a dedicated native-speaking medical coordinator 24/7.',
      ru: 'Круглосуточная связь с персональным русскоговорящим медицинским координатором через WhatsApp или сайт.',
    },
    badge: { ar: 'استجابة خلال 10 دقائق', fr: 'Réponse en 10 min', en: '10-Min Response', ru: 'Ответ за 10 минут' },
  },
  {
    num: '02',
    icon: FileText,
    title: { ar: 'إرسال الملف الطبي', fr: 'Dossier Médical', en: 'Medical Records', ru: 'Медицинские документы' },
    desc: {
      ar: 'إرسال التقارير وصور الأشعة بشكل مشفر وسري بالكامل لمراجعتها.',
      fr: 'Transmission sécurisée de vos examens et imageries médicales.',
      en: 'Encrypted, confidential upload of your scans and diagnostic reports.',
      ru: 'Конфиденциальная и защищённая передача выписок, анализов и снимков для изучения.',
    },
    badge: { ar: 'تشفير آمن 100%', fr: 'Chiffrement Sécurisé', en: '100% Encrypted', ru: '100% шифрование' },
  },
  {
    num: '03',
    icon: Stethoscope,
    title: { ar: 'تقييم الحالة مجاناً', fr: 'Avis Médical Gratuit', en: 'Free Board Evaluation', ru: 'Бесплатный консилиум' },
    desc: {
      ar: 'دراسة ملفك من قبل كبار البروفيسورات وتقديم خطة علاجية أولية مجانية خلال 24 ساعة.',
      fr: 'Analyse par nos professeurs et plan de traitement sous 24h sans engagement.',
      en: 'Comprehensive review by chief surgeons with a tailored treatment plan within 24h.',
      ru: 'Разбор случая ведущими профессорами и подготовка предварительного плана лечения за 24 часа бесплатно.',
    },
    badge: { ar: 'بدون أي التزام مالي', fr: 'Sans Engagement', en: 'No Obligation', ru: 'Без обязательств' },
  },
  {
    num: '04',
    icon: ShieldCheck,
    title: { ar: 'اختيار الطبيب والمستشفى', fr: 'Choix Hôpital & Chirurgien', en: 'Surgeon & Hospital Match', ru: 'Подбор врача и клиники' },
    desc: {
      ar: 'ترشيح أفضل مستشفى معتمد من JCI والجراح الأكثر خبرة في حالتك الدقيقة.',
      fr: 'Sélection de l’établissement JCI et du spécialiste le plus qualifié.',
      en: 'Matching you with the highest-rated JCI hospital and specialist for your case.',
      ru: 'Подбор профильной клиники с аккредитацией JCI и наиболее опытного хирурга для вашего диагноза.',
    },
    badge: { ar: 'أعلى نسب نجاح', fr: 'Taux de Réussite Élevé', en: 'Top Success Rates', ru: 'Клиники JCI' },
  },
  {
    num: '05',
    icon: CreditCard,
    title: { ar: 'خطة وتكلفة السفر', fr: 'Devis Transparent', en: 'Transparent Quote', ru: 'Прозрачная смета' },
    desc: {
      ar: 'عرض سعر رسمي شامل وواضح بنسبة 100% بدون أي رسوم مخفية.',
      fr: 'Estimation officielle tout compris, transparente et sans frais cachés.',
      en: '100% transparent, itemized package pricing with zero hidden fees.',
      ru: 'Официальный расчёт стоимости лечения с прозрачными условиями без скрытых доплат.',
    },
    badge: { ar: 'توفير حتى 60%', fr: 'Économie jusqu’à 60%', en: 'Save up to 60%', ru: 'Без скрытых комиссий' },
  },
  {
    num: '06',
    icon: Plane,
    title: { ar: 'ترتيب السفر والإقامة', fr: 'Vols, Visa & Hébergement', en: 'Travel & Hotel Stay', ru: 'Перелёт и размещение' },
    desc: {
      ar: 'إصدار الدعوة الطبية للفيزا وحجز الفنادق المناسبة القريبة من المستشفى.',
      fr: 'Assistance visa médical et réservation d’hôtels partenaires adaptés.',
      en: 'Medical visa support and partner recovery hotel arrangements near your clinic.',
      ru: 'Помощь с оформлением документов и бронированием подходящих отелей рядом с клиникой.',
    },
    badge: { ar: 'ترتيب إقامة فندقية', fr: 'Hébergement Partenaire', en: 'Hotel Arrangements', ru: 'Отели-партнёры' },
  },
  {
    num: '07',
    icon: HeartHandshake,
    title: { ar: 'الاستقبال والمرافقة الطبية', fr: 'Accueil & Interprète', en: 'Airport Pickup & Interpreter', ru: 'Встреча и переводчик' },
    desc: {
      ar: 'استقبال خاص في المطار بسيارة مجهزة ومرافق ومترجم طبي شخصي طوال رحلتك.',
      fr: 'Transfert privé depuis l’aéroport et interprète médical personnel à chaque étape.',
      en: 'Chauffeured private airport pickup and a personal medical interpreter at your side.',
      ru: 'Индивидуальный трансфер из аэропорта и личный медицинский переводчик на всех этапах.',
    },
    badge: { ar: 'مترجم مرافق 24/7', fr: 'Interprète Dédié 24/7', en: 'Dedicated Interpreter', ru: 'Переводчик 24/7' },
  },
  {
    num: '08',
    icon: Activity,
    title: { ar: 'المتابعة المستمرة بعد العودة', fr: 'Suivi Post-Opératoire', en: 'Lifetime Aftercare', ru: 'Наблюдение после возвращения' },
    desc: {
      ar: 'متابعة طبية دورية عن بُعد مع طبيبك الجراح بعد عودتك سالماً إلى وطنك.',
      fr: 'Consultations de suivi à distance après votre retour à domicile.',
      en: 'Continuous remote follow-ups with your surgeon after you return home safely.',
      ru: 'Регулярные дистанционные консультации с лечащим врачом после вашего возвращения домой.',
    },
    badge: { ar: 'رعاية ممتدة مدى الحياة', fr: 'Suivi Continu', en: 'Lifetime Support', ru: 'Постоянная поддержка' },
  },
];

export function InteractivePatientJourney({ locale = 'ar' }: { locale?: Locale }) {
  const [activeStep, setActiveStep] = useState(0);
  const isRTL = locale === 'ar';
  const mobileScrollRef = useRef<HTMLDivElement>(null);
  const mobileButtonRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const handleSelectStep = (idx: number) => {
    setActiveStep(idx);
    const target = mobileButtonRefs.current[idx];
    if (target && mobileScrollRef.current) {
      target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    }
  };

  const handlePrev = () => {
    if (activeStep > 0) {
      handleSelectStep(activeStep - 1);
    }
  };

  const handleNext = () => {
    if (activeStep < JOURNEY_STEPS.length - 1) {
      handleSelectStep(activeStep + 1);
    }
  };

  return (
    <section
      id="patient-journey"
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative overflow-hidden bg-slate-50 py-14 sm:py-24 dark:bg-[#070E1C] transition-colors"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6">
        <div className="text-center max-w-3xl mx-auto">
          <span className="inline-block rounded-full bg-sky-500/10 px-4 py-1 text-xs font-bold text-sky-600 dark:text-sky-400 border border-sky-500/20">
            {locale === 'ar'
              ? 'بروتوكول الرعاية الشامل والمدروس'
              : locale === 'fr'
              ? 'Parcours Patient Accompagné'
              : locale === 'ru'
              ? 'Продуманный протокол сопровождения'
              : 'Seamless Recovery Protocol'}
          </span>
          <h2 className="mt-3 text-2xl sm:text-4xl font-black tracking-tight text-slate-900 dark:text-white text-balance">
            {locale === 'ar'
              ? 'رحلتك العلاجية معنا من الاستفسار إلى تمام الشفاء'
              : locale === 'fr'
              ? 'Votre Parcours de Soins en 8 Étapes Claires'
              : locale === 'ru'
              ? 'Ваш путь к здоровью за 8 прозрачных этапов'
              : 'Your 8-Step Medical Journey from Inquiry to Recovery'}
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-400">
            {locale === 'ar'
              ? 'نضمن لك تجربة علاجية سلسة وآمنة وفق أرقى المعايير العالمية مع مرافقة شخصية على مدار الساعة.'
              : locale === 'fr'
              ? 'Une expérience médicale fluide, sécurisée et d’excellence internationale.'
              : locale === 'ru'
              ? 'Комфортная и безопасная организация лечения по международным стандартам с круглосуточным сопровождением.'
              : 'A seamless, internationally accredited medical journey with dedicated 24/7 personal care.'}
          </p>
        </div>

        {/* Mobile Horizontal Snap Carousel Stepper (< sm) */}
        <div
          ref={mobileScrollRef}
          className="mt-6 flex sm:hidden overflow-x-auto snap-x snap-mandatory gap-2.5 pb-2 pt-1 no-scrollbar -mx-4 px-4 scroll-smooth"
        >
          {JOURNEY_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isSelected = activeStep === idx;
            return (
              <button
                key={step.num}
                ref={(el) => {
                  mobileButtonRefs.current[idx] = el;
                }}
                type="button"
                onClick={() => handleSelectStep(idx)}
                className={`shrink-0 snap-center min-w-[120px] max-w-[130px] rounded-2xl border p-3 flex flex-col items-center justify-center text-center transition-all ${
                  isSelected
                    ? 'border-sky-500 bg-white text-slate-950 shadow-lg shadow-sky-500/15 dark:bg-slate-900 dark:text-white ring-2 ring-sky-500/40 scale-[1.02]'
                    : 'border-slate-200/80 bg-white/70 text-slate-600 hover:bg-white dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400'
                }`}
              >
                <span className="font-mono text-xs font-black text-sky-600 dark:text-sky-400 tabular-nums">
                  {step.num}
                </span>
                <div
                  className={`my-2 flex h-9 w-9 items-center justify-center rounded-xl transition-colors ${
                    isSelected
                      ? 'bg-gradient-to-br from-sky-500 to-teal-500 text-white shadow-sm'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                </div>
                <span className="text-[11px] font-bold leading-snug line-clamp-1">
                  {locText(step.title, locale)}
                </span>
              </button>
            );
          })}
        </div>

        {/* Desktop Bento Stepper (>= sm) */}
        <div className="mt-12 hidden sm:grid sm:grid-cols-4 lg:grid-cols-8 gap-3.5 relative">
          {JOURNEY_STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isSelected = activeStep === idx;
            return (
              <motion.button
                key={step.num}
                type="button"
                onClick={() => setActiveStep(idx)}
                onMouseEnter={() => setActiveStep(idx)}
                whileHover={{ y: -5 }}
                className={`group relative flex flex-col items-center rounded-2xl border p-4 text-center transition-all cursor-pointer ${
                  isSelected
                    ? 'border-sky-500 bg-white text-slate-950 shadow-xl shadow-sky-500/15 dark:bg-slate-900 dark:text-white scale-[1.03]'
                    : 'border-slate-200/80 bg-white/70 text-slate-600 hover:bg-white dark:border-slate-800 dark:bg-slate-900/40 dark:text-slate-400 hover:dark:bg-slate-900/80'
                }`}
              >
                {isSelected && (
                  <motion.div
                    layoutId="active-journey-ring"
                    transition={{ type: 'spring', stiffness: 380, damping: 28 }}
                    className="pointer-events-none absolute inset-0 rounded-2xl ring-2 ring-sky-500 dark:ring-sky-400"
                  />
                )}
                <span className="font-mono text-xs font-black text-sky-600 dark:text-sky-400 tabular-nums">
                  {step.num}
                </span>
                <div
                  className={`my-3 flex h-11 w-11 items-center justify-center rounded-xl transition-colors ${
                    isSelected
                      ? 'bg-gradient-to-br from-sky-500 to-teal-500 text-white shadow-md shadow-sky-500/25'
                      : 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400 group-hover:bg-sky-500/10 group-hover:text-sky-500'
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <span className="text-xs font-bold leading-snug">
                  {locText(step.title, locale)}
                </span>
              </motion.button>
            );
          })}
        </div>

        {/* Expanded Step Spotlight Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={activeStep}
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -14 }}
            transition={{ type: 'spring', stiffness: 380, damping: 30 }}
            className="mx-auto mt-5 sm:mt-8 flex max-w-3xl flex-col items-stretch gap-4 rounded-3xl border border-sky-500/30 bg-white p-5 sm:p-6 shadow-xl dark:bg-slate-900/95 backdrop-blur-xl"
          >
            {/* Mobile Step Counter & Navigation Header */}
            <div className="flex sm:hidden items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-xs font-bold text-sky-600 dark:text-sky-400">
                  {locale === 'ar'
                    ? `الخطوة ${activeStep + 1} من ${JOURNEY_STEPS.length}`
                    : locale === 'fr'
                    ? `Étape ${activeStep + 1} sur ${JOURNEY_STEPS.length}`
                    : locale === 'ru'
                    ? `Шаг ${activeStep + 1} из ${JOURNEY_STEPS.length}`
                    : `Step ${activeStep + 1} of ${JOURNEY_STEPS.length}`}
                </span>
                <div className="flex items-center gap-1">
                  {JOURNEY_STEPS.map((_, i) => (
                    <span
                      key={i}
                      className={`h-1.5 rounded-full transition-all ${
                        i === activeStep
                          ? 'w-4 bg-sky-500'
                          : i < activeStep
                          ? 'w-1.5 bg-teal-500'
                          : 'w-1.5 bg-slate-200 dark:bg-slate-700'
                      }`}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={isRTL ? handleNext : handlePrev}
                  disabled={isRTL ? activeStep === JOURNEY_STEPS.length - 1 : activeStep === 0}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  aria-label="Previous step"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={isRTL ? handlePrev : handleNext}
                  disabled={isRTL ? activeStep === 0 : activeStep === JOURNEY_STEPS.length - 1}
                  className="p-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-30 disabled:cursor-not-allowed transition-all"
                  aria-label="Next step"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start sm:items-center gap-4">
                <div className="flex h-12 w-12 sm:h-14 sm:w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-teal-500 text-lg sm:text-xl font-black text-white tabular-nums shadow-lg shadow-sky-500/20">
                  {JOURNEY_STEPS[activeStep].num}
                </div>
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white">
                      {locText(JOURNEY_STEPS[activeStep].title, locale)}
                    </h3>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-300 border border-teal-500/20">
                      {locText(JOURNEY_STEPS[activeStep].badge, locale)}
                    </span>
                  </div>
                  <p className="mt-1 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                    {locText(JOURNEY_STEPS[activeStep].desc, locale)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 w-full sm:w-auto">
                <a
                  href="#consultation"
                  className="w-full sm:w-auto text-center inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 text-white text-xs font-bold shadow-md shadow-sky-600/20 active:scale-95 transition-all"
                >
                  <span>
                    {locale === 'ar'
                      ? 'ابدأ خطوتك الآن'
                      : locale === 'fr'
                      ? 'Commencer Maintenant'
                      : locale === 'ru'
                      ? 'Начать сейчас'
                      : 'Start Step Now'}
                  </span>
                  {isRTL ? <ArrowLeft className="w-3.5 h-3.5" /> : <ArrowRight className="w-3.5 h-3.5" />}
                </a>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </section>
  );
}
