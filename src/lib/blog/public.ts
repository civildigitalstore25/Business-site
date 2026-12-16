import { cache } from "react";
import type { BlogPostDetail, BlogPostSummary, PaginationMeta } from "@shared/types/api";

/**
 * Server-side access to published blog posts for the public pages. Reuses the API's
 * blog service (which only ever returns PUBLISHED posts), loaded on demand like the
 * /api/v1 route handler so the API's environment is validated only at request time.
 */
const loadService = () => import("../../../backend/src/modules/blog/blog.service");

export type BlogResult<T> = { ok: true; data: T } | { ok: false };

async function attempt<T>(label: string, run: () => Promise<T>): Promise<BlogResult<T>> {
  try {
    return { ok: true, data: await run() };
  } catch (err) {
    console.error(`Blog: ${label} failed`, err);
    return { ok: false };
  }
}

export function getPublishedPage(page: number, pageSize: number) {
  return attempt<{ rows: BlogPostSummary[]; meta: PaginationMeta }>("list", async () =>
    (await loadService()).listPublishedPosts({ page, pageSize }),
  );
}

/** Cached per request so generateMetadata and the page share one query. */
export const getPublishedPostBySlug = cache((slug: string) =>
  attempt<BlogPostDetail | null>("detail", async () => (await loadService()).getPublishedPost(slug)),
);

export function getPublishedSlugs() {
  return attempt("slugs", async () => (await loadService()).listPublishedSlugs());
}
