"use client";

import { ArrowLeft, Eye } from "lucide-react";
import Link from "next/link";
import { BlogArticle } from "@/components/blog/BlogArticle";
import { buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/hrms/common/StateViews";
import { BLOG_COPY, HRMS_ROUTES } from "@/constants/hrms";
import { useBlogPost } from "@/hooks/hrms/useBlog";
import { errorMessage } from "@/lib/hrms/api-client";
import type { BlogPreviewProps } from "@/types/hrms";
import { BlogStatusBadge } from "./BlogStatusBadge";

const P = BLOG_COPY.preview;

/** Renders a post (any status) exactly as the public detail page would. */
export function BlogPreview({ postId }: BlogPreviewProps) {
  const { data: post, isPending, isError, error, refetch } = useBlogPost(postId);
  if (isPending) return <Skeleton className="h-[36rem] w-full rounded-xl" />;
  if (isError) return <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />;

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-col gap-3 rounded-xl border border-sky/30 bg-sky/5 p-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          <Eye className="mt-0.5 size-4 shrink-0 text-sky" aria-hidden />
          <div className="text-sm">
            <p className="font-medium text-navy">{P.banner}</p>
            {post.status !== "PUBLISHED" ? <p className="text-muted-foreground">{P.notPublic}</p> : null}
          </div>
        </div>
        <div className="flex items-center gap-3">
          <BlogStatusBadge status={post.status} />
          <Link href={HRMS_ROUTES.admin.blogEdit(post.id)} className={buttonVariants({ variant: "outline", size: "sm" })}>
            <ArrowLeft /> {P.edit}
          </Link>
        </div>
      </div>
      <div className="overflow-hidden rounded-xl border border-border-light">
        <BlogArticle post={post} hideBackLink />
      </div>
    </div>
  );
}
