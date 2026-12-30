import { Check } from "lucide-react";

const PROMISES = [
  {
    title: "No uploads",
    body: "Canvas, ExcelJS, jsPDF, and JSZip all run right here in your browser tab.",
  },
  {
    title: "No account",
    body: "Open the studio and start working. There is nothing to sign up for or verify.",
  },
  {
    title: "No leftovers",
    body: "Clear the workspace and every photo, template, list, and generated file is released.",
  },
];

export function PrivacyBand() {
  return (
    <section id="privacy" className="scroll-mt-24 py-10 sm:py-14">
      <div className="mx-auto w-full max-w-[1180px] px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[36px] bg-sky px-6 py-10 text-espresso shadow-[0_30px_80px_-44px_rgba(82,166,241,0.6)] sm:px-12 sm:py-14 lg:px-16">
          {/* Decorative rings */}
          <svg
            aria-hidden="true"
            viewBox="0 0 360 360"
            className="pointer-events-none absolute -bottom-[38%] -left-[10%] w-[380px] text-espresso/[0.15] sm:w-[460px]"
            fill="none"
          >
            <circle cx="180" cy="180" r="60" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="180" cy="180" r="100" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="180" cy="180" r="142" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="180" cy="180" r="178" stroke="currentColor" strokeWidth="1.5" />
          </svg>

          <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1.08fr)_minmax(0,0.92fr)] lg:gap-14">
            <div>
              <h2 className="font-display max-w-[11ch] text-[clamp(2.3rem,4.6vw,3.9rem)] leading-[0.96] font-bold tracking-[-0.05em]">
                Nothing leaves this tab.
              </h2>
              <p className="mt-5 max-w-[33rem] text-[1.02rem] leading-[1.7] text-espresso/80">
                CapyFlow runs entirely in your browser. Your templates, guest lists,
                photos, and finished files stay on your device from the first click to
                the final download.
              </p>
            </div>

            <div className="rounded-[28px] bg-espresso p-6 text-cream shadow-[0_24px_50px_-30px_rgba(5,10,18,0.7)] sm:p-7">
              <ul className="flex flex-col gap-5">
                {PROMISES.map((promise) => (
                  <li key={promise.title} className="flex gap-3.5">
                    <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-sky text-espresso">
                      <Check className="size-3.5" strokeWidth={3} aria-hidden="true" />
                    </span>
                    <div>
                      <p className="text-[0.975rem] font-semibold text-cream">
                        {promise.title}
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-cream/75">
                        {promise.body}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
