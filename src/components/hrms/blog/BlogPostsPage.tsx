"use client";

import { Newspaper, Plus, Search } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import { BLOG_STATUSES, type BlogStatus } from "@shared/schemas/blog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { PageHeader } from "@/components/hrms/common/PageHeader";
import { SelectField } from "@/components/hrms/common/SelectField";
import { EmptyState, ErrorState } from "@/components/hrms/common/StateViews";
import { BLOG_COPY as C, BLOG_STATUS_LABELS, HRMS_ROUTES } from "@/constants/hrms";
import { useBlogList, useDeleteBlogPost, useSetBlogStatus } from "@/hooks/hrms/useBlog";
import { errorMessage } from "@/lib/hrms/api-client";
import type { BlogAdminListItem, BlogFilters, DeleteBlogPostDialogProps } from "@/types/hrms";
import { BlogTable } from "./BlogTable";

const SKELETON_ROWS = 5;
const SEARCH_DEBOUNCE_MS = 300;
const STATUS_OPTIONS = BLOG_STATUSES.map((value) => ({ value, label: BLOG_STATUS_LABELS[value] }));

function DeleteBlogPostDialog({ post, onOpenChange }: DeleteBlogPostDialogProps) {
  const mutation = useDeleteBlogPost();
  const D = C.deleteDialog;
  const confirm = () => {
    if (!post) return;
    mutation.mutate(post.id, {
      onSuccess: () => {
        toast.success(C.toasts.deleted);
        onOpenChange(false);
      },
      onError: (err) => toast.error(errorMessage(err)),
    });
  };
  return (
    <Dialog open={post !== null} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{D.title}</DialogTitle>
          <DialogDescription>{D.body(post?.title ?? "")}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => onOpenChange(false)} disabled={mutation.isPending}>{D.cancel}</Button>
          <Button variant="destructive" onClick={confirm} disabled={mutation.isPending}>
            {mutation.isPending ? D.deleting : D.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export function BlogPostsPage() {
  const [filters, setFilters] = useState<BlogFilters>({ search: "", page: 1 });
  const [search, setSearch] = useState("");
  const [deleting, setDeleting] = useState<BlogAdminListItem | null>(null);
  const { data, isPending, isError, error, refetch, isFetching } = useBlogList(filters);
  const setStatus = useSetBlogStatus();

  useEffect(() => {
    if (search === filters.search) return;
    const t = setTimeout(() => setFilters((f) => ({ ...f, search, page: 1 })), SEARCH_DEBOUNCE_MS);
    return () => clearTimeout(t);
  }, [search, filters.search]);

  const onStatus = (row: BlogAdminListItem, status: BlogStatus) =>
    setStatus.mutate(
      { id: row.id, status },
      {
        onSuccess: () => toast.success(status === "PUBLISHED" ? C.toasts.published : C.toasts.unpublished),
        onError: (err) => toast.error(errorMessage(err)),
      },
    );

  return (
    <>
      <PageHeader
        title={C.title}
        description={C.subtitle}
        actions={
          <Link href={HRMS_ROUTES.admin.blogNew} className={buttonVariants()}>
            <Plus /> {C.add}
          </Link>
        }
      />
      <div className="mt-6 flex flex-col gap-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
            <Input type="search" value={search} onChange={(e) => setSearch(e.target.value)} placeholder={C.searchPlaceholder} aria-label={C.searchLabel} className="h-9 bg-card pl-9" />
          </div>
          <SelectField
            id="blog-status-filter"
            label={C.statusFilter}
            className="sm:w-44 [&_label]:sr-only"
            value={filters.status ?? ""}
            noneLabel={C.allStatuses}
            options={STATUS_OPTIONS}
            onChange={(status) => setFilters({ ...filters, status: (status || undefined) as BlogStatus | undefined, page: 1 })}
          />
        </div>

        {isPending ? (
          <div className="flex flex-col gap-2">
            {Array.from({ length: SKELETON_ROWS }, (_, i) => <Skeleton key={i} className="h-16 w-full rounded-lg" />)}
          </div>
        ) : isError ? (
          <ErrorState message={errorMessage(error)} onRetry={() => refetch()} />
        ) : data.data.length === 0 ? (
          <EmptyState icon={Newspaper} title={C.emptyTitle} body={C.emptyBody} />
        ) : (
          <div className={isFetching || setStatus.isPending ? "opacity-70 transition-opacity" : undefined}>
            <BlogTable rows={data.data} onDelete={setDeleting} onStatus={onStatus} />
          </div>
        )}

        {data?.meta && data.data.length > 0 ? (
          <div className="flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <span className="tabular-nums">{C.pageOf(data.meta.page, data.meta.totalPages, data.meta.total)}</span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" disabled={data.meta.page <= 1} onClick={() => setFilters({ ...filters, page: filters.page - 1 })}>{C.prev}</Button>
              <Button variant="outline" size="sm" disabled={data.meta.page >= data.meta.totalPages} onClick={() => setFilters({ ...filters, page: filters.page + 1 })}>{C.next}</Button>
            </div>
          </div>
        ) : null}
      </div>
      <DeleteBlogPostDialog post={deleting} onOpenChange={(open) => !open && setDeleting(null)} />
    </>
  );
}
