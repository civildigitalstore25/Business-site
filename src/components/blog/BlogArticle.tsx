import Link from "next/link";
import { ArrowLeft, Calendar, User } from "lucide-react";
import type { BlogPostDetail } from "@shared/types/api";
import { ROUTES } from "@/constants/routes";
import { formatBlogDate, readTimeLabel } from "@/lib/blog/format";
import { BlogCover } from "./BlogCover";

interface BlogArticleProps {
  post: BlogPostDetail;
  /** Hides the back link (admin preview). */
  hideBackLink?: boolean;
}

/** Full article layout, shared by the public detail page and the admin preview. */
export function BlogArticle({ post, hideBackLink }: BlogArticleProps) {
  // Content is sanitised by the API before it is stored (allowlisted tags, no attributes but safe links).
  const date = post.publishedAt ?? post.updatedAt;
  return (
    <>
      <section className="bg-navy py-12 text-white sm:py-14">
        <div className="mx-auto max-w-3xl min-w-0 px-4 sm:px-6 lg:px-8">
          {hideBackLink ? null : (
            <Link href={ROUTES.blog} className="mb-5 inline-flex items-center gap-1 text-xs text-sky transition-all hover:gap-2 sm:mb-6">
              <ArrowLeft size={12} aria-hidden /> Back to blog
            </Link>
          )}
          {post.category ? (
            <span className="mb-3 block text-[10px] font-bold tracking-widest text-sky uppercase">{post.category}</span>
          ) : null}
          <h1 className="text-xl leading-tight font-bold sm:text-3xl lg:text-4xl">{post.title}</h1>
          <p className="mt-3 text-sm text-slate-300 sm:text-base">{post.excerpt}</p>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Calendar size={12} aria-hidden />
              <time dateTime={date}>{formatBlogDate(date)}</time> · {readTimeLabel(post.readMinutes)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <User size={12} aria-hidden /> {post.authorName ?? "TomScope Team"}
            </span>
          </div>
        </div>
      </section>

      <article className="bg-white py-10 sm:py-12">
        <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
          {post.featuredImageUrl ? (
            <BlogCover
              src={post.featuredImageUrl}
              alt={post.title}
              priority
              sizes="(min-width: 768px) 768px, 100vw"
              className="mb-8 rounded-xl border border-[#E2E8F0]"
            />
          ) : null}
          <div className="blog-content" dangerouslySetInnerHTML={{ __html: post.content }} />
          {post.tags.length > 0 ? (
            <ul className="mt-10 flex flex-wrap gap-2 border-t border-[#E2E8F0] pt-6" aria-label="Tags">
              {post.tags.map((tag) => (
                <li key={tag} className="rounded-full bg-off-white px-3 py-1 text-xs font-medium text-navy">
                  #{tag}
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </article>
    </>
  );
}
