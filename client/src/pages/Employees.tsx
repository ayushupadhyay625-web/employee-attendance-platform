import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  AdminPanelSettingsOutlined,
  BadgeOutlined,
  CheckCircleOutlineRounded,
  GridViewRounded,
  GroupsOutlined,
} from "@mui/icons-material";

import api from "../api/axios";

import EmployeesHeader from "../components/employees/EmployeesHeader";
import EmployeeStatCard from "../components/employees/EmployeeStatCard";
import EmployeesToolbar from "../components/employees/EmployeesToolbar";
import EmployeesSkeleton from "../components/employees/EmployeesSkeleton";
import EmployeesTable, {
  type EmployeePaginationData,
  type EmployeeRecord,
  type EmployeeRole,
} from "../components/employees/EmployeesTable";
import EmployeesGrid from "../components/employees/EmployeesGrid";
import EmployeeModal, {
  type EmployeeFormData,
} from "../components/employees/EmployeeModal";

interface EmployeeApiResponse {
  success: boolean;
  count?: number;
  employees?: EmployeeRecord[];
  data?: EmployeeRecord[];

  pagination?: Partial<EmployeePaginationData>;

  message?: string;
}

interface EmployeeOptionsResponse {
  success: boolean;

  data?: {
    departments?: string[];
    roles?: EmployeeRole[];
  };
}

type SortMode =
  | "newest"
  | "name"
  | "employeeId";

type ViewMode =
  | "table"
  | "grid";

const PAGE_SIZE_OPTIONS = [
  10,
  25,
  50,
  100,
];

const initialFormData: EmployeeFormData = {
  employeeId: "",
  name: "",
  email: "",
  department: "",
  designation: "",
  role: "employee",
  password: "",
};

const Employees = () => {
  const [
    employees,
    setEmployees,
  ] = useState<EmployeeRecord[]>([]);

  const [
    departments,
    setDepartments,
  ] = useState<string[]>([]);

  const [
    search,
    setSearch,
  ] = useState("");

  const [
    debouncedSearch,
    setDebouncedSearch,
  ] = useState("");

  const [
    departmentFilter,
    setDepartmentFilter,
  ] = useState("");

  const [
    roleFilter,
    setRoleFilter,
  ] = useState("");

  const [
    statusFilter,
    setStatusFilter,
  ] = useState("");

  const [
    page,
    setPage,
  ] = useState(1);

  const [
    limit,
    setLimit,
  ] = useState(25);

  const [
    pagination,
    setPagination,
  ] = useState<EmployeePaginationData>({
    page: 1,
    limit: 25,
    total: 0,
    pages: 1,
  });

  const [
    loading,
    setLoading,
  ] = useState(true);

  const [
    submitting,
    setSubmitting,
  ] = useState(false);

  const [
    updatingStatusId,
    setUpdatingStatusId,
  ] = useState<string | null>(null);

  const [
    message,
    setMessage,
  ] = useState("");

  const [
    error,
    setError,
  ] = useState("");

  const [
    showModal,
    setShowModal,
  ] = useState(false);

  const [
    editingEmployee,
    setEditingEmployee,
  ] = useState<EmployeeRecord | null>(
    null
  );

  const [
    formData,
    setFormData,
  ] = useState<EmployeeFormData>(
    initialFormData
  );

  const [
    sortMode,
    setSortMode,
  ] = useState<SortMode>("newest");

  const [
    viewMode,
    setViewMode,
  ] = useState<ViewMode>("table");

  /*
  |--------------------------------------------------------------------------
  | Search debounce
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    const timeoutId =
      window.setTimeout(() => {
        setDebouncedSearch(
          search.trim()
        );
      }, 350);

    return () => {
      window.clearTimeout(
        timeoutId
      );
    };
  }, [search]);

  /*
  |--------------------------------------------------------------------------
  | Reset pagination when filters change
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    setPage(1);
  }, [
    debouncedSearch,
    departmentFilter,
    roleFilter,
    statusFilter,
    limit,
  ]);

  /*
  |--------------------------------------------------------------------------
  | Load employee filter options
  |--------------------------------------------------------------------------
  */

  const fetchEmployeeOptions =
    useCallback(async () => {
      try {
        const response =
          await api.get<EmployeeOptionsResponse>(
            "/employees/options"
          );

        const nextDepartments =
          response.data.data
            ?.departments ?? [];

        setDepartments(
          Array.isArray(
            nextDepartments
          )
            ? nextDepartments
            : []
        );
      } catch (requestError) {
        console.error(
          "Unable to load employee options:",
          requestError
        );
      }
    }, []);

  useEffect(() => {
    void fetchEmployeeOptions();
  }, [fetchEmployeeOptions]);

  /*
  |--------------------------------------------------------------------------
  | Load employees
  |--------------------------------------------------------------------------
  */

  const fetchEmployees =
    useCallback(async () => {
      try {
        setLoading(true);
        setError("");

        const response =
          await api.get<EmployeeApiResponse>(
            "/employees",
            {
              params: {
                page,
                limit,

                search:
                  debouncedSearch ||
                  undefined,

                department:
                  departmentFilter ||
                  undefined,

                role:
                  roleFilter ||
                  undefined,

                isActive:
                  statusFilter ||
                  undefined,

                _ts: Date.now(),
              },
            }
          );

        const employeeList =
          response.data.employees ??
          response.data.data ??
          [];

        const nextEmployees =
          Array.isArray(employeeList)
            ? employeeList
            : [];

        setEmployees(
          nextEmployees
        );

        const receivedPagination =
          response.data.pagination;

        const total = Number(
          receivedPagination?.total ??
            response.data.count ??
            nextEmployees.length
        );

        const pages = Math.max(
          1,
          Number(
            receivedPagination?.pages ??
              Math.ceil(
                total / limit
              )
          )
        );

        setPagination({
          page: Number(
            receivedPagination?.page ??
              page
          ),

          limit: Number(
            receivedPagination?.limit ??
              limit
          ),

          total,
          pages,
        });

        if (page > pages) {
          setPage(pages);
        }
      } catch (
        requestError: any
      ) {
        console.error(
          "Unable to load employees:",
          requestError
        );

        setEmployees([]);

        setPagination({
          page: 1,
          limit,
          total: 0,
          pages: 1,
        });

        setError(
          requestError.response?.data
            ?.message ||
            "Unable to load employees."
        );
      } finally {
        setLoading(false);
      }
    }, [
      page,
      limit,
      debouncedSearch,
      departmentFilter,
      roleFilter,
      statusFilter,
    ]);

  useEffect(() => {
    void fetchEmployees();
  }, [fetchEmployees]);

  /*
  |--------------------------------------------------------------------------
  | Add and edit modal controls
  |--------------------------------------------------------------------------
  */

  const openAddModal = () => {
    setEditingEmployee(null);

    setFormData({
      ...initialFormData,
    });

    setError("");
    setMessage("");
    setShowModal(true);
  };

  const openEditModal = (
    employee: EmployeeRecord
  ) => {
    setEditingEmployee(
      employee
    );

    setFormData({
      employeeId:
        employee.employeeId,

      name:
        employee.name,

      email:
        employee.email,

      department:
        employee.department || "",

      designation:
        employee.designation || "",

      role:
        employee.role,

      password: "",
    });

    setError("");
    setMessage("");
    setShowModal(true);
  };

  const closeModal = () => {
    if (submitting) {
      return;
    }

    setShowModal(false);
    setEditingEmployee(null);

    setFormData({
      ...initialFormData,
    });

    setError("");
  };

  /*
  |--------------------------------------------------------------------------
  | Employee form handling
  |--------------------------------------------------------------------------
  */

  const handleInputChange = (
    field: keyof EmployeeFormData,
    value: string
  ) => {
    setFormData(
      (current) => ({
        ...current,
        [field]: value,
      })
    );
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const payload: Record<
        string,
        string
      > = {
        employeeId:
          formData.employeeId.trim(),

        name:
          formData.name.trim(),

        email:
          formData.email
            .trim()
            .toLowerCase(),

        department:
          formData.department.trim(),

        designation:
          formData.designation.trim(),

        role:
          formData.role,
      };

      if (
        !editingEmployee ||
        formData.password.trim()
      ) {
        payload.password =
          formData.password;
      }

      if (editingEmployee) {
        await api.put(
          `/employees/${editingEmployee._id}`,
          payload
        );

        setMessage(
          "Employee updated successfully."
        );
      } else {
        await api.post(
          "/employees",
          payload
        );

        setMessage(
          "Employee added successfully."
        );
      }

      setShowModal(false);
      setEditingEmployee(null);

      setFormData({
        ...initialFormData,
      });

      setPage(1);

      await Promise.all([
        fetchEmployees(),
        fetchEmployeeOptions(),
      ]);
    } catch (
      requestError: any
    ) {
      console.error(
        "Unable to save employee:",
        requestError
      );

      setError(
        requestError.response?.data
          ?.message ||
          "Unable to save employee."
      );
    } finally {
      setSubmitting(false);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Activate or deactivate employee
  |--------------------------------------------------------------------------
  */

  const toggleEmployeeStatus =
    async (
      employee: EmployeeRecord
    ) => {
      const nextStatus =
        !employee.isActive;

      const action =
        nextStatus
          ? "activate"
          : "deactivate";

      const confirmed =
        window.confirm(
          `Are you sure you want to ${action} ${employee.name}?`
        );

      if (!confirmed) {
        return;
      }

      try {
        setError("");
        setMessage("");

        setUpdatingStatusId(
          employee._id
        );

        await api.patch(
          `/employees/${employee._id}/status`,
          {
            isActive:
              nextStatus,
          }
        );

        setEmployees(
          (current) =>
            current.map(
              (item) =>
                item._id ===
                employee._id
                  ? {
                      ...item,
                      isActive:
                        nextStatus,
                    }
                  : item
            )
        );

        setMessage(
          `Employee ${
            nextStatus
              ? "activated"
              : "deactivated"
          } successfully.`
        );

        await fetchEmployeeOptions();
      } catch (
        requestError: any
      ) {
        console.error(
          "Unable to update employee status:",
          requestError
        );

        setError(
          requestError.response?.data
            ?.message ||
            "Unable to update employee status."
        );
      } finally {
        setUpdatingStatusId(
          null
        );
      }
    };
    /*
  |--------------------------------------------------------------------------
  | Sorting, pagination and statistics
  |--------------------------------------------------------------------------
  */

  const visiblePages =
    useMemo(() => {
      const totalPages =
        pagination.pages;

      const start = Math.max(
        1,
        Math.min(
          page - 2,
          totalPages - 4
        )
      );

      const end = Math.min(
        totalPages,
        start + 4
      );

      const pageNumbers: number[] =
        [];

      for (
        let currentPage = start;
        currentPage <= end;
        currentPage += 1
      ) {
        pageNumbers.push(
          currentPage
        );
      }

      return pageNumbers;
    }, [
      page,
      pagination.pages,
    ]);

  const sortedEmployees =
    useMemo(() => {
      const nextEmployees = [
        ...employees,
      ];

      if (sortMode === "name") {
        return nextEmployees.sort(
          (first, second) =>
            first.name.localeCompare(
              second.name
            )
        );
      }

      if (
        sortMode ===
        "employeeId"
      ) {
        return nextEmployees.sort(
          (first, second) =>
            first.employeeId.localeCompare(
              second.employeeId
            )
        );
      }

      return nextEmployees.sort(
        (first, second) => {
          const firstDate =
            new Date(
              first.createdAt || 0
            ).getTime();

          const secondDate =
            new Date(
              second.createdAt || 0
            ).getTime();

          return (
            secondDate -
            firstDate
          );
        }
      );
    }, [
      employees,
      sortMode,
    ]);

  const statistics =
    useMemo(() => {
      const activeEmployees =
        employees.filter(
          (employee) =>
            employee.isActive
        ).length;

      const administrators =
        employees.filter(
          (employee) =>
            employee.role ===
            "admin"
        ).length;

      const teamLeads =
        employees.filter(
          (employee) =>
            employee.role ===
            "teamLead"
        ).length;

      return {
        total:
          pagination.total,

        active:
          activeEmployees,

        administrators,

        teamLeads,

        departments:
          departments.length,
      };
    }, [
      employees,
      pagination.total,
      departments.length,
    ]);

  const clearFilters = () => {
    setSearch("");
    setDepartmentFilter("");
    setRoleFilter("");
    setStatusFilter("");
    setPage(1);
  };

  const hasActiveFilters =
    Boolean(
      search ||
        departmentFilter ||
        roleFilter ||
        statusFilter
    );

  const handleRefresh = () => {
    void Promise.all([
      fetchEmployees(),
      fetchEmployeeOptions(),
    ]);
  };

  const handlePageChange = (
    nextPage: number
  ) => {
    const safePage =
      Math.min(
        Math.max(
          nextPage,
          1
        ),
        pagination.pages
      );

    setPage(safePage);
  };

  const handleLimitChange = (
    nextLimit: number
  ) => {
    setLimit(nextLimit);
    setPage(1);
  };

  const firstGridRecord =
    pagination.total === 0
      ? 0
      : (page - 1) *
          limit +
        1;

  const lastGridRecord =
    Math.min(
      page * limit,
      pagination.total
    );

  return (
    <div className="relative min-h-screen overflow-hidden bg-slate-50/70 px-4 py-5 sm:px-6 lg:px-8">
      <div className="pointer-events-none fixed -left-40 top-20 h-[420px] w-[420px] rounded-full bg-indigo-400/10 blur-[130px]" />

      <div className="pointer-events-none fixed -right-40 top-[35%] h-[420px] w-[420px] rounded-full bg-cyan-400/10 blur-[130px]" />

      <div className="relative z-10 mx-auto max-w-[1700px] space-y-6">
        <EmployeesHeader
          totalEmployees={
            statistics.total
          }
          activeEmployees={
            statistics.active
          }
          onAddEmployee={
            openAddModal
          }
        />

        {message ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50/90 px-4 py-3 text-sm font-semibold text-emerald-700 shadow-sm">
            {message}
          </div>
        ) : null}

        {error &&
        !showModal ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50/90 px-4 py-3 text-sm font-semibold text-rose-700 shadow-sm">
            {error}
          </div>
        ) : null}

        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <EmployeeStatCard
            title="Total Employees"
            value={
              statistics.total
            }
            note="Organization workforce"
            icon={
              <GroupsOutlined />
            }
            tone="blue"
            index={0}
          />

          <EmployeeStatCard
            title="Active Employees"
            value={
              statistics.active
            }
            note="Active on the current page"
            icon={
              <CheckCircleOutlineRounded />
            }
            tone="green"
            index={1}
          />

          <EmployeeStatCard
            title="Administrators"
            value={
              statistics.administrators
            }
            note="Admin accounts on this page"
            icon={
              <AdminPanelSettingsOutlined />
            }
            tone="purple"
            index={2}
          />

          <EmployeeStatCard
            title="Team Leads"
            value={
              statistics.teamLeads
            }
            note="Team leaders on this page"
            icon={
              <BadgeOutlined />
            }
            tone="orange"
            index={3}
          />

          <EmployeeStatCard
            title="Departments"
            value={
              statistics.departments
            }
            note="Organization units"
            icon={
              <GridViewRounded />
            }
            tone="pink"
            index={4}
          />
        </section>

        <EmployeesToolbar
          search={search}
          departmentFilter={
            departmentFilter
          }
          roleFilter={
            roleFilter
          }
          statusFilter={
            statusFilter
          }
          departments={
            departments
          }
          sortMode={
            sortMode
          }
          viewMode={
            viewMode
          }
          loading={
            loading
          }
          hasActiveFilters={
            hasActiveFilters
          }
          onSearchChange={
            setSearch
          }
          onDepartmentChange={
            setDepartmentFilter
          }
          onRoleChange={
            setRoleFilter
          }
          onStatusChange={
            setStatusFilter
          }
          onSortChange={
            setSortMode
          }
          onViewModeChange={
            setViewMode
          }
          onClearFilters={
            clearFilters
          }
          onRefresh={
            handleRefresh
          }
        />

        {loading ? (
          <section className="overflow-hidden rounded-[28px] border border-white/70 bg-white/80 shadow-[0_18px_50px_rgba(15,23,42,0.08)] backdrop-blur-2xl">
            <EmployeesSkeleton />
          </section>
        ) : sortedEmployees.length ===
          0 ? (
          <section className="flex min-h-[320px] flex-col items-center justify-center rounded-[28px] border border-dashed border-slate-300 bg-white/75 px-6 text-center shadow-[0_18px_50px_rgba(15,23,42,0.06)] backdrop-blur-2xl">
            <div className="flex h-16 w-16 items-center justify-center rounded-[22px] bg-indigo-50 text-indigo-600">
              <GroupsOutlined className="!text-[30px]" />
            </div>

            <h2 className="mt-5 text-xl font-bold text-slate-900">
              No employees found
            </h2>

            <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
              No employee records match
              the selected search and
              filters.
            </p>

            {hasActiveFilters ? (
              <button
                type="button"
                onClick={
                  clearFilters
                }
                className="mt-5 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:bg-indigo-700"
              >
                Clear Filters
              </button>
            ) : (
              <button
                type="button"
                onClick={
                  openAddModal
                }
                className="mt-5 rounded-2xl bg-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-indigo-500/20 transition hover:-translate-y-0.5 hover:bg-indigo-700"
              >
                Add First Employee
              </button>
            )}
          </section>
        ) : viewMode ===
          "table" ? (
          <EmployeesTable
            employees={
              sortedEmployees
            }
            pagination={
              pagination
            }
            page={page}
            limit={limit}
            visiblePages={
              visiblePages
            }
            updatingStatusId={
              updatingStatusId
            }
            pageSizeOptions={
              PAGE_SIZE_OPTIONS
            }
            onEdit={
              openEditModal
            }
            onToggleStatus={
              toggleEmployeeStatus
            }
            onPageChange={
              handlePageChange
            }
            onLimitChange={
              handleLimitChange
            }
          />
        ) : (
          <div className="space-y-5">
            <EmployeesGrid
              employees={
                sortedEmployees
              }
              updatingStatusId={
                updatingStatusId
              }
              onEdit={
                openEditModal
              }
              onToggleStatus={
                toggleEmployeeStatus
              }
            />

            <footer className="flex flex-col gap-4 rounded-[24px] border border-white/70 bg-white/80 px-5 py-4 shadow-[0_16px_45px_rgba(15,23,42,0.07)] backdrop-blur-2xl xl:flex-row xl:items-center xl:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                <p className="text-xs text-slate-500">
                  Showing{" "}
                  <strong className="text-slate-800">
                    {
                      firstGridRecord
                    }
                  </strong>{" "}
                  to{" "}
                  <strong className="text-slate-800">
                    {
                      lastGridRecord
                    }
                  </strong>{" "}
                  of{" "}
                  <strong className="text-slate-800">
                    {
                      pagination.total
                    }
                  </strong>{" "}
                  employees
                </p>

                <label className="flex items-center gap-2 text-xs font-semibold text-slate-500">
                  <span>
                    Rows:
                  </span>

                  <select
                    value={
                      limit
                    }
                    onChange={(
                      event
                    ) =>
                      handleLimitChange(
                        Number(
                          event
                            .target
                            .value
                        )
                      )
                    }
                    className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 outline-none"
                  >
                    {PAGE_SIZE_OPTIONS.map(
                      (
                        size
                      ) => (
                        <option
                          key={
                            size
                          }
                          value={
                            size
                          }
                        >
                          {
                            size
                          }
                        </option>
                      )
                    )}
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={
                    page <= 1
                  }
                  onClick={() =>
                    handlePageChange(
                      1
                    )
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  First
                </button>

                <button
                  type="button"
                  disabled={
                    page <= 1
                  }
                  onClick={() =>
                    handlePageChange(
                      page - 1
                    )
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                {visiblePages.map(
                  (
                    pageNumber
                  ) => (
                    <button
                      key={
                        pageNumber
                      }
                      type="button"
                      onClick={() =>
                        handlePageChange(
                          pageNumber
                        )
                      }
                      className={`h-9 min-w-9 rounded-xl px-3 text-xs font-bold transition ${
                        pageNumber ===
                        page
                          ? "bg-gradient-to-r from-indigo-600 to-violet-600 text-white shadow-lg shadow-indigo-500/20"
                          : "border border-slate-200 bg-white text-slate-600 hover:border-indigo-200 hover:text-indigo-700"
                      }`}
                    >
                      {
                        pageNumber
                      }
                    </button>
                  )
                )}

                <button
                  type="button"
                  disabled={
                    page >=
                    pagination.pages
                  }
                  onClick={() =>
                    handlePageChange(
                      page + 1
                    )
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>

                <button
                  type="button"
                  disabled={
                    page >=
                    pagination.pages
                  }
                  onClick={() =>
                    handlePageChange(
                      pagination.pages
                    )
                  }
                  className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 shadow-sm transition hover:border-indigo-200 hover:text-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Last
                </button>
              </div>
            </footer>
          </div>
        )}
      </div>

      <EmployeeModal
        open={showModal}
        editingEmployee={
          editingEmployee
        }
        formData={
          formData
        }
        submitting={
          submitting
        }
        error={
          showModal
            ? error
            : ""
        }
        onClose={
          closeModal
        }
        onSubmit={
          handleSubmit
        }
        onChange={
          handleInputChange
        }
      />
    </div>
  );
};

export default Employees;