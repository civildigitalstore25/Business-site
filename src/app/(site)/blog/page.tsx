import type { Metadata } from "next";
import Link from "next/link";
import { AlertTriangle, ChevronLeft, ChevronRight, Newspaper } from "lucide-react";
import { BLOG_LIMITS } from "@shared/schemas/blog";
import { BlogCard } from "@/components/blog/BlogCard";
import { ROUTES, SITE } from "@/constants";
import { getPublishedPage } from "@/lib/blog/public";
import { cn } from "@/lib/utils";

// Published posts must appear the moment they are published: render on every request.
export const dynamic = "force-dynamic";

const TITLE = "Blog | Tomscope";
const DESCRIPTION = "Insights on web development, integrations, and DevOps from the Tomscope team.";

type Props = { searchParams: Promise<{ page?: string | string[] }> };

function parsePage(raw: string | string[] | undefined): number {
  const n = Number(Array.isArray(raw) ? raw[0] : raw);
  return Number.isInteger(n) && n > 1 ? n : 1;
}

const pageHref = (page: number) => (page > 1 ? `${ROUTES.blog}?page=${page}` : ROUTES.blog);

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const page = parsePage((await searchParams).page);
  const title = page > 1 ? `Blog – Page ${page} | Tomscope` : TITLE;
  return {
    title,
    description: DESCRIPTION,
    alternates: { canonical: pageHref(page) },
    openGraph: { type: "website", title, description: DESCRIPTION, url: `${SITE.url}${pageHref(page)}`, siteName: SITE.name },
    twitter: { card: "summary_large_image", title, description: DESCRIPTION },
  };
}

function Pagination({ page, totalPages }: { page: number; totalPages: number }) {
  if (totalPages <= 1) return null;
  const link = "inline-flex h-9 min-w-9 items-center justify-center gap-1 rounded-lg border border-[#E2E8F0] bg-white px-3 text-sm font-medium text-navy transition-colors hover:border-sky hover:text-sky";
  return (
    <nav aria-label="Blog pages" className="mt-10 flex flex-wrap items-center justify-center gap-2">
      {page > 1 ? (
        <Link href={pageHref(page - 1)} className={link} rel="prev">
          <ChevronLeft size={14} aria-hidden /> Previous
        </Link>
      ) : null}
      {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
        <Link
          key={n}
          href={pageHref(n)}
          aria-current={n === page ? "page" : undefined}
          className={cn(link, n === page && "border-sky bg-sky text-white hover:text-white")}
        >
          {n}
        </Link>
      ))}
      {page < totalPages ? (
        <Link href={pageHref(page + 1)} className={link} rel="next">
          Next <ChevronRight size={14} aria-hidden />
        </Link>
      ) : null}
    </nav>
  );
}

function Notice({ icon: Icon, title, body, action }: { icon: typeof Newspaper; title: string; body: string; action?: React.ReactNode }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center gap-3 rounded-xl border border-[#E2E8F0] bg-white px-6 py-12 text-center">
      <Icon className="size-8 text-slate-400" aria-hidden />
      <h2 className="text-lg font-bold text-navy">{title}</h2>
      <p className="text-sm text-[#64748B]">{body}</p>
      {action}
    </div>
  );
}

export default async function BlogPage({ searchParams }: Props) {
  const page = parsePage((await searchParams).page);
  const result = await getPublishedPage(page, BLOG_LIMITS.publicPageSize);

  return (
    <>
      <section className="bg-navy py-12 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="mb-4 text-[10px] font-bold tracking-widest text-sky uppercase">Blog</p>
          <h1 className="text-2xl font-bold sm:text-3xl lg:text-4xl">Insights & Guides</h1>
          <p className="mt-3 max-w-xl text-sm text-slate-300">
            Practical articles on development, integrations, and DevOps from our team.
          </p>
        </div>
      </section>

      <section className="bg-off-white py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          {!result.ok ? (
            <Notice
              icon={AlertTriangle}
              title="We couldn't load the articles"
              body="Something went wrong on our side. Please try again in a moment."
              action={<Link href={pageHref(page)} className="text-sm font-semibold text-sky">Try again</Link>}
            />
          ) : result.data.rows.length === 0 ? (
            <Notice
              icon={Newspaper}
              title={page > 1 ? "No more articles" : "No articles yet"}
              body={page > 1 ? "You've reached the end of our blog." : "We're working on our first articles. Check back soon."}
              action={page > 1 ? <Link href={ROUTES.blog} className="text-sm font-semibold text-sky">Back to the latest posts</Link> : undefined}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 sm:gap-6 lg:grid-cols-3">
                {result.data.rows.map((post) => <BlogCard key={post.id} post={post} />)}
              </div>
              <Pagination page={page} totalPages={result.data.meta.totalPages} />
            </>
          )}
        </div>
      </section>
    </>
  );
}
