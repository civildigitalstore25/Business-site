import { Analytics } from "@/components/common/Analytics";
import { SiteHeaderClient } from "@/components/common/SiteHeaderClient";
import { SiteFooter } from "@/components/common/SiteFooter";
import { ChatWidget } from "@/components/common/ChatWidget";
import { HashScroll } from "@/components/common/HashScroll";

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
