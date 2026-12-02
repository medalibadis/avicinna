'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useData } from '@/context/DataContext';
import { useLanguage } from '@/context/LanguageContext';
import { Article, articleCategories } from '@/data/articles';
import {
  BookOpen,
  Plus,
  Edit2,
  Trash2,
  Clock,
  Search,
  X,
  Sparkles,
  Globe,
  CheckCircle2,
  ExternalLink,
  Send,
  Loader2,
  Target,
  HelpCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { ImageUploadField } from '@/components/admin/ImageUploadField';
import { CustomSelect } from '@/components/admin/CustomSelect';
import { ModalPortal } from '@/components/admin/ModalPortal';
import { ArticleSeoStudio } from '@/components/admin/ArticleSeoStudio';
import { AdminSeoGuideModal } from '@/components/admin/AdminSeoGuideModal';
import { RichTextEditor } from '@/components/admin/RichTextEditor';
import { EntitySeoPanel } from '@/components/admin/EntitySeoPanel';
import { analyzeArticleSeo } from '@/lib/seoAnalyzer';
import { getLocalizedEntityPath, slugifyText } from '@/lib/i18nRoutes';
import type { FaqItem, LocalizedSeo, LocalizedSlugs, MedicalReviewerInfo } from '@/types/cms';
import { useConfirmDialog } from '@/context/ConfirmDialogContext';
import { toast } from 'sonner';

function stripHtmlToParagraphs(html: string): string[] {
  if (!html) return [];
  return html
    .replace(/<\/(p|h1|h2|h3|h4|li|tr|blockquote|div)>/gi, '\n')
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .replace(/&nbsp;/gi, ' ')
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>')
    .split('\n')
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

function paragraphsToHtml(paragraphs: string[] = []): string {
  return paragraphs.filter(Boolean).map((p) => `<p>${p}</p>`).join('\n');
}

type Lang = 'ar' | 'en' | 'fr' | 'ru';

const blogDict = {
  ar: {
    badge: 'المدونة الطبية وإدارة المحتوى',
    wpOnline: (n: number) => `ووردبريس متصل (${n} مقال)`,
    wpLocalReady: 'نظام إدارة المقالات المدمج نشط',
    pageTitle: 'إدارة المدونة والمقالات',
    pageSubtitle: 'إنشاء مقالات طبية جديدة ومزامنتها لحظياً مع منظومة Headless WordPress ومحركات البحث.',
    btnAddArticle: 'إضافة مقال جديد',
    searchPlaceholder: 'ابحث بعنوان المقال، التصنيف، أو الطبيب الكاتب...',
    readMin: 'د',
    btnEdit: 'تعديل',
    btnPreview: 'معاينة المقال في الموقع',
    btnDelete: 'حذف المقال',
    deleteConfirm: (t: string) => `هل أنت متأكد من رغبتك في حذف المقال: ${t}؟`,
    modalAddTitle: 'إضافة مقال طبي جديد',
    modalEditTitle: 'تعديل المقال الطبي',
    modalAddSubtitle: 'أدخل بيانات المقال الجديد لتضمينه ونشره عبر WordPress وموقع AVICINNA',
    modalEditSubtitle: 'تحديث بيانات المقال والمحتوى المنشور في ووردبريس وموقع AVICINNA',
    wpSyncTitle: 'التزامن التلقائي مع WordPress Headless CMS',
    wpSyncSubtitle: 'إنشاء المقال وتحديث الكاش اللحظي (On-Demand ISR Revalidation)',
    wpSyncCheck: 'مزامنة ونشر',
    autoTranslateBtn: 'ترجمة ذكية فورية لجميع اللغات (AR / FR / EN / RU)',
    translating: 'جارٍ الترجمة الطبية بالذكاء الاصطناعي...',
    writeInOneTab: 'اكتب في أي لغة، وسيترجم النظام الطبي اللغات الثلاث الأخرى تلقائياً',
    fieldTitle: 'عنوان المقال',
    fieldExcerpt: 'الملخص السريري / المقتطف',
    fieldBody: 'محرر المحتوى الطبي الاحترافي (Rich Text)',
    fieldCategory: 'تصنيف المقال *',
    fieldReadingTime: 'مدة القراءة التقديرية (دقائق) *',
    fieldAuthorName: 'اسم الطبيب الكاتب *',
    fieldAuthorRole: 'الصفة السريرية للكاتب *',
    fieldHospital: 'المستشفى الشريك المعتمد *',
    fieldImage: 'صورة غلاف المقال *',
    seoSectionTitle: 'تهيئة محركات البحث ومعدل التحويل (Rank Math SEO)',
    focusKeyword: 'الكلمة المفتاحية المستهدفة (Focus Keyword)',
    seoTitle: 'عنوان السيو في جوجل (SEO Title)',
    seoDescription: 'الوصف الميتا لمحركات البحث (Meta Description)',
    btnSave: 'حفظ ونشر المقال',
    btnSaving: 'جاري النشر والمزامنة مع ووردبريس...',
    btnCancel: 'إلغاء',
    toastTranslated: 'تمت الترجمة الطبية بنجاح لجميع اللغات الأربع!',
  },
  en: {
    badge: 'Medical Blog & CMS Studio',
    wpOnline: (n: number) => `WordPress Connected (${n} posts)`,
    wpLocalReady: 'Built-in Rich-Text CMS Active',
    pageTitle: 'Blog & Clinical Articles Management',
    pageSubtitle: 'Publish medical articles synchronized with Headless WordPress and search engines.',
    btnAddArticle: 'Add New Article',
    searchPlaceholder: 'Search by article title, category, or authoring physician...',
    readMin: 'min',
    btnEdit: 'Edit',
    btnPreview: 'Preview Article Live',
    btnDelete: 'Delete Article',
    deleteConfirm: (t: string) => `Are you sure you want to permanently delete article: ${t}?`,
    modalAddTitle: 'Create New Medical Article',
    modalEditTitle: 'Edit Medical Article',
    modalAddSubtitle: 'Enter article details to publish across Headless WordPress and AVICINNA platform',
    modalEditSubtitle: 'Update article metadata and localized multilingual content across channels',
    wpSyncTitle: 'Automated Headless WordPress Sync',
    wpSyncSubtitle: 'Instant ISR revalidation and multi-channel publication',
    wpSyncCheck: 'Sync & Publish',
    autoTranslateBtn: 'Auto-Translate to All Languages (AR / FR / EN / RU)',
    translating: 'Translating with Medical AI Pipeline...',
    writeInOneTab: 'Write in any language tab; AI accurately translates medical terminology across all 4 languages.',
    fieldTitle: 'Article Title',
    fieldExcerpt: 'Clinical Summary / Excerpt',
    fieldBody: 'Rich-Text Clinical Article Body (H2/H3, Links, Tables, Images)',
    fieldCategory: 'Article Category *',
    fieldReadingTime: 'Estimated Reading Time (Minutes) *',
    fieldAuthorName: 'Author / Physician Name *',
    fieldAuthorRole: 'Author Clinical Specialty *',
    fieldHospital: 'Accredited Partner Hospital *',
    fieldImage: 'Official Feature Cover Image *',
    seoSectionTitle: 'SEO & Search Engine Optimization (Rank Math SEO)',
    focusKeyword: 'Focus Keyword',
    seoTitle: 'Custom Google SEO Title',
    seoDescription: 'Meta Description for Search Engines',
    btnSave: 'Save & Publish Article',
    btnSaving: 'Publishing & Syncing with WordPress...',
    btnCancel: 'Cancel',
    toastTranslated: 'AI Medical translation complete across AR, EN, FR, and RU!',
  },
  fr: {
    badge: 'Blog Médical & Gestion de Contenu',
    wpOnline: (n: number) => `WordPress Connecté (${n} articles)`,
    wpLocalReady: 'CMS Intégré & Éditeur Enrichi Actifs',
    pageTitle: 'Gestion du Blog & Articles Médicaux',
    pageSubtitle: 'Publiez des articles médicaux synchronisés en temps réel avec Headless WordPress et les moteurs de recherche.',
    btnAddArticle: 'Ajouter un Article',
    searchPlaceholder: 'Rechercher par titre, catégorie ou médecin praticien...',
    readMin: 'min',
    btnEdit: 'Modifier',
    btnPreview: 'Voir l’article en ligne',
    btnDelete: 'Supprimer l’article',
    deleteConfirm: (t: string) => `Voulez-vous vraiment supprimer définitivement l'article : ${t} ?`,
    modalAddTitle: 'Ajouter un Nouvel Article Médical',
    modalEditTitle: 'Modifier l’Article Médical',
    modalAddSubtitle: 'Renseignez les données pour diffuser sur Headless WordPress et la plateforme AVICINNA',
    modalEditSubtitle: 'Mettre à jour les métadonnées et le contenu clinique multilingue',
    wpSyncTitle: 'Synchronisation Automatique Headless WordPress',
    wpSyncSubtitle: 'Publication instantanée et revalidation ISR sur mesure',
    wpSyncCheck: 'Synchroniser & Publier',
    autoTranslateBtn: 'Traduire vers toutes les langues (AR / FR / EN / RU)',
    translating: 'Traduction médicale IA en cours...',
    writeInOneTab: 'Rédigez dans la langue de votre choix, l’IA traduit fidèlement les autres langues.',
    fieldTitle: 'Titre de l’article',
    fieldExcerpt: 'Résumé clinique / Extrait',
    fieldBody: 'Éditeur de Contenu Médical Enrichi (Titres H2/H3, Liens, Tableaux, Images)',
    fieldCategory: 'Catégorie de l’article *',
    fieldReadingTime: 'Temps de lecture estimé (minutes) *',
    fieldAuthorName: 'Nom du médecin ou auteur *',
    fieldAuthorRole: 'Titre clinique de l’auteur *',
    fieldHospital: 'Hôpital partenaire accrédité *',
    fieldImage: 'Image de couverture officielle *',
    seoSectionTitle: 'Optimisation Référencement & SEO (Rank Math SEO)',
    focusKeyword: 'Mot-clé cible (Focus Keyword)',
    seoTitle: 'Titre SEO pour Google',
    seoDescription: 'Meta Description pour les résultats de recherche',
    btnSave: 'Enregistrer & Publier',
    btnSaving: 'Publication et synchronisation en cours...',
    btnCancel: 'Annuler',
    toastTranslated: 'Traduction médicale IA terminée avec succès en AR, FR, EN et RU !',
  },
  ru: {
    badge: 'Медицинский блог и CMS-студия',
    wpOnline: (n: number) => `WordPress подключён (${n} статей)`,
    wpLocalReady: 'Встроенная Rich-Text CMS активна',
    pageTitle: 'Управление блогом и статьями',
    pageSubtitle: 'Публикуйте клинические статьи с синхронизацией в Headless WordPress и поисковыми системами.',
    btnAddArticle: 'Добавить статью',
    searchPlaceholder: 'Поиск по заголовку, категории или врачу-автору...',
    readMin: 'мин',
    btnEdit: 'Изменить',
    btnPreview: 'Открыть статью на сайте',
    btnDelete: 'Удалить статью',
    deleteConfirm: (t: string) => `Вы уверены, что хотите навсегда удалить статью: ${t}?`,
    modalAddTitle: 'Создать новую медицинскую статью',
    modalEditTitle: 'Редактировать медицинскую статью',
    modalAddSubtitle: 'Введите данные статьи для публикации в WordPress и на платформе AVICINNA',
    modalEditSubtitle: 'Обновите метаданные и многоязычный клинический контент',
    wpSyncTitle: 'Автосинхронизация с Headless WordPress',
    wpSyncSubtitle: 'Мгновенная ревалидация ISR и публикация по всем каналам',
    wpSyncCheck: 'Синхронизировать и опубликовать',
    autoTranslateBtn: 'Автоперевод на все языки (AR / FR / EN / RU)',
    translating: 'ИИ выполняет медицинский перевод...',
    writeInOneTab: 'Пишите в любой языковой вкладке — ИИ точно переведёт медицинскую терминологию на AR, FR, EN и RU.',
    fieldTitle: 'Заголовок статьи',
    fieldExcerpt: 'Клиническое резюме / анонс',
    fieldBody: 'Визуальный редактор статьи (H2/H3, ссылки, таблицы, изображения)',
    fieldCategory: 'Категория статьи *',
    fieldReadingTime: 'Время чтения (минут) *',
    fieldAuthorName: 'Имя врача или автора *',
    fieldAuthorRole: 'Клиническая специализация автора *',
    fieldHospital: 'Аккредитованная клиника-партнёр *',
    fieldImage: 'Обложка статьи *',
    seoSectionTitle: 'SEO-оптимизация для поисковых систем (Rank Math SEO)',
    focusKeyword: 'Фокусное ключевое слово (Focus Keyword)',
    seoTitle: 'SEO-заголовок для Google',
    seoDescription: 'Мета-описание (Meta Description)',
    btnSave: 'Сохранить и опубликовать',
    btnSaving: 'Публикация и синхронизация с WordPress...',
    btnCancel: 'Отмена',
    toastTranslated: 'Медицинский ИИ-перевод выполнен для AR, FR, EN и RU!',
  },
};

export default function AdminBlogPage() {
  const { articles, addArticle, updateArticle, deleteArticle } = useData();
  const [pickerDoctors, setPickerDoctors] = useState<typeof import('@/data/doctors').doctorsData>([]);
  const { language, direction } = useLanguage();
  const langKey = (language === 'fr' || language === 'en' || language === 'ar' || language === 'ru' ? language : 'ar') as Lang;
  const t = blogDict[langKey];

  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<Article | null>(null);

  // WordPress bridge state
  const [wpStatus, setWpStatus] = useState<{ online: boolean; totalArticles?: number; url?: string }>({
    online: false,
  });
  const [syncingWp, setSyncingWp] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);
  const [publishToWordPress, setPublishToWordPress] = useState(false);

  // Write-Once Multi-Language Form State
  const [editorTab, setEditorTab] = useState<Lang>(langKey);
  const [isTranslating, setIsTranslating] = useState(false);

  const [titles, setTitles] = useState<Record<Lang, string>>({ ar: '', en: '', fr: '', ru: '' });
  const [excerpts, setExcerpts] = useState<Record<Lang, string>>({ ar: '', en: '', fr: '', ru: '' });
  const [bodies, setBodies] = useState<Record<Lang, string>>({ ar: '', en: '', fr: '', ru: '' });

  const [categorySlug, setCategorySlug] = useState('oncology');
  const [readingTime, setReadingTime] = useState(5);
  const [authorDoctorId, setAuthorDoctorId] = useState('');
  const [authorName, setAuthorName] = useState<Record<Lang, string>>({
    ar: 'فريق أفيسينا الطبي',
    en: 'AVICINNA Medical Team',
    fr: 'Équipe médicale AVICINNA',
    ru: 'Медицинская команда AVICINNA',
  });
  const [authorRole, setAuthorRole] = useState<Record<Lang, string>>({
    ar: 'التنسيق الطبي – إسطنبول',
    en: 'Medical Coordination – Istanbul',
    fr: 'Coordination médicale – Istanbul',
    ru: 'Медицинская координация — Стамбул',
  });
  const [reviewerDoctorId, setReviewerDoctorId] = useState('');
  const [reviewerName, setReviewerName] = useState<Record<Lang, string>>({ ar: '', en: '', fr: '', ru: '' });
  const [reviewerRole, setReviewerRole] = useState<Record<Lang, string>>({ ar: '', en: '', fr: '', ru: '' });
  const [updatedDate, setUpdatedDate] = useState(new Date().toISOString().split('T')[0]);
  const [hospitalName, setHospitalName] = useState<Record<Lang, string>>({
    ar: 'مستشفى أجيبادم للأورام والمركز المعتمد بتركيا',
    en: 'Acibadem Oncology Hospital Istanbul',
    fr: 'Hôpital d’Oncologie Acibadem Istanbul',
    ru: 'Онкологическая клиника Acibadem Стамбул',
  });
  const [imageUrl, setImageUrl] = useState(
    'https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=1200&auto=format&fit=crop'
  );

  // SEO per-language metadata, slugs, and FAQ block state
  const [slugs, setSlugs] = useState<LocalizedSlugs>({ ar: '', fr: '', en: '', ru: '' });
  const [seo, setSeo] = useState<LocalizedSeo>({ ar: {}, fr: {}, en: {}, ru: {} });
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [seoGuideModalOpen, setSeoGuideModalOpen] = useState(false);

  const activeSeo = seo[editorTab] || {};
  const focusKeyword = activeSeo.focusKeyword || '';
  const seoTitle = activeSeo.title || '';
  const seoDescription = activeSeo.description || '';

  const setFocusKeyword = (val: string) =>
    setSeo((prev) => ({ ...prev, [editorTab]: { ...prev[editorTab], focusKeyword: val } }));
  const setSeoTitle = (val: string) =>
    setSeo((prev) => ({ ...prev, [editorTab]: { ...prev[editorTab], title: val } }));
  const setSeoDescription = (val: string) =>
    setSeo((prev) => ({ ...prev, [editorTab]: { ...prev[editorTab], description: val } }));

  const applyAuthorDoctor = (docId: string) => {
    setAuthorDoctorId(docId);
    const doc = pickerDoctors.find((d) => d.id === docId);
    if (doc) {
      setAuthorName({
        ar: doc.name.ar || doc.name.en,
        en: doc.name.en || doc.name.ar,
        fr: doc.name.fr || doc.name.en,
        ru: doc.name.ru || doc.name.en || doc.name.ar,
      });
      setAuthorRole({
        ar: doc.title.ar || doc.specialtyName?.ar || doc.title.en,
        en: doc.title.en || doc.specialtyName?.en || doc.title.ar,
        fr: doc.title.fr || doc.specialtyName?.fr || doc.title.en,
        ru: doc.title.ru || doc.specialtyName?.ru || doc.title.en,
      });
    }
  };

  const applyReviewerDoctor = (docId: string) => {
    setReviewerDoctorId(docId);
    const doc = pickerDoctors.find((d) => d.id === docId);
    if (doc) {
      setReviewerName({
        ar: doc.name.ar || doc.name.en,
        en: doc.name.en || doc.name.ar,
        fr: doc.name.fr || doc.name.en,
        ru: doc.name.ru || doc.name.en || doc.name.ar,
      });
      setReviewerRole({
        ar: doc.title.ar || doc.specialtyName?.ar || doc.title.en,
        en: doc.title.en || doc.specialtyName?.en || doc.title.ar,
        fr: doc.title.fr || doc.specialtyName?.fr || doc.title.en,
        ru: doc.title.ru || doc.specialtyName?.ru || doc.title.en,
      });
    }
  };

  // Check WordPress bridge status on load
  const verifyWpBridge = async () => {
    try {
      const res = await fetch('/api/wordpress/post');
      if (res.ok) {
        const data = await res.json();
        setWpStatus(data);
      }
    } catch {
      setWpStatus({ online: false });
    }
  };

  useEffect(() => {
    verifyWpBridge();
  }, []);

  useEffect(() => {
    if (!modalOpen || pickerDoctors.length > 0) return;
    fetch('/api/doctors?limit=200&facets=false')
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (Array.isArray(j?.items)) setPickerDoctors(j.items);
      })
      .catch(() => {});
  }, [modalOpen, pickerDoctors.length]);

  const openAddModal = () => {
    const today = new Date().toISOString().split('T')[0];
    setEditingArticle(null);
    setEditorTab(langKey);
    setTitles({ ar: '', en: '', fr: '', ru: '' });
    setExcerpts({
      ar: 'دليل شامل يوضح أحدث خيارات العلاج في إسطنبول والفروق في التكلفة ونسب النجاح.',
      en: 'A comprehensive clinical guide to the latest therapies and outcomes in Istanbul.',
      fr: 'Guide médical complet sur les thérapies de pointe et les résultats à Istanbul.',
      ru: 'Подробное клиническое руководство по современным методам лечения и результатам в Стамбуле.',
    });
    setBodies({
      ar: '<h2>مقدمة طبية شاملة</h2>\n<p>تعتمد مشافينا الشريكة على أحدث التقنيات الجراحية والمجالس الاستشارية متعددة التخصصات لضمان أعلى درجات الأمان السريري.</p>',
      en: '<h2>Clinical Overview</h2>\n<p>Our accredited partner hospitals utilize state-of-the-art surgical robotics and multidisciplinary tumor boards to ensure optimal patient outcomes.</p>',
      fr: '<h2>Présentation Clinique</h2>\n<p>Nos hôpitaux partenaires agréés s’appuient sur des technologies de pointe et des comités pluridisciplinaires pour garantir votre sécurité médicale.</p>',
      ru: '<h2>Клинический обзор</h2>\n<p>Наши аккредитованные клиники-партнёры применяют роботизированную хирургию и междисциплинарные консилиумы для максимальной безопасности пациентов.</p>',
    });
    setCategorySlug('oncology');
    setReadingTime(5);
    setAuthorDoctorId('');
    setReviewerDoctorId('');
    setReviewerName({ ar: '', en: '', fr: '', ru: '' });
    setReviewerRole({ ar: '', en: '', fr: '', ru: '' });
    setUpdatedDate(today);
    setFaqs([]);
    setSlugs({ ar: '', fr: '', en: '', ru: '' });
    setImageUrl('https://images.unsplash.com/photo-1579154204601-01588f351e67?q=80&w=1200&auto=format&fit=crop');
    setSeo({
      ar: {
        focusKeyword: 'علاج السرطان في تركيا',
        title: 'علاج السرطان في تركيا | التكلفة ونسب النجاح - AVICINNA',
        description: 'دليل شامل حول أفضل مستشفيات علاج الأورام في إسطنبول وأحدث بروتوكولات العلاج المناعي.',
      },
      en: {},
      fr: {},
      ru: {},
    });
    setPublishToWordPress(wpStatus.online);
    setSyncMessage(null);
    setModalOpen(true);
  };

  const openEditModal = (art: Article) => {
    setEditingArticle(art);
    setEditorTab(langKey);
    setTitles({
      ar: art.title.ar || '',
      en: art.title.en || art.title.ar || '',
      fr: art.title.fr || art.title.en || art.title.ar || '',
      ru: art.title.ru || '',
    });
    setExcerpts({
      ar: art.excerpt.ar || '',
      en: art.excerpt.en || art.excerpt.ar || '',
      fr: art.excerpt.fr || art.excerpt.en || art.excerpt.ar || '',
      ru: art.excerpt.ru || '',
    });
    setBodies({
      ar: art.htmlContent?.ar || paragraphsToHtml(art.content.ar || []),
      en: art.htmlContent?.en || paragraphsToHtml(art.content.en || art.content.ar || []),
      fr: art.htmlContent?.fr || paragraphsToHtml(art.content.fr || art.content.en || art.content.ar || []),
      ru: art.htmlContent?.ru || paragraphsToHtml(art.content.ru || []),
    });
    setCategorySlug(art.categorySlug);
    setReadingTime(art.readingTimeMinutes);
    setAuthorDoctorId(art.authorDoctorId || '');
    setAuthorName({
      ar: art.author?.name?.ar || '',
      en: art.author?.name?.en || '',
      fr: art.author?.name?.fr || '',
      ru: art.author?.name?.ru || '',
    });
    setAuthorRole({
      ar: art.author?.role?.ar || '',
      en: art.author?.role?.en || '',
      fr: art.author?.role?.fr || '',
      ru: art.author?.role?.ru || '',
    });
    setReviewerDoctorId(art.medicalReviewer?.doctorId || '');
    setReviewerName({
      ar: art.medicalReviewer?.name?.ar || '',
      en: art.medicalReviewer?.name?.en || '',
      fr: art.medicalReviewer?.name?.fr || '',
      ru: art.medicalReviewer?.name?.ru || '',
    });
    setReviewerRole({
      ar: art.medicalReviewer?.role?.ar || '',
      en: art.medicalReviewer?.role?.en || '',
      fr: art.medicalReviewer?.role?.fr || '',
      ru: art.medicalReviewer?.role?.ru || '',
    });
    setUpdatedDate(art.updatedDate || art.updatedAt?.split('T')[0] || art.publishedDate || new Date().toISOString().split('T')[0]);
    setHospitalName({
      ar: art.sourceHospital.ar || 'مستشفى أجيبادم',
      en: art.sourceHospital.en || 'Acibadem Hospital',
      fr: art.sourceHospital.fr || 'Hôpital Acibadem',
      ru: art.sourceHospital.ru || '',
    });
    setImageUrl(art.image);
    setSlugs({
      ar: art.slugs?.ar || art.slug,
      fr: art.slugs?.fr || art.slug,
      en: art.slugs?.en || art.slug,
      ru: art.slugs?.ru || art.slug,
    });
    setSeo({
      ar: {
        focusKeyword: art.seo?.ar?.focusKeyword || art.title.ar,
        title: art.seo?.ar?.title || `${art.title.ar} - AVICINNA`,
        description: art.seo?.ar?.description || art.excerpt.ar,
      },
      fr: {
        focusKeyword: art.seo?.fr?.focusKeyword || art.title.fr,
        title: art.seo?.fr?.title || `${art.title.fr} - AVICINNA`,
        description: art.seo?.fr?.description || art.excerpt.fr,
      },
      en: {
        focusKeyword: art.seo?.en?.focusKeyword || art.title.en,
        title: art.seo?.en?.title || `${art.title.en} - AVICINNA`,
        description: art.seo?.en?.description || art.excerpt.en,
      },
      ru: {
        focusKeyword: art.seo?.ru?.focusKeyword || art.title.ru || art.title.en,
        title: art.seo?.ru?.title || `${art.title.ru || art.title.en} - AVICINNA`,
        description: art.seo?.ru?.description || art.excerpt.ru || art.excerpt.en,
      },
    });
    setFaqs(art.faqs || []);
    setPublishToWordPress(wpStatus.online);
    setSyncMessage(null);
    setModalOpen(true);
  };

  // Write-Once Auto-Translate Handler with Confetti Burst
  const handleAutoTranslate = async () => {
    const currentTitle = titles[editorTab].trim();
    const currentExcerpt = excerpts[editorTab].trim();
    const currentBody = stripHtmlToParagraphs(bodies[editorTab]).join('\n') || bodies[editorTab].trim();

    if (!currentTitle) {
      toast.error(
        langKey === 'ar'
          ? 'يرجى إدخال عنوان المقال أولاً قبل بدء الترجمة'
          : langKey === 'fr'
          ? 'Veuillez saisir au moins un titre avant de traduire.'
          : langKey === 'ru'
          ? 'Введите хотя бы заголовок статьи перед автопереводом.'
          : 'Please enter at least a title before auto-translating.'
      );
      return;
    }

    setIsTranslating(true);
    const targetLangs = (['ar', 'en', 'fr', 'ru'] as Lang[]).filter((l) => l !== editorTab);

    try {
      const res = await fetch('/api/translate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sourceLang: editorTab,
          targetLangs,
          payload: {
            title: currentTitle,
            excerpt: currentExcerpt,
            body: currentBody,
          },
          domainContext: 'medical_article',
        }),
      });

      const data = await res.json();
      if (data.success && data.translations) {
        setTitles((prev) => ({
          ...prev,
          ar: data.translations.ar?.title || prev.ar,
          en: data.translations.en?.title || prev.en,
          fr: data.translations.fr?.title || prev.fr,
          ru: data.translations.ru?.title || prev.ru,
        }));
        setExcerpts((prev) => ({
          ...prev,
          ar: data.translations.ar?.excerpt || prev.ar,
          en: data.translations.en?.excerpt || prev.en,
          fr: data.translations.fr?.excerpt || prev.fr,
          ru: data.translations.ru?.excerpt || prev.ru,
        }));
        setBodies((prev) => ({
          ...prev,
          ar: data.translations.ar?.body
            ? paragraphsToHtml(String(data.translations.ar.body).split('\n'))
            : prev.ar,
          en: data.translations.en?.body
            ? paragraphsToHtml(String(data.translations.en.body).split('\n'))
            : prev.en,
          fr: data.translations.fr?.body
            ? paragraphsToHtml(String(data.translations.fr.body).split('\n'))
            : prev.fr,
          ru: data.translations.ru?.body
            ? paragraphsToHtml(String(data.translations.ru.body).split('\n'))
            : prev.ru,
        }));

        toast.success(t.toastTranslated);
        confetti({
          particleCount: 65,
          spread: 70,
          origin: { y: 0.65 },
        });
      }
    } catch (err) {
      console.error('Translation failed:', err);
    } finally {
      setIsTranslating(false);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const mainTitle = titles[editorTab] || titles.ar || titles.en || titles.fr || titles.ru;
    if (!mainTitle) return;

    setSyncingWp(true);
    setSyncMessage(null);

    const matchedCategory = articleCategories.find((c) => c.slug === categorySlug);
    const categoryName = {
      ar: matchedCategory?.name.ar || 'مقال طبي',
      en: matchedCategory?.name.en || 'Medical Article',
      fr: matchedCategory?.name.fr || 'Article Médical',
      ru: matchedCategory?.name.ru || matchedCategory?.name.en || 'Медицинская статья',
    };

    const htmlAr = bodies.ar || bodies[editorTab];
    const htmlEn = bodies.en || bodies[editorTab];
    const htmlFr = bodies.fr || bodies[editorTab];
    const htmlRu = bodies.ru || bodies.en || bodies[editorTab];

    const paragraphsAr = stripHtmlToParagraphs(htmlAr);
    const paragraphsEn = stripHtmlToParagraphs(htmlEn);
    const paragraphsFr = stripHtmlToParagraphs(htmlFr);
    const paragraphsRu = stripHtmlToParagraphs(htmlRu);

    const safeTitleEn = titles.en || titles.fr || titles.ru || titles.ar;
    const generatedSlug = editingArticle
      ? editingArticle.slug
      : slugs.en || slugs.fr || slugs.ru || slugs.ar || `${slugifyText(safeTitleEn) || 'article'}-${Date.now()}`;

    const cleanSlugs: LocalizedSlugs = {
      ar: (slugs.ar || '').trim() || generatedSlug,
      fr: (slugs.fr || '').trim() || generatedSlug,
      en: (slugs.en || '').trim() || generatedSlug,
      ru: (slugs.ru || '').trim() || generatedSlug,
    };

    const cleanFaqs = faqs.filter(
      (f) => f.question.ar.trim() || f.question.fr.trim() || f.question.en.trim() || (f.question.ru || '').trim()
    );

    const hasReviewer = Boolean(
      reviewerName.ar.trim() || reviewerName.fr.trim() || reviewerName.en.trim() || reviewerName.ru.trim()
    );
    const medicalReviewer: MedicalReviewerInfo | undefined = hasReviewer
      ? {
          doctorId: reviewerDoctorId || undefined,
          name: {
            ar: reviewerName.ar || reviewerName.en || reviewerName.fr || reviewerName.ru,
            en: reviewerName.en || reviewerName.fr || reviewerName.ru || reviewerName.ar,
            fr: reviewerName.fr || reviewerName.en || reviewerName.ru || reviewerName.ar,
            ru: reviewerName.ru || reviewerName.en || reviewerName.fr || reviewerName.ar,
          },
          role: {
            ar: reviewerRole.ar || reviewerRole.en || reviewerRole.fr || reviewerRole.ru || 'مراجع طبي',
            en: reviewerRole.en || reviewerRole.fr || reviewerRole.ru || reviewerRole.ar || 'Medical Reviewer',
            fr: reviewerRole.fr || reviewerRole.en || reviewerRole.ru || reviewerRole.ar || 'Réviseur Médical',
            ru: reviewerRole.ru || reviewerRole.en || reviewerRole.fr || reviewerRole.ar || 'Медицинский рецензент',
          },
        }
      : undefined;

    const nowDate = updatedDate || new Date().toISOString().split('T')[0];

    const payload: Article = {
      id: editingArticle ? editingArticle.id : `art-${Date.now()}`,
      slug: generatedSlug,
      slugs: cleanSlugs,
      seo,
      faqs: cleanFaqs,
      categorySlug,
      categoryName,
      title: {
        ar: titles.ar || mainTitle,
        en: titles.en || titles.fr || mainTitle,
        fr: titles.fr || titles.en || mainTitle,
        ru: titles.ru || titles.en || mainTitle,
      },
      excerpt: {
        ar: excerpts.ar || excerpts[editorTab],
        en: excerpts.en || excerpts.fr || excerpts[editorTab],
        fr: excerpts.fr || excerpts.en || excerpts[editorTab],
        ru: excerpts.ru || excerpts.en || excerpts[editorTab],
      },
      content: {
        ar: paragraphsAr,
        en: paragraphsEn,
        fr: paragraphsFr,
        ru: paragraphsRu,
      },
      htmlContent: {
        ar: htmlAr,
        en: htmlEn,
        fr: htmlFr,
        ru: htmlRu,
      },
      readingTimeMinutes: Number(readingTime),
      publishedDate: editingArticle
        ? editingArticle.publishedDate
        : nowDate,
      updatedDate: nowDate,
      updatedAt: new Date().toISOString(),
      sourceHospital: {
        ar: hospitalName.ar || hospitalName.en || hospitalName[editorTab],
        en: hospitalName.en || hospitalName.ar || hospitalName[editorTab],
        fr: hospitalName.fr || hospitalName.en || hospitalName[editorTab],
        ru: hospitalName.ru || hospitalName.en || hospitalName[editorTab],
      },
      image: imageUrl,
      authorDoctorId: authorDoctorId || undefined,
      author: {
        name: {
          ar: authorName.ar || authorName.en || authorName[editorTab],
          en: authorName.en || authorName.ar || authorName[editorTab],
          fr: authorName.fr || authorName.en || authorName[editorTab],
          ru: authorName.ru || authorName.en || authorName[editorTab],
        },
        role: {
          ar: authorRole.ar || authorRole.en || authorRole[editorTab],
          en: authorRole.en || authorRole.ar || authorRole[editorTab],
          fr: authorRole.fr || authorRole.en || authorRole[editorTab],
          ru: authorRole.ru || authorRole.en || authorRole[editorTab],
        },
      },
      medicalReviewer,
    };

    if (editingArticle) {
      await updateArticle(payload);
    } else {
      await addArticle(payload);
    }

    if (publishToWordPress) {
      try {
        const wpPayload = {
          id: editingArticle?.id,
          title: payload.title[langKey] || payload.title.en || payload.title.ar,
          content: payload.htmlContent?.[langKey] || payload.htmlContent?.ar || (payload.content[langKey] || payload.content.ar).map((p) => `<p>${p}</p>`).join(''),
          excerpt: payload.excerpt[langKey] || payload.excerpt.en || payload.excerpt.ar,
          slug: generatedSlug,
          image: imageUrl,
          readingTime: Number(readingTime),
          authorName: authorName[langKey] || authorName.en || authorName.ar,
          authorRole: authorRole[langKey] || authorRole.en || authorRole.ar,
          hospitalName: hospitalName[langKey] || hospitalName.en || hospitalName.ar,
          categorySlug,
          categoryName: categoryName[langKey] || categoryName.en || categoryName.ar,
          seoTitle: seoTitle || `${payload.title[langKey] || payload.title.en} - AVICINNA`,
          seoDescription: seoDescription || payload.excerpt[langKey] || payload.excerpt.en,
          focusKeyword: focusKeyword || payload.title[langKey] || payload.title.en,
        };

        const res = await fetch('/api/wordpress/post', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(wpPayload),
        });

        if (res.ok) {
          const resData = await res.json();
          setSyncMessage(
            langKey === 'fr'
              ? `Article synchronisé dans WordPress avec succès (ID: #${resData.data?.id || 'OK'}) !`
              : langKey === 'en'
              ? `Article published to WordPress successfully (ID: #${resData.data?.id || 'OK'})!`
              : langKey === 'ru'
              ? `Статья успешно синхронизирована с WordPress (ID: #${resData.data?.id || 'OK'})!`
              : `تم إنشاء المقال في ووردبريس بنجاح (Post ID: #${resData.data?.id || 'OK'})!`
          );
          verifyWpBridge();
        }
      } catch (err: any) {
        console.error('WordPress sync issue:', err);
      }
    }

    setSyncingWp(false);
    setTimeout(() => {
      setModalOpen(false);
    }, 1000);
  };

  const { confirm } = useConfirmDialog();

  const handleDelete = async (art: Article) => {
    const artTitle = art.title[langKey] || art.title.en || art.title.ar;
    const ok = await confirm({
      title:
        langKey === 'ar'
          ? 'تأكيد حذف المقال الطبي'
          : langKey === 'fr'
          ? 'Supprimer l’article médical'
          : langKey === 'ru'
          ? 'Удалить медицинскую статью'
          : 'Delete Clinical Article',
      message: t.deleteConfirm(artTitle),
      itemName: artTitle,
      variant: 'danger',
      icon: 'trash',
      confirmText:
        langKey === 'ar'
          ? 'نعم، احذف المقال'
          : langKey === 'fr'
          ? 'Supprimer'
          : langKey === 'ru'
          ? 'Удалить статью'
          : 'Delete Article',
    });

    if (ok) {
      deleteArticle(art.id);
      toast.success(
        langKey === 'ar'
          ? `تم حذف مقال: ${artTitle}`
          : langKey === 'ru'
          ? `Статья «${artTitle}» успешно удалена.`
          : `Article "${artTitle}" deleted successfully.`
      );
    }
  };

  const filteredArticles = articles.filter((art) => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return true;
    const titleVal = (art.title[langKey] || art.title.en || art.title.ar || '').toLowerCase();
    const catVal = (art.categoryName[langKey] || art.categoryName.en || art.categoryName.ar || '').toLowerCase();
    const authorVal = (art.author.name[langKey] || art.author.name.en || art.author.name.ar || '').toLowerCase();
    return titleVal.includes(q) || catVal.includes(q) || authorVal.includes(q);
  });

  return (
    <div dir={direction} className="space-y-6 animate-in fade-in duration-200">
      {/* Top Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 dark:bg-sky-950/40 border border-sky-200 dark:border-sky-800/60 text-sky-700 dark:text-sky-300 text-xs font-bold mb-1">
            <BookOpen className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
            <span>{t.badge}</span>
            {wpStatus.online ? (
              <span className="inline-flex items-center gap-1 text-[11px] text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-0.5 rounded-full border border-emerald-200 dark:border-emerald-800 font-normal">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                {t.wpOnline(wpStatus.totalArticles || 0)}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400 bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded-full border border-slate-200 dark:border-slate-700">
                {t.wpLocalReady}
              </span>
            )}
          </div>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white">
            {t.pageTitle} ({articles.length})
          </h1>
          <p className="text-slate-500 dark:text-slate-400 text-xs mt-1">
            {t.pageSubtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 active:scale-98 text-white text-xs sm:text-sm font-bold px-5 py-2.5 rounded-xl shadow-md shadow-sky-600/20 transition-all cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>{t.btnAddArticle}</span>
        </button>
      </div>

      {/* SEO Pro Masterclass Hero Banner */}
      <div className="relative rounded-3xl p-5 sm:p-6 bg-gradient-to-r from-sky-950 via-teal-950 to-slate-950 text-white overflow-hidden shadow-lg flex flex-col lg:flex-row lg:items-center justify-between gap-5 border border-sky-800/60">
        <div className="absolute -top-24 -end-24 w-72 h-72 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex items-start gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-400 via-teal-400 to-emerald-400 text-slate-950 font-black shadow-lg shadow-teal-500/25">
            <Target className="h-6 w-6" />
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-bold uppercase tracking-wider text-teal-300">
                {langKey === 'ar'
                  ? 'محرك السيو الطبي المؤتمت (Rank Math SEO Studio)'
                  : langKey === 'fr'
                  ? 'Moteur SEO Médical Automatisé (Rank Math SEO)'
                  : langKey === 'ru'
                  ? 'Автоматическая SEO-студия (Rank Math SEO)'
                  : 'Automated Medical SEO Studio (Rank Math SEO)'}
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-white/10 text-slate-200 border border-white/15">
                v2026 Pro
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-black text-white">
              {langKey === 'ar'
                ? 'نظام تصدر نتائج بحث جوجل وفهرسة المقالات الطبية بالذكاء الاصطناعي'
                : langKey === 'fr'
                ? 'Système d’Indexation & Positionnement Google #1 par IA'
                : langKey === 'ru'
                ? 'Система индексации и выхода в ТОП-1 Google с помощью ИИ'
                : 'Google #1 SERP Ranking & Automated Clinical SEO Engine'}
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              {langKey === 'ar'
                ? 'توليد تلقائي للكلمات المفتاحية، وعناوين النقر، والميتا ديسكريبشن، وسكيما الأسئلة الشائعة بنقرة واحدة لضمان سرعة الفهرسة وتصدر نتائج البحث الأولى.'
                : langKey === 'fr'
                ? 'Génération automatisée des mots-clés, titres à fort CTR, meta descriptions et données structurées pour une indexation ultra-rapide.'
                : langKey === 'ru'
                ? 'Автоматический подбор ключевых слов, кликабельных заголовков, мета-описаний и Schema.org FAQ для быстрой индексации.'
                : 'Automated keyword extraction, high-CTR titles, meta descriptions, and rich Schema.org injection for rapid top SERP ranking.'}
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2.5 shrink-0 self-end lg:self-center">
          <button
            type="button"
            onClick={() => setSeoGuideModalOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-sky-500/20 to-teal-500/20 hover:from-sky-500/30 hover:to-teal-500/30 border border-teal-400/40 text-teal-200 hover:text-white text-xs font-bold backdrop-blur-md transition-all cursor-pointer shadow-md active:scale-98"
          >
            <BookOpen className="w-4 h-4 text-teal-300" />
            <span>
              {langKey === 'ar'
                ? 'دليل استخدام السيو 🎯'
                : langKey === 'fr'
                ? 'Guide Pratique SEO 🎯'
                : langKey === 'ru'
                ? 'Руководство по SEO 🎯'
                : 'Open SEO Guide 🎯'}
            </span>
          </button>
        </div>
      </div>

      {/* Responsive Search Bar */}
      <div className="relative">
        <Search className="w-4 h-4 text-slate-400 absolute top-1/2 -translate-y-1/2 start-4 pointer-events-none" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={t.searchPlaceholder}
          className="w-full bg-white dark:bg-slate-900/90 border border-slate-200 dark:border-slate-800 shadow-xs rounded-2xl py-3 ps-11 pe-4 text-xs sm:text-sm text-slate-900 dark:text-white focus:ring-2 focus:ring-sky-500/20 focus:border-sky-500 outline-none placeholder:text-slate-400 dark:placeholder:text-slate-500 transition-all"
        />
      </div>

      {/* Articles Grid - Fluid Auto-Fit with Live Rank Math SEO Badges */}
      <div className="grid grid-cols-[repeat(auto-fit,minmax(320px,1fr))] gap-6">
        {filteredArticles.map((art) => {
          const displayTitle = art.title[langKey] || art.title.en || art.title.ar;
          const displayExcerpt = art.excerpt[langKey] || art.excerpt.en || art.excerpt.ar;
          const displayCategory = art.categoryName[langKey] || art.categoryName.en || art.categoryName.ar;
          const displayAuthor = art.author.name[langKey] || art.author.name.en || art.author.name.ar;
          const artBody =
            art.htmlContent?.[langKey] ||
            art.htmlContent?.en ||
            art.htmlContent?.ar ||
            (art.content[langKey] || art.content.en || art.content.ar || []).map((p) => `<p>${p}</p>`).join('\n');

          // Compute real-time Rank Math SEO Score for card
          const artSeo = analyzeArticleSeo({
            title: displayTitle,
            body: artBody,
            excerpt: displayExcerpt,
            focusKeyword: art.seo?.[langKey]?.focusKeyword || displayTitle.split(/[:؛\-\|]/)[0]?.trim() || displayTitle,
            seoTitle: art.seo?.[langKey]?.title || `${displayTitle} | AVICINNA`,
            seoDescription: art.seo?.[langKey]?.description || displayExcerpt,
            slug: art.slugs?.[langKey] || art.slug,
            hasImage: Boolean(art.image),
            locale: langKey,
          });

          return (
            <div
              key={art.id}
              className="bg-white/90 dark:bg-slate-900/90 border border-slate-200/80 dark:border-slate-800 hover:border-sky-300 dark:hover:border-slate-700 hover:shadow-lg dark:hover:shadow-sky-500/5 rounded-3xl overflow-hidden flex flex-col justify-between shadow-xs group transition-all duration-200"
            >
              <div className="relative h-44 bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <img
                  src={art.image}
                  alt={displayTitle}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent" />

                {/* Top-Start Live Rank Math SEO Score Badge */}
                <div className="absolute top-3 start-3 bg-slate-950/85 backdrop-blur-md text-white text-[10px] font-bold px-2.5 py-1 rounded-full shadow-md border border-white/10 flex items-center gap-1.5">
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      artSeo.score >= 80
                        ? 'bg-emerald-400'
                        : artSeo.score >= 60
                        ? 'bg-teal-400'
                        : 'bg-amber-400'
                    } animate-pulse`}
                  />
                  <span className="font-mono text-[11px] font-black">{artSeo.score}/100</span>
                  <span className="text-[9px] text-teal-300 font-semibold uppercase">Rank Math</span>
                </div>

                {/* Top-End Category Pill */}
                <div className="absolute top-3 end-3 bg-gradient-to-r from-sky-600 to-teal-600 text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full shadow-sm">
                  {displayCategory}
                </div>

                {/* Bottom-Start Reading Time */}
                <div className="absolute bottom-3 start-3 text-slate-900 dark:text-slate-200 text-[11px] font-bold flex items-center gap-1 bg-white/90 dark:bg-slate-900/90 px-2 py-0.5 rounded-md backdrop-blur-xs shadow-xs border border-transparent dark:border-slate-700/60">
                  <Clock className="w-3 h-3 text-sky-600 dark:text-sky-400" />
                  <span>{art.readingTimeMinutes} {t.readMin}</span>
                </div>
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                <div>
                  <h3 className="font-bold text-sm sm:text-base text-slate-900 dark:text-white line-clamp-2 leading-snug group-hover:text-sky-600 dark:group-hover:text-sky-400 transition-colors">
                    {displayTitle}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 line-clamp-2 leading-relaxed">
                    {displayExcerpt}
                  </p>
                  <div className="mt-3 pt-3 border-t border-slate-100 dark:border-slate-800 text-[11px] text-slate-500 dark:text-slate-400 flex items-center justify-between">
                    <span className="truncate font-semibold text-slate-700 dark:text-slate-300">{displayAuthor}</span>
                    <span className="text-slate-400 dark:text-slate-500 font-mono">{art.publishedDate}</span>
                  </div>
                </div>

                {/* Actions */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => openEditModal(art)}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-50 hover:bg-sky-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 hover:text-sky-700 dark:text-slate-200 dark:hover:text-sky-300 border border-slate-200 dark:border-slate-700 text-xs font-bold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                    <span>{t.btnEdit}</span>
                  </button>
                  <Link
                    href={getLocalizedEntityPath('blog', art, langKey)}
                    target="_blank"
                    className="p-2 rounded-xl bg-slate-50 hover:bg-sky-50 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-600 hover:text-sky-700 dark:text-slate-300 dark:hover:text-sky-300 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                    title={t.btnPreview}
                  >
                    <ExternalLink className="w-4 h-4" />
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDelete(art)}
                    className="p-2 rounded-xl bg-slate-50 hover:bg-rose-50 dark:bg-slate-800 dark:hover:bg-rose-950/40 text-slate-600 hover:text-rose-600 dark:text-slate-300 dark:hover:text-rose-400 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                    title={t.btnDelete}
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Modal: Write-Once Auto-Translate Article Studio */}
      <ModalPortal isOpen={modalOpen}>
        <div dir={direction} className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-5 bg-slate-900/20 backdrop-blur-xl dark:bg-slate-950/50 animate-in fade-in duration-200 overflow-hidden">
          <div className="relative bg-white/95 dark:bg-slate-900/95 backdrop-blur-2xl border border-slate-200/90 dark:border-slate-800 rounded-[26px] sm:rounded-[30px] max-w-4xl w-full max-h-[86vh] flex flex-col shadow-2xl shadow-slate-900/15 overflow-hidden animate-in zoom-in-95 duration-200 text-slate-900 dark:text-slate-100">
            {/* Shimmer Laser Overlay during AI Translation */}
            <AnimatePresence>
              {isTranslating && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none absolute inset-0 z-30 bg-gradient-to-r from-sky-500/10 via-teal-500/20 to-emerald-500/10 backdrop-blur-[2px] flex items-center justify-center"
                >
                  <div className="bg-white/95 px-6 py-4 rounded-2xl shadow-2xl border border-sky-200 flex items-center gap-3 text-sm font-bold text-sky-900 animate-pulse">
                    <Sparkles className="w-5 h-5 text-sky-600 animate-spin" />
                    <span>{t.translating}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Modal Header */}
            <div className="p-5 sm:p-6 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-white/90 dark:bg-slate-900/90 backdrop-blur-md">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-sky-50 text-sky-600 flex items-center justify-center ring-4 ring-sky-500/10 shadow-xs">
                  <BookOpen className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-base sm:text-lg font-black text-slate-900 dark:text-slate-100">
                    {editingArticle ? t.modalEditTitle : t.modalAddTitle}
                  </h2>
                  <p className="text-xs text-slate-500">
                    {editingArticle ? t.modalEditSubtitle : t.modalAddSubtitle}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleFormSubmit} className="flex-1 flex flex-col min-h-0 overflow-hidden">
              <div className="flex-1 overflow-y-auto overflow-x-hidden overscroll-contain p-5 sm:p-6 space-y-4">
                {/* Sync Feedback Alert */}
                {syncMessage && (
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-xs text-emerald-800 font-semibold flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{syncMessage}</span>
                  </div>
                )}
              {/* WordPress Bridge Toggle */}
              <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200/80 dark:border-slate-750 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 dark:bg-blue-950/60 text-blue-700 dark:text-blue-400 flex items-center justify-center font-bold text-xs">
                    WP
                  </div>
                  <div>
                    <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                      {t.wpSyncTitle}
                    </span>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400">
                      {t.wpSyncSubtitle}
                    </span>
                  </div>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={publishToWordPress}
                    onChange={(e) => setPublishToWordPress(e.target.checked)}
                    className="w-4 h-4 text-blue-600 rounded-md focus:ring-blue-500 accent-blue-600 cursor-pointer"
                  />
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">{t.wpSyncCheck}</span>
                </label>
              </div>

              {/* Write-Once Language Tabs & Auto-Translate Action */}
              <div className="p-4 bg-slate-50/90 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    {(['fr', 'ar', 'en', 'ru'] as Lang[]).map((tab) => {
                      const isSelected = editorTab === tab;
                      const hasContent = Boolean(titles[tab] && titles[tab].trim().length > 0);
                      return (
                        <button
                          key={tab}
                          type="button"
                          onClick={() => setEditorTab(tab)}
                          className={`relative flex items-center gap-2 rounded-xl px-3.5 py-1.5 text-xs font-bold uppercase transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-slate-900 dark:bg-sky-600 text-white shadow-sm'
                              : 'bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
                          }`}
                        >
                          <Globe className="h-3.5 w-3.5" />
                          <span>{tab}</span>
                          {hasContent && <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />}
                        </button>
                      );
                    })}
                  </div>

                  <motion.button
                    type="button"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={isTranslating}
                    onClick={handleAutoTranslate}
                    className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 px-4 py-2 text-xs font-bold text-white shadow-md shadow-indigo-500/20 disabled:opacity-60 cursor-pointer"
                  >
                    {isTranslating ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>{t.translating}</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        <span>{t.autoTranslateBtn}</span>
                      </>
                    )}
                  </motion.button>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t.writeInOneTab}
                </p>
              </div>

              {/* Title Input in Active Editor Tab */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t.fieldTitle} ({editorTab.toUpperCase()}) *
                </label>
                <input
                  type="text"
                  required
                  dir={editorTab === 'ar' ? 'rtl' : 'ltr'}
                  value={titles[editorTab]}
                  onChange={(e) => setTitles({ ...titles, [editorTab]: e.target.value })}
                  placeholder={
                    editorTab === 'ar'
                      ? 'مثال: أحدث بروتوكولات علاج الأورام والجراحة الروبوتية في إسطنبول'
                      : editorTab === 'fr'
                      ? 'Ex: Nouveaux protocoles en oncologie et chirurgie robotique à Istanbul'
                      : editorTab === 'ru'
                      ? 'Напр.: Современные протоколы онкологии и роботизированной хирургии в Стамбуле'
                      : 'e.g., Breakthrough Robotic Surgery & Oncology Care in Istanbul'
                  }
                  className="w-full bg-slate-50/70 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-500 dark:focus:border-sky-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>

              {/* Category & Reading Time */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <CustomSelect
                    label={t.fieldCategory}
                    value={categorySlug}
                    onChange={setCategorySlug}
                    options={articleCategories
                      .filter((c) => c.slug !== 'all')
                      .map((c) => ({
                        value: c.slug,
                        label: c.name[langKey] || c.name.en || c.name.ar,
                        subLabel: c.name.en,
                      }))}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                    {t.fieldReadingTime}
                  </label>
                  <input
                    type="number"
                    value={readingTime}
                    onChange={(e) => setReadingTime(Number(e.target.value))}
                    className="w-full bg-slate-50/70 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-500 dark:focus:border-sky-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-4 py-2.5 text-xs text-slate-900 dark:text-white outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                  />
                </div>
              </div>

              {/* Excerpt in Active Editor Tab */}
              <div>
                <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1">
                  {t.fieldExcerpt} ({editorTab.toUpperCase()})
                </label>
                <textarea
                  rows={2}
                  dir={editorTab === 'ar' ? 'rtl' : 'ltr'}
                  value={excerpts[editorTab]}
                  onChange={(e) => setExcerpts({ ...excerpts, [editorTab]: e.target.value })}
                  className="w-full bg-slate-50/70 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 focus:bg-white dark:focus:bg-slate-800 focus:border-blue-500 dark:focus:border-sky-500 focus:ring-2 focus:ring-blue-500/20 rounded-xl px-4 py-2 text-xs text-slate-900 dark:text-white leading-relaxed outline-none transition-all placeholder:text-slate-400 dark:placeholder:text-slate-500"
                />
              </div>

              {/* Author (linked to Doctor Profile), Medical Reviewer & E-E-A-T Dates */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-700 pb-2.5">
                  <span className="text-xs font-extrabold text-slate-800 dark:text-white">
                    {langKey === 'fr'
                      ? 'Auteur Médical (E-E-A-T), Réviseur Scientifique & Date de mise à jour'
                      : langKey === 'en'
                      ? 'Medical Authorship (E-E-A-T), Clinical Reviewer & Last Updated Date'
                      : langKey === 'ru'
                      ? 'Медицинское авторство (E-E-A-T), научный рецензент и дата обновления'
                      : 'التوثيق الطبي (E-E-A-T): الكاتب، المراجع الطبي، وتاريخ آخر تحديث'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      {langKey === 'fr'
                        ? 'Lier à un profil médecin'
                        : langKey === 'en'
                        ? 'Link Author to Doctor Profile'
                        : langKey === 'ru'
                        ? 'Привязать автора к врачу'
                        : 'ربط الكاتب بملف طبيب'}
                    </label>
                    <select
                      value={authorDoctorId}
                      onChange={(e) => applyAuthorDoctor(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                    >
                      <option value="">
                        {langKey === 'fr'
                          ? '— Saisie manuelle —'
                          : langKey === 'en'
                          ? '— Custom Author —'
                          : langKey === 'ru'
                          ? '— Ввести вручную —'
                          : '— إدخال يدوي —'}
                      </option>
                      {pickerDoctors.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          {doc.name[langKey] || doc.name.en || doc.name.ar}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      {t.fieldAuthorName} ({editorTab.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      dir={editorTab === 'ar' ? 'rtl' : 'ltr'}
                      value={authorName[editorTab] || ''}
                      onChange={(e) =>
                        setAuthorName({
                          ...authorName,
                          [editorTab]: e.target.value,
                        })
                      }
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      {t.fieldAuthorRole} ({editorTab.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      dir={editorTab === 'ar' ? 'rtl' : 'ltr'}
                      value={authorRole[editorTab] || ''}
                      onChange={(e) =>
                        setAuthorRole({
                          ...authorRole,
                          [editorTab]: e.target.value,
                        })
                      }
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      {langKey === 'fr'
                        ? 'Réviseur Médical (Profil)'
                        : langKey === 'en'
                        ? 'Medical Reviewer (Doctor)'
                        : langKey === 'ru'
                        ? 'Научный рецензент (врач)'
                        : 'المراجع الطبي (اختيار من الأطباء)'}
                    </label>
                    <select
                      value={reviewerDoctorId}
                      onChange={(e) => applyReviewerDoctor(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                    >
                      <option value="">
                        {langKey === 'fr'
                          ? '— Aucun / Manuel —'
                          : langKey === 'en'
                          ? '— None / Manual —'
                          : langKey === 'ru'
                          ? '— Нет / Вручную —'
                          : '— بدون / يدوي —'}
                      </option>
                      {pickerDoctors.map((doc) => (
                        <option key={doc.id} value={doc.id}>
                          {doc.name[langKey] || doc.name.en || doc.name.ar}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      {langKey === 'fr'
                        ? 'Nom du Réviseur Médical'
                        : langKey === 'en'
                        ? 'Medical Reviewer Name'
                        : langKey === 'ru'
                        ? 'Имя медицинского рецензента'
                        : 'اسم المراجع الطبي'} ({editorTab.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      dir={editorTab === 'ar' ? 'rtl' : 'ltr'}
                      value={reviewerName[editorTab] || ''}
                      onChange={(e) =>
                        setReviewerName({
                          ...reviewerName,
                          [editorTab]: e.target.value,
                        })
                      }
                      placeholder={langKey === 'fr' ? 'Pr Dr ...' : langKey === 'en' ? 'Prof. Dr. ...' : langKey === 'ru' ? 'Проф. д-р ...' : 'أ. د. ...'}
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      {langKey === 'fr'
                        ? 'Dernière mise à jour'
                        : langKey === 'en'
                        ? 'Last Updated Date'
                        : langKey === 'ru'
                        ? 'Дата последнего обновления'
                        : 'تاريخ آخر مراجعة وتحديث'}
                    </label>
                    <input
                      type="date"
                      dir="ltr"
                      value={updatedDate}
                      onChange={(e) => setUpdatedDate(e.target.value)}
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      {langKey === 'fr'
                        ? 'Titre du Réviseur Médical'
                        : langKey === 'en'
                        ? 'Medical Reviewer Title / Board'
                        : langKey === 'ru'
                        ? 'Должность рецензента / совет'
                        : 'صفة المراجع الطبي'} ({editorTab.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      dir={editorTab === 'ar' ? 'rtl' : 'ltr'}
                      value={reviewerRole[editorTab] || ''}
                      onChange={(e) =>
                        setReviewerRole({
                          ...reviewerRole,
                          [editorTab]: e.target.value,
                        })
                      }
                      placeholder={
                        langKey === 'fr'
                          ? 'Chef du comité médical'
                          : langKey === 'en'
                          ? 'Head of Medical Review Board'
                          : langKey === 'ru'
                          ? 'Председатель медицинского совета'
                          : 'رئيس لجنة المراجعة السريرية'
                      }
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                      {t.fieldHospital} ({editorTab.toUpperCase()})
                    </label>
                    <input
                      type="text"
                      dir={editorTab === 'ar' ? 'rtl' : 'ltr'}
                      value={hospitalName[editorTab] || ''}
                      onChange={(e) =>
                        setHospitalName({
                          ...hospitalName,
                          [editorTab]: e.target.value,
                        })
                      }
                      className="w-full bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                    />
                  </div>
                </div>
              </div>

              {/* Cover Image Upload */}
              <ImageUploadField
                label={t.fieldImage}
                value={imageUrl}
                onChange={setImageUrl}
                folder="articles"
                aspectRatio="video"
              />

              {/* Rich-Text Article Content Editor in Active Tab */}
              <div>
                <RichTextEditor
                  label={`${t.fieldBody} (${editorTab.toUpperCase()})`}
                  dir={editorTab === 'ar' ? 'rtl' : 'ltr'}
                  lang={editorTab}
                  value={bodies[editorTab]}
                  onChange={(html) => setBodies((prev) => ({ ...prev, [editorTab]: html }))}
                  minHeight={300}
                />
              </div>

              {/* Interactive FAQ Block Builder */}
              <div className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/40 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-extrabold text-slate-800 dark:text-white">
                    <HelpCircle className="w-4 h-4 text-teal-600" />
                    <span>
                      {langKey === 'fr'
                        ? `Bloc FAQ structuré (${editorTab.toUpperCase()}) — Schéma FAQPage Google`
                        : langKey === 'en'
                        ? `Structured FAQ Block (${editorTab.toUpperCase()}) — Google FAQPage Schema`
                        : langKey === 'ru'
                        ? `Блок структурированных FAQ (${editorTab.toUpperCase()}) — схема Google FAQPage`
                        : `كتلة الأسئلة الشائعة (${editorTab.toUpperCase()}) — تدعم مخطط FAQPage في جوجل`}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setFaqs((prev) => [
                        ...prev,
                        {
                          question: { ar: '', en: '', fr: '', ru: '' },
                          answer: { ar: '', en: '', fr: '', ru: '' },
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-[11px] font-bold cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>
                      {langKey === 'fr'
                        ? 'Ajouter une Q/R'
                        : langKey === 'en'
                        ? 'Add FAQ Item'
                        : langKey === 'ru'
                        ? 'Добавить вопрос-ответ'
                        : 'إضافة سؤال شائع'}
                    </span>
                  </button>
                </div>

                {faqs.length === 0 ? (
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {langKey === 'fr'
                      ? 'Aucune question fréquente ajoutée. Cliquez sur « Ajouter une Q/R » pour enrichir l’article.'
                      : langKey === 'en'
                      ? 'No FAQ items yet. Click "Add FAQ Item" to boost article search visibility and rich results.'
                      : langKey === 'ru'
                      ? 'Вопросы FAQ пока не добавлены. Нажмите «Добавить вопрос-ответ», чтобы усилить статью в поиске.'
                      : 'لا توجد أسئلة شائعة بعد. أضف أسئلة وإجابات لتقوية المقال وظهوره في نتائج جوجل.'}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {faqs.map((faq, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 space-y-2"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-bold text-slate-500">FAQ #{idx + 1}</span>
                          <button
                            type="button"
                            onClick={() => setFaqs((prev) => prev.filter((_, i) => i !== idx))}
                            className="p-1 text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg cursor-pointer"
                            title="Remove FAQ"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <input
                          type="text"
                          dir={editorTab === 'ar' ? 'rtl' : 'ltr'}
                          value={faq.question[editorTab] || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFaqs((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, question: { ...item.question, [editorTab]: val } }
                                  : item
                              )
                            );
                          }}
                          placeholder={
                            editorTab === 'fr'
                              ? 'Question fréquente...'
                              : editorTab === 'en'
                              ? 'Question...'
                              : editorTab === 'ru'
                              ? 'Частый вопрос...'
                              : 'السؤال الشائع...'
                          }
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                        />
                        <textarea
                          rows={2}
                          dir={editorTab === 'ar' ? 'rtl' : 'ltr'}
                          value={faq.answer[editorTab] || ''}
                          onChange={(e) => {
                            const val = e.target.value;
                            setFaqs((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, answer: { ...item.answer, [editorTab]: val } }
                                  : item
                              )
                            );
                          }}
                          placeholder={
                            editorTab === 'fr'
                              ? 'Réponse médicale claire...'
                              : editorTab === 'en'
                              ? 'Clear medical answer...'
                              : editorTab === 'ru'
                              ? 'Понятный медицинский ответ...'
                              : 'الإجابة الطبية المختصرة...'
                          }
                          className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-lg px-3 py-2 text-xs text-slate-900 dark:text-white outline-none"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Localized URL Slugs, Custom SEO Meta & 301 Redirect Suggestion */}
              <EntitySeoPanel
                key={editingArticle?.id || 'new-article'}
                sectionPrefix="blog"
                baseSlug={editingArticle?.slug || slugifyText(titles.en || titles.fr || titles.ru || titles.ar) || 'new-article'}
                slugs={slugs}
                seo={seo}
                fallbackTitle={titles}
                fallbackDesc={excerpts}
                onChangeSlugs={setSlugs}
                onChangeSeo={setSeo}
              />

              {/* Enterprise Rank Math Medical SEO Studio */}
              <ArticleSeoStudio
                focusKeyword={focusKeyword}
                setFocusKeyword={setFocusKeyword}
                seoTitle={seoTitle}
                setSeoTitle={setSeoTitle}
                seoDescription={seoDescription}
                setSeoDescription={setSeoDescription}
                title={titles[editorTab]}
                body={bodies[editorTab]}
                excerpt={excerpts[editorTab]}
                setBody={(val) => setBodies((prev) => ({ ...prev, [editorTab]: val }))}
                setExcerpt={(val) => setExcerpts((prev) => ({ ...prev, [editorTab]: val }))}
                slug={slugs[editorTab] || editingArticle?.slug || ''}
                categorySlug={categorySlug}
                imageUrl={imageUrl}
                authorName={authorName[editorTab] || authorName.en || authorName.ar}
                hospitalName={hospitalName[editorTab] || hospitalName.en || hospitalName.ar}
                locale={editorTab}
                onOpenGuide={() => setSeoGuideModalOpen(true)}
              />

              </div>

              {/* Action Buttons - Sticky & Always Visible */}
              <div className="p-4 sm:px-6 border-t border-slate-100 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur-md flex items-center justify-end gap-3 shrink-0">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={syncingWp}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold cursor-pointer transition-colors"
                >
                  {t.btnCancel}
                </button>
                <button
                  type="submit"
                  disabled={syncingWp}
                  className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-sky-600 to-teal-600 hover:from-sky-700 hover:to-teal-700 active:scale-98 text-white text-xs font-bold shadow-md shadow-sky-600/20 cursor-pointer transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  {syncingWp ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>{t.btnSaving}</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-3.5 h-3.5" />
                      <span>{t.btnSave}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      </ModalPortal>

      {/* Interactive SEO Masterclass Guide Modal */}
      <AdminSeoGuideModal
        isOpen={seoGuideModalOpen}
        onClose={() => setSeoGuideModalOpen(false)}
        locale={langKey}
      />
    </div>
  );
}
