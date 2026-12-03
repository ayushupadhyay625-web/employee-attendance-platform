import {
  useEffect,
  useMemo,
  useState,
  type FormEvent,
} from "react";

import {
  AccessTimeRounded,
  AddRounded,
  AssignmentTurnedInRounded,
  CloseRounded,
  DeleteOutlineRounded,
  EditOutlined,
  SearchRounded,
  TrendingUpRounded,
  WorkOutlineRounded,
} from "@mui/icons-material";

import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import "./Productivity.css";

interface ProductivityRecord {
  _id: string;
  employee: {
    _id: string;
    employeeId: string;
    name: string;
    email: string;
    department: string;
  };
  projectName: string;
  tasksAssigned: number;
  tasksCompleted: number;
  hoursWorked: number;
  productivityScore: number;
  remarks?: string;
  date: string;
}

interface ProductivityForm {
  projectName: string;
  tasksAssigned: string;
  tasksCompleted: string;
  hoursWorked: string;
  remarks: string;
  date: string;
}

const createInitialForm = (): ProductivityForm => ({
  projectName: "",
  tasksAssigned: "",
  tasksCompleted: "",
  hoursWorked: "",
  remarks: "",
  date: new Date().toISOString().slice(0, 10),
});

const getInitials = (name?: string) => {
  const parts = String(name || "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);

  if (parts.length === 0) {
    return "U";
  }

  if (parts.length === 1) {
    return parts[0].charAt(0).toUpperCase();
  }

  return `${parts[0].charAt(0)}${parts[
    parts.length - 1
  ].charAt(0)}`.toUpperCase();
};

const Productivity = () => {
  const { user } = useAuth();

  const [records, setRecords] = useState<
    ProductivityRecord[]
  >([]);

  const [formData, setFormData] =
    useState<ProductivityForm>(
      createInitialForm()
    );

  const [editingRecord, setEditingRecord] =
    useState<ProductivityRecord | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] =
    useState(false);

  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] =
    useState("");

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);

  const [sortMode, setSortMode] = useState<
    "newest" | "score" | "name"
  >("newest");

  const isManager =
    user?.role === "admin" ||
    user?.role === "team_lead";

  const fetchProductivity = async () => {
    try {
      setLoading(true);
      setError("");

      const endpoint = isManager
        ? "/productivity"
        : "/productivity/my";

      const response = await api.get(endpoint);

      const list =
        response.data.productivity ??
        response.data.records ??
        response.data.data ??
        response.data;

      setRecords(Array.isArray(list) ? list : []);
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Unable to load productivity records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void fetchProductivity();
  }, [isManager]);

  const resetForm = () => {
    setEditingRecord(null);
    setFormData(createInitialForm());
  };

  const handleInputChange = (
    field: keyof ProductivityForm,
    value: string
  ) => {
    setFormData((current) => ({
      ...current,
      [field]: value,
    }));
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    try {
      setSubmitting(true);
      setError("");
      setMessage("");

      const tasksAssigned = Number(
        formData.tasksAssigned
      );

      const tasksCompleted = Number(
        formData.tasksCompleted
      );

      const hoursWorked = Number(
        formData.hoursWorked
      );

      if (
        tasksAssigned < 0 ||
        tasksCompleted < 0 ||
        hoursWorked < 0
      ) {
        setError("Values cannot be negative.");
        return;
      }

      if (tasksCompleted > tasksAssigned) {
        setError(
          "Completed tasks cannot exceed assigned tasks."
        );
        return;
      }

      const payload = {
        projectName: formData.projectName.trim(),
        tasksAssigned,
        tasksCompleted,
        hoursWorked,
        remarks: formData.remarks.trim(),
        date: formData.date,
      };

      if (editingRecord) {
        await api.put(
          `/productivity/${editingRecord._id}`,
          payload
        );

        setMessage(
          "Productivity record updated successfully."
        );
      } else {
        await api.post(
          "/productivity",
          payload
        );

        setMessage(
          "Productivity record created successfully."
        );
      }

      resetForm();
      setShowForm(false);
      await fetchProductivity();
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Unable to save productivity record."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleEdit = (
    record: ProductivityRecord
  ) => {
    setEditingRecord(record);

    setFormData({
      projectName: record.projectName,
      tasksAssigned:
        record.tasksAssigned.toString(),
      tasksCompleted:
        record.tasksCompleted.toString(),
      hoursWorked:
        record.hoursWorked.toString(),
      remarks: record.remarks || "",
      date: new Date(record.date)
        .toISOString()
        .slice(0, 10),
    });

    setShowForm(true);
  };

  const handleDelete = async (
    record: ProductivityRecord
  ) => {
    const confirmed = window.confirm(
      `Delete productivity record for ${record.projectName}?`
    );

    if (!confirmed) {
      return;
    }

    try {
      setError("");
      setMessage("");

      await api.delete(
        `/productivity/${record._id}`
      );

      setMessage(
        "Productivity record deleted successfully."
      );

      await fetchProductivity();
    } catch (requestError: any) {
      setError(
        requestError.response?.data?.message ||
          "Unable to delete productivity record."
      );
    }
  };

  const filteredRecords = useMemo(() => {
    const keyword = search.trim().toLowerCase();

    return records.filter((record) => {
      const recordDate = new Date(
        record.date
      )
        .toISOString()
        .slice(0, 10);

      const matchesDate =
        !selectedDate ||
        recordDate === selectedDate;

      const matchesSearch =
        !keyword ||
        [
          record.employee?.employeeId,
          record.employee?.name,
          record.employee?.department,
          record.projectName,
          record.remarks,
        ].some((value) =>
          value
            ?.toString()
            .toLowerCase()
            .includes(keyword)
        );

      return matchesDate && matchesSearch;
    });
  }, [records, search, selectedDate]);

  const sortedRecords = useMemo(() => {
    const copy = [...filteredRecords];

    if (sortMode === "score") {
      return copy.sort(
        (a, b) =>
          Number(b.productivityScore) -
          Number(a.productivityScore)
      );
    }

    if (sortMode === "name") {
      return copy.sort((a, b) =>
        String(a.employee?.name || "").localeCompare(
          String(b.employee?.name || "")
        )
      );
    }

    return copy.sort(
      (a, b) =>
        new Date(b.date).getTime() -
        new Date(a.date).getTime()
    );
  }, [filteredRecords, sortMode]);

  const totalAssigned = filteredRecords.reduce(
    (total, record) =>
      total + Number(record.tasksAssigned || 0),
    0
  );

  const totalCompleted = filteredRecords.reduce(
    (total, record) =>
      total + Number(record.tasksCompleted || 0),
    0
  );

  const totalHours = filteredRecords.reduce(
    (total, record) =>
      total + Number(record.hoursWorked || 0),
    0
  );

  const averageScore =
    filteredRecords.length > 0
      ? filteredRecords.reduce(
          (total, record) =>
            total +
            Number(
              record.productivityScore || 0
            ),
          0
        ) / filteredRecords.length
      : 0;

  const scoreClassName = (score: number) => {
    if (score >= 80) {
      return "productivity-score productivity-score--excellent";
    }

    if (score >= 50) {
      return "productivity-score productivity-score--average";
    }

    return "productivity-score productivity-score--low";
  };

  const statCards = [
    {
      title: "Tasks Assigned",
      value: totalAssigned,
      note: "Total assigned tasks",
      tone: "blue",
      icon: <WorkOutlineRounded />,
    },
    {
      title: "Tasks Completed",
      value: totalCompleted,
      note: "Successfully completed",
      tone: "green",
      icon: <AssignmentTurnedInRounded />,
    },
    {
      title: "Total Hours",
      value: totalHours.toFixed(2),
      note: "Logged work hours",
      tone: "purple",
      icon: <AccessTimeRounded />,
    },
    {
      title: "Average Score",
      value: `${averageScore.toFixed(1)}%`,
      note: "Average productivity score",
      tone: "orange",
      icon: <TrendingUpRounded />,
    },
  ];

  const openCreateForm = () => {
    resetForm();
    setShowForm(true);
  };

  const closeForm = () => {
    if (submitting) {
      return;
    }

    resetForm();
    setShowForm(false);
  };

  return (
    <div className="productivity-page">
      <section className="productivity-hero">
        <div>
          <h1 className="productivity-title">
            Productivity Tracking
          </h1>

          <p className="productivity-subtitle">
            Track tasks, work hours and employee productivity
          </p>
        </div>

        {!isManager && (
          <button
            type="button"
            className="productivity-add-button"
            onClick={openCreateForm}
          >
            <AddRounded />
            Add Record
          </button>
        )}
      </section>

      {message && (
        <div className="productivity-alert productivity-alert--success">
          {message}
        </div>
      )}

      {error && (
        <div className="productivity-alert productivity-alert--error">
          {error}
        </div>
      )}

      <section className="productivity-filter-card">
        <label className="productivity-search-field">
          <SearchRounded />

          <input
            type="search"
            value={search}
            onChange={(event) =>
              setSearch(event.target.value)
            }
            placeholder="Search employee, project, department or remarks..."
          />

          {search && (
            <button
              type="button"
              onClick={() => setSearch("")}
            >
              Clear
            </button>
          )}
        </label>

        <label className="productivity-date-field">
          <AccessTimeRounded />

          <input
            type="date"
            value={selectedDate}
            onChange={(event) =>
              setSelectedDate(event.target.value)
            }
          />
        </label>
      </section>

      <section className="productivity-stats-grid">
        {statCards.map((card) => (
          <article
            key={card.title}
            className={`productivity-stat-card productivity-stat-card--${card.tone}`}
          >
            <div className="productivity-stat-icon">
              {card.icon}
            </div>

            <div className="productivity-stat-content">
              <p>{card.title}</p>
              <strong>{card.value}</strong>
              <span>{card.note}</span>
            </div>

            <svg
              className="productivity-stat-line"
              viewBox="0 0 240 48"
              aria-hidden="true"
            >
              <path d="M2 34 C20 27, 37 35, 54 27 S84 31, 102 21 S132 28, 150 18 S180 25, 198 17 S224 20, 238 10" />
            </svg>
          </article>
        ))}
      </section>

      <section className="productivity-table-card">
        <header className="productivity-table-header">
          <div>
            <h2>
              <TrendingUpRounded />
              Productivity Records
              <span>{sortedRecords.length} records</span>
            </h2>

            <p>
              Employee task completion and performance details
            </p>
          </div>

          <select
            className="productivity-sort-select"
            value={sortMode}
            onChange={(event) =>
              setSortMode(
                event.target.value as
                  | "newest"
                  | "score"
                  | "name"
              )
            }
          >
            <option value="newest">
              Newest First
            </option>
            <option value="score">
              Highest Score
            </option>
            <option value="name">
              Employee A–Z
            </option>
          </select>
        </header>

        <div className="productivity-table-wrap">
          <table className="productivity-table">
            <thead>
              <tr>
                <th>Employee</th>
                <th>Project</th>
                <th>Date</th>
                <th>Task Progress</th>
                <th>Hours</th>
                <th>Score</th>
                <th>Remarks</th>
                {!isManager && <th>Actions</th>}
              </tr>
            </thead>

            <tbody>
              {loading ? (
                <tr>
                  <td
                    colSpan={isManager ? 7 : 8}
                  >
                    <div className="productivity-empty-state">
                      <TrendingUpRounded />
                      <strong>
                        Loading productivity records...
                      </strong>
                    </div>
                  </td>
                </tr>
              ) : sortedRecords.length === 0 ? (
                <tr>
                  <td
                    colSpan={isManager ? 7 : 8}
                  >
                    <div className="productivity-empty-state">
                      <TrendingUpRounded />
                      <strong>
                        No productivity records found
                      </strong>
                      <span>
                        Try changing the search or date filter.
                      </span>
                    </div>
                  </td>
                </tr>
              ) : (
                sortedRecords.map((record) => {
                  const completion =
                    record.tasksAssigned > 0
                      ? Math.min(
                          100,
                          (record.tasksCompleted /
                            record.tasksAssigned) *
                            100
                        )
                      : 0;

                  return (
                    <tr key={record._id}>
                      <td>
                        <div className="productivity-employee-cell">
                          <div className="productivity-avatar">
                            {getInitials(
                              record.employee?.name
                            )}
                          </div>

                          <div>
                            <strong>
                              {record.employee?.name ||
                                "Unknown Employee"}
                            </strong>
                            <span>
                              {record.employee
                                ?.employeeId || "-"}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="productivity-project-chip">
                          {record.projectName}
                        </span>
                      </td>

                      <td>
                        {new Date(
                          record.date
                        ).toLocaleDateString()}
                      </td>

                      <td>
                        <div className="productivity-task-progress">
                          <div className="productivity-task-progress-top">
                            <strong>
                              {record.tasksCompleted}
                            </strong>
                            <span>
                              / {record.tasksAssigned} tasks
                            </span>
                          </div>

                          <div className="productivity-progress-track">
                            <span
                              style={{
                                width: `${completion}%`,
                              }}
                            />
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className="productivity-hours-chip">
                          <AccessTimeRounded />
                          {Number(
                            record.hoursWorked
                          ).toFixed(2)}{" "}
                          hrs
                        </span>
                      </td>

                      <td>
                        <span
                          className={scoreClassName(
                            Number(
                              record.productivityScore
                            )
                          )}
                        >
                          {Number(
                            record.productivityScore
                          ).toFixed(0)}
                          %
                        </span>
                      </td>

                      <td>
                        <div className="productivity-remarks">
                          {record.remarks || "-"}
                        </div>
                      </td>

                      {!isManager && (
                        <td>
                          <div className="productivity-actions">
                            <button
                              type="button"
                              className="productivity-edit-button"
                              onClick={() =>
                                handleEdit(record)
                              }
                            >
                              <EditOutlined />
                              Edit
                            </button>

                            <button
                              type="button"
                              className="productivity-delete-button"
                              onClick={() =>
                                handleDelete(record)
                              }
                            >
                              <DeleteOutlineRounded />
                              Delete
                            </button>
                          </div>
                        </td>
                      )}
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>

      {showForm && !isManager && (
        <div className="productivity-modal-backdrop">
          <div className="productivity-modal">
            <header className="productivity-modal-header">
              <div>
                <h2>
                  {editingRecord
                    ? "Edit Productivity Record"
                    : "Add Productivity Record"}
                </h2>
                <p>
                  Enter project, task and work-hour details.
                </p>
              </div>

              <button
                type="button"
                className="productivity-modal-close"
                onClick={closeForm}
                disabled={submitting}
              >
                <CloseRounded />
              </button>
            </header>

            <form
              className="productivity-form"
              onSubmit={handleSubmit}
            >
              <label className="productivity-form-wide">
                <span>Project Name</span>

                <input
                  required
                  value={formData.projectName}
                  onChange={(event) =>
                    handleInputChange(
                      "projectName",
                      event.target.value
                    )
                  }
                  placeholder="Enter project or assignment name"
                />
              </label>

              <label>
                <span>Tasks Assigned</span>

                <input
                  required
                  min="0"
                  type="number"
                  value={formData.tasksAssigned}
                  onChange={(event) =>
                    handleInputChange(
                      "tasksAssigned",
                      event.target.value
                    )
                  }
                />
              </label>

              <label>
                <span>Tasks Completed</span>

                <input
                  required
                  min="0"
                  type="number"
                  value={formData.tasksCompleted}
                  onChange={(event) =>
                    handleInputChange(
                      "tasksCompleted",
                      event.target.value
                    )
                  }
                />
              </label>

              <label>
                <span>Hours Worked</span>

                <input
                  required
                  min="0"
                  step="0.25"
                  type="number"
                  value={formData.hoursWorked}
                  onChange={(event) =>
                    handleInputChange(
                      "hoursWorked",
                      event.target.value
                    )
                  }
                />
              </label>

              <label>
                <span>Date</span>

                <input
                  required
                  type="date"
                  value={formData.date}
                  onChange={(event) =>
                    handleInputChange(
                      "date",
                      event.target.value
                    )
                  }
                />
              </label>

              <label className="productivity-form-wide">
                <span>Remarks</span>

                <textarea
                  rows={4}
                  value={formData.remarks}
                  onChange={(event) =>
                    handleInputChange(
                      "remarks",
                      event.target.value
                    )
                  }
                  placeholder="Add work details or remarks"
                />
              </label>

              <div className="productivity-form-actions">
                <button
                  type="button"
                  className="productivity-secondary-button"
                  onClick={closeForm}
                  disabled={submitting}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="productivity-primary-button"
                  disabled={submitting}
                >
                  {submitting
                    ? "Saving..."
                    : editingRecord
                      ? "Update Record"
                      : "Add Record"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Productivity;