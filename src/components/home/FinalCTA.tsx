'use client';

import React from 'react';
import { useLanguage } from '@/context/LanguageContext';
import { useData } from '@/context/DataContext';
import { MessageCircle, Calendar, ShieldCheck, Heart } from 'lucide-react';
import { FooterVideoTrustSeal } from '@/components/public/BrandLogoMotion';

export const FinalCTA: React.FC = () => {
  const { t, language } = useLanguage();
  const { sections } = useData();

  const ctaData = sections.finalCta;
  const phone = ctaData.phone || '+90 544 282 27 69';
  const defaultMsg: Record<string, string> = {
    ar: 'مرحباً، أود الحصول على استشارة طبية مجانية عبر منصة AVICINNA بخصوص حالتي.',
    en: 'Hello, I would like to request a free medical consultation with the AVICINNA team regarding treatment in Turkey.',
    fr: 'Bonjour, je souhaite obtenir une consultation médicale gratuite avec l\'équipe AVICINNA concernant des soins en Turquie.',
    ru: 'Здравствуйте! Я хотел(а) бы получить бесплатную медицинскую консультацию от команды AVICINNA по поводу лечения в Турции.',
  };
  const message = encodeURIComponent(defaultMsg[language] || defaultMsg.en);
  const whatsappUrl = `https://wa.me/${phone.replace(/[^0-9]/g, '')}?text=${message}`;

  const headingText =
    ctaData.title[language] ||
    (language === 'ar'
      ? 'مستعد لاتخاذ الخطوة الأولى نحو الشفاء في إسطنبول؟'
      : language === 'fr'
      ? 'Prêt à franchir la première étape vers votre rétablissement à Istanbul ?'
      : language === 'ru'
      ? 'Готовы сделать первый шаг к выздоровлению в Стамбуле?'
      : 'Ready to Take the First Step Toward Healing in Istanbul?');

  const subtitleText =
    ctaData.subtitle[language] ||
    (language === 'ar'
      ? 'تواصل معنا الآن عبر واتساب أو احجز استشارتك المجانية. فريقنا الطبي في خدمتك طوال أيام الأسبوع لدراسة تقاريرك وتنسيق كافة تفاصيل رحلتك.'
      : language === 'fr'
      ? 'Contactez-nous sur WhatsApp ou réservez votre consultation gratuite. Notre équipe médicale étudie votre dossier sans aucun engagement.'
      : language === 'ru'
      ? 'Свяжитесь с нами в WhatsApp или запишитесь на бесплатную консультацию. Наш медицинский совет изучит ваши документы без каких-либо обязательств.'
      : 'Get in touch with our team via WhatsApp or book a free consultation. Our board is available 24/7 to review your medical reports.');

  return (
    <section className="py-12 sm:py-20 pb-28 sm:pb-20 bg-gradient-to-br from-[#021838] via-[#032654] to-[#0d3b73] text-white relative overflow-hidden">
      {/* Background Accent Rings */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[700px] bg-[#0097FB]/15 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        {/* Placement D: Signature Watermark Trust Seal */}
        <FooterVideoTrustSeal locale={language as any} />

        <div className="inline-flex items-center gap-2 bg-[#0097FB]/20 border border-[#00BFFF]/40 px-3.5 sm:px-4 py-1 sm:py-1.5 rounded-full text-xs sm:text-sm font-semibold text-[#00BFFF] mb-4 sm:mb-6">
          <Heart className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#00BFFF] fill-current animate-pulse" />
          <span>
            {language === 'ar'
              ? 'صحتك في أيدٍ أمينة مع AVICINNA'
              : language === 'fr'
              ? 'Votre santé entre de bonnes mains avec AVICINNA'
              : language === 'ru'
              ? 'Ваше здоровье в надёжных руках с AVICINNA'
              : 'Your Health in Safe Hands with AVICINNA'}
          </span>
        </div>

        <h2 className="text-2xl sm:text-4xl lg:text-5xl font-black tracking-tight leading-tight mb-4 sm:mb-6 max-w-3xl mx-auto">
          {headingText}
        </h2>

        <p className="text-xs sm:text-base lg:text-lg text-slate-200/90 max-w-2xl mx-auto leading-relaxed mb-6 sm:mb-10">
          {subtitleText}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 max-w-sm sm:max-w-none mx-auto">
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-sm sm:text-base px-6 sm:px-8 py-3.5 sm:py-4 rounded-full shadow-lg shadow-emerald-500/30 transition-all duration-200 transform hover:-translate-y-0.5"
          >
            <MessageCircle className="w-5 h-5 fill-current" />
            <span>{t.common.whatsapp}</span>
          </a>

          <a
            href="#consultation"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#0097FB] hover:bg-[#0082d6] text-white font-bold text-sm sm:text-base px-6 sm:px-8 py-3.5 sm:py-4 rounded-full shadow-lg shadow-[#0097FB]/30 transition-all duration-200 transform hover:-translate-y-0.5"
          >
            <Calendar className="w-5 h-5" />
            <span>{t.nav.freeConsultation}</span>
          </a>
        </div>
      </div>
    </section>
  );
};
