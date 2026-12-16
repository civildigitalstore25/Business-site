import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import type { BlogPostSummary } from "@shared/types/api";
import { formatBlogDate, readTimeLabel } from "@/lib/blog/format";
import { BlogCover } from "./BlogCover";

export function BlogCard({ post }: { post: BlogPostSummary }) {
  const href = `/blog/${post.slug}`;
  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border border-[#E2E8F0] bg-white transition-all duration-300 hover:-translate-y-1 hover:shadow-lg">
      <Link href={href} tabIndex={-1} aria-hidden>
        <BlogCover src={post.featuredImageUrl} alt="" />
      </Link>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        {post.category ? (
          <span className="text-[10px] font-bold tracking-widest text-sky uppercase">{post.category}</span>
        ) : null}
        <h2 className="mt-2 mb-2 text-lg font-bold text-navy">
          <Link href={href} className="transition-colors hover:text-sky">
            {post.title}
          </Link>
        </h2>
        <p className="mb-4 line-clamp-3 text-sm leading-relaxed text-[#64748B]">{post.excerpt}</p>
        <div className="mt-auto flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-1.5 text-[10px] text-slate-400">
            <Calendar size={11} aria-hidden />
            <time dateTime={post.publishedAt ?? undefined}>{formatBlogDate(post.publishedAt)}</time> ·{" "}
            {readTimeLabel(post.readMinutes)}
          </div>
          <Link href={href} className="inline-flex items-center gap-1 text-xs font-semibold text-sky">
            Read More <ArrowRight size={11} aria-hidden />
            <span className="sr-only">: {post.title}</span>
          </Link>
        </div>
      </div>
    </article>
  );
}
