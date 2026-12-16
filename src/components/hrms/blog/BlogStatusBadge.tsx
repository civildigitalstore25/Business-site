import { Badge } from "@/components/ui/badge";
import { BLOG_STATUS_LABELS } from "@/constants/hrms";
import type { BlogStatusBadgeProps } from "@/types/hrms";

const VARIANT = { DRAFT: "secondary", PUBLISHED: "default", UNPUBLISHED: "outline" } as const;

export function BlogStatusBadge({ status }: BlogStatusBadgeProps) {
  return <Badge variant={VARIANT[status]}>{BLOG_STATUS_LABELS[status]}</Badge>;
}
