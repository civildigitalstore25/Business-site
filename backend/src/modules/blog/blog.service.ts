import type {
  BlogAdminListQuery,
  BlogPostPayload,
  BlogPublicListQuery,
  BlogStatus,
} from "@shared/schemas/blog";
import type { BlogPostAdmin, BlogPostDetail, BlogPostSummary } from "@shared/types/api";
import { prisma } from "../../lib/prisma";
import type { Prisma } from "../../generated/prisma/client";
import { HttpError } from "../../utils/http-error";
import { paginationMeta } from "../../utils/pagination";
import { AUDIT_ACTIONS, AUDIT_ENTITIES } from "../audit/audit.actions";
import { recordAudit, type AuditMeta } from "../audit/audit.service";
import { blogImageUrl } from "./blog.images";
import { htmlToText, readMinutes, sanitizeBlogHtml } from "./blog.sanitize";

const postInclude = {
  author: { select: { employee: { select: { firstName: true, lastName: true } } } },
} as const;

type PostRow = Prisma.BlogPostGetPayload<{ include: typeof postInclude }>;

const PUBLISHED = { status: "PUBLISHED" } as const;

function authorName(row: PostRow): string | null {
  const e = row.author?.employee;
  return e ? `${e.firstName} ${e.lastName}`.trim() : null;
}

function toSummary(row: PostRow): BlogPostSummary {
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt,
    category: row.category,
    tags: row.tags,
    featuredImageUrl: row.featuredImageId ? blogImageUrl(row.featuredImageId) : null,
    authorName: authorName(row),
    publishedAt: row.publishedAt?.toISOString() ?? null,
    updatedAt: row.updatedAt.toISOString(),
    readMinutes: readMinutes(row.content),
  };
}

function toDetail(row: PostRow): BlogPostDetail {
  return {
    ...toSummary(row),
    content: row.content,
    seoTitle: row.seoTitle,
    seoDescription: row.seoDescription,
    status: row.status,
    createdAt: row.createdAt.toISOString(),
  };
}

function toAdmin(row: PostRow): BlogPostAdmin {
  return { ...toDetail(row), featuredImageId: row.featuredImageId };
}

// ───────────────────────────── Public (published only) ─────────────────────────────

export async function listPublishedPosts(query: BlogPublicListQuery) {
  const { page, pageSize } = query;
  const [rows, total] = await prisma.$transaction([
    prisma.blogPost.findMany({
      where: PUBLISHED,
      include: postInclude,
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.blogPost.count({ where: PUBLISHED }),
  ]);
  return { rows: rows.map(toSummary), meta: paginationMeta(page, pageSize, total) };
}

/** Returns null for drafts and unpublished posts, exactly as for a missing slug. */
export async function getPublishedPost(slug: string): Promise<BlogPostDetail | null> {
  const row = await prisma.blogPost.findFirst({ where: { slug, ...PUBLISHED }, include: postInclude });
  return row ? toDetail(row) : null;
}

export async function listPublishedSlugs() {
  return prisma.blogPost.findMany({
    where: PUBLISHED,
    select: { slug: true, updatedAt: true },
    orderBy: { publishedAt: "desc" },
  });
}

// ───────────────────────────── Admin ─────────────────────────────

export async function listAdminPosts(query: BlogAdminListQuery) {
  const { page, pageSize, search, status } = query;
  const where: Prisma.BlogPostWhereInput = {
    ...(status ? { status } : {}),
    ...(search
      ? { OR: [{ title: { contains: search, mode: "insensitive" } }, { slug: { contains: search, mode: "insensitive" } }] }
      : {}),
  };
  const [rows, total] = await prisma.$transaction([
    prisma.blogPost.findMany({
      where,
      include: postInclude,
      orderBy: { updatedAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.blogPost.count({ where }),
  ]);
  return { rows: rows.map(toSummaryWithStatus), meta: paginationMeta(page, pageSize, total) };
}

function toSummaryWithStatus(row: PostRow) {
  return { ...toSummary(row), status: row.status, createdAt: row.createdAt.toISOString() };
}

async function findOrThrow(id: string) {
  const row = await prisma.blogPost.findUnique({ where: { id }, include: postInclude });
  if (!row) throw HttpError.notFound("Blog post not found.");
  return row;
}

export async function getAdminPost(id: string) {
  return toAdmin(await findOrThrow(id));
}

/** publishedAt is set the first time a post goes live and kept afterwards. */
function publishedAtFor(status: BlogStatus, current: Date | null): Date | null {
  return status === "PUBLISHED" ? (current ?? new Date()) : current;
}

async function assertSlugFree(slug: string, exceptId?: string) {
  const taken = await prisma.blogPost.findFirst({ where: { slug, NOT: exceptId ? { id: exceptId } : undefined } });
  if (taken) {
    throw new HttpError(409, "CONFLICT", "This URL slug is already used by another post.", [
      { path: "slug", message: "This URL slug is already used by another post." },
    ]);
  }
}

async function assertImageExists(imageId: string | null | undefined) {
  if (!imageId) return;
  const image = await prisma.blogImage.findUnique({ where: { id: imageId }, select: { id: true } });
  if (!image) {
    throw HttpError.validation([{ path: "featuredImageId", message: "The uploaded image was not found. Upload it again." }]);
  }
}

function cleanFields(input: BlogPostPayload) {
  const content = sanitizeBlogHtml(input.content);
  if (!htmlToText(content)) throw HttpError.validation([{ path: "content", message: "Content is required" }]);
  const tags = [...new Set(input.tags.map((t) => t.trim()).filter(Boolean))];
  return {
    title: input.title,
    slug: input.slug,
    excerpt: input.excerpt,
    content,
    category: input.category || null,
    tags,
    seoTitle: input.seoTitle || null,
    seoDescription: input.seoDescription || null,
  };
}

const auditView = (row: { id: string; slug: string; title: string; status: BlogStatus }) => ({
  slug: row.slug, title: row.title, status: row.status,
});

export async function createPost(input: BlogPostPayload, meta: AuditMeta) {
  const status = input.status ?? "DRAFT";
  const fields = cleanFields(input);
  await assertSlugFree(fields.slug);
  await assertImageExists(input.featuredImageId);
  const row = await prisma.$transaction(async (tx) => {
    const created = await tx.blogPost.create({
      data: {
        ...fields,
        status,
        publishedAt: publishedAtFor(status, null),
        featuredImageId: input.featuredImageId ?? null,
        authorId: meta.actorUserId,
      },
      include: postInclude,
    });
    await recordAudit(meta, {
      action: AUDIT_ACTIONS.blogPostCreated, entityType: AUDIT_ENTITIES.blogPost, entityId: created.id, after: auditView(created),
    }, tx);
    return created;
  });
  return toAdmin(row);
}

export async function updatePost(id: string, input: BlogPostPayload, meta: AuditMeta) {
  const before = await findOrThrow(id);
  const fields = cleanFields(input);
  const status = input.status ?? before.status;
  await assertSlugFree(fields.slug, id);
  // undefined = keep the current image, null = remove it.
  const imageId = input.featuredImageId === undefined ? before.featuredImageId : input.featuredImageId;
  if (imageId !== before.featuredImageId) await assertImageExists(imageId);

  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.blogPost.update({
      where: { id },
      data: { ...fields, status, publishedAt: publishedAtFor(status, before.publishedAt), featuredImageId: imageId },
      include: postInclude,
    });
    // A replaced or removed featured image is no longer referenced anywhere.
    if (before.featuredImageId && before.featuredImageId !== imageId) {
      await tx.blogImage.deleteMany({ where: { id: before.featuredImageId } });
    }
    await recordAudit(meta, {
      action: AUDIT_ACTIONS.blogPostUpdated, entityType: AUDIT_ENTITIES.blogPost, entityId: id,
      before: auditView(before), after: auditView(updated),
    }, tx);
    return updated;
  });
  return toAdmin(row);
}

export async function setPostStatus(id: string, status: BlogStatus, meta: AuditMeta) {
  const before = await findOrThrow(id);
  const row = await prisma.$transaction(async (tx) => {
    const updated = await tx.blogPost.update({
      where: { id },
      data: { status, publishedAt: publishedAtFor(status, before.publishedAt) },
      include: postInclude,
    });
    const action = status === "PUBLISHED" ? AUDIT_ACTIONS.blogPostPublished : AUDIT_ACTIONS.blogPostUnpublished;
    await recordAudit(meta, {
      action, entityType: AUDIT_ENTITIES.blogPost, entityId: id, before: auditView(before), after: auditView(updated),
    }, tx);
    return updated;
  });
  return toAdmin(row);
}

export async function deletePost(id: string, meta: AuditMeta) {
  const before = await findOrThrow(id);
  await prisma.$transaction(async (tx) => {
    await tx.blogPost.delete({ where: { id } });
    if (before.featuredImageId) await tx.blogImage.deleteMany({ where: { id: before.featuredImageId } });
    await recordAudit(meta, {
      action: AUDIT_ACTIONS.blogPostDeleted, entityType: AUDIT_ENTITIES.blogPost, entityId: id, before: auditView(before),
    }, tx);
  });
}
