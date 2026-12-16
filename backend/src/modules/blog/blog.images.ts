import { BLOG_IMAGE_TYPES, BLOG_LIMITS } from "@shared/schemas/blog";
import { prisma } from "../../lib/prisma";
import { HttpError } from "../../utils/http-error";

type ImageType = (typeof BLOG_IMAGE_TYPES)[number];

/** Served by GET /api/v1/blog/images/:id. */
export function blogImageUrl(id: string): string {
  return `/api/v1/blog/images/${id}`;
}

/** Detects the real image type from its first bytes; the Content-Type header is not trusted. */
function sniffImageType(data: Buffer): ImageType | null {
  if (data.length < 12) return null;
  if (data[0] === 0xff && data[1] === 0xd8 && data[2] === 0xff) return "image/jpeg";
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return "image/png";
  if (data.subarray(0, 4).toString("ascii") === "RIFF" && data.subarray(8, 12).toString("ascii") === "WEBP") return "image/webp";
  if (data.subarray(0, 6).toString("ascii").match(/^GIF8[79]a$/)) return "image/gif";
  return null;
}

export async function saveBlogImage(body: unknown, createdById: string | null) {
  if (!Buffer.isBuffer(body) || body.length === 0) {
    throw HttpError.badRequest("Send the image file as the request body with an image Content-Type.");
  }
  if (body.length > BLOG_LIMITS.imageBytes) {
    throw new HttpError(413, "PAYLOAD_TOO_LARGE", "Images must be 3 MB or smaller.");
  }
  const mimeType = sniffImageType(body);
  if (!mimeType) throw HttpError.badRequest("Only JPEG, PNG, WebP and GIF images are allowed.");

  const image = await prisma.blogImage.create({
    data: { mimeType, size: body.length, data: new Uint8Array(body), createdById },
    select: { id: true },
  });
  return { id: image.id, url: blogImageUrl(image.id) };
}

export async function loadBlogImage(id: string) {
  return prisma.blogImage.findUnique({
    where: { id },
    select: { mimeType: true, data: true, post: { select: { status: true } } },
  });
}
