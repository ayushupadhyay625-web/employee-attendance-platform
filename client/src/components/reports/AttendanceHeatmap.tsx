import {
  CalendarDays,
  CheckCircle2,
  Clock3,
  Users,
} from "lucide-react";

import type { AttendanceTrendItem } from "../../pages/Reports";

type AttendanceHeatmapProps = {
  attendance: AttendanceTrendItem[];
};

type HeatmapDay = {
  date: string;
  present: number;
  absent: number;
  late: number;
  attendanceRate: number;
};

const heatmapColors = [
  "bg-slate-100",
  "bg-emerald-100",
  "bg-emerald-200",
  "bg-emerald-400",
  "bg-emerald-500",
];

const getColorLevel = (attendanceRate: number): number => {
  if (attendanceRate >= 90) return 4;
  if (attendanceRate >= 75) return 3;
  if (attendanceRate >= 50) return 2;
  if (attendanceRate > 0) return 1;

  return 0;
};

const formatDate = (value: string): string => {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return value;
  }

  return date.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const AttendanceHeatmap = ({
  attendance,
}: AttendanceHeatmapProps) => {
  const heatmapData: HeatmapDay[] = attendance.map((item) => {
    const present = Number(item.present || 0);
    const absent = Number(item.absent || 0);
    const late = Number(item.late || 0);
    const total = present + absent + late;

    const attendanceRate =
      total > 0 ? ((present + late) / total) * 100 : 0;

    return {
      date: String(item.date),
      present,
      absent,
      late,
      attendanceRate,
    };
  });

  const visibleDays = heatmapData.slice(-84);

  const averageAttendance =
    visibleDays.length > 0
      ? visibleDays.reduce(
          (total, day) => total + day.attendanceRate,
          0,
        ) / visibleDays.length
      : 0;

  const totalPresent = visibleDays.reduce(
    (total, day) => total + day.present,
    0,
  );

  const totalLate = visibleDays.reduce(
    (total, day) => total + day.late,
    0,
  );

  return (
    <section className="premium-card relative overflow-hidden rounded-[24px] border border-white/80 bg-white p-5 shadow-[0_16px_40px_rgba(66,78,124,0.10)]">
      <div className="pointer-events-none absolute -right-14 -top-14 h-40 w-40 rounded-full bg-emerald-100/60 blur-3xl" />

      <div className="premium-card-content relative z-10">
        <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-lg shadow-emerald-200">
              <CalendarDays size={20} />
            </div>

            <div>
              <h2 className="font-bold text-[#10194d]">
                Attendance Heatmap
              </h2>

              <p className="mt-1 text-xs text-slate-500">
                Daily workforce attendance intensity
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-2 self-start rounded-xl border border-emerald-100 bg-emerald-50 px-3 py-2 text-[11px] font-semibold text-emerald-700">
            <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
            Last {visibleDays.length || 0} Days
          </span>
        </div>

        {visibleDays.length === 0 ? (
          <div className="flex min-h-[230px] flex-col items-center justify-center text-center">
            <div className="grid h-14 w-14 place-items-center rounded-2xl bg-slate-100 text-slate-400">
              <CalendarDays size={24} />
            </div>

            <p className="mt-3 text-sm font-semibold text-slate-500">
              No attendance activity available
            </p>

            <p className="mt-1 max-w-[260px] text-xs leading-5 text-slate-400">
              Heatmap activity will appear after attendance records are
              available.
            </p>
          </div>
        ) : (
          <>
            <div className="mb-5 grid gap-3 sm:grid-cols-3">
              <div className="rounded-2xl border border-emerald-100 bg-emerald-50/70 p-3">
                <div className="flex items-center gap-2 text-emerald-700">
                  <CheckCircle2 size={15} />

                  <span className="text-[10px] font-bold uppercase tracking-wide">
                    Average Rate
                  </span>
                </div>

                <p className="mt-2 text-xl font-bold text-[#10194d]">
                  {averageAttendance.toFixed(1)}%
                </p>
              </div>

              <div className="rounded-2xl border border-blue-100 bg-blue-50/70 p-3">
                <div className="flex items-center gap-2 text-blue-700">
                  <Users size={15} />

                  <span className="text-[10px] font-bold uppercase tracking-wide">
                    Total Present
                  </span>
                </div>

                <p className="mt-2 text-xl font-bold text-[#10194d]">
                  {totalPresent}
                </p>
              </div>

              <div className="rounded-2xl border border-amber-100 bg-amber-50/70 p-3">
                <div className="flex items-center gap-2 text-amber-700">
                  <Clock3 size={15} />

                  <span className="text-[10px] font-bold uppercase tracking-wide">
                    Total Late
                  </span>
                </div>

                <p className="mt-2 text-xl font-bold text-[#10194d]">
                  {totalLate}
                </p>
              </div>
            </div>

            <div className="overflow-x-auto pb-2">
              <div className="grid min-w-[620px] grid-cols-12 gap-2">
                {visibleDays.map((day, index) => {
                  const level = getColorLevel(day.attendanceRate);

                  return (
                    <div
                      key={`${day.date}-${index}`}
                      className="group relative"
                    >
                      <div
                        className={`aspect-square cursor-pointer rounded-[6px] border border-white/70 shadow-sm transition-all duration-300 hover:z-20 hover:scale-125 hover:ring-2 hover:ring-emerald-200 ${heatmapColors[level]}`}
                        aria-label={`${formatDate(
                          day.date,
                        )}: ${day.attendanceRate.toFixed(
                          1,
                        )}% attendance`}
                      />

                      <div className="pointer-events-none absolute bottom-[calc(100%+10px)] left-1/2 z-30 hidden w-48 -translate-x-1/2 rounded-xl border border-slate-100 bg-white p-3 shadow-[0_14px_35px_rgba(15,23,42,0.18)] group-hover:block">
                        <p className="text-xs font-bold text-[#10194d]">
                          {formatDate(day.date)}
                        </p>

                        <div className="mt-2 space-y-1.5 text-[11px] text-slate-500">
                          <div className="flex items-center justify-between">
                            <span>Attendance</span>
                            <span className="font-bold text-emerald-600">
                              {day.attendanceRate.toFixed(1)}%
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span>Present</span>
                            <span className="font-semibold text-slate-700">
                              {day.present}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span>Absent</span>
                            <span className="font-semibold text-rose-600">
                              {day.absent}
                            </span>
                          </div>

                          <div className="flex items-center justify-between">
                            <span>Late</span>
                            <span className="font-semibold text-amber-600">
                              {day.late}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-5 flex flex-col gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:items-center sm:justify-between">
              <p className="text-[11px] text-slate-400">
                Hover over a day to view attendance details.
              </p>

              <div className="flex items-center gap-2 text-[10px] text-slate-400">
                <span>Less</span>

                {heatmapColors.map((color) => (
                  <span
                    key={color}
                    className={`h-3.5 w-3.5 rounded-sm border border-white shadow-sm ${color}`}
                  />
                ))}

                <span>More</span>
              </div>
            </div>
          </>
        )}
      </div>
    </section>
  );
};

export default AttendanceHeatmap;