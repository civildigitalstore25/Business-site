"use client";

import { ArrowLeft, Eye } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm, useWatch, type UseFormSetError } from "react-hook-form";
import { toast } from "sonner";
import { BLOG_LIMITS, blogPostSchema, slugify, type BlogStatus } from "@shared/schemas/blog";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { FormField } from "@/components/hrms/common/FormField";
import { PageHeader } from "@/components/hrms/common/PageHeader";
import { Panel } from "@/components/hrms/common/Panel";
import { ErrorState } from "@/components/hrms/common/StateViews";
import { BLOG_COPY, HRMS_ROUTES } from "@/constants/hrms";
import { useBlogPost, useSaveBlogPost } from "@/hooks/hrms/useBlog";
import { ApiError, errorMessage } from "@/lib/hrms/api-client";
import type { BlogPostAdmin, BlogPostFormProps } from "@/types/hrms";
import { BlogStatusBadge } from "./BlogStatusBadge";
import { FeaturedImageField } from "./FeaturedImageField";
import { RichTextEditor } from "./RichTextEditor";
import { TextAreaField } from "./TextAreaField";

const F = BLOG_COPY.form;

interface FormValues {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  category: string;
  tagsText: string;
  seoTitle: string;
  seoDescription: string;
}

const EMPTY: FormValues = {
  title: "", slug: "", excerpt: "", content: "", category: "", tagsText: "", seoTitle: "", seoDescription: "",
};

function toValues(p: BlogPostAdmin): FormValues {
  return {
    title: p.title,
    slug: p.slug,
    excerpt: p.excerpt,
    content: p.content,
    category: p.category ?? "",
    tagsText: p.tags.join(", "),
    seoTitle: p.seoTitle ?? "",
    seoDescription: p.seoDescription ?? "",
  };
}

/** Maps API / schema error paths to form fields (tags.N → tagsText). */
function applyErrors(setError: UseFormSetError<FormValues>, details: Array<{ path: string; message: string }>) {
  for (const d of details) {
    const field = d.path.startsWith("tags") ? "tagsText" : d.path;
    if (field in EMPTY) setError(field as keyof FormValues, { message: d.message });
    else toast.error(d.message);
  }
}

export function BlogPostForm({ postId }: BlogPostFormProps) {
  const query = useBlogPost(postId);
  if (postId && query.isPending) return <FormSkeleton />;
  if (postId && query.isError) return <ErrorState message={errorMessage(query.error) || F.loadError} onRetry={() => query.refetch()} />;
  return <BlogPostEditor key={query.data?.id ?? "new"} post={query.data ?? null} />;
}

function BlogPostEditor({ post }: { post: BlogPostAdmin | null }) {
  const router = useRouter();
  const save = useSaveBlogPost(post?.id ?? null);
  const [image, setImage] = useState(
    post?.featuredImageId ? { id: post.featuredImageId, url: post.featuredImageUrl ?? "" } : null,
  );
  // Existing posts keep their slug unless it is edited; new posts follow the title.
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const { register, control, handleSubmit, setValue, setError, getValues, reset, formState } = useForm<FormValues>({
    defaultValues: post ? toValues(post) : EMPTY,
  });
  const { errors } = formState;
  const imageChanged = (image?.id ?? null) !== (post?.featuredImageId ?? null);
  const dirty = formState.isDirty || imageChanged;
  const status: BlogStatus = post?.status ?? "DRAFT";
  const isPublished = status === "PUBLISHED";
  const [slug, excerpt, seoTitle, seoDescription] = useWatch({ control, name: ["slug", "excerpt", "seoTitle", "seoDescription"] });

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const titleField = register("title", {
    onChange: (e) => {
      if (!slugTouched) setValue("slug", slugify(e.target.value), { shouldDirty: true });
    },
  });

  const submit = (nextStatus: BlogStatus | undefined) =>
    handleSubmit((values) => {
      const parsed = blogPostSchema.safeParse({
        ...values,
        tags: values.tagsText.split(",").map((t) => t.trim()).filter(Boolean),
        featuredImageId: image?.id ?? null,
        status: nextStatus,
      });
      if (!parsed.success) {
        applyErrors(setError, parsed.error.issues.map((i) => ({ path: i.path.join("."), message: i.message })));
        return;
      }
      save.mutate(parsed.data, {
        onSuccess: (saved) => {
          const T = BLOG_COPY.toasts;
          toast.success(
            nextStatus === "PUBLISHED" && !isPublished ? T.savedPublished
              : nextStatus === "UNPUBLISHED" ? T.unpublished
              : saved.status === "DRAFT" ? T.savedDraft : T.saved,
          );
          if (post) {
            reset(toValues(saved));
            setImage(saved.featuredImageId ? { id: saved.featuredImageId, url: saved.featuredImageUrl ?? "" } : null);
          } else router.replace(HRMS_ROUTES.admin.blogEdit(saved.id));
        },
        onError: (err) => {
          if (err instanceof ApiError && err.details?.length) applyErrors(setError, err.details);
          else toast.error(errorMessage(err));
        },
      });
    })();

  const pending = save.isPending;

  return (
    <form onSubmit={(e) => e.preventDefault()} noValidate>
      <Link href={HRMS_ROUTES.admin.blog} className="mb-4 inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-navy">
        <ArrowLeft className="size-4" aria-hidden /> {F.back}
      </Link>
      <PageHeader
        title={post ? F.editTitle : F.createTitle}
        actions={
          <>
            {post ? (
              <Link href={HRMS_ROUTES.admin.blogPreview(post.id)} className={buttonVariants({ variant: "outline" })} title={dirty ? F.previewHint : undefined}>
                <Eye /> {F.preview}
              </Link>
            ) : null}
            {isPublished ? (
              <>
                <Button type="button" variant="outline" disabled={pending} onClick={() => submit("UNPUBLISHED")}>{F.unpublish}</Button>
                <Button type="button" disabled={pending} onClick={() => submit(undefined)}>{pending ? F.saving : F.update}</Button>
              </>
            ) : (
              <>
                <Button type="button" variant="outline" disabled={pending} onClick={() => submit(post ? undefined : "DRAFT")}>
                  {pending ? F.saving : F.saveDraft}
                </Button>
                <Button type="button" disabled={pending} onClick={() => submit("PUBLISHED")}>{F.publish}</Button>
              </>
            )}
          </>
        }
      />
      {dirty && post ? <p className="mt-2 text-xs text-amber-700">{F.unsaved}</p> : null}

      <div className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="flex min-w-0 flex-col gap-5">
          <Panel title={F.content}>
            <div className="flex flex-col gap-4">
              <FormField id="blog-title" label={F.title} placeholder={F.titlePlaceholder} maxLength={BLOG_LIMITS.title} error={errors.title?.message} registration={titleField} />
              <FormField
                id="blog-slug"
                label={F.slug}
                hint={F.slugHint(slug)}
                error={errors.slug?.message}
                maxLength={BLOG_LIMITS.slug}
                registration={register("slug", { onChange: () => setSlugTouched(true) })}
              />
              {slugTouched ? (
                <button type="button" className="-mt-2 self-start text-xs font-medium text-sky hover:underline" onClick={() => {
                  setValue("slug", slugify(getValues("title")), { shouldDirty: true });
                  setSlugTouched(false);
                }}>
                  {F.slugRegenerate}
                </button>
              ) : null}
              <TextAreaField id="blog-excerpt" label={F.excerpt} rows={3} maxLength={BLOG_LIMITS.excerpt} hint={`${F.excerptHint} ${F.chars(excerpt.length, BLOG_LIMITS.excerpt)}`} error={errors.excerpt?.message} registration={register("excerpt")} />
              <div className="flex flex-col gap-1.5">
                <span id="blog-body-label" className="text-sm font-medium">{F.body}</span>
                <Controller
                  control={control}
                  name="content"
                  render={({ field }) => (
                    <RichTextEditor id="blog-body" value={field.value} onChange={field.onChange} invalid={Boolean(errors.content)} describedBy={errors.content ? "blog-body-error" : "blog-body-label"} />
                  )}
                />
                {errors.content ? <p id="blog-body-error" className="text-xs font-medium text-destructive">{errors.content.message}</p> : null}
              </div>
            </div>
          </Panel>
        </div>

        <div className="flex min-w-0 flex-col gap-5">
          <Panel title={F.details}>
            <div className="flex flex-col gap-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">{F.status}</span>
                <BlogStatusBadge status={status} />
              </div>
              <FeaturedImageField imageUrl={image?.url ?? null} onChange={setImage} />
              <FormField id="blog-category" label={F.category} placeholder={F.categoryPlaceholder} maxLength={BLOG_LIMITS.category} error={errors.category?.message} registration={register("category")} />
              <FormField id="blog-tags" label={F.tags} hint={F.tagsHint} error={errors.tagsText?.message} registration={register("tagsText")} />
            </div>
          </Panel>
          <Panel title={F.seo}>
            <div className="flex flex-col gap-4">
              <FormField id="blog-seo-title" label={F.seoTitle} maxLength={BLOG_LIMITS.seoTitle} hint={`${F.seoTitleHint} ${F.chars(seoTitle.length, BLOG_LIMITS.seoTitle)}`} error={errors.seoTitle?.message} registration={register("seoTitle")} />
              <TextAreaField id="blog-seo-description" label={F.seoDescription} rows={3} maxLength={BLOG_LIMITS.seoDescription} hint={`${F.seoDescriptionHint} ${F.chars(seoDescription.length, BLOG_LIMITS.seoDescription)}`} error={errors.seoDescription?.message} registration={register("seoDescription")} />
            </div>
          </Panel>
        </div>
      </div>
    </form>
  );
}

function FormSkeleton() {
  return (
    <div className="flex flex-col gap-4" aria-busy>
      <Skeleton className="h-8 w-56" />
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <Skeleton className="h-[32rem] rounded-xl" />
        <Skeleton className="h-80 rounded-xl" />
      </div>
    </div>
  );
}
