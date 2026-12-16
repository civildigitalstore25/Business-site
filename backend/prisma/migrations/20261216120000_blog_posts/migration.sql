-- CreateEnum
CREATE TYPE "BlogStatus" AS ENUM ('DRAFT', 'PUBLISHED', 'UNPUBLISHED');

-- CreateTable
CREATE TABLE "blog_images" (
    "id" UUID NOT NULL,
    "mime_type" TEXT NOT NULL,
    "size" INTEGER NOT NULL,
    "data" BYTEA NOT NULL,
    "created_by_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "blog_images_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "blog_posts" (
    "id" UUID NOT NULL,
    "slug" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "excerpt" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "featured_image_id" UUID,
    "category" TEXT,
    "tags" TEXT[] DEFAULT ARRAY[]::TEXT[],
    "seo_title" TEXT,
    "seo_description" TEXT,
    "status" "BlogStatus" NOT NULL DEFAULT 'DRAFT',
    "published_at" TIMESTAMP(3),
    "author_id" UUID,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "blog_posts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "blog_posts_slug_key" ON "blog_posts"("slug");

-- CreateIndex
CREATE UNIQUE INDEX "blog_posts_featured_image_id_key" ON "blog_posts"("featured_image_id");

-- CreateIndex
CREATE INDEX "blog_posts_status_published_at_idx" ON "blog_posts"("status", "published_at");

-- AddForeignKey
ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_author_id_fkey" FOREIGN KEY ("author_id") REFERENCES "users"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "blog_posts" ADD CONSTRAINT "blog_posts_featured_image_id_fkey" FOREIGN KEY ("featured_image_id") REFERENCES "blog_images"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- RBAC: blog management permission, granted to Super Admin (who always holds every permission).
INSERT INTO "permissions" ("id", "key", "description", "created_at")
VALUES (gen_random_uuid(), 'blog:manage', 'Create, edit, publish and delete website blog posts (Super Admin only)', CURRENT_TIMESTAMP)
ON CONFLICT ("key") DO NOTHING;

INSERT INTO "role_permissions" ("role_id", "permission_id")
SELECT r."id", p."id" FROM "roles" r, "permissions" p
WHERE r."key" = 'SUPER_ADMIN' AND p."key" = 'blog:manage'
ON CONFLICT DO NOTHING;

-- Data: carry over the articles that were previously hard-coded on the website.
INSERT INTO "blog_posts" ("id", "slug", "title", "excerpt", "content", "category", "tags", "status", "published_at", "created_at", "updated_at")
VALUES
(gen_random_uuid(), 'why-nextjs-for-business-websites',
 'Why Next.js Is a Smart Choice for Business Websites',
 'Faster load times, better SEO, and a modern developer experience — here''s why we often recommend Next.js for company sites.',
 '<p>Next.js combines React with server-side rendering and static generation, which helps business websites rank better and load faster.</p><p>For Tomscope clients, this means marketing pages that score well on Core Web Vitals, blog content that is indexable on day one, and a codebase that scales when you add dashboards or customer portals later.</p><p>We pair Next.js with TypeScript and Tailwind CSS to keep projects maintainable — following our DRY and reusable-component standards so your site stays easy to update.</p>',
 'Web Development', ARRAY['Next.js', 'SEO']::TEXT[], 'PUBLISHED', '2026-03-15 00:00:00', '2026-03-15 00:00:00', '2026-03-15 00:00:00'),
(gen_random_uuid(), 'whatsapp-api-for-customer-updates',
 'Using WhatsApp API for Customer Order Updates',
 'Automated WhatsApp messages can improve delivery rates and reduce support calls. Here''s how we implement it.',
 '<p>WhatsApp Business API lets you send order confirmations, shipping alerts, and OTP codes through a channel customers already use daily.</p><p>Our integration approach covers webhook handling, template approval, rate limiting, and secure storage of customer phone numbers. We connect the API to your existing backend — whether Node.js, Python, or Java.</p><p>Projects like SoftzCart benefit from timely notifications without building a separate mobile app just for alerts.</p>',
 'Integrations', ARRAY['WhatsApp', 'API']::TEXT[], 'PUBLISHED', '2026-02-28 00:00:00', '2026-02-28 00:00:00', '2026-02-28 00:00:00'),
(gen_random_uuid(), 'devops-basics-for-small-teams',
 'DevOps Basics Every Small Team Should Adopt',
 'GitHub Actions, automated tests, and SonarQube — practical DevOps steps that prevent production surprises.',
 '<p>You do not need a large platform team to benefit from DevOps. Start with a CI pipeline that runs on every pull request, add SonarQube for code quality gates, and deploy to Hostinger, GoDaddy, or AWS with a repeatable script.</p><p>We help teams set up Jenkins or GitHub Actions pipelines, environment secrets, and staging environments so releases become routine instead of stressful.</p><p>PostHog analytics can be added to track errors and user flows after deployment — closing the loop between shipping and learning.</p>',
 'DevOps', ARRAY['DevOps', 'CI/CD']::TEXT[], 'PUBLISHED', '2026-01-20 00:00:00', '2026-01-20 00:00:00', '2026-01-20 00:00:00')
ON CONFLICT ("slug") DO NOTHING;
