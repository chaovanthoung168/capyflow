import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

/**
 * Brand lockup built from the CapyFlow logo illustration in public/logo.
 * The transparent logo is used in both light and dark mode.
 */
export function Logo({
  className,
  imageClassName,
  wordmarkClassName,
}: {
  className?: string;
  imageClassName?: string;
  wordmarkClassName?: string;
}) {
  return (
    <Link
      href="/"
      className={cn(
        "inline-flex items-center gap-2.5 rounded-xl text-foreground",
        className,
      )}
      aria-label="CapyFlow home"
    >
      <Image
        src="/logo/CopyFlow_logo_small.png"
        alt=""
        width={225}
        height={192}
        loading="eager"
        className={cn(
          "h-10 w-auto shrink-0 object-contain sm:h-11",
          imageClassName,
        )}
      />
      <span
        className={cn(
          "font-display text-[1.35rem] leading-none font-bold tracking-[-0.045em]",
          wordmarkClassName,
        )}
      >
        CapyFlow
      </span>
    </Link>
  );
}
