import Image from "next/image";
import { Newspaper } from "lucide-react";
import { cn } from "@/lib/utils";

interface BlogCoverProps {
  src: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}

/**
 * Featured image in a 1200×630 frame. Blog images are served by our own API (and drafts
 * need the admin's cookie), so they bypass the image optimiser.
 */
export function BlogCover({ src, alt, className, priority, sizes = "(min-width: 1024px) 33vw, 100vw" }: BlogCoverProps) {
  return (
    <div className={cn("relative aspect-[1200/630] w-full overflow-hidden bg-gradient-to-br from-navy to-sky/70", className)}>
      {src ? (
        <Image src={src} alt={alt} fill unoptimized priority={priority} sizes={sizes} className="object-cover" />
      ) : (
        <div className="flex h-full items-center justify-center">
          <Newspaper className="size-10 text-white/40" aria-hidden />
        </div>
      )}
    </div>
  );
}
