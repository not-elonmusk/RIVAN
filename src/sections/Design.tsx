export function Design() {
  return (
    <section
      id="design"
      className="min-h-screen px-8 py-16"
    >
      <div className="mx-auto max-w-7xl flex flex-col gap-6">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-[12px] leading-none text-inkMuted">&lt;004&gt;</span>
          <span className="font-mono text-[12px] leading-none text-inkMuted">design</span>
        </div>

        <div className="border border-border rounded-md p-6 min-h-[280px] flex items-center justify-center text-center">
          <span className="font-mono text-[12px] text-inkMuted">
            configurator placeholder — phase 10 will populate this with the
            6 design decisions and derived efficiency/capex
          </span>
        </div>

        <div className="border border-border rounded-md p-6 min-h-[160px] flex items-center justify-center text-center">
          <span className="font-mono text-[12px] text-inkMuted">
            final architecture paragraph + export buttons (placeholders for
            phase 10)
          </span>
        </div>
      </div>
    </section>
  );
}
