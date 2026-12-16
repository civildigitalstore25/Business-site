import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { BlogArticle } from "@/components/blog/BlogArticle";
import { ROUTES, SITE } from "@/constants";
import { getPublishedPostBySlug } from "@/lib/blog/public";

// Publishing or unpublishing takes effect immediately: render on every request.
export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const absolute = (path: string) => `${SITE.url}${path}`;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const result = await getPublishedPostBySlug(slug);
  if (!result.ok) return { title: "Blog | Tomscope" };
  const post = result.data;
  if (!post) return { title: "Post Not Found | Tomscope", robots: { index: false } };

  const title = post.seoTitle || post.title;
  const description = post.seoDescription || post.excerpt;
  const path = `${ROUTES.blog}/${post.slug}`;
  const images = post.featuredImageUrl ? [{ url: absolute(post.featuredImageUrl), width: 1200, height: 630, alt: post.title }] : undefined;
  return {
    title: `${title} | Tomscope Blog`,
    description,
    keywords: post.tags.length ? post.tags : undefined,
    alternates: { canonical: path },
    openGraph: {
      type: "article",
      title,
      description,
      url: absolute(path),
      siteName: SITE.name,
      publishedTime: post.publishedAt ?? undefined,
      modifiedTime: post.updatedAt,
      section: post.category ?? undefined,
      tags: post.tags,
      authors: post.authorName ? [post.authorName] : undefined,
      images,
    },
    twitter: { card: images ? "summary_large_image" : "summary", title, description, images: images?.map((i) => i.url) },
  };
}

export default async function BlogPostPage({ params }: Props) {
  const { slug } = await params;
  const result = await getPublishedPostBySlug(slug);

  if (!result.ok) {
    return (
      <section className="flex min-h-[50vh] items-center justify-center bg-off-white px-4 py-16">
        <div role="alert" className="flex max-w-md flex-col items-center gap-3 text-center">
          <AlertTriangle className="size-8 text-slate-400" aria-hidden />
          <h1 className="text-lg font-bold text-navy">We couldn&apos;t load this article</h1>
          <p className="text-sm text-[#64748B]">Something went wrong on our side. Please try again in a moment.</p>
          <Link href={ROUTES.blog} className="text-sm font-semibold text-sky">Back to blog</Link>
        </div>
      </section>
    );
  }
  const post = result.data;
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.seoDescription || post.excerpt,
    datePublished: post.publishedAt,
    dateModified: post.updatedAt,
    image: post.featuredImageUrl ? absolute(post.featuredImageUrl) : undefined,
    author: { "@type": post.authorName ? "Person" : "Organization", name: post.authorName ?? SITE.name },
    publisher: { "@type": "Organization", name: SITE.name, url: SITE.url },
    mainEntityOfPage: absolute(`${ROUTES.blog}/${post.slug}`),
    keywords: post.tags.join(", ") || undefined,
  };

  return (
    <>
      <script
        type="application/ld+json"
        // "<" is escaped so post text can never close the script element.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <BlogArticle post={post} />
    </>
  );
}
