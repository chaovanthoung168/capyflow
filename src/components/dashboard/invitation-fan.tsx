"use client";

import * as React from "react";
import { Sparkles } from "lucide-react";

const SAMPLE_NAMES = [
  "Olivia Bennett",
  "Adaeze Okafor",
  "Lucas Moreau",
  "Priya Raman",
  "Mateo Silva",
];

type CssVars = React.CSSProperties & Record<`--${string}`, string>;

export function InvitationFan() {
  const [nameIndex, setNameIndex] = React.useState(0);
  const [reduceMotion, setReduceMotion] = React.useState(false);

  React.useEffect(() => {
    const query = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReduceMotion(query.matches);
    sync();
    query.addEventListener("change", sync);
    return () => query.removeEventListener("change", sync);
  }, []);

  React.useEffect(() => {
    if (reduceMotion) return;
    const timer = window.setInterval(() => {
      setNameIndex((current) => (current + 1) % SAMPLE_NAMES.length);
    }, 2800);
    return () => window.clearInterval(timer);
  }, [reduceMotion]);

  const currentName = SAMPLE_NAMES[nameIndex];

  return (
    <div
      className="relative mx-auto w-full max-w-[560px] select-none"
      role="img"
      aria-label={`Three sample wedding invitations fanned out. The front invitation is personalized for ${currentName}.`}
    >
      <div className="relative aspect-[1/0.98] w-full">
        {/* Organic pond-like backdrop */}
        <div
          aria-hidden="true"
          className="absolute inset-x-[6%] top-[5%] bottom-[6%] rounded-[48%_52%_46%_54%/52%_46%_54%_48%] bg-[#f3e3ca] dark:bg-[#172b3f]"
        />

        {/* River ripples, bottom-left */}
        <svg
          aria-hidden="true"
          viewBox="0 0 240 240"
          className="absolute -bottom-[4%] -left-[9%] w-[54%] text-cocoa/15 dark:text-sky/[0.18]"
          fill="none"
        >
          <circle cx="120" cy="120" r="34" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="120" cy="120" r="58" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="120" cy="120" r="84" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="120" cy="120" r="112" stroke="currentColor" strokeWidth="1.5" />
        </svg>

        {/* Warm dot accent */}
        <div
          aria-hidden="true"
          className="absolute top-[3%] left-[5%] size-11 rounded-full bg-sky shadow-[0_8px_20px_-8px_rgba(47,127,212,0.55)] sm:size-14"
        />
        <div
          aria-hidden="true"
          className="absolute right-[1%] bottom-[18%] size-6 rounded-full bg-sky ring-[5px] ring-background/70 dark:ring-[#0c1620]/60"
        />

        {/* Back-left invitation: ivory editorial */}
        <div
          className="fan-card @container top-[18%] left-[1%] z-10 aspect-[3/4] w-[42%] overflow-hidden rounded-[10px] bg-[#fceed7] text-[#44291c] shadow-[0_22px_44px_-22px_rgba(68,41,28,0.45)] ring-1 ring-cocoa/10"
          style={{ "--fan-rot": "-11deg", animationDelay: "170ms" } as CssVars}
        >
          <div className="relative flex h-full flex-col px-[9cqw] pt-[11cqw] pb-[9cqw]">
            <div
              aria-hidden="true"
              className="absolute top-[6cqw] left-[7cqw] size-[13cqw] rounded-full border border-[#44291c]/[0.15]"
            />
            <p className="mt-[19cqw] font-invite-cormorant text-[8cqw] leading-none italic text-[#44291c]/75">
              You&rsquo;re
            </p>
            <p className="mt-[1cqw] font-invite-playfair text-[15.5cqw] leading-[0.92] font-medium tracking-[-0.03em]">
              invited
            </p>
            <div className="mt-[8cqw] h-px w-[26%] bg-[#44291c]/25" />
            <p className="mt-[4.5cqw] max-w-[32cqw] font-invite-instrument text-[3.6cqw] leading-[1.6] tracking-[0.02em] text-[#44291c]/[0.65]">
              Dinner, dancing &amp; a long table under the olive trees.
            </p>
            <div
              aria-hidden="true"
              className="absolute right-[7cqw] bottom-[7cqw] size-[22cqw] rounded-full bg-honey"
            />
          </div>
        </div>

        {/* Back-right invitation: sky-blue modern */}
        <div
          className="fan-card @container top-[13%] right-[1%] z-10 aspect-[3/4] w-[42%] overflow-hidden rounded-[10px] bg-[#dcecfc] text-[#44291c] shadow-[0_22px_44px_-22px_rgba(68,41,28,0.4)] ring-1 ring-cocoa/10"
          style={{ "--fan-rot": "10deg", animationDelay: "240ms" } as CssVars}
        >
          <div className="relative flex h-full flex-col px-[9cqw] pt-[11cqw] pb-[8cqw] text-right">
            <div
              aria-hidden="true"
              className="absolute top-[8cqw] right-[8cqw] flex size-[19cqw] items-center justify-center rounded-full bg-[#52a6f1] font-invite-playfair text-[10cqw] font-semibold italic text-[#2b1810]"
            >
              M&amp;T
            </div>
            <p className="mt-[22cqw] font-invite-cormorant text-[8.4cqw] leading-none italic text-[#44291c]/80">
              Save the
            </p>
            <p className="mt-[1cqw] font-invite-playfair text-[15cqw] leading-none font-medium tracking-[-0.035em]">
              date
            </p>
            <div className="mt-auto flex flex-col items-end gap-[3cqw]">
              <svg
                aria-hidden="true"
                viewBox="0 0 60 84"
                className="h-[20cqw] w-auto text-[#44291c]/[0.55]"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
              >
                <path d="M30 80C30 52 30 28 30 6" strokeLinecap="round" />
                <path d="M30 26C20 24 14 18 12 8C22 10 28 16 30 26Z" />
                <path d="M30 40C40 38 46 32 48 22C38 24 32 30 30 40Z" />
                <path d="M30 54C20 52 14 46 12 36C22 38 28 44 30 54Z" />
              </svg>
              <p className="font-invite-instrument text-[3.4cqw] font-semibold tracking-[0.22em] uppercase text-[#44291c]/70">
                June 14, 2027
              </p>
            </div>
          </div>
        </div>

        {/* Front invitation: cocoa with a personalization plate */}
        <div
          className="fan-card @container top-[4%] left-[23%] z-20 aspect-[3/4] w-[54%] overflow-hidden rounded-[10px] bg-[#44291c] text-[#fceed7] shadow-[0_34px_60px_-26px_rgba(30,16,10,0.6)]"
          style={{ "--fan-rot": "-2.5deg", animationDelay: "60ms" } as CssVars}
        >
          <div
            aria-hidden="true"
            className="absolute -top-[17%] -right-[19%] aspect-square w-[58%] rounded-full bg-[#52a6f1]"
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 200 200"
            className="absolute -top-[12%] -right-[14%] w-[48%] text-[#2b1810]/25"
            fill="none"
          >
            <circle cx="100" cy="100" r="66" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="100" cy="100" r="46" stroke="currentColor" strokeWidth="1.6" />
            <circle cx="100" cy="100" r="26" stroke="currentColor" strokeWidth="1.6" />
          </svg>

          <div className="relative flex h-full flex-col items-center px-[8cqw] pt-[9cqw] pb-[7cqw] text-center">
            <p className="font-invite-instrument text-[2.9cqw] font-semibold tracking-[0.3em] text-[#a9d4fa] uppercase">
              You&rsquo;re invited
            </p>

            <p className="mt-[6.5cqw] font-invite-playfair text-[11.8cqw] leading-[0.95] font-medium tracking-[-0.02em] italic">
              Maya <span className="not-italic text-[#a9d4fa]">&amp;</span>
              <br />
              Theo
            </p>

            <div aria-hidden="true" className="mt-[5.5cqw] h-px w-[24%] bg-[#fceed7]/30" />

            <p className="mt-[4cqw] font-invite-instrument text-[3.05cqw] tracking-[0.12em] text-[#fceed7]/80 uppercase">
              June 14 at four in the afternoon
            </p>
            <p className="mt-[1.4cqw] font-invite-cormorant text-[4.3cqw] leading-tight italic text-[#fceed7]/70">
              The Old Olive Garden, Ravello
            </p>

            <div className="mt-auto w-full">
              <p className="mb-[2.3cqw] font-invite-instrument text-[2.6cqw] font-semibold tracking-[0.26em] text-[#fceed7]/[0.55] uppercase">
                Reserved for
              </p>
              <div className="relative rounded-[7px] bg-[#52a6f1] px-[4cqw] py-[3.4cqw] text-[#2b1810] shadow-[0_7px_0_rgba(20,11,7,0.35)]">
                <span
                  key={currentName}
                  className="fan-name block truncate font-invite-playfair text-[7.2cqw] leading-none font-semibold tracking-[-0.015em]"
                >
                  {currentName}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Floating proof-of-work note */}
        <div
          className="fan-note absolute top-[0%] right-[2%] z-30 flex items-center gap-2.5 rounded-2xl border border-border bg-card px-3.5 py-3 text-card-foreground shadow-[0_18px_36px_-18px_rgba(68,41,28,0.35)] sm:gap-3 sm:px-4"
          style={{ "--note-rot": "3.5deg", animationDelay: "0.9s" } as CssVars}
        >
          <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-sky text-espresso">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="text-[0.8125rem] leading-tight font-semibold">
              248 invites, personalized
            </span>
            <span className="text-xs leading-tight text-muted-foreground">
              Ready as PNG, JPG &amp; PDF
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
