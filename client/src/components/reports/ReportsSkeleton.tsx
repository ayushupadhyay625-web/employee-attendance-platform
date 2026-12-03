const ReportsSkeleton = () => {
  return (
    <div className="space-y-6">
      <section className="animate-pulse rounded-[30px] border border-slate-200 bg-slate-100 p-6 sm:p-8">
        <div className="flex flex-col gap-8 xl:flex-row xl:items-center xl:justify-between">
          <div className="space-y-4">
            <div className="h-7 w-40 rounded-full bg-slate-200" />
            <div className="h-10 max-w-xl rounded-2xl bg-slate-200" />
            <div className="h-4 max-w-2xl rounded-full bg-slate-200" />
            <div className="h-4 max-w-lg rounded-full bg-slate-200" />
          </div>

          <div className="grid gap-3 sm:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-20 min-w-[110px] rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-[24px] border border-slate-100 bg-white p-5"
          >
            <div className="flex items-start justify-between">
              <div className="h-12 w-12 rounded-2xl bg-slate-200" />
              <div className="h-6 w-14 rounded-full bg-slate-100" />
            </div>

            <div className="mt-6 h-4 w-28 rounded-full bg-slate-200" />
            <div className="mt-3 h-8 w-20 rounded-xl bg-slate-200" />
            <div className="mt-3 h-3 w-full rounded-full bg-slate-100" />
          </div>
        ))}
      </section>

      <section className="animate-pulse rounded-[28px] border border-slate-100 bg-white p-5">
        <div className="grid gap-4 xl:grid-cols-[1fr_auto]">
          <div className="h-12 rounded-2xl bg-slate-100" />

          <div className="flex flex-wrap gap-3">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="h-12 w-36 rounded-xl bg-slate-100"
              />
            ))}
          </div>
        </div>
      </section>

      <section className="grid gap-6 xl:grid-cols-2">
        {Array.from({ length: 2 }).map((_, sectionIndex) => (
          <div
            key={sectionIndex}
            className="animate-pulse rounded-[28px] border border-slate-100 bg-white p-6"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-slate-200" />

                <div className="space-y-2">
                  <div className="h-5 w-40 rounded-full bg-slate-200" />
                  <div className="h-3 w-56 rounded-full bg-slate-100" />
                </div>
              </div>

              <div className="h-16 w-24 rounded-2xl bg-slate-100" />
            </div>

            <div className="mt-7 space-y-5">
              {Array.from({ length: 5 }).map((_, rowIndex) => (
                <div key={rowIndex} className="space-y-2">
                  <div className="flex justify-between">
                    <div className="h-3 w-24 rounded-full bg-slate-200" />
                    <div className="h-3 w-12 rounded-full bg-slate-100" />
                  </div>

                  <div className="h-3 rounded-full bg-slate-100" />
                </div>
              ))}
            </div>
          </div>
        ))}
      </section>

      <section className="animate-pulse rounded-[28px] border border-slate-100 bg-white">
        <div className="flex items-center justify-between border-b border-slate-100 p-6">
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 rounded-2xl bg-slate-200" />

            <div className="space-y-2">
              <div className="h-5 w-44 rounded-full bg-slate-200" />
              <div className="h-3 w-64 rounded-full bg-slate-100" />
            </div>
          </div>

          <div className="h-7 w-28 rounded-full bg-slate-100" />
        </div>

        <div className="space-y-3 p-6">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-2xl border border-slate-100 p-4 lg:grid-cols-8"
            >
              <div className="h-12 rounded-xl bg-slate-200 lg:col-span-2" />
              <div className="h-12 rounded-xl bg-slate-100" />
              <div className="h-12 rounded-xl bg-slate-100" />
              <div className="h-12 rounded-xl bg-slate-100" />
              <div className="h-12 rounded-xl bg-slate-100" />
              <div className="h-12 rounded-xl bg-slate-100" />
              <div className="h-12 rounded-xl bg-slate-100" />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

export default ReportsSkeleton;