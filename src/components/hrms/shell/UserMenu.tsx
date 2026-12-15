"use client";

import { KeyRound, LayoutDashboard, LogOut, UserRound } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout, useSession } from "@/hooks/hrms/useSession";
import { ADMIN_NAV, HRMS_COPY, HRMS_ROUTES, ROLE_LABELS } from "@/lib/constants/hrms";
import { canUseAdminConsole, fullName, initials } from "@/lib/hrms/permissions";

export function UserMenu() {
  const { data: user } = useSession();
  const logout = useLogout();
  const router = useRouter();
  if (!user) return null;

  const onSignOut = () =>
    logout.mutate(undefined, {
      onSettled: () => {
        toast.success(HRMS_COPY.shell.signedOut);
        router.replace(HRMS_ROUTES.login);
      },
    });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        className="flex items-center gap-2 rounded-full p-0.5 outline-none focus-visible:ring-2 focus-visible:ring-ring"
        aria-label={fullName(user)}
      >
        <Avatar>
          <AvatarFallback className="bg-navy text-xs font-semibold text-white">{initials(user)}</AvatarFallback>
        </Avatar>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-64">
        <DropdownMenuGroup>
          <DropdownMenuLabel className="flex flex-col gap-0.5">
            <span className="truncate text-sm font-semibold text-navy">{fullName(user)}</span>
            <span className="truncate text-xs font-normal text-muted-foreground">{user.email}</span>
            <span className="text-xs font-normal text-muted-foreground">
              {user.roles.map((r) => ROLE_LABELS[r]).join(" · ")}
            </span>
          </DropdownMenuLabel>
        </DropdownMenuGroup>
        <DropdownMenuSeparator />
        {canUseAdminConsole(user, ADMIN_NAV) ? (
          <DropdownMenuItem onClick={() => router.push(HRMS_ROUTES.admin.overview)}>
            <LayoutDashboard aria-hidden /> {HRMS_COPY.shell.adminConsole}
          </DropdownMenuItem>
        ) : null}
        {user.employee ? (
          <DropdownMenuItem onClick={() => router.push(HRMS_ROUTES.employee.dashboard)}>
            <UserRound aria-hidden /> {HRMS_COPY.shell.selfService}
          </DropdownMenuItem>
        ) : null}
        {user.employee ? (
          <DropdownMenuItem onClick={() => router.push(HRMS_ROUTES.employee.settings)}>
            <KeyRound aria-hidden /> {HRMS_COPY.shell.changePassword}
          </DropdownMenuItem>
        ) : null}
        <DropdownMenuSeparator />
        <DropdownMenuItem variant="destructive" onClick={onSignOut} disabled={logout.isPending}>
          <LogOut aria-hidden /> {HRMS_COPY.shell.signOut}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
