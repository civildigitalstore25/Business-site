"use client";

import { Menu } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { HRMS_COPY } from "@/lib/constants/hrms";
import type { HrmsShellProps } from "@/types/hrms";
import { NotificationBell } from "./NotificationBell";
import { SidebarNav } from "./SidebarNav";
import { UserMenu } from "./UserMenu";

/** Application frame: fixed sidebar on desktop, drawer on mobile, top bar with notifications. */
export function HrmsShell({ area, children }: HrmsShellProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex min-h-dvh flex-1 bg-off-white">
      <aside className="sticky top-0 hidden h-dvh w-64 shrink-0 overflow-y-auto border-r border-border-light bg-card lg:block">
        <SidebarNav area={area} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border-light bg-card/95 px-4 backdrop-blur sm:px-6">
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger
              render={<Button variant="ghost" size="icon-lg" className="lg:hidden" aria-label={HRMS_COPY.shell.openMenu} />}
            >
              <Menu className="size-5" aria-hidden />
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0">
              <SheetTitle className="sr-only">{HRMS_COPY.productName}</SheetTitle>
              <SidebarNav area={area} onNavigate={() => setOpen(false)} />
            </SheetContent>
          </Sheet>
          <div className="flex-1" />
          <NotificationBell />
          <UserMenu />
        </header>

        <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-6 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
