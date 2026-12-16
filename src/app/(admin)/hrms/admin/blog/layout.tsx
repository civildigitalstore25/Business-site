import { SessionGuard } from "@/components/hrms/auth/SessionGuard";
import { PERMISSIONS } from "@shared/constants/permissions";

/** UI guard only: the API refuses every blog admin call to anyone but a Super Admin. */
export default function AdminBlogLayout({ children }: LayoutProps<"/hrms/admin/blog">) {
  return <SessionGuard anyOf={[PERMISSIONS.blogManage]}>{children}</SessionGuard>;
}
