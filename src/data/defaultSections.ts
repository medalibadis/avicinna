import type {
  InquiryAttachment,
  InquiryInternalNote,
  InquiryNotificationLog,
  Locale,
} from '@/types/cms';

export interface ConsultationInquiry {
  id: string;
  trackingId: string;
  fullName: string;
  phone: string;
  email?: string;
  country?: string;
  specialty?: string;
  notes?: string;
  language?: Locale;
  sourceUrl?: string;
  assignedTo?: string;
  assignedName?: string;
  internalNotes?: InquiryInternalNote[];
  attachments?: InquiryAttachment[];
  notificationLog?: InquiryNotificationLog[];
  createdAt: string;
  updatedAt?: string;
  status: 'new' | 'in_review' | 'contacted' | 'scheduled';
}

export interface SiteSectionsData {
  hero: {
    eyebrow: { ar: string; en: string; fr: string; ru?: string };
    headlinePart1: { ar: string; en: string; fr: string; ru?: string };
    headlineHighlight: { ar: string; en: string; fr: string; ru?: string };
    headlinePart2: { ar: string; en: string; fr: string; ru?: string };
    subtitle: { ar: string; en: string; fr: string; ru?: string };
    backgroundImage?: string;
    mobileEyebrow?: { ar: string; en: string; fr: string; ru?: string };
    mobileHeadlinePart1?: { ar: string; en: string; fr: string; ru?: string };
    mobileHeadlineHighlight?: { ar: string; en: string; fr: string; ru?: string };
    mobileSubtitle?: { ar: string; en: string; fr: string; ru?: string };
  };
  stats: {
    patientsCount: string;
    patientsLabel: { ar: string; en: string; fr: string; ru?: string };
    hospitalsCount: string;
    hospitalsLabel: { ar: string; en: string; fr: string; ru?: string };
    experienceCount: string;
    experienceLabel: { ar: string; en: string; fr: string; ru?: string };
    satisfactionRate: string;
    satisfactionLabel: { ar: string; en: string; fr: string; ru?: string };
  };
  about: {
    badge: { ar: string; en: string; fr: string; ru?: string };
    heading: { ar: string; en: string; fr: string; ru?: string };
    lead: { ar: string; en: string; fr: string; ru?: string };
  };
  whyChoose: {
    badge: { ar: string; en: string; fr: string; ru?: string };
    title: { ar: string; en: string; fr: string; ru?: string };
    subtitle: { ar: string; en: string; fr: string; ru?: string };
    whatsappNumber: string;
    cards?: Array<{
      title: { ar: string; en: string; fr: string; ru?: string };
      desc: { ar: string; en: string; fr: string; ru?: string };
    }>;
    visualTitle?: { ar: string; en: string; fr: string; ru?: string };
    visualDesc?: { ar: string; en: string; fr: string; ru?: string };
    visualImage?: string;
  };
  finalCta: {
    title: { ar: string; en: string; fr: string; ru?: string };
    subtitle: { ar: string; en: string; fr: string; ru?: string };
    phone: string;
  };
}

export const defaultSections: SiteSectionsData = {
  hero: {
    eyebrow: {
      ar: 'وجهتكم الأولى للرعاية الصحية المتقدمة في إسطنبول',
      en: 'Your Premier Destination for Advanced Healthcare in Istanbul',
      fr: 'Votre Destination d’Excellence Médicale à Istanbul',
      ru: 'Ваш ведущий центр передовой медицины в Стамбуле',
    },
    headlinePart1: {
      ar: 'أفضل المستشفيات وأشهر الأطباء في تركيا',
      en: 'Turkey’s Leading Hospitals & Renowned Specialists',
      fr: 'Les Meilleurs Hôpitaux et Chirurgiens Réputés de Turquie',
      ru: 'Ведущие клиники и известные врачи Турции',
    },
    headlineHighlight: {
      ar: 'لرعايتكم الصحية',
      en: 'For Your Health & Care',
      fr: 'Pour Votre Santé',
      ru: 'Для вашего здоровья и заботы',
    },
    headlinePart2: {
      ar: 'مع نخبة الاستشاريين وأحدث المستشفيات المعتمدة عالمياً',
      en: 'Connecting you with top accredited professors & JCI hospitals',
      fr: 'Avec des professeurs d’élite et des hôpitaux certifiés JCI',
      ru: 'Прямой доступ к лучшим профессорам и клиникам с аккредитацией JCI',
    },
    subtitle: {
      ar: 'نربطكم بأعلى المستشفيات المعتمدة دولياً (JCI) ونخبة الجراحين الاستشاريين في تركيا، مع مرافقة علاجية ولوجستية شاملة واستشارة مجانية فورية.',
      en: 'Connecting you with JCI-accredited medical facilities and elite board-certified professors in Istanbul, supported by seamless end-to-end concierge services.',
      fr: 'Nous vous relions aux centres hospitaliers accrédités JCI et aux chirurgiens les plus réputés de Turquie avec un accompagnement complet et une assistance 24/7.',
      ru: 'Мы соединяем вас с клиниками международного уровня (JCI) и ведущими профессорами Турции с полным сопровождением и бесплатной первичной консультацией.',
    },
    backgroundImage: '/images/hospitals/memorial-bahcelievler.jpg',
    mobileEyebrow: {
      ar: 'رعاية طبية موثوقة في إسطنبول',
      en: 'Trusted Care in Istanbul',
      fr: 'Soins d’Élite à Istanbul',
      ru: 'Надёжное лечение в Стамбуле',
    },
    mobileHeadlinePart1: {
      ar: 'أفضل مستشفيات تركيا',
      en: 'Top Hospitals in Turkey for',
      fr: 'Hôpitaux d’Élite en Turquie pour',
      ru: 'Лучшие клиники Турции',
    },
    mobileHeadlineHighlight: {
      ar: 'لرعايتكم الصحية',
      en: 'Your Care',
      fr: 'Votre Santé',
      ru: 'Для вашего здоровья',
    },
    mobileSubtitle: {
      ar: 'مستشفيات معتمدة دولياً (JCI) واستشارة مجانية فورية.',
      en: 'JCI-accredited hospitals & instant free consultation.',
      fr: 'Hôpitaux agréés JCI & consultation gratuite immédiate.',
      ru: 'Клиники с аккредитацией JCI и бесплатная консультация.',
    },
  },
  stats: {
    patientsCount: '+2,500',
    patientsLabel: {
      ar: 'مريض دولي تلقوا العلاج بنجاح',
      en: 'International Patients Successfully Treated',
      fr: 'Patients Internationaux Soignés avec Succès',
      ru: 'Иностранных пациентов успешно прошли лечение',
    },
    hospitalsCount: '+15',
    hospitalsLabel: {
      ar: 'مستشفى معتمد دولياً (JCI)',
      en: 'JCI-Accredited Partner Hospitals',
      fr: 'Hôpitaux Partenaires Accrédités JCI',
      ru: 'Клиник-партнёров с аккредитацией JCI',
    },
    experienceCount: '+10',
    experienceLabel: {
      ar: 'سنوات من الريادة في السياحة العلاجية',
      en: 'Years of Excellence in Medical Tourism',
      fr: 'Années d’Excellence en Tourisme Médical',
      ru: 'Лет лидерства в медицинском туризме',
    },
    satisfactionRate: '4',
    satisfactionLabel: {
      ar: 'لغات طبية وإدارية معتمدة',
      en: 'Dedicated Care Languages',
      fr: 'Langues de prise en charge',
      ru: 'Языка медицинского сопровождения',
    },
  },
  about: {
    badge: {
      ar: 'خبرة تمتد لأكثر من عقد كامل',
      en: 'Over a Decade of Medical Excellence',
      fr: 'Plus d’une Décennie d’Excellence Médicale',
      ru: 'Более десяти лет медицинского опыта',
    },
    heading: {
      ar: 'ريادة طبية بمعايير عالمية في قلب إسطنبول',
      en: 'World-Class Healthcare Standards in the Heart of Istanbul',
      fr: 'Excellence Médicale aux Normes Internationales à Istanbul',
      ru: 'Мировые стандарты медицины в самом сердце Стамбула',
    },
    lead: {
      ar: 'تأسست منصة AVICINNA لتكون الجسر الموثوق الذي يربط المرضى من كافة أنحاء العالم بأفضل الكفاءات الطبية والمستشفيات التخصصية المعتمدة في تركيا.',
      en: 'AVICINNA was founded as a trusted international healthcare bridge connecting global patients with top-tier accredited medical centers and distinguished specialists in Turkey.',
      fr: 'AVICINNA est née d’une mission claire : offrir aux patients du monde entier un accès direct et privilégié aux meilleurs spécialistes et hôpitaux de pointe en Turquie.',
      ru: 'Платформа AVICINNA создана как надёжный мост, соединяющий пациентов со всего мира с ведущими сертифицированными клиниками и профессорами Турции.',
    },
  },
  whyChoose: {
    badge: {
      ar: 'لماذا يختار المرضى AVICINNA؟',
      en: 'Why Choose AVICINNA?',
      fr: 'Pourquoi choisir AVICINNA ?',
      ru: 'Почему пациенты выбирают AVICINNA?',
    },
    title: {
      ar: 'خدمات متكاملة لخطوتك نحو الشفاء',
      en: 'Comprehensive Services for Your Healing Journey',
      fr: 'Des services complets pour votre parcours de guérison',
      ru: 'Комплексная забота на каждом этапе выздоровления',
    },
    subtitle: {
      ar: 'نقدم حلولاً علاجية شاملة تزيل عنك عبء التنظيم والترجمة، لنضمن لك تركيزاً كاملاً على صحتك وراحتك.',
      en: 'We eliminate the complexity of traveling abroad for treatment, handling all medical and logistical details.',
      fr: 'Nous éliminons la complexité d’un voyage médical à l’étranger en gérant tous les aspects médicaux et logistiques.',
      ru: 'Мы берём на себя все медицинские, переводческие и организационные вопросы, чтобы вы могли сосредоточиться на здоровье.',
    },
    whatsappNumber: '+90 544 282 27 69',
    visualImage: 'https://images.unsplash.com/photo-1622253692010-333f2da6031d?q=80&w=1000&auto=format&fit=crop',
    visualTitle: {
      ar: 'فريق طبي متعدد اللغات',
      en: 'Multilingual Medical Board',
      fr: 'Équipe Médicale Polyglotte',
      ru: 'Многоязычная медицинская команда',
    },
    visualDesc: {
      ar: 'نرافقك باللغات العربية، الإنجليزية، الفرنسية والروسية في كل خطوة.',
      en: 'Personal medical translators supporting you in Arabic, English, French, and Russian.',
      fr: 'Interprètes médicaux dédiés vous accompagnant en français, arabe, anglais et russe à chaque étape.',
      ru: 'Персональные медицинские переводчики поддерживают вас на русском, английском, арабском и французском языках.',
    },
    cards: [
      {
        title: {
          ar: 'استشارة مجانية ودراسة ملفك',
          en: 'Free Consultation & Case Study',
          fr: 'Consultation et étude de dossier gratuites',
          ru: 'Бесплатная консультация и разбор случая',
        },
        desc: {
          ar: 'يقوم أطباؤنا الاستشاريون بدراسة تقاريرك وصورك الشعاعية وتقديم خطة علاجية مفصلة مع التكلفة المتوقعة مسبقاً دون أي التزام.',
          en: 'Our medical board reviews your medical records, scans, and prepares an honest treatment plan and quote without obligation.',
          fr: 'Nos spécialistes examinent vos rapports et radiographies pour établir un plan thérapeutique précis sans engagement.',
          ru: 'Наши врачи изучают ваши выписки и снимки, готовя подробный план лечения и расчёт стоимости без обязательств.',
        },
      },
      {
        title: {
          ar: 'أفضل المستشفيات والمراكز التخصصية',
          en: 'Top-Tier Partner Hospitals',
          fr: 'Hôpitaux d’excellence partenaires',
          ru: 'Ведущие профильные клиники-партнёры',
        },
        desc: {
          ar: 'الوصول المباشر إلى مستشفيات كبرى مجهزة بأعلى تصنيفات السلامة العالمية مثل مستشفيات أجيبادم ومستشفيات أفيسينا الدولية.',
          en: 'Direct access to premier health systems like Acibadem Istanbul and Avicenna International Hospitals.',
          fr: 'Accès direct aux réseaux prestigieux tels qu’Acibadem Istanbul et les hôpitaux internationaux Avicenna.',
          ru: 'Прямой доступ к крупнейшим медицинским центрам Стамбула, включая сети Acıbadem, Memorial, Koç и Liv.',
        },
      },
      {
        title: {
          ar: 'الإقامة والنقل العلاجي المنظم',
          en: 'Organized Care & Accommodation Logistics',
          fr: 'Assistance complète et hébergement coordonné',
          ru: 'Организованное размещение и трансфер',
        },
        desc: {
          ar: 'حجز أجنحة فندقية مريحة ومجهزة للمرضى ومرافقيهم مع سيارات استقبال وتوديع خاصة على مدار الساعة.',
          en: 'Stay in selected partner hotels near hospitals with private round-the-clock airport and hospital transfers.',
          fr: 'Hébergement dans des hôtels partenaires sélectionnés avec transferts privés coordonnés 24h/24.',
          ru: 'Комфортные отели рядом с клиникой и круглосуточный индивидуальный трансфер из аэропорта и на приёмы.',
        },
      },
      {
        title: {
          ar: 'تواصل واستجابة فورية 24/7',
          en: 'Instant 24/7 Communication',
          fr: 'Communication instantanée 24/7',
          ru: 'Поддержка и связь 24/7',
        },
        desc: {
          ar: 'منسق طبي مخصص يجيب على استفساراتك فوراً بلغتك الأم عبر واتساب والهاتف في أي وقت.',
          en: 'A dedicated coordinator answers all your questions in your preferred language via WhatsApp and phone.',
          fr: 'Un coordinateur dédié répond à toutes vos questions en français via WhatsApp et téléphone.',
          ru: 'Персональный координатор оперативно отвечает на русском языке в WhatsApp и по телефону в любое время.',
        },
      },
    ],
  },
  finalCta: {
    title: {
      ar: 'ابدأ رحلتك نحو الشفاء اليوم مع أفضل أطباء تركيا',
      en: 'Begin Your Path to Recovery Today with Turkey’s Leading Medical Faculty',
      fr: 'Commencez Votre Rétablissement Aujourd’hui avec les Meilleurs Spécialistes',
      ru: 'Начните путь к выздоровлению уже сегодня с лучшими врачами Турции',
    },
    subtitle: {
      ar: 'فريقنا الطبي جاهز لمراجعة تقاريرك وتقديم استشارة مجانية مع خطة علاجية مخصصة وعرض سعر شامل خلال 24 ساعة.',
      en: 'Our clinical coordination board is ready to review your medical reports and deliver a comprehensive all-inclusive proposal within 24 hours.',
      fr: 'Notre équipe médicale étudie vos examens pour vous délivrer un plan de soins personnalisé et un devis complet sous 24 heures.',
      ru: 'Наша медицинская команда готова изучить ваши выписки и подготовить бесплатную консультацию и план лечения в течение 24 часов.',
    },
    phone: '+90 544 282 27 69',
  },
};

function mergeLoc(
  base: { ar: string; en: string; fr: string; ru?: string },
  incoming?: Partial<{ ar: string; en: string; fr: string; ru?: string }>
) {
  return {
    ...base,
    ...(incoming || {}),
    ru: incoming?.ru?.trim() ? incoming.ru : base.ru,
  };
}

export function mergeSectionsWithDefaults(
  raw?: Partial<SiteSectionsData> | null
): SiteSectionsData {
  if (!raw) return defaultSections;
  return {
    hero: {
      eyebrow: mergeLoc(defaultSections.hero.eyebrow, raw.hero?.eyebrow),
      headlinePart1: mergeLoc(defaultSections.hero.headlinePart1, raw.hero?.headlinePart1),
      headlineHighlight: mergeLoc(defaultSections.hero.headlineHighlight, raw.hero?.headlineHighlight),
      headlinePart2: mergeLoc(defaultSections.hero.headlinePart2, raw.hero?.headlinePart2),
      subtitle: mergeLoc(defaultSections.hero.subtitle, raw.hero?.subtitle),
      backgroundImage: raw.hero?.backgroundImage?.trim() || defaultSections.hero.backgroundImage,
      mobileEyebrow: mergeLoc(defaultSections.hero.mobileEyebrow!, raw.hero?.mobileEyebrow),
      mobileHeadlinePart1: mergeLoc(defaultSections.hero.mobileHeadlinePart1!, raw.hero?.mobileHeadlinePart1),
      mobileHeadlineHighlight: mergeLoc(defaultSections.hero.mobileHeadlineHighlight!, raw.hero?.mobileHeadlineHighlight),
      mobileSubtitle: mergeLoc(defaultSections.hero.mobileSubtitle!, raw.hero?.mobileSubtitle),
    },
    stats: {
      ...defaultSections.stats,
      ...(raw.stats || {}),
      patientsLabel: mergeLoc(defaultSections.stats.patientsLabel, raw.stats?.patientsLabel),
      hospitalsLabel: mergeLoc(defaultSections.stats.hospitalsLabel, raw.stats?.hospitalsLabel),
      experienceLabel: mergeLoc(defaultSections.stats.experienceLabel, raw.stats?.experienceLabel),
      satisfactionLabel: mergeLoc(defaultSections.stats.satisfactionLabel, raw.stats?.satisfactionLabel),
    },
    about: {
      badge: mergeLoc(defaultSections.about.badge, raw.about?.badge),
      heading: mergeLoc(defaultSections.about.heading, raw.about?.heading),
      lead: mergeLoc(defaultSections.about.lead, raw.about?.lead),
    },
    whyChoose: {
      ...defaultSections.whyChoose,
      ...(raw.whyChoose || {}),
      badge: mergeLoc(defaultSections.whyChoose.badge, raw.whyChoose?.badge),
      title: mergeLoc(defaultSections.whyChoose.title, raw.whyChoose?.title),
      subtitle: mergeLoc(defaultSections.whyChoose.subtitle, raw.whyChoose?.subtitle),
      cards:
        Array.isArray(raw.whyChoose?.cards) && raw.whyChoose.cards.length > 0
          ? raw.whyChoose.cards.map((card, i) => ({
              title: mergeLoc(
                defaultSections.whyChoose.cards?.[i]?.title || { ar: '', en: '', fr: '', ru: '' },
                card?.title
              ),
              desc: mergeLoc(
                defaultSections.whyChoose.cards?.[i]?.desc || { ar: '', en: '', fr: '', ru: '' },
                card?.desc
              ),
            }))
          : defaultSections.whyChoose.cards,
      visualTitle: mergeLoc(defaultSections.whyChoose.visualTitle!, raw.whyChoose?.visualTitle),
      visualDesc: mergeLoc(defaultSections.whyChoose.visualDesc!, raw.whyChoose?.visualDesc),
      visualImage: raw.whyChoose?.visualImage?.trim() || defaultSections.whyChoose.visualImage,
    },
    finalCta: {
      ...defaultSections.finalCta,
      ...(raw.finalCta || {}),
      title: mergeLoc(defaultSections.finalCta.title, raw.finalCta?.title),
      subtitle: mergeLoc(defaultSections.finalCta.subtitle, raw.finalCta?.subtitle),
    },
  };
}

