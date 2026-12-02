import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import { doctorsData, type Doctor } from '@/data/doctors';
import { hospitalsData, type HospitalPartner } from '@/data/hospitals';
import { treatmentsData, type Treatment } from '@/data/treatments';
import { patientStoriesData, type PatientStory } from '@/data/stories';
import { articlesData, type Article } from '@/data/articles';
import { initialPagesData } from '@/data/pages';
import { initialSocialVideos, type SocialVideo } from '@/data/socialVideos';
import { initialSiteConfig, type SiteConfig } from '@/data/siteConfig';
import {
  defaultSections,
  mergeSectionsWithDefaults,
  type SiteSectionsData,
  type ConsultationInquiry,
} from '@/data/defaultSections';
import { DEFAULT_ENTITY_UPDATED_AT } from '@/lib/i18nRoutes';
import type {
  ActivityLogEntry,
  AdminUserRecord,
  CmsPage,
  Locale,
  LocalizedSlugs,
  LocalizedString,
  MediaItem,
  RedirectRule,
} from '@/types/cms';

export interface CmsStoreState {
  version: number;
  sections: SiteSectionsData;
  settings: SiteConfig;
  doctors: Doctor[];
  hospitals: HospitalPartner[];
  treatments: Treatment[];
  stories: PatientStory[];
  articles: Article[];
  pages: CmsPage[];
  redirects: RedirectRule[];
  media: MediaItem[];
  socialVideos: SocialVideo[];
  inquiries: ConsultationInquiry[];
  users: AdminUserRecord[];
  activityLogs: ActivityLogEntry[];
}

export type LiteCmsStoreState = Omit<CmsStoreState, 'doctors'> & {
  doctors: Doctor[];
  doctorCount: number;
};

export interface DoctorQueryOptions {
  page?: number;
  limit?: number;
  specialty?: string;
  hospital?: string;
  search?: string;
  includeHidden?: boolean;
  onlyHidden?: boolean;
  missingPhotoOnly?: boolean;
  sortBy?: 'order' | 'experience' | 'name';
}

export interface DoctorQueryResult {
  items: Doctor[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface DoctorSpecialtyFacet {
  slug: string;
  name: LocalizedString;
  count: number;
}

export interface DoctorHospitalFacet {
  id: string;
  name: LocalizedString;
  count: number;
}

export interface DoctorFacetsResult {
  specialties: DoctorSpecialtyFacet[];
  hospitals: DoctorHospitalFacet[];
  totalVisible: number;
  totalHidden: number;
  totalAll: number;
  missingPhotoCount: number;
}

export interface HospitalSpecialtyGroup {
  specialtySlug: string;
  specialtyName: LocalizedString;
  doctors: Doctor[];
}

export interface HospitalSpecialtySitemapPair {
  hospitalId: string;
  hospitalSlug: string;
  hospitalSlugs?: LocalizedSlugs;
  specialtySlug: string;
  doctorCount: number;
  updatedAt: string;
}

export interface EntityCounts {
  doctors: number;
  visibleDoctors: number;
  hiddenDoctors: number;
  hospitals: number;
  treatments: number;
  stories: number;
  articles: number;
  pages: number;
  redirects: number;
  media: number;
  inquiries: number;
  users: number;
}

type SqliteBindValue = string | number | bigint | Uint8Array | null;

interface SqliteStatement {
  run(...params: SqliteBindValue[]): { changes: number; lastInsertRowid: number | bigint };
  get(...params: SqliteBindValue[]): Record<string, unknown> | undefined;
  all(...params: SqliteBindValue[]): Array<Record<string, unknown>>;
}

interface SqliteDatabase {
  exec(sql: string): void;
  prepare(sql: string): SqliteStatement;
  close(): void;
}

const DEMO_INQUIRY_IDS = new Set([
  'inq-1',
  'inq-2',
  'inq-3',
  'inq-101',
  'inq-102',
  'inq-103',
  'inq-104',
  'inq-105',
  'inq-106',
]);

export function resolveDataDir(): string {
  const custom = process.env.AVICINNA_DATA_DIR?.trim();
  if (custom) return custom;
  return path.join(/*turbopackIgnore: true*/ process.cwd(), '.avicinna-data');
}

export function getDataDirectoryPaths() {
  const dataDir = resolveDataDir();
  return {
    dataDir,
    dbPath: path.join(/*turbopackIgnore: true*/ dataDir, 'avicinna.db'),
    storePath: path.join(/*turbopackIgnore: true*/ dataDir, 'store.json'),
    backupPath: path.join(/*turbopackIgnore: true*/ dataDir, 'store.json.pre-sqlite.bak'),
    medicalFilesDir: path.join(/*turbopackIgnore: true*/ dataDir, 'medical-files'),
    mediaUploadsDir: path.join(/*turbopackIgnore: true*/ dataDir, 'media-uploads'),
  };
}

export function ensureDataDirectories(): ReturnType<typeof getDataDirectoryPaths> {
  const paths = getDataDirectoryPaths();
  for (const dir of [paths.dataDir, paths.medicalFilesDir, paths.mediaUploadsDir]) {
    if (!fs.existsSync(/*turbopackIgnore: true*/ dir)) {
      fs.mkdirSync(/*turbopackIgnore: true*/ dir, { recursive: true });
    }
  }
  return paths;
}

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `scrypt$${salt}$${derived}`;
}

export function verifyPasswordHash(password: string, storedHash: string): boolean {
  if (!password || !storedHash) return false;
  const parts = storedHash.split('$');
  if (parts.length !== 3 || parts[0] !== 'scrypt') return false;
  const [, salt, hashHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const storedBuf = Buffer.from(hashHex, 'hex');
  if (derived.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derived, storedBuf);
}

function buildDefaultUsers(): AdminUserRecord[] {
  const defaultUsername = (process.env.ADMIN_USER || 'avicinna_core_admin').trim().toLowerCase();
  const defaultPassword = process.env.ADMIN_PASSWORD || 'Avic#99_TrK!Xp2026_mZ#99';
  const now = DEFAULT_ENTITY_UPDATED_AT;
  return [
    {
      id: 'usr-root-admin',
      username: defaultUsername,
      email: 'sysadmin@avicinna.com',
      fullName: 'AVICINNA Super Administrator',
      role: 'admin',
      passwordHash: hashPassword(defaultPassword),
      totpEnabled: false,
      isActive: true,
      tokenVersion: 1,
      createdAt: now,
      updatedAt: now,
    },
  ];
}

function withSeedTimestamps<T extends { updatedAt?: string }>(items: T[]): T[] {
  return items.map((item) => ({
    ...item,
    updatedAt: item.updatedAt || DEFAULT_ENTITY_UPDATED_AT,
  }));
}

export function createInitialCmsState(): CmsStoreState {
  return {
    version: 3,
    sections: defaultSections,
    settings: initialSiteConfig,
    doctors: withSeedTimestamps(doctorsData),
    hospitals: withSeedTimestamps(hospitalsData),
    treatments: withSeedTimestamps(treatmentsData),
    stories: withSeedTimestamps(patientStoriesData),
    articles: articlesData.map((a) => ({
      ...a,
      updatedAt:
        a.updatedAt ||
        (a.updatedDate ? `${a.updatedDate}T10:00:00.000Z` : `${a.publishedDate}T10:00:00.000Z`),
    })),
    pages: initialPagesData,
    redirects: [],
    media: [],
    socialVideos: initialSocialVideos,
    inquiries: [],
    users: buildDefaultUsers(),
    activityLogs: [],
  };
}

export function normalizeLoadedStore(raw: Partial<CmsStoreState>): CmsStoreState {
  const base = createInitialCmsState();
  const cleanInquiries = Array.isArray(raw.inquiries)
    ? raw.inquiries.filter((inq) => !DEMO_INQUIRY_IDS.has(inq.id))
    : [];

  return {
    version: raw.version || base.version,
    sections: mergeSectionsWithDefaults(raw.sections),
    settings: raw.settings
      ? {
          ...base.settings,
          ...raw.settings,
          contact: { ...base.settings.contact, ...(raw.settings.contact || {}) },
          sectionsVisibility: {
            ...base.settings.sectionsVisibility,
            ...(raw.settings.sectionsVisibility || {}),
          },
          tracking: { ...base.settings.tracking!, ...(raw.settings.tracking || {}) },
          notifications: { ...base.settings.notifications!, ...(raw.settings.notifications || {}) },
        }
      : base.settings,
    doctors: raw.doctors?.length ? withSeedTimestamps(raw.doctors) : base.doctors,
    hospitals: raw.hospitals?.length ? withSeedTimestamps(raw.hospitals) : base.hospitals,
    treatments: raw.treatments?.length ? withSeedTimestamps(raw.treatments) : base.treatments,
    stories: raw.stories?.length ? withSeedTimestamps(raw.stories) : base.stories,
    articles: raw.articles?.length ? raw.articles : base.articles,
    pages: raw.pages?.length ? raw.pages : base.pages,
    redirects: Array.isArray(raw.redirects) ? raw.redirects : [],
    media: Array.isArray(raw.media) ? raw.media : [],
    socialVideos: raw.socialVideos?.length ? raw.socialVideos : base.socialVideos,
    inquiries: cleanInquiries,
    users: raw.users?.length ? raw.users : base.users,
    activityLogs: Array.isArray(raw.activityLogs) ? raw.activityLogs : [],
  };
}

export function normalizeSearchText(input: string): string {
  if (!input) return '';
  return input
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/İ/g, 'i')
    .replace(/I/g, 'i')
    .replace(/ı/g, 'i')
    .replace(/[Şş]/g, 's')
    .replace(/[Ğğ]/g, 'g')
    .replace(/[Çç]/g, 'c')
    .replace(/[Öö]/g, 'o')
    .replace(/[Üü]/g, 'u')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\s+/g, ' ')
    .trim();
}

function escapeSqlLike(token: string): string {
  return token.replace(/[\\%_]/g, (m) => `\\${m}`);
}

function buildDoctorSearchText(d: Doctor): string {
  const parts: string[] = [
    d.id,
    d.slug,
    d.specialtySlug,
    d.hospitalId,
    d.name?.ar || '',
    d.name?.en || '',
    d.name?.fr || '',
    d.name?.ru || '',
    d.title?.ar || '',
    d.title?.en || '',
    d.title?.fr || '',
    d.title?.ru || '',
    d.specialtyName?.ar || '',
    d.specialtyName?.en || '',
    d.specialtyName?.fr || '',
    d.specialtyName?.ru || '',
    d.hospital?.ar || '',
    d.hospital?.en || '',
    d.hospital?.fr || '',
    d.hospital?.ru || '',
    d.biography?.ar || '',
    d.biography?.en || '',
    d.biography?.fr || '',
    d.biography?.ru || '',
    ...(d.languages || []),
    ...(d.areasOfExpertise?.ar || []),
    ...(d.areasOfExpertise?.en || []),
    ...(d.areasOfExpertise?.fr || []),
    ...(d.areasOfExpertise?.ru || []),
    ...(d.procedures?.ar || []),
    ...(d.procedures?.en || []),
    ...(d.procedures?.fr || []),
    ...(d.procedures?.ru || []),
  ];
  return normalizeSearchText(parts.join(' '));
}

function isPlaceholderImageUrl(url: string | undefined): boolean {
  if (!url || !url.trim()) return true;
  return url.includes('images.unsplash.com');
}

function normalizeSlugKey(slug?: string): string {
  return (slug || '').trim().toLowerCase();
}

function ensureLocalizedSlugs(
  slug: string,
  slugs?: LocalizedSlugs
): { ar: string; en: string; fr: string; ru: string } {
  return {
    ar: normalizeSlugKey(slugs?.ar || slug),
    en: normalizeSlugKey(slugs?.en || slug),
    fr: normalizeSlugKey(slugs?.fr || slug),
    ru: normalizeSlugKey(slugs?.ru || slug),
  };
}

declare global {
  var __avicinnaSqliteDb: SqliteDatabase | undefined;
  var __avicinnaSqlitePath: string | undefined;
  var __avicinnaSqliteInitialized: boolean | undefined;
}

function openSqliteDatabase(dbPath: string): SqliteDatabase {
  const sqliteModule = (
    process as unknown as {
      getBuiltinModule?: (id: string) => { DatabaseSync?: new (file: string) => SqliteDatabase } | undefined;
    }
  ).getBuiltinModule?.('node:sqlite');

  if (!sqliteModule?.DatabaseSync) {
    throw new Error(
      `node:sqlite is unavailable on Node ${process.version}. Avicinna requires Node >= 22.13 / Node 24 LTS.`
    );
  }

  const db = new sqliteModule.DatabaseSync(dbPath);
  db.exec(`
    PRAGMA journal_mode = WAL;
    PRAGMA synchronous = NORMAL;
    PRAGMA busy_timeout = 8000;
    PRAGMA foreign_keys = ON;
    PRAGMA temp_store = MEMORY;
    PRAGMA cache_size = -16000;
  `);
  return db;
}

function createSchema(db: SqliteDatabase) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_settings (
      id TEXT PRIMARY KEY,
      settings_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS site_sections (
      id TEXT PRIMARY KEY,
      sections_json TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS doctors (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      slug_ar TEXT NOT NULL DEFAULT '',
      slug_en TEXT NOT NULL DEFAULT '',
      slug_fr TEXT NOT NULL DEFAULT '',
      slug_ru TEXT NOT NULL DEFAULT '',
      specialty_slug TEXT NOT NULL DEFAULT '',
      specialty_ar TEXT NOT NULL DEFAULT '',
      specialty_en TEXT NOT NULL DEFAULT '',
      specialty_fr TEXT NOT NULL DEFAULT '',
      specialty_ru TEXT NOT NULL DEFAULT '',
      hospital_id TEXT NOT NULL DEFAULT '',
      hospital_ar TEXT NOT NULL DEFAULT '',
      hospital_en TEXT NOT NULL DEFAULT '',
      hospital_fr TEXT NOT NULL DEFAULT '',
      hospital_ru TEXT NOT NULL DEFAULT '',
      name_ar TEXT NOT NULL DEFAULT '',
      name_en TEXT NOT NULL DEFAULT '',
      name_fr TEXT NOT NULL DEFAULT '',
      name_ru TEXT NOT NULL DEFAULT '',
      image TEXT NOT NULL DEFAULT '',
      has_image INTEGER NOT NULL DEFAULT 0,
      is_hidden INTEGER NOT NULL DEFAULT 0,
      experience_years INTEGER,
      surgeries_count INTEGER,
      publications_count INTEGER,
      rating REAL,
      review_count INTEGER NOT NULL DEFAULT 0,
      search_text TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    );

    CREATE INDEX IF NOT EXISTS idx_doctors_slug ON doctors(slug);
    CREATE INDEX IF NOT EXISTS idx_doctors_slug_ar ON doctors(slug_ar);
    CREATE INDEX IF NOT EXISTS idx_doctors_slug_en ON doctors(slug_en);
    CREATE INDEX IF NOT EXISTS idx_doctors_slug_fr ON doctors(slug_fr);
    CREATE INDEX IF NOT EXISTS idx_doctors_hospital_id ON doctors(hospital_id);
    CREATE INDEX IF NOT EXISTS idx_doctors_specialty_slug ON doctors(specialty_slug);
    CREATE INDEX IF NOT EXISTS idx_doctors_hosp_spec ON doctors(hospital_id, specialty_slug);
    CREATE INDEX IF NOT EXISTS idx_doctors_is_hidden ON doctors(is_hidden);
    CREATE INDEX IF NOT EXISTS idx_doctors_sort ON doctors(sort_order, id);

    CREATE TABLE IF NOT EXISTS hospitals (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      slug_ar TEXT NOT NULL DEFAULT '',
      slug_en TEXT NOT NULL DEFAULT '',
      slug_fr TEXT NOT NULL DEFAULT '',
      slug_ru TEXT NOT NULL DEFAULT '',
      city_category TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_hospitals_slug ON hospitals(slug);
    CREATE INDEX IF NOT EXISTS idx_hospitals_sort ON hospitals(sort_order, id);

    CREATE TABLE IF NOT EXISTS treatments (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      slug_ar TEXT NOT NULL DEFAULT '',
      slug_en TEXT NOT NULL DEFAULT '',
      slug_fr TEXT NOT NULL DEFAULT '',
      slug_ru TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_treatments_slug ON treatments(slug);

    CREATE TABLE IF NOT EXISTS patient_stories (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      slug_ar TEXT NOT NULL DEFAULT '',
      slug_en TEXT NOT NULL DEFAULT '',
      slug_fr TEXT NOT NULL DEFAULT '',
      slug_ru TEXT NOT NULL DEFAULT '',
      source_hospital_id TEXT NOT NULL DEFAULT '',
      source_link TEXT NOT NULL DEFAULT '',
      treatment_slug TEXT NOT NULL DEFAULT '',
      doctor_ids_json TEXT NOT NULL DEFAULT '[]',
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_stories_slug ON patient_stories(slug);

    CREATE TABLE IF NOT EXISTS articles (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      slug_ar TEXT NOT NULL DEFAULT '',
      slug_en TEXT NOT NULL DEFAULT '',
      slug_fr TEXT NOT NULL DEFAULT '',
      slug_ru TEXT NOT NULL DEFAULT '',
      category_slug TEXT NOT NULL DEFAULT '',
      featured INTEGER NOT NULL DEFAULT 0,
      published_date TEXT NOT NULL DEFAULT '',
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_articles_slug ON articles(slug);

    CREATE TABLE IF NOT EXISTS pages (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL,
      slug_ar TEXT NOT NULL DEFAULT '',
      slug_en TEXT NOT NULL DEFAULT '',
      slug_fr TEXT NOT NULL DEFAULT '',
      slug_ru TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'published',
      sort_order INTEGER NOT NULL DEFAULT 0,
      updated_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_pages_slug ON pages(slug);

    CREATE TABLE IF NOT EXISTS redirects (
      id TEXT PRIMARY KEY,
      from_path TEXT NOT NULL,
      from_path_lower TEXT NOT NULL,
      to_path TEXT NOT NULL,
      type INTEGER NOT NULL DEFAULT 301,
      is_active INTEGER NOT NULL DEFAULT 1,
      hits INTEGER NOT NULL DEFAULT 0,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_redirects_from_lower ON redirects(from_path_lower);

    CREATE TABLE IF NOT EXISTS media_items (
      id TEXT PRIMARY KEY,
      url TEXT NOT NULL,
      filename TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size INTEGER NOT NULL DEFAULT 0,
      folder TEXT NOT NULL DEFAULT 'uploads',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS social_videos (
      id TEXT PRIMARY KEY,
      featured INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      data_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS consultation_inquiries (
      id TEXT PRIMARY KEY,
      status TEXT NOT NULL DEFAULT 'new',
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS admin_users (
      id TEXT PRIMARY KEY,
      username TEXT UNIQUE NOT NULL,
      email TEXT UNIQUE NOT NULL,
      role TEXT NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      token_version INTEGER NOT NULL DEFAULT 1,
      sort_order INTEGER NOT NULL DEFAULT 0,
      data_json TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS activity_logs (
      id TEXT PRIMARY KEY,
      sort_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL,
      data_json TEXT NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_activity_created ON activity_logs(created_at DESC);

    CREATE TABLE IF NOT EXISTS translation_cache (
      cache_key TEXT PRIMARY KEY,
      source_text TEXT NOT NULL,
      target_lang TEXT NOT NULL,
      translated_text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );
  `);

  const addColIfMissing = (table: string, col: string) => {
    const cols = db.prepare(`PRAGMA table_info(${table})`).all();
    if (!cols.some((c) => String(c.name) === col)) {
      db.exec(`ALTER TABLE ${table} ADD COLUMN ${col} TEXT NOT NULL DEFAULT ''`);
    }
  };
  for (const col of ['slug_ru', 'specialty_ru', 'hospital_ru', 'name_ru']) {
    addColIfMissing('doctors', col);
  }
  db.exec('CREATE INDEX IF NOT EXISTS idx_doctors_slug_ru ON doctors(slug_ru);');
  for (const table of ['hospitals', 'treatments', 'patient_stories', 'articles', 'pages']) {
    addColIfMissing(table, 'slug_ru');
  }
}

function upsertDoctorRow(db: SqliteDatabase, d: Doctor, sortOrder: number) {
  const slugs = ensureLocalizedSlugs(d.slug, d.slugs);
  const updatedAt = d.updatedAt || DEFAULT_ENTITY_UPDATED_AT;
  const cleanDoc: Doctor = {
    ...d,
    isHidden: Boolean(d.isHidden),
    updatedAt,
  };
  const stmt = db.prepare(`
    INSERT INTO doctors (
      id, slug, slug_ar, slug_en, slug_fr, slug_ru,
      specialty_slug, specialty_ar, specialty_en, specialty_fr, specialty_ru,
      hospital_id, hospital_ar, hospital_en, hospital_fr, hospital_ru,
      name_ar, name_en, name_fr, name_ru,
      image, has_image, is_hidden,
      experience_years, surgeries_count, publications_count, rating, review_count,
      search_text, sort_order, updated_at, data_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      slug = excluded.slug,
      slug_ar = excluded.slug_ar,
      slug_en = excluded.slug_en,
      slug_fr = excluded.slug_fr,
      slug_ru = excluded.slug_ru,
      specialty_slug = excluded.specialty_slug,
      specialty_ar = excluded.specialty_ar,
      specialty_en = excluded.specialty_en,
      specialty_fr = excluded.specialty_fr,
      specialty_ru = excluded.specialty_ru,
      hospital_id = excluded.hospital_id,
      hospital_ar = excluded.hospital_ar,
      hospital_en = excluded.hospital_en,
      hospital_fr = excluded.hospital_fr,
      hospital_ru = excluded.hospital_ru,
      name_ar = excluded.name_ar,
      name_en = excluded.name_en,
      name_fr = excluded.name_fr,
      name_ru = excluded.name_ru,
      image = excluded.image,
      has_image = excluded.has_image,
      is_hidden = excluded.is_hidden,
      experience_years = excluded.experience_years,
      surgeries_count = excluded.surgeries_count,
      publications_count = excluded.publications_count,
      rating = excluded.rating,
      review_count = excluded.review_count,
      search_text = excluded.search_text,
      sort_order = excluded.sort_order,
      updated_at = excluded.updated_at,
      data_json = excluded.data_json
  `);

  stmt.run(
    cleanDoc.id,
    normalizeSlugKey(cleanDoc.slug),
    slugs.ar,
    slugs.en,
    slugs.fr,
    slugs.ru,
    normalizeSlugKey(cleanDoc.specialtySlug),
    cleanDoc.specialtyName?.ar || '',
    cleanDoc.specialtyName?.en || '',
    cleanDoc.specialtyName?.fr || '',
    cleanDoc.specialtyName?.ru || '',
    (cleanDoc.hospitalId || '').trim(),
    cleanDoc.hospital?.ar || '',
    cleanDoc.hospital?.en || '',
    cleanDoc.hospital?.fr || '',
    cleanDoc.hospital?.ru || '',
    cleanDoc.name?.ar || '',
    cleanDoc.name?.en || '',
    cleanDoc.name?.fr || '',
    cleanDoc.name?.ru || '',
    cleanDoc.image || '',
    cleanDoc.image && cleanDoc.image.trim().length > 0 ? 1 : 0,
    cleanDoc.isHidden ? 1 : 0,
    typeof cleanDoc.experienceYears === 'number' && cleanDoc.experienceYears > 0 ? cleanDoc.experienceYears : null,
    typeof cleanDoc.surgeriesCount === 'number' && cleanDoc.surgeriesCount > 0 ? cleanDoc.surgeriesCount : null,
    typeof cleanDoc.publicationsCount === 'number' && cleanDoc.publicationsCount > 0
      ? cleanDoc.publicationsCount
      : null,
    typeof cleanDoc.rating === 'number' && cleanDoc.rating > 0 ? cleanDoc.rating : null,
    typeof cleanDoc.reviewCount === 'number' && cleanDoc.reviewCount > 0 ? cleanDoc.reviewCount : 0,
    buildDoctorSearchText(cleanDoc),
    sortOrder,
    updatedAt,
    JSON.stringify(cleanDoc)
  );
}

function replaceSettings(db: SqliteDatabase, settings: SiteConfig) {
  db.prepare(`
    INSERT INTO site_settings (id, settings_json, updated_at)
    VALUES ('main', ?, ?)
    ON CONFLICT(id) DO UPDATE SET settings_json = excluded.settings_json, updated_at = excluded.updated_at
  `).run(JSON.stringify(settings), new Date().toISOString());
}

function replaceSections(db: SqliteDatabase, sections: SiteSectionsData) {
  db.prepare(`
    INSERT INTO site_sections (id, sections_json, updated_at)
    VALUES ('main', ?, ?)
    ON CONFLICT(id) DO UPDATE SET sections_json = excluded.sections_json, updated_at = excluded.updated_at
  `).run(JSON.stringify(sections), new Date().toISOString());
}

function replaceHospitals(db: SqliteDatabase, hospitals: HospitalPartner[]) {
  db.exec('DELETE FROM hospitals');
  const stmt = db.prepare(`
    INSERT INTO hospitals (id, slug, slug_ar, slug_en, slug_fr, slug_ru, city_category, featured, sort_order, updated_at, data_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  hospitals.forEach((h, i) => {
    const slugs = ensureLocalizedSlugs(h.slug || h.id, h.slugs);
    const updatedAt = h.updatedAt || DEFAULT_ENTITY_UPDATED_AT;
    stmt.run(
      h.id,
      normalizeSlugKey(h.slug || h.id),
      slugs.ar,
      slugs.en,
      slugs.fr,
      slugs.ru,
      h.cityCategory || '',
      h.featured ? 1 : 0,
      i,
      updatedAt,
      JSON.stringify({ ...h, updatedAt })
    );
  });
}

function replaceTreatments(db: SqliteDatabase, treatments: Treatment[]) {
  db.exec('DELETE FROM treatments');
  const stmt = db.prepare(`
    INSERT INTO treatments (id, slug, slug_ar, slug_en, slug_fr, slug_ru, featured, sort_order, updated_at, data_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  treatments.forEach((t, i) => {
    const slugs = ensureLocalizedSlugs(t.slug, t.slugs);
    const updatedAt = t.updatedAt || DEFAULT_ENTITY_UPDATED_AT;
    stmt.run(
      t.id,
      normalizeSlugKey(t.slug),
      slugs.ar,
      slugs.en,
      slugs.fr,
      slugs.ru,
      t.featured ? 1 : 0,
      i,
      updatedAt,
      JSON.stringify({ ...t, updatedAt })
    );
  });
}

function replaceStories(db: SqliteDatabase, stories: PatientStory[]) {
  db.exec('DELETE FROM patient_stories');
  const stmt = db.prepare(`
    INSERT INTO patient_stories (
      id, slug, slug_ar, slug_en, slug_fr, slug_ru,
      source_hospital_id, source_link, treatment_slug, doctor_ids_json,
      sort_order, updated_at, data_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  stories.forEach((s, i) => {
    const slugs = ensureLocalizedSlugs(s.slug, s.slugs);
    const updatedAt = s.updatedAt || DEFAULT_ENTITY_UPDATED_AT;
    const doctorIds = Array.isArray(s.doctorIds) ? s.doctorIds : [];
    stmt.run(
      s.id,
      normalizeSlugKey(s.slug),
      slugs.ar,
      slugs.en,
      slugs.fr,
      slugs.ru,
      s.sourceHospitalId || '',
      s.sourceLink || '',
      s.treatmentSlug || '',
      JSON.stringify(doctorIds),
      i,
      updatedAt,
      JSON.stringify({ ...s, doctorIds, updatedAt })
    );
  });
}

function replaceArticles(db: SqliteDatabase, articles: Article[]) {
  db.exec('DELETE FROM articles');
  const stmt = db.prepare(`
    INSERT INTO articles (
      id, slug, slug_ar, slug_en, slug_fr, slug_ru,
      category_slug, featured, published_date, sort_order, updated_at, data_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  articles.forEach((a, i) => {
    const slugs = ensureLocalizedSlugs(a.slug, a.slugs);
    const updatedAt =
      a.updatedAt ||
      (a.updatedDate ? `${a.updatedDate}T10:00:00.000Z` : `${a.publishedDate}T10:00:00.000Z`);
    stmt.run(
      a.id,
      normalizeSlugKey(a.slug),
      slugs.ar,
      slugs.en,
      slugs.fr,
      slugs.ru,
      a.categorySlug || '',
      (a as Article & { featured?: boolean }).featured ? 1 : 0,
      a.publishedDate || '',
      i,
      updatedAt,
      JSON.stringify({ ...a, updatedAt })
    );
  });
}

function replacePages(db: SqliteDatabase, pages: CmsPage[]) {
  db.exec('DELETE FROM pages');
  const stmt = db.prepare(`
    INSERT INTO pages (id, slug, slug_ar, slug_en, slug_fr, slug_ru, status, sort_order, updated_at, data_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  pages.forEach((p, i) => {
    const slugs = ensureLocalizedSlugs(p.slug, p.slugs);
    const updatedAt = p.updatedAt || DEFAULT_ENTITY_UPDATED_AT;
    stmt.run(
      p.id,
      normalizeSlugKey(p.slug),
      slugs.ar,
      slugs.en,
      slugs.fr,
      slugs.ru,
      p.status || 'published',
      i,
      updatedAt,
      JSON.stringify({ ...p, updatedAt })
    );
  });
}

function normalizeRedirectPathLocal(p: string): string {
  const trimmed = (p || '').trim();
  if (!trimmed) return '/';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.length > 1 ? withLeading.replace(/\/+$/, '') : withLeading;
}

function replaceRedirects(db: SqliteDatabase, redirects: RedirectRule[]) {
  db.exec('DELETE FROM redirects');
  const stmt = db.prepare(`
    INSERT INTO redirects (id, from_path, from_path_lower, to_path, type, is_active, hits, sort_order, created_at, data_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  redirects.forEach((r, i) => {
    const norm = normalizeRedirectPathLocal(r.fromPath);
    stmt.run(
      r.id,
      r.fromPath,
      norm.toLowerCase(),
      r.toPath,
      r.statusCode || 301,
      r.isActive ? 1 : 0,
      r.hits || 0,
      i,
      r.createdAt || DEFAULT_ENTITY_UPDATED_AT,
      JSON.stringify(r)
    );
  });
}

function replaceMedia(db: SqliteDatabase, media: MediaItem[]) {
  db.exec('DELETE FROM media_items');
  const stmt = db.prepare(`
    INSERT INTO media_items (id, url, filename, mime_type, size, folder, sort_order, created_at, data_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  media.forEach((m, i) => {
    stmt.run(
      m.id,
      m.url,
      m.filename,
      m.mimeType,
      m.size || 0,
      m.folder || 'uploads',
      i,
      m.createdAt || DEFAULT_ENTITY_UPDATED_AT,
      JSON.stringify(m)
    );
  });
}

function replaceSocialVideos(db: SqliteDatabase, videos: SocialVideo[]) {
  db.exec('DELETE FROM social_videos');
  const stmt = db.prepare(`
    INSERT INTO social_videos (id, featured, is_active, sort_order, data_json)
    VALUES (?, ?, ?, ?, ?)
  `);
  videos.forEach((v, i) => {
    stmt.run(v.id, v.featured ? 1 : 0, v.isActive !== false ? 1 : 0, i, JSON.stringify(v));
  });
}

function replaceInquiries(db: SqliteDatabase, inquiries: ConsultationInquiry[]) {
  db.exec('DELETE FROM consultation_inquiries');
  const stmt = db.prepare(`
    INSERT INTO consultation_inquiries (id, status, sort_order, created_at, data_json)
    VALUES (?, ?, ?, ?, ?)
  `);
  inquiries.forEach((inq, i) => {
    stmt.run(inq.id, inq.status || 'new', i, inq.createdAt || new Date().toISOString(), JSON.stringify(inq));
  });
}

function replaceUsers(db: SqliteDatabase, users: AdminUserRecord[]) {
  db.exec('DELETE FROM admin_users');
  const stmt = db.prepare(`
    INSERT INTO admin_users (id, username, email, role, is_active, token_version, sort_order, data_json)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  users.forEach((u, i) => {
    stmt.run(
      u.id,
      u.username.trim().toLowerCase(),
      u.email.trim().toLowerCase(),
      u.role,
      u.isActive ? 1 : 0,
      u.tokenVersion || 1,
      i,
      JSON.stringify(u)
    );
  });
}

function replaceActivityLogs(db: SqliteDatabase, logs: ActivityLogEntry[]) {
  db.exec('DELETE FROM activity_logs');
  const stmt = db.prepare(`
    INSERT INTO activity_logs (id, sort_order, created_at, data_json)
    VALUES (?, ?, ?, ?)
  `);
  logs.slice(0, 500).forEach((entry, i) => {
    stmt.run(entry.id, i, entry.createdAt || new Date().toISOString(), JSON.stringify(entry));
  });
}

function replaceDoctors(db: SqliteDatabase, doctors: Doctor[]) {
  db.exec('DELETE FROM doctors');
  doctors.forEach((d, i) => upsertDoctorRow(db, d, i));
}

function importStateIntoDb(db: SqliteDatabase, state: CmsStoreState) {
  db.exec('BEGIN IMMEDIATE');
  try {
    replaceSettings(db, state.settings);
    replaceSections(db, state.sections);
    replaceDoctors(db, state.doctors);
    replaceHospitals(db, state.hospitals);
    replaceTreatments(db, state.treatments);
    replaceStories(db, state.stories);
    replaceArticles(db, state.articles);
    replacePages(db, state.pages);
    replaceRedirects(db, state.redirects);
    replaceMedia(db, state.media);
    replaceSocialVideos(db, state.socialVideos);
    replaceInquiries(db, state.inquiries);
    replaceUsers(db, state.users);
    replaceActivityLogs(db, state.activityLogs);
    db.prepare(`
      INSERT INTO meta (key, value) VALUES ('store_version', ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `).run(String(state.version || 3));
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

function applyOneTimeSeedTemplateCleanup(db: SqliteDatabase) {
  const alreadyCleaned = db.prepare("SELECT value FROM meta WHERE key = 'seed_cleanup_v1'").get();
  if (alreadyCleaned?.value === '1') return;

  db.exec('BEGIN IMMEDIATE');
  try {
    // 1. Clean canonical seed doc-4 bio ("5000 عملية", "98%") if still unchanged from old template
    const doc4Row = db.prepare('SELECT sort_order, data_json FROM doctors WHERE id = ?').get('doc-4');
    if (doc4Row && typeof doc4Row.data_json === 'string') {
      const doc4 = JSON.parse(doc4Row.data_json) as Doctor;
      const seedDoc4 = doctorsData.find((d) => d.id === 'doc-4');
      const bioBlob = JSON.stringify(doc4.biography || {});
      if (seedDoc4 && (/5[,. ]?000/.test(bioBlob) || bioBlob.includes('98%'))) {
        doc4.biography = seedDoc4.biography;
      }
      upsertDoctorRow(db, doc4, Number(doc4Row.sort_order) || 3);
    }

    // 2. Remove previously auto-injected mock stats (2500 / 45) on legacy seeded doc-3..doc-12
    const legacySeedIds = [
      'doc-3',
      'doc-4',
      'doc-5',
      'doc-6',
      'doc-7',
      'doc-8',
      'doc-9',
      'doc-10',
      'doc-11',
      'doc-12',
    ];
    for (const docId of legacySeedIds) {
      const row = db.prepare('SELECT sort_order, data_json FROM doctors WHERE id = ?').get(docId);
      if (!row || typeof row.data_json !== 'string') continue;
      const doc = JSON.parse(row.data_json) as Doctor;
      let changed = false;
      if (doc.surgeriesCount === 2500) {
        delete doc.surgeriesCount;
        changed = true;
      }
      if (doc.publicationsCount === 45) {
        delete doc.publicationsCount;
        changed = true;
      }
      if (changed) {
        upsertDoctorRow(db, doc, Number(row.sort_order) || 0);
      }
    }

    // 3. Clean old template copy in canonical seed treatments (treat-1, treat-2, treat-4, treat-8)
    const treatmentRows = db.prepare('SELECT id, sort_order, data_json FROM treatments').all();
    const updatedTreatments: Treatment[] = treatmentRows.map((r) => {
      const current = JSON.parse(String(r.data_json)) as Treatment;
      const seed = treatmentsData.find((t) => t.id === current.id);
      if (!seed) return current;
      const serialized = JSON.stringify(current);
      if (
        serialized.includes('98%') ||
        serialized.includes('98.5%') ||
        serialized.includes('98,5%') ||
        serialized.includes('65%') ||
        serialized.includes('VIP') ||
        serialized.includes('fellowships') ||
        serialized.includes('زمالات')
      ) {
        return {
          ...current,
          shortDescription: seed.shortDescription,
          procedures: seed.procedures,
          whyTurkey: seed.whyTurkey,
        };
      }
      return current;
    });
    replaceTreatments(db, updatedTreatments);

    // 4. Clean liv-hospital 7-star / VIP seed text if still untouched
    const hospRows = db.prepare('SELECT data_json FROM hospitals ORDER BY sort_order ASC').all();
    const updatedHospitals: HospitalPartner[] = hospRows.map((r) => {
      const h = JSON.parse(String(r.data_json)) as HospitalPartner;
      const seed = hospitalsData.find((s) => s.id === h.id);
      if (h.id === 'liv-hospital' && seed) {
        const blob = JSON.stringify(h);
        if (blob.includes('7-star') || blob.includes('7 étoiles') || blob.includes('VIP Care')) {
          return {
            ...h,
            type: seed.type,
            description: seed.description,
          };
        }
      }
      return h;
    });
    replaceHospitals(db, updatedHospitals);

    // 5. Clean story-1 VIP copy if still matching old seed
    const storyRows = db.prepare('SELECT data_json FROM patient_stories ORDER BY sort_order ASC').all();
    const updatedStories: PatientStory[] = storyRows.map((r) => {
      const st = JSON.parse(String(r.data_json)) as PatientStory;
      const seed = patientStoriesData.find((s) => s.id === st.id);
      if (st.id === 'story-1' && seed) {
        const blob = JSON.stringify(st);
        if (blob.includes('VIP')) {
          return {
            ...st,
            fullExperience: seed.fullExperience,
            timeline: seed.timeline,
          };
        }
      }
      return st;
    });
    replaceStories(db, updatedStories);

    // 6. Clean default socialVideos VIP text if still untouched from seed
    const svRows = db.prepare('SELECT data_json FROM social_videos ORDER BY sort_order ASC').all();
    const updatedVideos: SocialVideo[] = svRows.map((r) => {
      const sv = JSON.parse(String(r.data_json)) as SocialVideo;
      const seed = initialSocialVideos.find((s) => s.id === sv.id);
      if (seed && JSON.stringify(sv).includes('VIP')) {
        return {
          ...sv,
          title: seed.title,
          subtitle: seed.subtitle,
          category: seed.category,
        };
      }
      return sv;
    });
    replaceSocialVideos(db, updatedVideos);

    // 7. Clean default WhyChoose VIP/5-star copy ONLY if it still contains "5 نجوم" or "5-star"
    const secRow = db.prepare("SELECT sections_json FROM site_sections WHERE id = 'main'").get();
    if (secRow && typeof secRow.sections_json === 'string') {
      const sec = JSON.parse(secRow.sections_json) as SiteSectionsData;
      const secBlob = JSON.stringify(sec);
      let secChanged = false;
      if (sec.stats?.satisfactionRate === '98.4%') {
        sec.stats.satisfactionRate = defaultSections.stats.satisfactionRate;
        sec.stats.satisfactionLabel = defaultSections.stats.satisfactionLabel;
        secChanged = true;
      }
      if (secBlob.includes('5 نجوم') || secBlob.includes('5-star') || secBlob.includes('5 étoiles')) {
        if (sec.whyChoose && Array.isArray(sec.whyChoose.cards)) {
          sec.whyChoose.cards = sec.whyChoose.cards.map((card, idx) => {
            const cardBlob = JSON.stringify(card);
            if (cardBlob.includes('5 نجوم') || cardBlob.includes('5-star') || cardBlob.includes('5 étoiles')) {
              return defaultSections.whyChoose?.cards?.[idx] || card;
            }
            return card;
          });
          secChanged = true;
        }
      }
      if (secChanged) {
        replaceSections(db, mergeSectionsWithDefaults(sec));
      }
    }

    db.prepare(`
      INSERT INTO meta (key, value) VALUES ('seed_cleanup_v1', '1')
      ON CONFLICT(key) DO UPDATE SET value = '1'
    `).run();
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    console.error('[db] One-time seed cleanup error:', err);
  }
}

export function getDb(): SqliteDatabase {
  const paths = ensureDataDirectories();
  if (globalThis.__avicinnaSqliteDb && globalThis.__avicinnaSqlitePath === paths.dbPath) {
    return globalThis.__avicinnaSqliteDb;
  }

  if (globalThis.__avicinnaSqliteDb && globalThis.__avicinnaSqlitePath !== paths.dbPath) {
    try {
      globalThis.__avicinnaSqliteDb.close();
    } catch {
      // ignore close error on path switch
    }
    globalThis.__avicinnaSqliteInitialized = false;
  }

  const db = openSqliteDatabase(paths.dbPath);
  createSchema(db);

  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM doctors').get();
  const hasSettings = db.prepare("SELECT COUNT(*) AS cnt FROM site_settings WHERE id = 'main'").get();
  const isEmpty = Number(countRow?.cnt || 0) === 0 && Number(hasSettings?.cnt || 0) === 0;

  if (isEmpty) {
    let initialState: CmsStoreState;
    if (fs.existsSync(/*turbopackIgnore: true*/ paths.storePath)) {
      if (!fs.existsSync(/*turbopackIgnore: true*/ paths.backupPath)) {
        try {
          fs.copyFileSync(/*turbopackIgnore: true*/ paths.storePath, /*turbopackIgnore: true*/ paths.backupPath);
        } catch (bakErr) {
          console.warn('[db] Could not write pre-sqlite store.json backup:', bakErr);
        }
      }
      try {
        const rawText = fs.readFileSync(/*turbopackIgnore: true*/ paths.storePath, 'utf8');
        const parsed = JSON.parse(rawText) as Partial<CmsStoreState>;
        initialState = normalizeLoadedStore(parsed);
      } catch (parseErr) {
        console.warn('[db] store.json invalid JSON, falling back to initial state:', parseErr);
        initialState = createInitialCmsState();
      }
    } else {
      initialState = createInitialCmsState();
    }
    importStateIntoDb(db, initialState);
    db.prepare(`
      INSERT INTO meta (key, value) VALUES ('migrated_from_store_json_at', ?)
      ON CONFLICT(key) DO UPDATE SET value = excluded.value
    `).run(new Date().toISOString());
  }

  applyOneTimeSeedTemplateCleanup(db);

  globalThis.__avicinnaSqliteDb = db;
  globalThis.__avicinnaSqlitePath = paths.dbPath;
  globalThis.__avicinnaSqliteInitialized = true;
  return db;
}

export function getPublicSettings(): SiteConfig {
  const db = getDb();
  const row = db.prepare("SELECT settings_json FROM site_settings WHERE id = 'main'").get();
  if (!row || typeof row.settings_json !== 'string') return initialSiteConfig;
  const parsed = JSON.parse(row.settings_json) as SiteConfig;
  return {
    ...initialSiteConfig,
    ...parsed,
    contact: { ...initialSiteConfig.contact, ...(parsed.contact || {}) },
    sectionsVisibility: {
      ...initialSiteConfig.sectionsVisibility,
      ...(parsed.sectionsVisibility || {}),
    },
    tracking: { ...initialSiteConfig.tracking!, ...(parsed.tracking || {}) },
    notifications: { ...initialSiteConfig.notifications!, ...(parsed.notifications || {}) },
  };
}

export function getPublicSectionsFromDb(): SiteSectionsData {
  const db = getDb();
  const row = db.prepare("SELECT sections_json FROM site_sections WHERE id = 'main'").get();
  if (!row || typeof row.sections_json !== 'string') return defaultSections;
  return mergeSectionsWithDefaults(JSON.parse(row.sections_json) as Partial<SiteSectionsData>);
}

function parseJsonRows<T>(rows: Array<Record<string, unknown>>): T[] {
  return rows
    .map((r) => {
      try {
        return JSON.parse(String(r.data_json)) as T;
      } catch {
        return null;
      }
    })
    .filter((v): v is T => v !== null);
}

export function getAllHospitals(): HospitalPartner[] {
  const db = getDb();
  return parseJsonRows<HospitalPartner>(db.prepare('SELECT data_json FROM hospitals ORDER BY sort_order ASC, id ASC').all());
}

export function getAllTreatments(): Treatment[] {
  const db = getDb();
  return parseJsonRows<Treatment>(db.prepare('SELECT data_json FROM treatments ORDER BY sort_order ASC, id ASC').all());
}

export function getAllStories(): PatientStory[] {
  const db = getDb();
  return parseJsonRows<PatientStory>(
    db.prepare('SELECT data_json FROM patient_stories ORDER BY sort_order ASC, id ASC').all()
  );
}

export function getAllArticles(): Article[] {
  const db = getDb();
  return parseJsonRows<Article>(db.prepare('SELECT data_json FROM articles ORDER BY sort_order ASC, id ASC').all());
}

export function getAllPages(): CmsPage[] {
  const db = getDb();
  return parseJsonRows<CmsPage>(db.prepare('SELECT data_json FROM pages ORDER BY sort_order ASC, id ASC').all());
}

export function getAllRedirects(): RedirectRule[] {
  const db = getDb();
  return parseJsonRows<RedirectRule>(db.prepare('SELECT data_json FROM redirects ORDER BY sort_order ASC, id ASC').all());
}

export function getAllMedia(): MediaItem[] {
  const db = getDb();
  return parseJsonRows<MediaItem>(db.prepare('SELECT data_json FROM media_items ORDER BY sort_order ASC, created_at DESC').all());
}

export function getAllSocialVideos(): SocialVideo[] {
  const db = getDb();
  return parseJsonRows<SocialVideo>(db.prepare('SELECT data_json FROM social_videos ORDER BY sort_order ASC, id ASC').all());
}

export function getAllInquiries(): ConsultationInquiry[] {
  const db = getDb();
  return parseJsonRows<ConsultationInquiry>(
    db.prepare('SELECT data_json FROM consultation_inquiries ORDER BY sort_order ASC, created_at DESC').all()
  );
}

export function getAllUsers(): AdminUserRecord[] {
  const db = getDb();
  return parseJsonRows<AdminUserRecord>(db.prepare('SELECT data_json FROM admin_users ORDER BY sort_order ASC, id ASC').all());
}

export function getAllActivityLogs(): ActivityLogEntry[] {
  const db = getDb();
  return parseJsonRows<ActivityLogEntry>(
    db.prepare('SELECT data_json FROM activity_logs ORDER BY sort_order ASC, created_at DESC LIMIT 500').all()
  );
}

export function getAllDoctors(opts?: { includeHidden?: boolean }): Doctor[] {
  const db = getDb();
  const sql = opts?.includeHidden
    ? 'SELECT data_json FROM doctors ORDER BY sort_order ASC, id ASC'
    : 'SELECT data_json FROM doctors WHERE is_hidden = 0 ORDER BY sort_order ASC, id ASC';
  return parseJsonRows<Doctor>(db.prepare(sql).all());
}

export function readLiteCmsState(): LiteCmsStoreState {
  const db = getDb();
  const countRow = db.prepare('SELECT COUNT(*) AS cnt FROM doctors').get();
  return {
    version: 3,
    sections: getPublicSectionsFromDb(),
    settings: getPublicSettings(),
    doctors: [],
    doctorCount: Number(countRow?.cnt || 0),
    hospitals: getAllHospitals(),
    treatments: getAllTreatments(),
    stories: getAllStories(),
    articles: getAllArticles(),
    pages: getAllPages(),
    redirects: getAllRedirects(),
    media: getAllMedia(),
    socialVideos: getAllSocialVideos(),
    inquiries: getAllInquiries(),
    users: getAllUsers(),
    activityLogs: getAllActivityLogs(),
  };
}

export function readAllCmsState(): CmsStoreState {
  return {
    ...readLiteCmsState(),
    doctors: getAllDoctors({ includeHidden: true }),
  };
}

export function writeAllCmsState(nextState: CmsStoreState): CmsStoreState {
  const db = getDb();
  const normalized = normalizeLoadedStore(nextState);
  importStateIntoDb(db, normalized);
  return normalized;
}

export function writePartialCmsState(partial: Partial<CmsStoreState>): void {
  const db = getDb();
  db.exec('BEGIN IMMEDIATE');
  try {
    if (partial.settings) replaceSettings(db, partial.settings);
    if (partial.sections) replaceSections(db, mergeSectionsWithDefaults(partial.sections));
    if (Array.isArray(partial.doctors)) replaceDoctors(db, withSeedTimestamps(partial.doctors));
    if (Array.isArray(partial.hospitals)) replaceHospitals(db, withSeedTimestamps(partial.hospitals));
    if (Array.isArray(partial.treatments)) replaceTreatments(db, withSeedTimestamps(partial.treatments));
    if (Array.isArray(partial.stories)) replaceStories(db, withSeedTimestamps(partial.stories));
    if (Array.isArray(partial.articles)) replaceArticles(db, partial.articles);
    if (Array.isArray(partial.pages)) replacePages(db, partial.pages);
    if (Array.isArray(partial.redirects)) replaceRedirects(db, partial.redirects);
    if (Array.isArray(partial.media)) replaceMedia(db, partial.media);
    if (Array.isArray(partial.socialVideos)) replaceSocialVideos(db, partial.socialVideos);
    if (Array.isArray(partial.inquiries)) {
      replaceInquiries(
        db,
        partial.inquiries.filter((inq) => !DEMO_INQUIRY_IDS.has(inq.id))
      );
    }
    if (Array.isArray(partial.users)) replaceUsers(db, partial.users);
    if (Array.isArray(partial.activityLogs)) replaceActivityLogs(db, partial.activityLogs);
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function queryDoctors(options: DoctorQueryOptions = {}): DoctorQueryResult {
  const db = getDb();
  const page = Math.max(1, Math.floor(options.page || 1));
  const limit = Math.min(200, Math.max(1, Math.floor(options.limit || 24)));
  const searchNorm = normalizeSearchText(options.search || '');
  const tokens = searchNorm ? searchNorm.split(' ').filter(Boolean) : [];
  const specialty = normalizeSlugKey(options.specialty);
  const hospital = (options.hospital || '').trim();

  // Hidden doctors stay hidden from browse listings, yet remain searchable when a search query is active
  // OR when explicitly included (e.g., admin console).
  const includeHidden =
    options.includeHidden === true || (options.includeHidden !== false && tokens.length > 0);

  const conditions: string[] = [];
  const params: SqliteBindValue[] = [];

  if (options.onlyHidden) {
    conditions.push('is_hidden = 1');
  } else if (!includeHidden) {
    conditions.push('is_hidden = 0');
  }

  if (options.missingPhotoOnly) {
    conditions.push("(TRIM(image) = '' OR image LIKE '%images.unsplash.com%')");
  }

  if (specialty && specialty !== 'all') {
    conditions.push('specialty_slug = ?');
    params.push(specialty);
  }

  if (hospital && hospital !== 'all') {
    conditions.push('(hospital_id = ? OR LOWER(hospital_id) = ?)');
    params.push(hospital, hospital.toLowerCase());
  }

  for (const tok of tokens) {
    conditions.push("search_text LIKE ? ESCAPE '\\'");
    params.push(`%${escapeSqlLike(tok)}%`);
  }

  const whereSql = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRow = db.prepare(`SELECT COUNT(*) AS cnt FROM doctors ${whereSql}`).get(...params);
  const total = Number(countRow?.cnt || 0);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage = Math.min(page, totalPages);
  const offset = (safePage - 1) * limit;

  let orderSql = 'ORDER BY sort_order ASC, id ASC';
  if (options.sortBy === 'experience') {
    orderSql = 'ORDER BY COALESCE(experience_years, 0) DESC, sort_order ASC';
  } else if (options.sortBy === 'name') {
    orderSql = 'ORDER BY name_en ASC, id ASC';
  }

  const rows = db
    .prepare(`SELECT data_json FROM doctors ${whereSql} ${orderSql} LIMIT ? OFFSET ?`)
    .all(...params, limit, offset);

  return {
    items: parseJsonRows<Doctor>(rows),
    total,
    page: safePage,
    limit,
    totalPages,
  };
}

export function getDoctorFacets(options?: {
  includeHidden?: boolean;
  hospital?: string;
  specialty?: string;
}): DoctorFacetsResult {
  const db = getDb();
  const visWhere = options?.includeHidden ? '' : 'WHERE is_hidden = 0';

  const countsRow = db
    .prepare(
      `SELECT
        COUNT(*) AS totalAll,
        SUM(CASE WHEN is_hidden = 0 THEN 1 ELSE 0 END) AS totalVisible,
        SUM(CASE WHEN is_hidden = 1 THEN 1 ELSE 0 END) AS totalHidden,
        SUM(CASE WHEN TRIM(image) = '' OR image LIKE '%images.unsplash.com%' THEN 1 ELSE 0 END) AS missingPhotoCount
       FROM doctors`
    )
    .get();

  const specRows = db
    .prepare(
      `SELECT
        specialty_slug AS slug,
        MAX(specialty_ar) AS ar,
        MAX(specialty_en) AS en,
        MAX(specialty_fr) AS fr,
        MAX(specialty_ru) AS ru,
        COUNT(*) AS cnt
       FROM doctors
       ${visWhere}
       GROUP BY specialty_slug
       ORDER BY cnt DESC, specialty_en ASC`
    )
    .all();

  const hospRows = db
    .prepare(
      `SELECT
        hospital_id AS id,
        MAX(hospital_ar) AS ar,
        MAX(hospital_en) AS en,
        MAX(hospital_fr) AS fr,
        MAX(hospital_ru) AS ru,
        COUNT(*) AS cnt
       FROM doctors
       ${visWhere}
       GROUP BY hospital_id
       ORDER BY cnt DESC, hospital_en ASC`
    )
    .all();

  const hospitalsList = getAllHospitals();
  const hospMap = new Map(hospitalsList.map((h) => [h.id, h]));

  const specialties: DoctorSpecialtyFacet[] = specRows
    .filter((r) => String(r.slug || '').trim().length > 0)
    .map((r) => ({
      slug: String(r.slug),
      name: {
        ar: String(r.ar || r.slug),
        en: String(r.en || r.slug),
        fr: String(r.fr || r.slug),
        ru: String(r.ru || r.en || r.slug),
      },
      count: Number(r.cnt || 0),
    }));

  const hospitals: DoctorHospitalFacet[] = hospRows
    .filter((r) => String(r.id || '').trim().length > 0)
    .map((r) => {
      const id = String(r.id);
      const hospObj = hospMap.get(id);
      return {
        id,
        name: hospObj
          ? hospObj.name
          : {
              ar: String(r.ar || id),
              en: String(r.en || id),
              fr: String(r.fr || id),
              ru: String(r.ru || r.en || id),
            },
        count: Number(r.cnt || 0),
      };
    });

  return {
    specialties,
    hospitals,
    totalVisible: Number(countsRow?.totalVisible || 0),
    totalHidden: Number(countsRow?.totalHidden || 0),
    totalAll: Number(countsRow?.totalAll || 0),
    missingPhotoCount: Number(countsRow?.missingPhotoCount || 0),
  };
}

export function getDoctorBySlugOrId(slugOrId: string): Doctor | null {
  const db = getDb();
  const clean = (slugOrId || '').trim();
  if (!clean) return null;
  const lower = clean.toLowerCase();
  const row = db
    .prepare(
      `SELECT data_json FROM doctors
       WHERE id = ? OR LOWER(slug) = ? OR LOWER(slug_ar) = ? OR LOWER(slug_en) = ? OR LOWER(slug_fr) = ? OR LOWER(slug_ru) = ?
       LIMIT 1`
    )
    .get(clean, lower, lower, lower, lower, lower);
  if (!row || typeof row.data_json !== 'string') return null;
  return JSON.parse(row.data_json) as Doctor;
}

export function getDoctorsByIds(ids: string[]): Doctor[] {
  const cleanIds = Array.from(new Set(ids.map((i) => i.trim()).filter(Boolean)));
  if (cleanIds.length === 0) return [];
  const db = getDb();
  const placeholders = cleanIds.map(() => '?').join(', ');
  const rows = db
    .prepare(`SELECT id, data_json FROM doctors WHERE id IN (${placeholders})`)
    .all(...cleanIds);
  const byId = new Map<string, Doctor>();
  for (const r of rows) {
    try {
      byId.set(String(r.id), JSON.parse(String(r.data_json)) as Doctor);
    } catch {
      // skip malformed row
    }
  }
  return cleanIds.map((id) => byId.get(id)).filter((d): d is Doctor => Boolean(d));
}

export function upsertSingleDoctor(doctor: Doctor): Doctor {
  const db = getDb();
  const existing = db.prepare('SELECT sort_order FROM doctors WHERE id = ?').get(doctor.id);
  let sortOrder: number;
  if (existing && typeof existing.sort_order === 'number') {
    sortOrder = existing.sort_order;
  } else {
    const minRow = db.prepare('SELECT MIN(sort_order) AS min_order FROM doctors').get();
    sortOrder = typeof minRow?.min_order === 'number' ? minRow.min_order - 1 : 0;
  }
  const updated: Doctor = {
    ...doctor,
    updatedAt: new Date().toISOString(),
  };
  upsertDoctorRow(db, updated, sortOrder);
  return updated;
}

export function deleteSingleDoctor(id: string): boolean {
  const db = getDb();
  const res = db.prepare('DELETE FROM doctors WHERE id = ?').run(id);
  return res.changes > 0;
}

export function bulkSetDoctorsHidden(
  mode: { ids: string[] } | { missingPhotoOnly: true },
  isHidden: boolean
): number {
  const db = getDb();
  const now = new Date().toISOString();
  let rows: Array<Record<string, unknown>>;

  if ('missingPhotoOnly' in mode) {
    rows = db
      .prepare(
        "SELECT id, sort_order, data_json FROM doctors WHERE TRIM(image) = '' OR image LIKE '%images.unsplash.com%'"
      )
      .all();
  } else {
    if (mode.ids.length === 0) return 0;
    const placeholders = mode.ids.map(() => '?').join(', ');
    rows = db
      .prepare(`SELECT id, sort_order, data_json FROM doctors WHERE id IN (${placeholders})`)
      .all(...mode.ids);
  }

  if (rows.length === 0) return 0;
  db.exec('BEGIN IMMEDIATE');
  try {
    for (const r of rows) {
      const doc = JSON.parse(String(r.data_json)) as Doctor;
      upsertDoctorRow(
        db,
        {
          ...doc,
          isHidden,
          updatedAt: now,
        },
        Number(r.sort_order) || 0
      );
    }
    db.exec('COMMIT');
    return rows.length;
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

export function getHospitalDoctorsGrouped(
  hospitalId: string,
  options?: { includeHidden?: boolean }
): HospitalSpecialtyGroup[] {
  const db = getDb();
  const visClause = options?.includeHidden ? '' : 'AND is_hidden = 0';
  const rows = db
    .prepare(
      `SELECT specialty_slug, specialty_ar, specialty_en, specialty_fr, data_json
       FROM doctors
       WHERE hospital_id = ? ${visClause}
       ORDER BY sort_order ASC, id ASC`
    )
    .all(hospitalId);

  const groupsMap = new Map<string, HospitalSpecialtyGroup>();
  for (const r of rows) {
    const doc = JSON.parse(String(r.data_json)) as Doctor;
    const slug = normalizeSlugKey(doc.specialtySlug) || 'general';
    let group = groupsMap.get(slug);
    if (!group) {
      group = {
        specialtySlug: slug,
        specialtyName: doc.specialtyName || { ar: slug, en: slug, fr: slug },
        doctors: [],
      };
      groupsMap.set(slug, group);
    }
    group.doctors.push(doc);
  }
  return Array.from(groupsMap.values()).sort((a, b) => b.doctors.length - a.doctors.length);
}

export function getHospitalSpecialtyDoctors(
  hospitalId: string,
  specialtySlug: string
): { doctors: Doctor[]; specialtyName: LocalizedString | null } {
  const db = getDb();
  const cleanSpec = normalizeSlugKey(specialtySlug);
  const rows = db
    .prepare(
      `SELECT data_json FROM doctors
       WHERE hospital_id = ? AND specialty_slug = ? AND is_hidden = 0
       ORDER BY sort_order ASC, id ASC`
    )
    .all(hospitalId, cleanSpec);

  const doctors = parseJsonRows<Doctor>(rows);
  if (doctors.length > 0) {
    return { doctors, specialtyName: doctors[0].specialtyName };
  }

  // Also check if specialty exists in treatments or any doctor in DB for title fallback
  const anyDoc = db
    .prepare('SELECT data_json FROM doctors WHERE specialty_slug = ? LIMIT 1')
    .get(cleanSpec);
  if (anyDoc && typeof anyDoc.data_json === 'string') {
    const parsed = JSON.parse(anyDoc.data_json) as Doctor;
    return { doctors: [], specialtyName: parsed.specialtyName };
  }

  const trRow = db
    .prepare(
      'SELECT data_json FROM treatments WHERE LOWER(slug) = ? OR LOWER(slug_en) = ? OR LOWER(slug_fr) = ? OR LOWER(slug_ar) = ? OR LOWER(slug_ru) = ? LIMIT 1'
    )
    .get(cleanSpec, cleanSpec, cleanSpec, cleanSpec, cleanSpec);
  if (trRow && typeof trRow.data_json === 'string') {
    const tr = JSON.parse(trRow.data_json) as Treatment;
    return { doctors: [], specialtyName: tr.title };
  }

  return { doctors: [], specialtyName: null };
}

export function getAllHospitalSpecialtyPairs(): HospitalSpecialtySitemapPair[] {
  const db = getDb();
  const hospitals = getAllHospitals();
  const hospMap = new Map(hospitals.map((h) => [h.id, h]));

  const rows = db
    .prepare(
      `SELECT
        hospital_id,
        specialty_slug,
        COUNT(*) AS cnt,
        MAX(updated_at) AS max_updated
       FROM doctors
       WHERE is_hidden = 0 AND TRIM(hospital_id) != '' AND TRIM(specialty_slug) != ''
       GROUP BY hospital_id, specialty_slug`
    )
    .all();

  const pairs: HospitalSpecialtySitemapPair[] = [];
  for (const r of rows) {
    const hospitalId = String(r.hospital_id);
    const hospital = hospMap.get(hospitalId);
    if (!hospital) continue;
    pairs.push({
      hospitalId,
      hospitalSlug: hospital.slug || hospital.id,
      hospitalSlugs: hospital.slugs,
      specialtySlug: String(r.specialty_slug),
      doctorCount: Number(r.cnt || 0),
      updatedAt: String(r.max_updated || hospital.updatedAt || DEFAULT_ENTITY_UPDATED_AT),
    });
  }
  return pairs;
}

export function getColleagueDoctors(doctor: Doctor, limit = 6): Doctor[] {
  const db = getDb();
  const cleanSpec = normalizeSlugKey(doctor.specialtySlug);
  if (!cleanSpec) return [];
  const rows = db
    .prepare(
      `SELECT data_json FROM doctors
       WHERE id != ? AND specialty_slug = ? AND is_hidden = 0
       ORDER BY CASE WHEN hospital_id = ? THEN 0 ELSE 1 END, sort_order ASC, id ASC
       LIMIT ?`
    )
    .all(doctor.id, cleanSpec, doctor.hospitalId || '', limit);
  return parseJsonRows<Doctor>(rows);
}

export function getFeaturedDoctorsList(limit = 4): Doctor[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT data_json FROM doctors
       WHERE is_hidden = 0 AND has_image = 1
       ORDER BY sort_order ASC, id ASC
       LIMIT ?`
    )
    .all(limit);
  const docs = parseJsonRows<Doctor>(rows);
  if (docs.length >= limit) return docs;
  const fallback = db
    .prepare('SELECT data_json FROM doctors WHERE is_hidden = 0 ORDER BY sort_order ASC, id ASC LIMIT ?')
    .all(limit);
  return parseJsonRows<Doctor>(fallback);
}

export function getDoctorsForSpecialtyOrHospital(options: {
  specialtySlug?: string;
  hospitalId?: string;
  doctorIds?: string[];
  limit?: number;
}): Doctor[] {
  if (options.doctorIds && options.doctorIds.length > 0) {
    const byIds = getDoctorsByIds(options.doctorIds).filter((d) => !d.isHidden);
    if (byIds.length > 0) return byIds.slice(0, options.limit || 24);
  }
  const res = queryDoctors({
    specialty: options.specialtySlug,
    hospital: options.hospitalId,
    includeHidden: false,
    limit: options.limit || 12,
    page: 1,
  });
  return res.items;
}

export function getSitemapEntities() {
  const db = getDb();
  const doctors = db
    .prepare('SELECT id, slug, slug_ar, slug_en, slug_fr, slug_ru, updated_at, is_hidden FROM doctors ORDER BY sort_order ASC')
    .all()
    .map((r) => ({
      id: String(r.id),
      slug: String(r.slug),
      slugs: {
        ar: String(r.slug_ar || r.slug),
        en: String(r.slug_en || r.slug),
        fr: String(r.slug_fr || r.slug),
        ru: String(r.slug_ru || r.slug),
      },
      updatedAt: String(r.updated_at || DEFAULT_ENTITY_UPDATED_AT),
      isHidden: Boolean(r.is_hidden),
    }));

  const hospitals = getAllHospitals();
  const hospitalSpecialties = getAllHospitalSpecialtyPairs();
  const treatments = getAllTreatments();
  const articles = getAllArticles();
  const stories = getAllStories();
  const pages = getAllPages().filter((p) => p.status === 'published');

  return {
    doctors,
    hospitals,
    hospitalSpecialties,
    treatments,
    articles,
    stories,
    pages,
  };
}

export function getEntityCounts(): EntityCounts {
  const db = getDb();
  const docRow = db
    .prepare(
      `SELECT
        COUNT(*) AS total,
        SUM(CASE WHEN is_hidden = 0 THEN 1 ELSE 0 END) AS vis,
        SUM(CASE WHEN is_hidden = 1 THEN 1 ELSE 0 END) AS hid
       FROM doctors`
    )
    .get();
  const countTable = (table: string) =>
    Number(db.prepare(`SELECT COUNT(*) AS cnt FROM ${table}`).get()?.cnt || 0);

  return {
    doctors: Number(docRow?.total || 0),
    visibleDoctors: Number(docRow?.vis || 0),
    hiddenDoctors: Number(docRow?.hid || 0),
    hospitals: countTable('hospitals'),
    treatments: countTable('treatments'),
    stories: countTable('patient_stories'),
    articles: countTable('articles'),
    pages: countTable('pages'),
    redirects: countTable('redirects'),
    media: countTable('media_items'),
    inquiries: countTable('consultation_inquiries'),
    users: countTable('admin_users'),
  };
}

export function findRedirectMatchInDb(pathname: string): RedirectRule | null {
  const db = getDb();
  const clean = normalizeRedirectPathLocal(pathname).toLowerCase();
  const row = db
    .prepare('SELECT data_json FROM redirects WHERE is_active = 1 AND from_path_lower = ? LIMIT 1')
    .get(clean);
  if (!row || typeof row.data_json !== 'string') return null;
  return JSON.parse(row.data_json) as RedirectRule;
}

export function incrementRedirectHitInDb(id: string): void {
  const db = getDb();
  const row = db.prepare('SELECT data_json, hits FROM redirects WHERE id = ?').get(id);
  if (!row || typeof row.data_json !== 'string') return;
  const r = JSON.parse(row.data_json) as RedirectRule;
  const nextHits = (r.hits || 0) + 1;
  const updated: RedirectRule = { ...r, hits: nextHits };
  db.prepare('UPDATE redirects SET hits = ?, data_json = ? WHERE id = ?').run(
    nextHits,
    JSON.stringify(updated),
    id
  );
}

export function findUserByIdentifierInDb(identifier: string): AdminUserRecord | undefined {
  const db = getDb();
  const clean = (identifier || '').trim().toLowerCase();
  if (!clean) return undefined;
  const row = db
    .prepare('SELECT data_json FROM admin_users WHERE LOWER(username) = ? OR LOWER(email) = ? LIMIT 1')
    .get(clean, clean);
  if (!row || typeof row.data_json !== 'string') return undefined;
  return JSON.parse(row.data_json) as AdminUserRecord;
}

export function findUserByIdInDb(id: string): AdminUserRecord | undefined {
  const db = getDb();
  const row = db.prepare('SELECT data_json FROM admin_users WHERE id = ? LIMIT 1').get(id);
  if (!row || typeof row.data_json !== 'string') return undefined;
  return JSON.parse(row.data_json) as AdminUserRecord;
}

export function appendActivityLogInDb(entry: ActivityLogEntry): void {
  const db = getDb();
  const minRow = db.prepare('SELECT MIN(sort_order) AS min_order FROM activity_logs').get();
  const nextOrder = typeof minRow?.min_order === 'number' ? minRow.min_order - 1 : 0;
  db.prepare(`
    INSERT INTO activity_logs (id, sort_order, created_at, data_json)
    VALUES (?, ?, ?, ?)
  `).run(entry.id, nextOrder, entry.createdAt, JSON.stringify(entry));
  db.exec(`
    DELETE FROM activity_logs
    WHERE id NOT IN (SELECT id FROM activity_logs ORDER BY sort_order ASC, created_at DESC LIMIT 500)
  `);
}

export function getCachedTranslation(text: string, targetLang: Locale): string | null {
  try {
    const db = getDb();
    const key = crypto
      .createHash('sha256')
      .update(`${targetLang}::${text}`)
      .digest('hex');
    const row = db.prepare('SELECT translated_text FROM translation_cache WHERE cache_key = ?').get(key);
    return typeof row?.translated_text === 'string' ? row.translated_text : null;
  } catch {
    return null;
  }
}

export function setCachedTranslation(text: string, targetLang: Locale, translatedText: string): void {
  try {
    const db = getDb();
    const key = crypto
      .createHash('sha256')
      .update(`${targetLang}::${text}`)
      .digest('hex');
    db.prepare(`
      INSERT INTO translation_cache (cache_key, source_text, target_lang, translated_text, created_at)
      VALUES (?, ?, ?, ?, ?)
      ON CONFLICT(cache_key) DO UPDATE SET translated_text = excluded.translated_text
    `).run(key, text, targetLang, translatedText, new Date().toISOString());
  } catch {
    // ignore cache write failure
  }
}

export { isPlaceholderImageUrl };
