const PLACEHOLDERS = 6;

export default function BlogLoading() {
  return (
    <div aria-busy aria-label="Loading articles">
      <section className="bg-navy py-12 sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="h-3 w-12 animate-pulse rounded bg-white/20" />
          <div className="mt-4 h-8 w-64 max-w-full animate-pulse rounded bg-white/20" />
        </div>
      </section>
      <section className="bg-off-white py-12 sm:py-16">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-4 sm:grid-cols-2 sm:gap-6 sm:px-6 lg:grid-cols-3 lg:px-8">
          {Array.from({ length: PLACEHOLDERS }, (_, i) => (
            <div key={i} className="overflow-hidden rounded-xl border border-[#E2E8F0] bg-white">
              <div className="aspect-[1200/630] animate-pulse bg-slate-200" />
              <div className="space-y-3 p-5">
                <div className="h-3 w-20 animate-pulse rounded bg-slate-200" />
                <div className="h-5 w-4/5 animate-pulse rounded bg-slate-200" />
                <div className="h-3 w-full animate-pulse rounded bg-slate-100" />
                <div className="h-3 w-2/3 animate-pulse rounded bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
