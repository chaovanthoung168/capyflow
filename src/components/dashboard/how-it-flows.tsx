const STEPS = [
  {
    number: "1",
    title: "Add your design and list",
    body: "Drop in one invitation template and a spreadsheet of guests. CapyFlow reads the columns and picks the name column for you.",
    tags: ["JPG or PNG", "XLSX or CSV"],
  },
  {
    number: "2",
    title: "Make the name yours",
    body: "Choose a typeface, color, and alignment. Drag the name straight onto the preview until it sits exactly where it belongs.",
    tags: ["Drag to place", "Live preview"],
  },
  {
    number: "3",
    title: "Generate and download",
    body: "Render every guest in one pass, then take files one by one or grab the whole set as a single ZIP.",
    tags: ["JPG, PNG, PDF", "One ZIP"],
  },
];

export function HowItFlows() {
  return (
    <section id="how-it-works" className="scroll-mt-24 py-10 sm:py-14">
      <div className="mx-auto w-full max-w-[1180px] px-4 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col gap-3 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
          <h2 className="font-display max-w-[14ch] text-[clamp(2rem,3.9vw,3.1rem)] leading-[1.02] font-bold tracking-[-0.045em]">
            Three steps, then it&rsquo;s done.
          </h2>
          <p className="max-w-sm text-[0.975rem] leading-relaxed text-muted-foreground sm:text-right">
            No timeline to learn. Upload what you have, adjust with the live preview,
            and export the batch.
          </p>
        </div>

        <div className="relative rounded-[32px] border border-border bg-card px-6 py-9 shadow-[0_1px_0_0_rgba(68,41,28,0.05)] sm:px-10 sm:py-11">
          <div
            aria-hidden="true"
            className="absolute top-[3.85rem] right-[16.6%] left-[16.6%] hidden border-t border-dashed border-border md:block"
          />

          <ol className="relative grid gap-10 md:grid-cols-3 md:gap-8">
            {STEPS.map((step) => (
              <li key={step.number} className="flex flex-col">
                <span className="font-display relative z-10 flex size-12 items-center justify-center rounded-full bg-sky text-xl font-bold text-espresso ring-8 ring-card">
                  {step.number}
                </span>
                <h3 className="font-display mt-5 text-[1.35rem] leading-tight font-semibold tracking-[-0.025em]">
                  {step.title}
                </h3>
                <p className="mt-2.5 max-w-[21rem] text-[0.95rem] leading-relaxed text-muted-foreground">
                  {step.body}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {step.tags.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center rounded-full border border-border bg-background px-3 py-1 text-xs font-medium text-muted-foreground"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
