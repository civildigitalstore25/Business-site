"use client";

import { TechLogo } from "@/components/shared/TechLogo";
import type { CourseTechIconProps } from "@/types/courses";

function JotaiBrandIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      className="w-7 h-7"
      aria-label="Jotai logo"
      role="img"
    >
      <path
        d="M32 7C19.8 7 12 15.6 12 28.4V52.5c0 2.3 2.7 3.5 4.4 2l5.2-4.6c1-.9 2.5-.9 3.5 0l4.6 4.1c1.3 1.1 3.3 1.1 4.6 0l4.6-4.1c1-.9 2.5-.9 3.5 0l5.2 4.6c1.7 1.5 4.4.3 4.4-2V28.4C52 15.6 44.2 7 32 7Z"
        fill="#0F172A"
      />
      <circle cx="24.5" cy="27" r="3.4" fill="#FFFFFF" />
      <circle cx="39.5" cy="27" r="3.4" fill="#FFFFFF" />
      <path
        d="M27.5 34.5c1.3 1.6 3 2.3 4.5 2.3s3.2-.7 4.5-2.3"
        stroke="#FFFFFF"
        strokeWidth="2.6"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function CourseTechIcon({ tech, size = 28 }: CourseTechIconProps) {
  if (tech.id === "jotai") {
    return <JotaiBrandIcon />;
  }

  if (!tech.logo) {
    return (
      <span className="inline-flex items-center justify-center w-7 h-7 rounded-md bg-slate-100 text-navy font-bold text-xs">
        {tech.name.slice(0, 2).toUpperCase()}
      </span>
    );
  }

  return <TechLogo name={tech.name} logo={tech.logo} size={size} />;
}
