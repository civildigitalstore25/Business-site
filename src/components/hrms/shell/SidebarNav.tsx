"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession } from "@/hooks/hrms/useSession";
import { PUBLIC_ASSETS, SITE } from "@/lib/constants";
import { ADMIN_NAV, EMPLOYEE_NAV, HRMS_COPY, HRMS_ROUTES } from "@/lib/constants/hrms";
import { canUseAdminConsole, visibleNav } from "@/lib/hrms/permissions";
import { cn } from "@/lib/utils";
import type { NavSectionProps, SidebarNavProps } from "@/types/hrms";

const LOGO_SIZE = 32;

function NavSection({ title, items, onNavigate }: NavSectionProps) {
  const pathname = usePathname();
  if (items.length === 0) return null;
  return (
    <div className="flex flex-col gap-1">
      <p className="px-3 pb-1 text-xs font-semibold tracking-wider text-muted-foreground uppercase">{title}</p>
      {items.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
        return (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            aria-current={active ? "page" : undefined}
            className={cn(
              "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
              active ? "bg-sky/10 text-sky" : "text-charcoal hover:bg-muted hover:text-navy",
            )}
          >
            <Icon className="size-4 shrink-0" aria-hidden />
            {label}
          </Link>
        );
      })}
    </div>
  );
}

export function SidebarNav({ area, onNavigate }: SidebarNavProps) {
  const { data: user } = useSession();
  const admin = visibleNav(user, ADMIN_NAV);
  const showAdmin = canUseAdminConsole(user, ADMIN_NAV);
  const showSelf = Boolean(user?.employee);

  // Primary section first; the other area is offered underneath when available.
  const sections = [
    { key: "admin", title: HRMS_COPY.shell.consoleSection, items: showAdmin ? admin : [] },
    { key: "employee", title: HRMS_COPY.shell.selfSection, items: showSelf ? EMPLOYEE_NAV : [] },
  ];
  if (area === "employee") sections.reverse();

  return (
    <nav aria-label={HRMS_COPY.productName} className="flex h-full flex-col gap-6 p-4">
      <Link href={HRMS_ROUTES.root} onClick={onNavigate} className="flex items-center gap-2.5 px-2">
        <Image src={PUBLIC_ASSETS.logo} alt="" width={LOGO_SIZE} height={LOGO_SIZE} className="rounded-md" />
        <span className="leading-tight">
          <span className="block text-sm font-bold text-navy">{SITE.name}</span>
          <span className="section-label block">{HRMS_COPY.productShort}</span>
        </span>
      </Link>
      {sections.map((s) => (
        <NavSection key={s.key} title={s.title} items={s.items} onNavigate={onNavigate} />
      ))}
    </nav>
  );
}
