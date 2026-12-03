import { motion } from "framer-motion";

const EmployeesSkeleton = () => {
  return (
    <div className="space-y-4 p-4 sm:p-5">
      {Array.from({ length: 7 }).map((_, index) => (
        <motion.div
          key={index}
          initial={{
            opacity: 0,
            y: 10,
          }}
          animate={{
            opacity: 1,
            y: 0,
          }}
          transition={{
            duration: 0.3,
            delay: index * 0.05,
          }}
          className="grid min-h-[84px] grid-cols-[minmax(220px,1.5fr)_repeat(5,minmax(120px,1fr))_170px] items-center gap-4 rounded-2xl border border-slate-100 bg-white/70 px-4 py-3"
        >
          <div className="flex items-center gap-3">
            <div className="h-11 w-11 shrink-0 animate-pulse rounded-2xl bg-slate-200" />

            <div className="min-w-0 flex-1 space-y-2">
              <div className="h-3.5 w-32 animate-pulse rounded-full bg-slate-200" />
              <div className="h-3 w-44 animate-pulse rounded-full bg-slate-100" />
            </div>
          </div>

          <div className="h-8 w-24 animate-pulse rounded-full bg-slate-100" />
          <div className="h-8 w-28 animate-pulse rounded-full bg-slate-100" />
          <div className="h-3.5 w-28 animate-pulse rounded-full bg-slate-100" />
          <div className="h-8 w-24 animate-pulse rounded-full bg-slate-100" />
          <div className="h-8 w-20 animate-pulse rounded-full bg-slate-100" />

          <div className="flex gap-2">
            <div className="h-9 w-16 animate-pulse rounded-xl bg-slate-100" />
            <div className="h-9 w-24 animate-pulse rounded-xl bg-slate-100" />
          </div>
        </motion.div>
      ))}
    </div>
  );
};

export default EmployeesSkeleton;