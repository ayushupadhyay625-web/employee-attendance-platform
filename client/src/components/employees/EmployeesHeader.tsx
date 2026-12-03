import {
  AddRounded,
  AutoAwesomeRounded,
  GroupsOutlined,
  PersonAddAltRounded,
} from "@mui/icons-material";
import { motion } from "framer-motion";

type EmployeesHeaderProps = {
  totalEmployees: number;
  activeEmployees: number;
  onAddEmployee: () => void;
};

const EmployeesHeader = ({
  totalEmployees,
  activeEmployees,
  onAddEmployee,
}: EmployeesHeaderProps) => {
  return (
    <motion.section
      initial={{
        opacity: 0,
        y: -18,
      }}
      animate={{
        opacity: 1,
        y: 0,
      }}
      transition={{
        duration: 0.45,
        ease: "easeOut",
      }}
      className="relative overflow-hidden rounded-[30px] border border-white/70 bg-white/78 p-6 shadow-[0_22px_60px_rgba(15,23,42,0.09)] backdrop-blur-2xl lg:p-8"
    >
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-indigo-500/12 blur-[95px]" />

      <div className="pointer-events-none absolute -bottom-28 left-12 h-64 w-64 rounded-full bg-cyan-500/10 blur-[90px]" />

      <div className="relative z-10 flex flex-col gap-7 xl:flex-row xl:items-center xl:justify-between">
        <div className="max-w-3xl">
          <motion.div
            initial={{
              opacity: 0,
              x: -12,
            }}
            animate={{
              opacity: 1,
              x: 0,
            }}
            transition={{
              delay: 0.12,
              duration: 0.4,
            }}
            className="inline-flex items-center gap-2 rounded-full bg-indigo-500/10 px-3 py-1.5"
          >
            <AutoAwesomeRounded className="!text-[18px] text-indigo-600" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.14em] text-indigo-700">
              Workforce Directory
            </span>
          </motion.div>

          <h1 className="mt-4 text-3xl font-bold tracking-[-0.035em] text-slate-900 lg:text-4xl">
            Employee Management
          </h1>

          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-500">
            Add, edit, search, organize, and manage every employee account
            from one central HR workspace.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <div className="inline-flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/65 px-4 py-3 shadow-sm backdrop-blur-xl">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-500 to-blue-600 text-white shadow-lg shadow-indigo-500/20">
                <GroupsOutlined className="!text-[21px]" />
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Total workforce
                </p>

                <p className="mt-1 text-sm font-bold text-slate-800">
                  {totalEmployees} employees
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-3 rounded-2xl border border-slate-200/70 bg-white/65 px-4 py-3 shadow-sm backdrop-blur-xl">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow-lg shadow-emerald-500/20">
                <PersonAddAltRounded className="!text-[21px]" />
              </div>

              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.12em] text-slate-400">
                  Active accounts
                </p>

                <p className="mt-1 text-sm font-bold text-slate-800">
                  {activeEmployees} active
                </p>
              </div>
            </div>
          </div>
        </div>

        <motion.button
          type="button"
          onClick={onAddEmployee}
          whileHover={{
            y: -3,
            scale: 1.02,
          }}
          whileTap={{
            scale: 0.97,
          }}
          className="group relative inline-flex min-h-[58px] items-center justify-center gap-3 overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 to-blue-600 px-6 py-4 font-semibold text-white shadow-lg shadow-indigo-500/25"
        >
          <span className="pointer-events-none absolute inset-y-0 -left-1/2 w-1/3 rotate-12 bg-gradient-to-r from-transparent via-white/60 to-transparent opacity-0 transition-all duration-700 group-hover:left-[120%] group-hover:opacity-100" />

          <span className="relative z-10 flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
            <AddRounded className="!text-[22px]" />
          </span>

          <span className="relative z-10">Add Employee</span>
        </motion.button>
      </div>
    </motion.section>
  );
};

export default EmployeesHeader;