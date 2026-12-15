"use client";

import { Bell } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMarkNotificationRead, useNotifications } from "@/hooks/hrms/useNotifications";
import { HRMS_COPY, HRMS_ROUTES } from "@/lib/constants/hrms";
import { formatDate } from "@/lib/hrms/format";
import { cn } from "@/lib/utils";

const MAX_BADGE = 9;

export function NotificationBell() {
  const { data } = useNotifications();
  const mark = useMarkNotificationRead();
  const router = useRouter();
  const unread = data?.unread ?? 0;
  const items = data?.items ?? [];
  const label = unread
    ? `${HRMS_COPY.shell.notifications} (${unread} unread)`
    : HRMS_COPY.shell.notifications;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button variant="ghost" size="icon-lg" className="relative" aria-label={label} />}
      >
        <Bell className="size-5" aria-hidden />
        {unread > 0 ? (
          <span className="absolute top-1 right-1 flex min-w-4 items-center justify-center rounded-full bg-sky px-1 text-xs leading-4 font-semibold text-white">
            {unread > MAX_BADGE ? `${MAX_BADGE}+` : unread}
          </span>
        ) : null}
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-80">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex items-center justify-between">
            {HRMS_COPY.shell.notifications}
            {unread > 0 ? (
              <button
                type="button"
                className="text-xs font-medium text-sky hover:underline"
                onClick={() => mark.mutate(undefined)}
              >
                {HRMS_COPY.shell.markAllRead}
              </button>
            ) : null}
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {items.length === 0 ? (
          <p className="px-3 py-6 text-center text-sm text-muted-foreground">{HRMS_COPY.shell.noNotifications}</p>
        ) : (
          items.map((n) => (
            <DropdownMenuItem
              key={n.id}
              className="flex flex-col items-start gap-0.5 py-2"
              onClick={() => {
                if (!n.readAt) mark.mutate(n.id);
                if (n.link?.startsWith(HRMS_ROUTES.root)) router.push(n.link);
              }}
            >
              <span className={cn("text-sm", n.readAt ? "text-muted-foreground" : "font-semibold text-navy")}>
                {n.title}
              </span>
              {n.body ? <span className="line-clamp-2 text-xs text-muted-foreground">{n.body}</span> : null}
              <span className="text-xs text-muted-foreground">{formatDate(n.createdAt, "dateTime")}</span>
            </DropdownMenuItem>
          ))
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
