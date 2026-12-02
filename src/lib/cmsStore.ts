import type {
  ActivityLogEntry,
  AdminRole,
  AdminUserRecord,
  SafeAdminUser,
  RedirectRule,
} from '@/types/cms';
import type { SiteSectionsData } from '@/data/defaultSections';
import {
  appendActivityLogInDb,
  bulkSetDoctorsHidden,
  deleteSingleDoctor,
  ensureDataDirectories,
  findRedirectMatchInDb,
  findUserByIdInDb,
  findUserByIdentifierInDb,
  getAllArticles,
  getAllDoctors,
  getAllHospitals,
  getAllHospitalSpecialtyPairs,
  getAllInquiries,
  getAllMedia,
  getAllPages,
  getAllRedirects,
  getAllSocialVideos,
  getAllStories,
  getAllTreatments,
  getAllUsers,
  getCachedTranslation,
  getColleagueDoctors,
  getDoctorBySlugOrId,
  getDoctorFacets,
  getDoctorsByIds,
  getDoctorsForSpecialtyOrHospital,
  getEntityCounts,
  getFeaturedDoctorsList,
  getHospitalDoctorsGrouped,
  getHospitalSpecialtyDoctors,
  getPublicSectionsFromDb,
  getPublicSettings,
  getSitemapEntities,
  hashPassword,
  incrementRedirectHitInDb,
  queryDoctors,
  readAllCmsState,
  readLiteCmsState,
  setCachedTranslation,
  upsertSingleDoctor,
  verifyPasswordHash,
  writeAllCmsState,
  writePartialCmsState,
  type CmsStoreState,
  type DoctorFacetsResult,
  type DoctorHospitalFacet,
  type DoctorQueryOptions,
  type DoctorQueryResult,
  type DoctorSpecialtyFacet,
  type EntityCounts,
  type HospitalSpecialtyGroup,
  type HospitalSpecialtySitemapPair,
  type LiteCmsStoreState,
} from '@/lib/db';

export type {
  CmsStoreState,
  DoctorFacetsResult,
  DoctorHospitalFacet,
  DoctorQueryOptions,
  DoctorQueryResult,
  DoctorSpecialtyFacet,
  EntityCounts,
  HospitalSpecialtyGroup,
  HospitalSpecialtySitemapPair,
  LiteCmsStoreState,
};

export {
  bulkSetDoctorsHidden,
  deleteSingleDoctor,
  getAllArticles,
  getAllDoctors,
  getAllHospitals,
  getAllHospitalSpecialtyPairs,
  getAllInquiries,
  getAllMedia,
  getAllPages,
  getAllRedirects,
  getAllSocialVideos,
  getAllStories,
  getAllTreatments,
  getAllUsers,
  getCachedTranslation,
  getColleagueDoctors,
  getDoctorBySlugOrId,
  getDoctorFacets,
  getDoctorsByIds,
  getDoctorsForSpecialtyOrHospital,
  getEntityCounts,
  getFeaturedDoctorsList,
  getHospitalDoctorsGrouped,
  getHospitalSpecialtyDoctors,
  getPublicSettings,
  getSitemapEntities,
  hashPassword,
  incrementRedirectHitInDb,
  queryDoctors,
  readLiteCmsState,
  setCachedTranslation,
  upsertSingleDoctor,
  verifyPasswordHash,
  writePartialCmsState,
};

export function sanitizeUser(user: AdminUserRecord): SafeAdminUser {
  const { passwordHash: _ph, totpSecret: _ts, ...safe } = user;
  return safe;
}

export function readCmsStore(): CmsStoreState {
  return readAllCmsState();
}

export function writeCmsStore(nextState: CmsStoreState): CmsStoreState {
  return writeAllCmsState(nextState);
}

export function updateCmsStore(updater: (current: CmsStoreState) => CmsStoreState): CmsStoreState {
  const current = readAllCmsState();
  const next = updater(current);
  return writeAllCmsState(next);
}

export function appendActivityLog(entry: Omit<ActivityLogEntry, 'id' | 'createdAt'>): ActivityLogEntry {
  const fullEntry: ActivityLogEntry = {
    ...entry,
    id: `log-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    createdAt: new Date().toISOString(),
  };
  appendActivityLogInDb(fullEntry);
  return fullEntry;
}

export function normalizeRedirectPath(p: string): string {
  const trimmed = p.trim();
  if (!trimmed) return '/';
  const withLeading = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLeading.length > 1 ? withLeading.replace(/\/+$/, '') : withLeading;
}

export function findMatchingRedirect(pathname: string): RedirectRule | null {
  return findRedirectMatchInDb(pathname);
}

export function incrementRedirectHit(id: string): void {
  incrementRedirectHitInDb(id);
}

export function findUserByIdentifier(identifier: string): AdminUserRecord | undefined {
  return findUserByIdentifierInDb(identifier);
}

export function findUserById(id: string): AdminUserRecord | undefined {
  return findUserByIdInDb(id);
}

export function getPublicTrackingConfig() {
  const settings = getPublicSettings();
  const t = settings.tracking;
  return {
    enableTracking: Boolean(t?.enableTracking),
    ga4MeasurementId: t?.ga4MeasurementId || process.env.NEXT_PUBLIC_GA4_ID || '',
    metaPixelId: t?.metaPixelId || process.env.NEXT_PUBLIC_META_PIXEL_ID || '',
  };
}

export function getPublicSections(): SiteSectionsData {
  return getPublicSectionsFromDb();
}

export function getDataDirectory(): string {
  return ensureDataDirectories().dataDir;
}

export function getMedicalFilesDirectory(): string {
  return ensureDataDirectories().medicalFilesDir;
}

export function getMediaUploadsDirectory(): string {
  return ensureDataDirectories().mediaUploadsDir;
}

export function canAccessRole(userRole: AdminRole, allowed: AdminRole[]): boolean {
  return allowed.includes(userRole);
}
