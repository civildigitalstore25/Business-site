import { BlogPostForm } from "@/components/hrms/blog/BlogPostForm";

export default async function EditBlogPostPage({ params }: PageProps<"/hrms/admin/blog/[id]">) {
  const { id } = await params;
  return <BlogPostForm postId={id} />;
}
