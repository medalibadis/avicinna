'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useLanguage } from '@/context/LanguageContext';
import { useData } from '@/context/DataContext';
import { FileText, Building, HeartPulse, MessageSquare, MessageCircle, CheckCircle } from 'lucide-react';

export const WhyChooseAvicinna: React.FC = () => {
  const { t, language } = useLanguage();
  const { sections } = useData();

  const phoneRaw = (sections.whyChoose.whatsappNumber || '+90 544 282 27 69').replace(/[^0-9]/g, '') || '905442822769';
  const defaultMsg: Record<string, string> = {
    ar: 'مرحباً، أود الحصول على استشارة طبية مجانية عبر منصة AVICINNA بخصوص حالتي.',
    en: 'Hello, I would like to request a free medical consultation with the AVICINNA team regarding treatment in Turkey.',
    fr: 'Bonjour, je souhaite obtenir une consultation médicale gratuite avec l\'équipe AVICINNA concernant des soins en Turquie.',
    ru: 'Здравствуйте! Я хотел(а) бы получить бесплатную медицинскую консультацию от команды AVICINNA по поводу лечения в Турции.',
  };
  const message = encodeURIComponent(defaultMsg[language] || defaultMsg.en);
  const whatsappUrl = `https://wa.me/${phoneRaw}?text=${message}`;

  const defaultCards = [
    { icon: FileText, title: t.whyChoose.card1Title, desc: t.whyChoose.card1Desc },
    { icon: Building, title: t.whyChoose.card2Title, desc: t.whyChoose.card2Desc },
    { icon: HeartPulse, title: t.whyChoose.card3Title, desc: t.whyChoose.card3Desc },
    { icon: MessageSquare, title: t.whyChoose.card4Title, desc: t.whyChoose.card4Desc },
  ];

  const cmsCards = sections.whyChoose.cards || [];
  const features = defaultCards.map((fallback, idx) => ({
    icon: fallback.icon,
    title: cmsCards[idx]?.title?.[language] || fallback.title,
    desc: cmsCards[idx]?.desc?.[language] || fallback.desc,
  }));

  const sectionBadge = sections.whyChoose.badge?.[language] || t.whyChoose.badge;
  const sectionTitle = sections.whyChoose.title?.[language] || t.whyChoose.title;
  const sectionSubtitle = sections.whyChoose.subtitle?.[language] || t.whyChoose.subtitle;
  const visualImage =
    sections.whyChoose.visualImage?.trim() ||
    'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=1000&auto=format&fit=crop';
  const visualTitle =
    sections.whyChoose.visualTitle?.[language] ||
    (language === 'ar'
      ? 'فريق طبي متعدد اللغات'
      : language === 'fr'
      ? 'Équipe Médicale Polyglotte'
      : language === 'ru'
      ? 'Международный консилиум'
      : 'Multilingual Medical Board');
  const visualDesc =
    sections.whyChoose.visualDesc?.[language] ||
    (language === 'ar'
      ? 'نرافقك باللغات العربية، الإنجليزية والفرنسية في كل خطوة.'
      : language === 'fr'
      ? 'Interprètes médicaux dédiés vous accompagnant en français, arabe et anglais à chaque étape.'
      : language === 'ru'
      ? 'Персональные медицинские координаторы и переводчики на русском, арабском, английском и французском языках на каждом этапе.'
      : 'Personal medical translators supporting you in Arabic, English, and French.');

  return (
    <section className="py-20 bg-white dark:bg-[#080E1A]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
          {/* Content Column (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 bg-[#EAF6FF] dark:bg-sky-950/60 text-[#0097FB] dark:text-sky-400 text-xs font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-full border border-[#0097FB]/20 dark:border-sky-500/30">
              {sectionBadge}
            </div>

            <h2 className="text-2xl sm:text-4xl font-extrabold text-[#032654] dark:text-white tracking-tight leading-tight">
              {sectionTitle}
            </h2>

            <p className="text-sm sm:text-base text-[#64748B] dark:text-slate-300 leading-relaxed">
              {sectionSubtitle}
            </p>

            {/* 4 Feature Cards Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 pt-3">
              {features.map((feat, idx) => {
                const Icon = feat.icon;
                return (
                  <motion.div
                    key={idx}
                    whileHover={{ y: -4, transition: { duration: 0.18 } }}
                    className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-100 dark:border-slate-800 shadow-xs hover:border-[#0097FB]/30 dark:hover:border-sky-500/40 transition-colors duration-300 hover:bg-[#EAF6FF]/30 dark:hover:bg-slate-800/60 cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-xl bg-[#EAF6FF] dark:bg-sky-950/70 shadow-xs border border-[#0097FB]/20 dark:border-sky-500/30 text-[#0097FB] dark:text-sky-400 flex items-center justify-center mb-3">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="text-base font-bold text-[#163B63] dark:text-slate-100 mb-1.5">
                      {feat.title}
                    </h3>
                    <p className="text-xs sm:text-sm text-[#64748B] dark:text-slate-400 leading-relaxed">
                      {feat.desc}
                    </p>
                  </motion.div>
                );
              })}
            </div>

            {/* WhatsApp CTA */}
            <div className="pt-3">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm px-8 py-4 rounded-full shadow-lg shadow-emerald-500/25 transition-all duration-200 transform hover:-translate-y-0.5"
              >
                <MessageCircle className="w-5 h-5 fill-current" />
                <span>{t.whyChoose.whatsappCta}</span>
              </a>
            </div>
          </div>

          {/* Visual Column (5 cols) — Entire photo card links directly to WhatsApp for easy tapping */}
          <div className="lg:col-span-5 relative">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              data-wa-source="why-choose-image-card"
              aria-label={t.whyChoose.whatsappCta}
              className="group relative block rounded-3xl overflow-hidden shadow-2xl border border-slate-100 dark:border-slate-800 hover:border-emerald-400/70 transition-all duration-300 cursor-pointer"
            >
              <img
                src={visualImage}
                alt={visualTitle}
                className="w-full h-[520px] object-cover group-hover:scale-[1.03] transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#032654]/85 via-transparent to-transparent" />

              {/* Clear WhatsApp tap indicator badge */}
              <div className="absolute top-4 end-4 inline-flex items-center gap-1.5 rounded-full bg-emerald-500/95 group-hover:bg-emerald-400 text-white px-3.5 py-1.5 text-xs font-bold shadow-lg shadow-emerald-600/30 backdrop-blur-sm transition-transform group-hover:scale-105">
                <MessageCircle className="w-3.5 h-3.5 fill-current" />
                <span>
                  {language === 'ar'
                    ? 'تواصل واتساب مباشر'
                    : language === 'fr'
                    ? 'WhatsApp Direct'
                    : language === 'ru'
                    ? 'Прямой WhatsApp'
                    : 'Direct WhatsApp'}
                </span>
              </div>

              <div className="absolute bottom-6 left-6 right-6 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md p-5 rounded-2xl shadow-lg border border-white/40 dark:border-slate-700/60 group-hover:shadow-xl transition-shadow">
                <div className="flex items-center gap-2 text-[#0097FB] dark:text-sky-400 font-bold text-sm mb-1">
                  <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>{visualTitle}</span>
                </div>
                <p className="text-xs text-[#64748B] dark:text-slate-300 leading-relaxed">
                  {visualDesc}
                </p>
              </div>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
