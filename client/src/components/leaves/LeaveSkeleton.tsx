import { motion } from "framer-motion";

const skeletonRows = Array.from({
  length: 6,
});

const LeaveSkeleton = () => {
  return (
    <div className="overflow-hidden">
      <div className="hidden border-b border-slate-200/70 bg-slate-50/80 px-6 py-4 lg:grid lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_160px] lg:gap-4">
        {Array.from({
          length: 6,
        }).map((_, index) => (
          <div
            key={index}
            className="h-3 w-20 animate-pulse rounded-full bg-slate-200"
          />
        ))}
      </div>

      <div className="divide-y divide-slate-200/70">
        {skeletonRows.map((_, index) => (
          <motion.div
            key={index}
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            transition={{
              duration: 0.3,
              delay: index * 0.05,
            }}
            className="grid gap-4 px-5 py-5 sm:px-6 lg:grid-cols-[1.5fr_1fr_1fr_1fr_1fr_160px] lg:items-center"
          >
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 animate-pulse rounded-2xl bg-slate-200" />

              <div className="space-y-2">
                <div className="h-3.5 w-32 animate-pulse rounded-full bg-slate-200" />

                <div className="h-3 w-24 animate-pulse rounded-full bg-slate-100" />
              </div>
            </div>

            <div className="space-y-2">
              <div className="h-3 w-16 animate-pulse rounded-full bg-slate-200" />

              <div className="h-3 w-24 animate-pulse rounded-full bg-slate-100" />
            </div>

            <div className="space-y-2">
              <div className="h-3 w-20 animate-pulse rounded-full bg-slate-200" />

              <div className="h-3 w-16 animate-pulse rounded-full bg-slate-100" />
            </div>

            <div className="h-7 w-24 animate-pulse rounded-full bg-slate-200" />

            <div className="h-3 w-20 animate-pulse rounded-full bg-slate-200" />

            <div className="flex gap-2">
              <div className="h-9 w-16 animate-pulse rounded-xl bg-slate-200" />

              <div className="h-9 w-16 animate-pulse rounded-xl bg-slate-100" />
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default LeaveSkeleton;