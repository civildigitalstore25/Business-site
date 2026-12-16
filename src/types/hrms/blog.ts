import type { BlogStatus } from "@shared/schemas/blog";
import type { BlogPostSummary } from "@shared/types/api";

export type { BlogPostInput, BlogStatus } from "@shared/schemas/blog";
export type { BlogImageUploaded, BlogPostAdmin, BlogPostDetail, BlogPostSummary } from "@shared/types/api";

export interface BlogAdminListItem extends BlogPostSummary {
  status: BlogStatus;
  createdAt: string;
}

export interface BlogFilters {
  search: string;
  status?: BlogStatus;
  page: number;
}

export interface BlogTableProps {
  rows: BlogAdminListItem[];
  onDelete: (row: BlogAdminListItem) => void;
  onStatus: (row: BlogAdminListItem, status: BlogStatus) => void;
}

export interface BlogStatusBadgeProps {
  status: BlogStatus;
}

export interface DeleteBlogPostDialogProps {
  post: BlogAdminListItem | null;
  onOpenChange: (open: boolean) => void;
}

export interface BlogPostFormProps {
  postId: string | null;
}

export interface RichTextEditorProps {
  id: string;
  value: string;
  onChange: (html: string) => void;
  invalid?: boolean;
  describedBy?: string;
}

export interface FeaturedImageFieldProps {
  imageUrl: string | null;
  onChange: (image: { id: string; url: string } | null) => void;
}

export interface BlogPreviewProps {
  postId: string;
}
