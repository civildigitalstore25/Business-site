import { Analytics } from "@/components/seo/Analytics";
import { SiteHeaderClient } from "@/components/layout/SiteHeaderClient";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { ChatWidget } from "@/components/shared/ChatWidget";
import { HashScroll } from "@/components/shared/HashScroll";

export default function WebsiteLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <HashScroll />
      <Analytics />
      <SiteHeaderClient />
      <main className="flex-1 flex flex-col min-w-0 overflow-x-clip">{children}</main>
      <SiteFooter />
      <ChatWidget />
    </>
  );
}
