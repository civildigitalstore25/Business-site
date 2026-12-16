import request from "supertest";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { prisma } from "../src/lib/prisma";
import { sanitizeBlogHtml } from "../src/modules/blog/blog.sanitize";
import { API, app, createTestUser, resetDatabase, signIn } from "./helpers";

type Agent = Awaited<ReturnType<typeof signIn>>;

/** Smallest valid PNG (1×1). */
const PNG = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==",
  "base64",
);

const post = (over: Record<string, unknown> = {}) => ({
  title: "Hello Blog World",
  slug: "hello-blog-world",
  excerpt: "A short summary.",
  content: "<h2>Intro</h2><p>Some <strong>bold</strong> text.</p>",
  category: "Engineering",
  tags: ["next", "next", "prisma"],
  seoTitle: "Hello SEO",
  seoDescription: "Meta description",
  ...over,
});

let su: Agent;
let hr: Agent;

beforeAll(async () => {
  await resetDatabase();
  await createTestUser({ email: "super@example.test", roles: ["SUPER_ADMIN"], withEmployee: true });
  await createTestUser({ email: "hr@example.test", roles: ["HR_ADMIN"], withEmployee: true });
  su = await signIn("super@example.test");
  hr = await signIn("hr@example.test");
});

afterAll(() => prisma.$disconnect());

const asSu = {
  post: (path: string) => su.agent.post(`${API}/blog/admin${path}`).set("x-csrf-token", su.csrf),
  put: (path: string) => su.agent.put(`${API}/blog/admin${path}`).set("x-csrf-token", su.csrf),
  patch: (path: string) => su.agent.patch(`${API}/blog/admin${path}`).set("x-csrf-token", su.csrf),
  delete: (path: string) => su.agent.delete(`${API}/blog/admin${path}`).set("x-csrf-token", su.csrf),
};

describe("blog workflow", () => {
  it("creates a draft, previews it, publishes it and shows it publicly", async () => {
    const upload = await asSu.post("/images").set("Content-Type", "image/png").send(PNG);
    expect(upload.status).toBe(201);
    const imageId = upload.body.data.id as string;

    const createdRes = await asSu.post("/posts").send(post({ featuredImageId: imageId }));
    expect(createdRes.status).toBe(201);
    const created = createdRes.body.data;
    expect(created.status).toBe("DRAFT");
    expect(created.publishedAt).toBeNull();
    expect(created.tags).toEqual(["next", "prisma"]);
    expect(created.authorName).toBe("super User");

    // Draft: hidden from the public API, its image too, but visible to the admin (preview).
    expect((await request(app).get(`${API}/blog/posts/hello-blog-world`)).status).toBe(404);
    expect((await request(app).get(`${API}/blog/posts`)).body.data).toHaveLength(0);
    expect((await request(app).get(`${API}/blog/images/${imageId}`)).status).toBe(404);
    expect((await su.agent.get(`${API}/blog/images/${imageId}`)).status).toBe(200);
    expect((await su.agent.get(`${API}/blog/admin/posts/${created.id}`)).body.data.content).toContain("<strong>");

    const published = await asSu.patch(`/posts/${created.id}/status`).send({ status: "PUBLISHED" });
    expect(published.status).toBe(200);
    expect(published.body.data.publishedAt).not.toBeNull();

    const list = await request(app).get(`${API}/blog/posts`);
    expect(list.body.data).toHaveLength(1);
    expect(list.body.meta.total).toBe(1);
    expect(list.body.data[0]).not.toHaveProperty("content");
    const detail = await request(app).get(`${API}/blog/posts/hello-blog-world`);
    expect(detail.status).toBe(200);
    expect(detail.body.data.seoTitle).toBe("Hello SEO");
    const image = await request(app).get(`${API}/blog/images/${imageId}`);
    expect(image.status).toBe(200);
    expect(image.headers["content-type"]).toBe("image/png");

    // Unpublish keeps the original publish date and hides the post again.
    const firstPublishedAt = published.body.data.publishedAt;
    await asSu.patch(`/posts/${created.id}/status`).send({ status: "UNPUBLISHED" });
    expect((await request(app).get(`${API}/blog/posts/hello-blog-world`)).status).toBe(404);
    const again = await asSu.patch(`/posts/${created.id}/status`).send({ status: "PUBLISHED" });
    expect(again.body.data.publishedAt).toBe(firstPublishedAt);

    const edited = await asSu.put(`/posts/${created.id}`).send(post({ title: "Edited", featuredImageId: null }));
    expect(edited.body.data.title).toBe("Edited");
    expect(await prisma.blogImage.count({ where: { id: imageId } })).toBe(0);

    expect((await asSu.delete(`/posts/${created.id}`)).status).toBe(204);
    expect(await prisma.blogPost.count()).toBe(0);
  });

  it("rejects duplicate slugs and invalid input", async () => {
    await asSu.post("/posts").send(post({ slug: "dupe" }));
    const dupe = await asSu.post("/posts").send(post({ slug: "dupe" }));
    expect(dupe.status).toBe(409);
    expect(dupe.body.error.details[0].path).toBe("slug");

    const bad = await asSu.post("/posts").send(post({ slug: "Not A Slug", title: "" }));
    expect(bad.status).toBe(422);
    const scriptOnly = await asSu.post("/posts").send(post({ slug: "x-script", content: "<script>alert(1)</script>" }));
    expect(scriptOnly.status).toBe(422);
  });

  it("rejects non-image uploads", async () => {
    const res = await asSu.post("/images").set("Content-Type", "image/png").send(Buffer.from("<svg onload=alert(1)>"));
    expect(res.status).toBe(400);
  });
});

describe("blog authorisation", () => {
  it("refuses admin endpoints to anonymous users and non Super Admins", async () => {
    expect((await request(app).get(`${API}/blog/admin/posts`)).status).toBe(401);
    expect((await hr.agent.get(`${API}/blog/admin/posts`)).status).toBe(403);
    const create = await hr.agent.post(`${API}/blog/admin/posts`).set("x-csrf-token", hr.csrf).send(post({ slug: "hr" }));
    expect(create.status).toBe(403);
  });

  it("refuses a role that was granted blog:manage but is not Super Admin", async () => {
    const perm = await prisma.permission.findUniqueOrThrow({ where: { key: "blog:manage" } });
    const role = await prisma.role.findUniqueOrThrow({ where: { key: "HR_ADMIN" } });
    await prisma.rolePermission.create({ data: { roleId: role.id, permissionId: perm.id } });
    expect((await hr.agent.get(`${API}/blog/admin/posts`)).status).toBe(403);
    await prisma.rolePermission.delete({ where: { roleId_permissionId: { roleId: role.id, permissionId: perm.id } } });
  });
});

describe("sanitizeBlogHtml", () => {
  it("keeps formatting and strips anything executable", () => {
    expect(sanitizeBlogHtml('<p onclick="x()">Hi <b>there</b></p>')).toBe("<p>Hi <b>there</b></p>");
    expect(sanitizeBlogHtml("<script>alert(1)</script><p>ok</p>")).toBe("<p>ok</p>");
    expect(sanitizeBlogHtml('<img src=x onerror="alert(1)">text')).toBe("text");
    expect(sanitizeBlogHtml('<a href="jav&#x61;script:alert(1)">x</a>')).toBe("<a>x</a>");
    expect(sanitizeBlogHtml('<a href="https://ex.com">x</a>')).toBe(
      '<a href="https://ex.com" target="_blank" rel="noopener noreferrer nofollow">x</a>',
    );
    expect(sanitizeBlogHtml("<a href='/blog'>x</a>")).toBe('<a href="/blog">x</a>');
    expect(sanitizeBlogHtml("1 < 2 <img src=x onerror=alert(1)")).toBe("1 &lt; 2 &lt;img src=x onerror=alert(1)");
  });
});
