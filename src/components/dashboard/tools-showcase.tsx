import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Check,
  Droplets,
  ShieldCheck,
  Type,
} from "lucide-react";

const UPCOMING_TOOLS = [
  {
    title: "Bulk Watermark",
    description:
      "Protect previews with a text or image watermark, placed the same way on every file.",
    status: "Next up",
    icon: Droplets,
  },
  {
    title: "Bulk Text Overlay",
    description:
      "Add the same caption, label, or price tag to hundreds of images in one pass.",
    status: "Planned",
    icon: Type,
  },
];

const SAMPLE_ROWS = [
  { name: "Adaeze Okafor", active: true },
  { name: "Mateo Silva", active: false },
  { name: "Priya Raman", active: false },
  { name: "Lucas Moreau", active: false },
];

export function ToolsShowcase() {
  return (
    <section id="tools" className="scroll-mt-24 py-10 sm:py-14">
      <div className="mx-auto w-full max-w-[1180px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display max-w-[14ch] text-[clamp(2rem,3.9vw,3.1rem)] leading-[1.02] font-bold tracking-[-0.045em]">
            Pick your next batch.
          </h2>
          <p className="max-w-sm text-[0.975rem] leading-relaxed text-muted-foreground sm:text-right">
            Two tools are ready today. Two more are on the bench, built on the same
            local-first engine.
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Live tool: invitations */}
          <Link
            href="/invitations"
            className="group relative flex min-h-[460px] flex-col overflow-hidden rounded-[32px] bg-cocoa p-7 text-cream shadow-[0_28px_60px_-38px_rgba(45,24,14,0.7)] transition-transform duration-300 hover:-translate-y-1 sm:p-10"
          >
            <div
              aria-hidden="true"
              className="absolute -top-[78px] -right-[78px] hidden size-[280px] rounded-full bg-sky md:block lg:hidden xl:block"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 240 240"
              className="absolute -top-[46px] -right-[46px] hidden size-[216px] text-espresso/25 md:block lg:hidden xl:block"
              fill="none"
            >
              <circle cx="120" cy="120" r="150" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="120" cy="120" r="120" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="120" cy="120" r="90" stroke="currentColor" strokeWidth="1.5" />
            </svg>

            <span className="relative inline-flex w-fit items-center gap-1.5 rounded-full bg-sky px-3 py-1 text-xs font-bold tracking-[0.01em] text-espresso">
              <span className="size-1.5 rounded-full bg-espresso" aria-hidden="true" />
              Available now
            </span>

            <h3 className="font-display relative mt-6 max-w-[10ch] text-[2.1rem] leading-[0.98] font-bold tracking-[-0.045em] sm:text-[2.65rem]">
              Personalized Invitations
            </h3>

            <p className="relative mt-4 max-w-[16.5rem] text-[0.975rem] leading-relaxed text-cream/80">
              Turn one invitation design into a full guest list of ready-to-send JPGs,
              PNGs, and PDFs. Names land exactly where you place them.
            </p>

            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[132px] right-6 hidden w-[196px] rotate-[4deg] rounded-2xl bg-paper p-4 text-cocoa shadow-[0_22px_40px_-18px_rgba(28,15,9,0.55)] transition-transform duration-500 group-hover:-translate-x-1.5 group-hover:rotate-[2.5deg] md:block lg:hidden xl:block"
            >
              <div className="mb-3 flex items-center justify-between">
                <span className="text-[0.7rem] font-semibold text-cocoa/65">
                  248 names ready
                </span>
                <span className="flex size-5 items-center justify-center rounded-full bg-sky text-espresso">
                  <Check className="size-3" strokeWidth={3} />
                </span>
              </div>
              <ul className="space-y-1.5">
                {SAMPLE_ROWS.map((row) => (
                  <li
                    key={row.name}
                    className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 font-invite-playfair text-[0.86rem] leading-none font-medium ${
                      row.active
                        ? "bg-sky text-espresso"
                        : "bg-cocoa/[0.06] text-cocoa/[0.85]"
                    }`}
                  >
                    <span className="truncate">{row.name}</span>
                    <Check className="size-3.5 shrink-0" strokeWidth={2.5} />
                  </li>
                ))}
              </ul>
            </div>

            <div className="relative mt-auto flex items-end justify-between gap-4 pt-10 md:pt-12">
              <span className="inline-flex h-12 items-center gap-2 rounded-full bg-sky px-6 text-[0.9375rem] font-semibold text-espresso shadow-[0_1px_0_0_rgba(43,24,16,0.25)] transition-colors group-hover:bg-[#3f95e6]">
                Open invitation studio
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
              <span className="hidden max-w-[9rem] text-right text-xs leading-relaxed text-cream/[0.6] sm:block">
                Spreadsheet in, finished files out.
              </span>
            </div>
          </Link>

          {/* Live tool: bulk logo overlay */}
          <Link
            href="/logo-overlay"
            className="group relative flex min-h-[460px] flex-col overflow-hidden rounded-[32px] border border-sky/30 bg-sky-soft p-7 text-espresso shadow-[0_28px_60px_-42px_rgba(47,127,212,0.5)] transition-transform duration-300 hover:-translate-y-1 dark:border-sky/20 dark:bg-[#1c2f42] dark:text-[#f8efdf] dark:shadow-[0_28px_60px_-38px_rgba(0,0,0,0.65)] sm:p-10"
          >
            <div
              aria-hidden="true"
              className="absolute -top-[78px] -right-[78px] hidden size-[264px] rounded-full bg-sky/25 md:block lg:hidden xl:block"
            />
            <svg
              aria-hidden="true"
              viewBox="0 0 240 240"
              className="absolute -top-[50px] -right-[50px] hidden size-[208px] text-espresso/15 md:block lg:hidden xl:block"
              fill="none"
            >
              <circle cx="120" cy="120" r="140" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="120" cy="120" r="112" stroke="currentColor" strokeWidth="1.5" />
              <circle cx="120" cy="120" r="84" stroke="currentColor" strokeWidth="1.5" />
            </svg>

            <span className="relative inline-flex w-fit items-center gap-1.5 rounded-full bg-espresso px-3 py-1 text-xs font-bold tracking-[0.01em] text-cream dark:bg-sky dark:text-espresso">
              <span className="size-1.5 rounded-full bg-current" aria-hidden="true" />
              Available now
            </span>

            <h3 className="font-display relative mt-6 max-w-[10ch] text-[2.1rem] leading-[0.98] font-bold tracking-[-0.045em] sm:text-[2.65rem]">
              Bulk Logo Overlay
            </h3>

            <p className="relative mt-4 max-w-[17rem] text-[0.975rem] leading-relaxed text-espresso/75 dark:text-cream/80">
              Drop in your logo once and stamp it onto a whole folder of photos with
              matching size, margins, opacity, and rotation.
            </p>

            {/* Mock branded photo: a print with the logo stamped bottom-right */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute top-[132px] right-6 hidden w-[196px] rotate-[4deg] rounded-2xl bg-white p-2.5 shadow-[0_22px_40px_-18px_rgba(40,24,14,0.5)] ring-1 ring-black/10 transition-transform duration-500 group-hover:-translate-x-1.5 group-hover:rotate-[2.5deg] md:block lg:hidden xl:block"
            >
              <div className="relative overflow-hidden rounded-xl">
                <svg viewBox="0 0 240 180" className="block h-auto w-full">
                  <rect width="240" height="180" fill="#BFDDF8" />
                  <circle cx="178" cy="46" r="22" fill="#FCEED7" />
                  <path d="M0 132 L62 62 L102 104 L138 72 L240 146 V180 H0Z" fill="#44291C" />
                  <path
                    d="M0 148 C40 132 80 160 122 148 C164 136 204 158 240 142 V180 H0Z"
                    fill="#52A6F1"
                  />
                  <path
                    d="M0 160 C42 146 84 168 128 158 C172 148 208 164 240 154 V180 H0Z"
                    fill="#FCEED7"
                  />
                </svg>
                <Image
                  src="/logo/CopyFlow_logo_small.png"
                  alt=""
                  width={225}
                  height={192}
                  className="absolute right-2 bottom-2 h-9 w-auto opacity-95 drop-shadow-[0_2px_4px_rgba(28,16,10,0.35)]"
                />
              </div>
            </div>

            <div className="relative mt-auto flex items-end justify-between gap-4 pt-10 md:pt-12">
              <span className="inline-flex h-12 items-center gap-2 rounded-full bg-cocoa px-6 text-[0.9375rem] font-semibold text-cream shadow-[0_1px_0_0_rgba(43,24,16,0.25)] transition-colors group-hover:bg-espresso dark:bg-sky dark:text-espresso dark:group-hover:bg-[#3f95e6]">
                Open logo studio
                <ArrowRight
                  className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </span>
              <span className="hidden max-w-[9rem] text-right text-xs leading-relaxed text-espresso/60 dark:text-cream/60 sm:block">
                Many photos in, branded photos out.
              </span>
            </div>
          </Link>
        </div>

        {/* Upcoming tools */}
        <div className="mt-6 rounded-[32px] border border-border bg-card p-6 sm:p-8">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h3 className="font-display text-xl font-semibold tracking-[-0.025em]">
                Next on the bench
              </h3>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Two more tools are being built on the same local-first engine.
              </p>
            </div>
          </div>

          <ul className="mt-5 grid gap-x-8 gap-y-5 sm:grid-cols-2">
            {UPCOMING_TOOLS.map((tool) => {
              const Icon = tool.icon;
              return (
                <li key={tool.title} className="flex gap-4">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-secondary text-primary">
                    <Icon className="size-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                      <h4 className="text-[0.975rem] font-semibold text-foreground">
                        {tool.title}
                      </h4>
                      <span className="rounded-full border border-border px-2 py-0.5 text-[0.6875rem] font-medium text-muted-foreground">
                        {tool.status}
                      </span>
                    </div>
                    <p className="mt-1.5 max-w-[24rem] text-sm leading-relaxed text-muted-foreground">
                      {tool.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <p className="mt-5 flex items-start gap-2.5 rounded-2xl bg-secondary/60 px-4 py-3 text-[0.8125rem] leading-relaxed text-muted-foreground">
            <ShieldCheck
              className="mt-0.5 size-4 shrink-0 text-primary"
              aria-hidden="true"
            />
            Every upcoming tool will process files on your device, just like the two
            live studios.
          </p>
        </div>
      </div>
    </section>
  );
}
