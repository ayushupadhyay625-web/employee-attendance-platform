import { motion } from "framer-motion";

type AttendanceSkeletonProps = {
  rows?: number;
};

const AttendanceSkeleton = ({
  rows = 6,
}: AttendanceSkeletonProps) => {
  return (
    <div className="overflow-hidden">
      <div className="hidden min-w-[1080px] grid-cols-[1.7fr_1fr_0.8fr_0.8fr_0.8fr_0.8fr_0.8fr_0.8fr] gap-4 border-b border-slate-200/70 bg-slate-50/70 px-6 py-4 lg:grid">
        {Array.from({ length: 8 }).map((_, index) => (
          <div
            key={index}
            className="h-3 w-20 animate-pulse rounded-full bg-slate-200"
          />
        ))}
      </div>

      <div className="divide-y divide-slate-200/70">
        {Array.from({ length: rows }).map((_, rowIndex) => (
          <motion.div
            key={rowIndex}
            initial={{
              opacity: 0,
            }}
            animate={{
              opacity: 1,
            }}
            transition={{
              delay: rowIndex * 0.05,
              duration: 0.25,
            }}
            className="grid gap-4 px-5 py-5 sm:px-6 lg:min-w-[1080px] lg:grid-cols-[1.7fr_1fr_0.8fr_0.8fr_0.8fr_0.8fr_0.8fr_0.8fr] lg:items-center"
          >
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 shrink-0 animate-pulse rounded-2xl bg-slate-200" />

              <div className="min-w-0 flex-1 space-y-2">
                <div className="h-3.5 w-32 animate-pulse rounded-full bg-slate-200" />
                <div className="h-2.5 w-20 animate-pulse rounded-full bg-slate-100" />
              </div>
            </div>

            <div className="h-7 w-24 animate-pulse rounded-full bg-slate-100" />

            <div className="h-3 w-20 animate-pulse rounded-full bg-slate-200" />

            <div className="h-3 w-16 animate-pulse rounded-full bg-slate-200" />

            <div className="h-3 w-16 animate-pulse rounded-full bg-slate-200" />

            <div className="space-y-2">
              <div className="h-3 w-14 animate-pulse rounded-full bg-slate-200" />
              <div className="h-1.5 w-full animate-pulse rounded-full bg-slate-100" />
            </div>

            <div className="h-7 w-20 animate-pulse rounded-full bg-slate-100" />

            <div className="h-7 w-20 animate-pulse rounded-full bg-slate-100" />
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default AttendanceSkeleton;