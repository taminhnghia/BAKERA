/**
 * Central CMS Store (SMP09 ULTRA)
 *
 * Provides centralized API-backed Homepage Sections & Dynamic Mega Menu state with:
 * - Draft vs Published separation
 * - Schedule timestamp
 * - Version History & Rollback
 * - Audit Log
 * - Regional & Seasonal targeting metadata
 *
 * Zero external database dependencies required for Experience/Beta preview mode;
 * exposes clean snapshot helpers so it can be persisted directly into PostgreSQL later.
 */
import {
  DEFAULT_HOMEPAGE_SECTIONS,
  type HomepageSectionConfig,
} from '../domain/homepageConfig.ts';
import {
  getDefaultMegaMenuGroups,
  type MegaMenuGroup,
} from '../domain/navigationConfig.ts';

export interface CmsContentPayload {
  homepageSections: HomepageSectionConfig[];
  megaMenuOverrides: Array<{ id: string; enabled: boolean; order: number }>;
  heroBanner?: {
    titleVi: string;
    subtitleVi: string;
    ctaLabelVi: string;
    ctaTo: string;
    imageUrl: string;
    region?: string;
  };
}

export interface CmsVersionRecord {
  version: number;
  status: 'published' | 'archived' | 'draft';
  payload: CmsContentPayload;
  note: string;
  actor: string;
  createdAt: string;
  scheduledAt?: string | null;
}

export interface CmsAuditEntry {
  id: string;
  action: 'save_draft' | 'publish' | 'unpublish' | 'schedule' | 'rollback';
  actor: string;
  summary: string;
  version: number;
  at: string;
}

function getDefaultPayload(): CmsContentPayload {
  return {
    homepageSections: DEFAULT_HOMEPAGE_SECTIONS.map((s) => ({ ...s })),
    megaMenuOverrides: getDefaultMegaMenuGroups().map((g) => ({
      id: g.id,
      enabled: g.enabled,
      order: g.order,
    })),
    heroBanner: {
      titleVi: 'Bánh tươi mỗi ngày, giao nhanh gần bạn',
      subtitleVi: 'Hơn 3.000 mẫu bánh & quà tặng từ tiệm bánh thủ công khắp 34 tỉnh thành.',
      ctaLabelVi: 'Khám phá Chợ bánh',
      ctaTo: '/market',
      imageUrl: '/images/hero-bakery.jpg',
    },
  };
}

interface CmsState {
  publishedVersion: number;
  isPublished: boolean;
  published: CmsContentPayload;
  draft: CmsContentPayload;
  scheduledAt: string | null;
  versions: CmsVersionRecord[];
  auditLog: CmsAuditEntry[];
}

const initialPayload = getDefaultPayload();

const state: CmsState = {
  publishedVersion: 1,
  isPublished: true,
  published: structuredClone(initialPayload),
  draft: structuredClone(initialPayload),
  scheduledAt: null,
  versions: [
    {
      version: 1,
      status: 'published',
      payload: structuredClone(initialPayload),
      note: 'Bản xuất bản mặc định BAKERA V1.2.0',
      actor: 'system',
      createdAt: new Date('2026-12-25T00:00:00.000Z').toISOString(),
      scheduledAt: null,
    },
  ],
  auditLog: [
    {
      id: 'audit-init-1',
      action: 'publish',
      actor: 'system',
      summary: 'Khởi tạo CMS v1 với 15 section trang chủ & 7 nhóm Mega Menu.',
      version: 1,
      at: new Date('2026-12-25T00:00:00.000Z').toISOString(),
    },
  ],
};

function appendAudit(action: CmsAuditEntry['action'], actor: string, summary: string, version: number) {
  state.auditLog.unshift({
    id: `audit-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    action,
    actor,
    summary,
    version,
    at: new Date().toISOString(),
  });
  if (state.auditLog.length > 60) state.auditLog.length = 60;
}

export function getPublicCmsConfig(preview = false) {
  const activePayload = preview ? state.draft : state.isPublished ? state.published : getDefaultPayload();
  const baseGroups = getDefaultMegaMenuGroups();
  const overrideMap = new Map(activePayload.megaMenuOverrides.map((o) => [o.id, o]));
  const megaMenuGroups: MegaMenuGroup[] = baseGroups
    .map((g) => {
      const ov = overrideMap.get(g.id);
      return ov ? { ...g, enabled: Boolean(ov.enabled), order: Number(ov.order) || g.order } : g;
    })
    .sort((a, b) => a.order - b.order);

  return {
    version: preview ? state.publishedVersion + 1 : state.publishedVersion,
    mode: preview ? 'draft_preview' : state.isPublished ? 'published' : 'fallback_default',
    isPublished: state.isPublished,
    scheduledAt: state.scheduledAt,
    homepageSections: [...activePayload.homepageSections].sort((a, b) => a.order - b.order),
    megaMenuGroups,
    heroBanner: activePayload.heroBanner,
  };
}

export function getCmsAdminSnapshot() {
  return {
    publishedVersion: state.publishedVersion,
    isPublished: state.isPublished,
    scheduledAt: state.scheduledAt,
    published: state.published,
    draft: state.draft,
    versions: state.versions.slice(0, 20),
    auditLog: state.auditLog.slice(0, 30),
  };
}

export function saveCmsDraft(patch: Partial<CmsContentPayload>, actor = 'admin-demo', note = 'Cập nhật bản nháp CMS') {
  state.draft = {
    homepageSections: Array.isArray(patch.homepageSections)
      ? patch.homepageSections.map((s, i) => ({ ...s, order: Number(s.order) || i + 1 }))
      : state.draft.homepageSections,
    megaMenuOverrides: Array.isArray(patch.megaMenuOverrides)
      ? patch.megaMenuOverrides.map((m, i) => ({
          id: String(m.id),
          enabled: Boolean(m.enabled),
          order: Number(m.order) || i + 1,
        }))
      : state.draft.megaMenuOverrides,
    heroBanner: patch.heroBanner ? { ...state.draft.heroBanner, ...patch.heroBanner } : state.draft.heroBanner,
  };
  appendAudit('save_draft', actor, note, state.publishedVersion);
  return getCmsAdminSnapshot();
}

export function publishCmsDraft(actor = 'admin-demo', note = 'Xuất bản nội dung mới') {
  const nextVer = state.publishedVersion + 1;
  state.publishedVersion = nextVer;
  state.isPublished = true;
  state.scheduledAt = null;
  state.published = structuredClone(state.draft);
  state.versions = state.versions.map((v) => (v.status === 'published' ? { ...v, status: 'archived' } : v));
  state.versions.unshift({
    version: nextVer,
    status: 'published',
    payload: structuredClone(state.published),
    note,
    actor,
    createdAt: new Date().toISOString(),
    scheduledAt: null,
  });
  if (state.versions.length > 25) state.versions.length = 25;
  appendAudit('publish', actor, `${note} (v${nextVer})`, nextVer);
  return getCmsAdminSnapshot();
}

export function unpublishCms(actor = 'admin-demo') {
  state.isPublished = false;
  appendAudit('unpublish', actor, 'Tạm ẩn bản xuất bản CMS, quay về cấu hình mặc định.', state.publishedVersion);
  return getCmsAdminSnapshot();
}

export function scheduleCmsDraft(scheduledAtIso: string, actor = 'admin-demo') {
  state.scheduledAt = scheduledAtIso;
  appendAudit('schedule', actor, `Đặt lịch xuất bản CMS lúc ${scheduledAtIso}.`, state.publishedVersion);
  return getCmsAdminSnapshot();
}

export function rollbackCmsVersion(targetVersion: number, actor = 'admin-demo') {
  const found = state.versions.find((v) => v.version === targetVersion);
  if (!found) {
    return { ok: false as const, error: `Không tìm thấy phiên bản CMS v${targetVersion}.` };
  }
  state.draft = structuredClone(found.payload);
  const snapshot = publishCmsDraft(actor, `Khôi phục từ phiên bản v${targetVersion}`);
  return { ok: true as const, snapshot };
}
