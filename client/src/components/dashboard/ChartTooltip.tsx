import type {
  NameType,
  ValueType,
} from "recharts/types/component/DefaultTooltipContent";

type TooltipPayloadItem = {
  name?: NameType;
  value?: ValueType;
  color?: string;
  dataKey?: string | number;
};

type ChartTooltipProps = {
  active?: boolean;
  label?: string | number;
  payload?: TooltipPayloadItem[];
  title?: string;
  valueSuffix?: string;
};

const formatValue = (
  value?: ValueType,
  suffix = "",
) => {
  if (Array.isArray(value)) {
    return `${value.join(" - ")}${suffix}`;
  }

  if (
    typeof value === "number" &&
    Number.isFinite(value)
  ) {
    return `${value.toLocaleString()}${suffix}`;
  }

  return `${value ?? 0}${suffix}`;
};

const ChartTooltip = ({
  active,
  label,
  payload,
  title,
  valueSuffix = "",
}: ChartTooltipProps) => {
  if (
    !active ||
    !payload ||
    payload.length === 0
  ) {
    return null;
  }

  return (
    <div className="min-w-[190px] rounded-2xl border border-white/70 bg-slate-950/95 p-4 text-white shadow-[0_18px_45px_rgba(15,23,42,0.28)] backdrop-blur-2xl">
      <div className="mb-3">
        {title && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-indigo-300">
            {title}
          </p>
        )}

        <p className="mt-1 text-sm font-semibold text-white">
          {label || "Overview"}
        </p>
      </div>

      <div className="space-y-2.5">
        {payload.map((item, index) => (
          <div
            key={`${String(
              item.dataKey ?? item.name,
            )}-${index}`}
            className="flex items-center justify-between gap-5"
          >
            <div className="flex min-w-0 items-center gap-2">
              <span
                className="h-2.5 w-2.5 shrink-0 rounded-full shadow-[0_0_12px_currentColor]"
                style={{
                  color:
                    item.color ||
                    "#818cf8",
                  backgroundColor:
                    item.color ||
                    "#818cf8",
                }}
              />

              <span className="truncate text-xs font-medium capitalize text-slate-300">
                {String(
                  item.name ||
                    item.dataKey ||
                    "Value",
                )}
              </span>
            </div>

            <span className="shrink-0 text-sm font-bold text-white">
              {formatValue(
                item.value,
                valueSuffix,
              )}
            </span>
          </div>
        ))}
      </div>

      <div className="mt-3 h-px bg-gradient-to-r from-transparent via-white/15 to-transparent" />

      <p className="mt-3 text-[10px] text-slate-400">
        Hover across the chart to compare
        values.
      </p>
    </div>
  );
};

export default ChartTooltip;