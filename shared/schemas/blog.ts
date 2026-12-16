import { z } from "zod";

/**
 * Blog post payloads, shared by the API (enforcement) and the admin form.
 * Content is HTML from the rich text editor; the API sanitises it before saving.
 */

export const BLOG_STATUSES = ["DRAFT", "PUBLISHED", "UNPUBLISHED"] as const;
export type BlogStatus = (typeof BLOG_STATUSES)[number];

export const BLOG_LIMITS = {
  title: 200,
  slug: 200,
  excerpt: 500,
  content: 200_000,
  category: 60,
  tag: 40,
  tags: 10,
  seoTitle: 70,
  seoDescription: 170,
  /** Featured image upload limit in bytes. */
  imageBytes: 3 * 1024 * 1024,
  publicPageSize: 9,
} as const;

export const BLOG_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;

export const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** "Why Next.js? A guide" → "why-next-js-a-guide" */
export function slugify(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, BLOG_LIMITS.slug)
    .replace(/-+$/g, "");
}

const optionalText = (max: number) => z.string().trim().max(max, `At most ${max} characters`).optional();

export const blogPostSchema = z.object({
  title: z.string().trim().min(3, "Title is required").max(BLOG_LIMITS.title),
  slug: z
    .string()
    .trim()
    .min(1, "URL slug is required")
    .max(BLOG_LIMITS.slug)
    .regex(SLUG_PATTERN, "Use lowercase letters, numbers and single hyphens"),
  excerpt: z.string().trim().min(1, "Short description is required").max(BLOG_LIMITS.excerpt),
  content: z.string().trim().min(1, "Content is required").max(BLOG_LIMITS.content, "Content is too long"),
  featuredImageId: z.string().uuid().nullable().optional(),
  category: optionalText(BLOG_LIMITS.category),
  tags: z
    .array(z.string().trim().min(1).max(BLOG_LIMITS.tag, `Tags are at most ${BLOG_LIMITS.tag} characters`))
    .max(BLOG_LIMITS.tags, `At most ${BLOG_LIMITS.tags} tags`)
    .default([]),
  seoTitle: optionalText(BLOG_LIMITS.seoTitle),
  seoDescription: optionalText(BLOG_LIMITS.seoDescription),
  /** Omitted on create = DRAFT. */
  status: z.enum(BLOG_STATUSES).optional(),
});

export const blogStatusSchema = z.object({ status: z.enum(BLOG_STATUSES) });

export const blogAdminListQuerySchema = z.object({
  search: z.string().trim().max(100).optional(),
  status: z.enum(BLOG_STATUSES).optional(),
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
});

export const blogPublicListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).max(10_000).default(1),
  pageSize: z.coerce.number().int().min(1).max(50).default(BLOG_LIMITS.publicPageSize),
});

export type BlogPostInput = z.input<typeof blogPostSchema>;
export type BlogPostPayload = z.infer<typeof blogPostSchema>;
export type BlogAdminListQuery = z.infer<typeof blogAdminListQuerySchema>;
export type BlogPublicListQuery = z.infer<typeof blogPublicListQuerySchema>;
