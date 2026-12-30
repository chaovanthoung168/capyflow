import Link from "next/link";
import { ShieldCheck } from "lucide-react";

import { Logo } from "@/components/layout/logo";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border/70 sm:mt-28">
      <div className="mx-auto flex w-full max-w-[1180px] flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="flex flex-col gap-3">
          <Logo
            imageClassName="h-12 sm:h-12"
            wordmarkClassName="text-[1.5rem]"
          />
          <p className="max-w-xs text-sm leading-relaxed text-muted-foreground">
            Create once. Apply everywhere. A calm little studio for big batches of
            images.
          </p>
        </div>

        <div className="flex flex-col gap-3 text-sm text-muted-foreground md:items-end">
          <p className="inline-flex items-center gap-2 text-foreground">
            <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
            Every file is processed on your device.
          </p>
          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
            <Link href="/invitations" className="transition-colors hover:text-foreground">
              Invitations
            </Link>
            <Link href="/logo-overlay" className="transition-colors hover:text-foreground">
              Logo overlay
            </Link>
            <Link href="/#tools" className="transition-colors hover:text-foreground">
              Tools
            </Link>
            <Link href="/#privacy" className="transition-colors hover:text-foreground">
              Privacy
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
