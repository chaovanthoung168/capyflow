import Link from "next/link";
import { ArrowRight, ShieldCheck, Sparkles } from "lucide-react";

import { InvitationFan } from "@/components/dashboard/invitation-fan";
import { Button } from "@/components/ui/button";

export function Hero() {
  return (
    <section className="relative overflow-hidden pt-12 pb-16 sm:pt-20 sm:pb-24">
      <div className="mx-auto grid w-full max-w-[1180px] items-center gap-14 px-4 sm:px-6 lg:grid-cols-[minmax(0,1.04fr)_minmax(0,0.96fr)] lg:gap-10 lg:px-8">
        <div className="max-w-[38rem]">
          <h1 className="font-display text-[clamp(3rem,7.4vw,5.4rem)] leading-[0.92] font-bold tracking-[-0.055em] text-foreground">
            One design.
            <br />
            Every name.
          </h1>

          <p className="mt-6 max-w-[32rem] text-[1.075rem] leading-[1.65] text-muted-foreground text-pretty sm:text-lg">
            Upload an invitation and your guest list. CapyFlow sets every name in
            place and hands you a full batch of ready-to-send files, without a single
            upload to a server.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Button asChild size="lg" className="group">
              <Link href="/invitations">
                Open invitation studio
                <ArrowRight
                  className="transition-transform duration-200 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline">
              <a href="#how-it-works">See how it flows</a>
            </Button>
          </div>

          <div className="mt-7 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
            <span className="inline-flex items-center gap-2">
              <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
              Files never leave your browser
            </span>
            <span className="inline-flex items-center gap-2">
              <Sparkles className="size-4 text-primary" aria-hidden="true" />
              Free, no account needed
            </span>
          </div>
        </div>

        <div className="relative lg:pl-2">
          <InvitationFan />
        </div>
      </div>
    </section>
  );
}
