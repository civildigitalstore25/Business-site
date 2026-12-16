import { BlogPreview } from "@/components/hrms/blog/BlogPreview";

export default async function BlogPostPreviewPage({ params }: PageProps<"/hrms/admin/blog/[id]/preview">) {
  const { id } = await params;
  return <BlogPreview postId={id} />;
}
