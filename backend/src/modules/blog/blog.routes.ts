import express, { Router, type NextFunction, type Request, type Response } from "express";
import { z } from "zod";
import { PERMISSIONS, ROLE_KEYS } from "@shared/constants/permissions";
import {
  BLOG_IMAGE_TYPES,
  BLOG_LIMITS,
  blogAdminListQuerySchema,
  blogPostSchema,
  blogPublicListQuerySchema,
  blogStatusSchema,
} from "@shared/schemas/blog";
import { authenticate, getAuth, requirePermission } from "../../middleware/authenticate";
import { HttpError } from "../../utils/http-error";
import { created, noContent, ok } from "../../utils/response";
import { parseInput } from "../../utils/validate";
import { auditMeta } from "../audit/audit.service";
import { loadBlogImage, saveBlogImage } from "./blog.images";
import * as blog from "./blog.service";

const idParam = z.object({ id: z.string().uuid() });
const slugParam = z.object({ slug: z.string().trim().min(1).max(BLOG_LIMITS.slug) });

/** Blog management is reserved for Super Admins: the permission and the role are both required. */
function requireSuperAdmin(req: Request, _res: Response, next: NextFunction) {
  if (!getAuth(req).roles.includes(ROLE_KEYS.superAdmin)) throw HttpError.forbidden();
  next();
}

const blogAdmin = [authenticate, requirePermission(PERMISSIONS.blogManage), requireSuperAdmin];

/** Runs the admin checks inline; resolves false instead of throwing. */
async function isBlogAdmin(req: Request, res: Response): Promise<boolean> {
  try {
    for (const step of blogAdmin) await step(req, res, () => undefined);
    return true;
  } catch {
    return false;
  }
}

export const blogRouter = Router();

// ───────────────────────────── Public: published posts only ─────────────────────────────

blogRouter.get("/posts", async (req: Request, res: Response) => {
  const { rows, meta } = await blog.listPublishedPosts(parseInput(blogPublicListQuerySchema, req.query));
  return ok(res, rows, 200, meta);
});

blogRouter.get("/posts/:slug", async (req: Request, res: Response) => {
  const post = await blog.getPublishedPost(parseInput(slugParam, req.params).slug);
  if (!post) throw HttpError.notFound("Blog post not found.");
  return ok(res, post);
});

/** Images of published posts are public; any other image is visible to blog admins only. */
blogRouter.get("/images/:id", async (req: Request, res: Response) => {
  const { id } = parseInput(idParam, req.params);
  const image = await loadBlogImage(id);
  const isPublic = image?.post?.status === "PUBLISHED";
  if (!image || (!isPublic && !(await isBlogAdmin(req, res)))) throw HttpError.notFound();
  res.set({
    "Content-Type": image.mimeType,
    "Cache-Control": isPublic ? "public, max-age=3600" : "private, no-store",
    "X-Content-Type-Options": "nosniff",
  });
  return res.status(200).end(Buffer.from(image.data));
});

// ───────────────────────────── Admin (Super Admin only) ─────────────────────────────

const admin = Router();
admin.use(...blogAdmin);

admin.get("/posts", async (req: Request, res: Response) => {
  const { rows, meta } = await blog.listAdminPosts(parseInput(blogAdminListQuerySchema, req.query));
  return ok(res, rows, 200, meta);
});

admin.post("/posts", async (req: Request, res: Response) =>
  created(res, await blog.createPost(parseInput(blogPostSchema, req.body), auditMeta(req))),
);

admin.get("/posts/:id", async (req: Request, res: Response) =>
  ok(res, await blog.getAdminPost(parseInput(idParam, req.params).id)),
);

admin.put("/posts/:id", async (req: Request, res: Response) => {
  const { id } = parseInput(idParam, req.params);
  return ok(res, await blog.updatePost(id, parseInput(blogPostSchema, req.body), auditMeta(req)));
});

admin.patch("/posts/:id/status", async (req: Request, res: Response) => {
  const { id } = parseInput(idParam, req.params);
  const { status } = parseInput(blogStatusSchema, req.body);
  return ok(res, await blog.setPostStatus(id, status, auditMeta(req)));
});

admin.delete("/posts/:id", async (req: Request, res: Response) => {
  await blog.deletePost(parseInput(idParam, req.params).id, auditMeta(req));
  return noContent(res);
});

admin.post(
  "/images",
  express.raw({ type: [...BLOG_IMAGE_TYPES], limit: BLOG_LIMITS.imageBytes }),
  async (req: Request, res: Response) => created(res, await saveBlogImage(req.body, getAuth(req).userId)),
);

blogRouter.use("/admin", admin);
