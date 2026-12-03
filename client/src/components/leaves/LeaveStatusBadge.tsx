import {
  CancelOutlined,
  CheckCircleOutlineRounded,
  HourglassTopRounded,
} from "@mui/icons-material";

export type LeaveStatus =
  | "pending"
  | "approved"
  | "rejected";

type LeaveStatusBadgeProps = {
  status: LeaveStatus;
};

const statusConfig: Record<
  LeaveStatus,
  {
    label: string;
    className: string;
    icon: React.ReactNode;
  }
> = {
  pending: {
    label: "Pending",
    className:
      "border-amber-200 bg-amber-50 text-amber-700",
    icon: (
      <HourglassTopRounded className="!text-[15px]" />
    ),
  },

  approved: {
    label: "Approved",
    className:
      "border-emerald-200 bg-emerald-50 text-emerald-700",
    icon: (
      <CheckCircleOutlineRounded className="!text-[15px]" />
    ),
  },

  rejected: {
    label: "Rejected",
    className:
      "border-rose-200 bg-rose-50 text-rose-700",
    icon: (
      <CancelOutlined className="!text-[15px]" />
    ),
  },
};

const LeaveStatusBadge = ({
  status,
}: LeaveStatusBadgeProps) => {
  const config = statusConfig[status];

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-bold ${config.className}`}
    >
      {config.icon}
      {config.label}
    </span>
  );
};

export default LeaveStatusBadge;