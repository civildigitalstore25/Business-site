import Image from "next/image";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { PUBLIC_ASSETS, ROUTES, SITE } from "@/lib/constants";
import { HRMS_COPY } from "@/lib/constants/hrms";
import type { AuthCardProps } from "@/types/hrms";

const LOGO_SIZE = 40;

/** Centered card used by sign-in and forced password change. */
export function AuthCard({ title, subtitle, children }: AuthCardProps) {
  return (
    <div className="hero-pattern flex min-h-dvh flex-1 flex-col items-center justify-center bg-off-white px-4 py-10">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-3">
          <Image
            src={PUBLIC_ASSETS.logo}
            alt={SITE.name}
            width={LOGO_SIZE}
            height={LOGO_SIZE}
            className="rounded-lg"
            priority
          />
          <div className="leading-tight">
            <p className="text-base font-bold text-navy">{SITE.name}</p>
            <p className="section-label">{HRMS_COPY.productShort}</p>
          </div>
        </div>
        <div className="rounded-2xl border border-border-light bg-card p-6 shadow-sm sm:p-8">
          <h1 className="text-xl font-semibold tracking-tight text-navy">{title}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        <Link
          href={ROUTES.home}
          className="mt-6 flex items-center justify-center gap-1.5 text-sm text-muted-foreground hover:text-navy"
        >
          <ArrowLeft className="size-4" aria-hidden />
          {HRMS_COPY.login.backToSite}
        </Link>
      </div>
    </div>
  );
}
