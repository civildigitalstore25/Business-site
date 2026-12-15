import type { Metadata } from "next";
import { HrmsProviders } from "@/components/hrms/providers/HrmsProviders";
import { HRMS_COPY } from "@/lib/constants/hrms";

export const metadata: Metadata = {
  title: HRMS_COPY.metaTitle,
  robots: { index: false, follow: false },
};

export default function HrmsLayout({ children }: LayoutProps<"/hrms">) {
  return <HrmsProviders>{children}</HrmsProviders>;
}
