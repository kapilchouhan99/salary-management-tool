import React, { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { Employee, EmployeesMeta, Insights } from "./types";

const emptyForm: Employee = {
  full_name: "",
  job_title: "",
  country: "",
  salary_cents: 0,
  email: "",
  department: "",
  hired_on: "",
  status: "active"
};

const currency = (value: number | null) => (value == null ? "-" : `$${(value / 100).toLocaleString()}`);
const statuses = ["active", "leave", "terminated"];
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const toastDurationMs = 3000;

type Toast = {
  id: number;
  message: string;
  kind: "success" | "error";
};

type DateInputWithPicker = HTMLInputElement & {
  showPicker?: () => void;
};

export function App() {
  const [perPage, setPerPage] = useState(25);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeesMeta, setEmployeesMeta] = useState<EmployeesMeta | null>(null);
  const [page, setPage] = useState(1);
  const [employeeQuery, setEmployeeQuery] = useState("");
  const [sortBy, setSortBy] = useState("full_name");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");
  const [form, setForm] = useState<Employee>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [countryFilter, setCountryFilter] = useState("");
  const [titleFilter, setTitleFilter] = useState("");
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [submittingForm, setSubmittingForm] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const [insightsError, setInsightsError] = useState("");
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = (message: string, kind: Toast["kind"]) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev, { id, message, kind }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((toast) => toast.id !== id));
    }, toastDurationMs);
  };

  const validateForm = (candidate: Employee) => {
    const errors: Record<string, string> = {};
    if (!candidate.full_name.trim()) errors.full_name = "Full name is required.";
    if (!candidate.job_title.trim()) errors.job_title = "Job title is required.";
    if (!candidate.country.trim()) errors.country = "Country is required.";
    if (!candidate.department.trim()) errors.department = "Department is required.";
    if (!candidate.email.trim()) {
      errors.email = "Email is required.";
    } else if (!emailRegex.test(candidate.email.trim())) {
      errors.email = "Enter a valid email address.";
    }
    if (!candidate.hired_on) errors.hired_on = "Hiring date is required.";
    if (!Number.isInteger(candidate.salary_cents) || candidate.salary_cents < 0) {
      errors.salary_cents = "Salary must be a non-negative integer.";
    }
    if (!statuses.includes(candidate.status)) {
      errors.status = "Status must be active, leave, or terminated.";
    }
    return errors;
  };

  const load = async (nextPage = page) => {
    setLoadingEmployees(true);
    setGlobalError("");
    try {
      const response = await api.listEmployees(nextPage, perPage, employeeQuery, sortBy, sortDir);
      const safeTotalPages = Math.max(response.meta.total_pages, 1);
      if (nextPage > safeTotalPages) {
        setPage(safeTotalPages);
        return;
      }
      setEmployees(response.data);
      setEmployeesMeta(response.meta);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load employees.";
      setGlobalError(message);
      addToast(message, "error");
      setEmployees([]);
      setEmployeesMeta(null);
    } finally {
      setLoadingEmployees(false);
    }
  };

  useEffect(() => { void load(page); }, [page, perPage, employeeQuery, sortBy, sortDir]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errors = validateForm(form);
    setFormErrors(errors);
    if (Object.keys(errors).length > 0) return;

    setSubmittingForm(true);
    setGlobalError("");
    try {
      if (editingId) {
        await api.updateEmployee(editingId, form);
        addToast("Employee updated successfully.", "success");
      } else {
        await api.createEmployee(form);
        addToast("Employee created successfully.", "success");
      }
      setForm(emptyForm);
      setEditingId(null);
      await load(page);
      await refreshInsightsIfVisible();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save employee.";
      setGlobalError(message);
      addToast(message, "error");
    } finally {
      setSubmittingForm(false);
    }
  };

  const countries = useMemo(() => Array.from(new Set(employees.map((e) => e.country))), [employees]);
  const totalPages = Math.max(employeesMeta?.total_pages || 1, 1);

  const loadInsights = async (silent = false) => {
    setInsightsError("");
    try {
      setInsights(await api.insights(countryFilter, titleFilter));
      if (!silent) addToast("Insights loaded.", "success");
    } catch (error) {
      setInsights(null);
      const message = error instanceof Error ? error.message : "Unable to load insights.";
      setInsightsError(message);
      addToast(message, "error");
    }
  };

  const refreshInsightsIfVisible = async () => {
    if (!insights) return;
    await loadInsights(true);
  };

  const openDatePicker = (event: React.MouseEvent<HTMLInputElement> | React.FocusEvent<HTMLInputElement>) => {
    const input = event.currentTarget as DateInputWithPicker;
    input.showPicker?.();
  };

  const handleSort = (column: string) => {
    setPage(1);
    if (sortBy === column) {
      setSortDir((prev) => (prev === "asc" ? "desc" : "asc"));
      return;
    }
    setSortBy(column);
    setSortDir("asc");
  };

  const sortArrow = (column: string) => {
    if (sortBy !== column) return "↕";
    return sortDir === "asc" ? "↑" : "↓";
  };

  return (
    <div className="container">
      <div className="toaster" aria-live="polite" aria-atomic="true">
        {toasts.map((toast) => (
          <div key={toast.id} className={`toast ${toast.kind}`}>
            {toast.message}
          </div>
        ))}
      </div>
      <h1>Salary Management Tool</h1>
      {globalError && <div className="alert error">{globalError}</div>}

      <section className="card">
        <h2>{editingId ? "Update Employee" : "Add Employee"}</h2>
        <form className="grid" onSubmit={onSubmit}>
          <div>
            <label htmlFor="full-name">Full Name</label>
            <input id="full-name" placeholder="John Doe" value={form.full_name} onChange={(e) => setForm((prev) => ({ ...prev, full_name: e.target.value }))} required />
            {formErrors.full_name && <small className="field-error">{formErrors.full_name}</small>}
          </div>
          <div>
            <label htmlFor="job-title">Job Title</label>
            <input id="job-title" placeholder="Software Engineer" value={form.job_title} onChange={(e) => setForm((prev) => ({ ...prev, job_title: e.target.value }))} required />
            {formErrors.job_title && <small className="field-error">{formErrors.job_title}</small>}
          </div>
          <div>
            <label htmlFor="country">Country</label>
            <input id="country" placeholder="India" value={form.country} onChange={(e) => setForm((prev) => ({ ...prev, country: e.target.value }))} required />
            {formErrors.country && <small className="field-error">{formErrors.country}</small>}
          </div>
          <div>
            <label htmlFor="department">Department</label>
            <input id="department" placeholder="Engineering" value={form.department} onChange={(e) => setForm((prev) => ({ ...prev, department: e.target.value }))} required />
            {formErrors.department && <small className="field-error">{formErrors.department}</small>}
          </div>
          <div>
            <label htmlFor="email">Email</label>
            <input id="email" type="email" placeholder="john@example.com" value={form.email} onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))} required />
            {formErrors.email && <small className="field-error">{formErrors.email}</small>}
          </div>
          <div>
            <label htmlFor="salary-cents">Salary (cents)</label>
            <input
              id="salary-cents"
              type="number"
              min={0}
              step={1}
              placeholder="900000"
              value={editingId === null && form.salary_cents === 0 ? "" : form.salary_cents}
              onChange={(e) => setForm((prev) => ({ ...prev, salary_cents: Number(e.target.value) }))}
              required
            />
            {formErrors.salary_cents && <small className="field-error">{formErrors.salary_cents}</small>}
          </div>
          <div>
            <label htmlFor="hired-on">Hired On</label>
            <input
              id="hired-on"
              type="date"
              value={form.hired_on}
              onChange={(e) => setForm((prev) => ({ ...prev, hired_on: e.target.value }))}
              onClick={openDatePicker}
              onFocus={openDatePicker}
              required
            />
            {formErrors.hired_on && <small className="field-error">{formErrors.hired_on}</small>}
          </div>
          <div>
            <label htmlFor="status">Status</label>
            <select id="status" value={form.status} onChange={(e) => setForm((prev) => ({ ...prev, status: e.target.value }))}>
              {statuses.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            {formErrors.status && <small className="field-error">{formErrors.status}</small>}
          </div>
          <button type="submit" disabled={submittingForm}>{submittingForm ? "Saving..." : editingId ? "Save Changes" : "Create Employee"}</button>
          {editingId && <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(emptyForm); setFormErrors({}); }}>Cancel</button>}
        </form>
      </section>

      <section className="card">
        <h2>Salary Insights</h2>
        <div className="grid">
          <select value={countryFilter} onChange={(e) => setCountryFilter(e.target.value)}>
            <option value="">All Countries</option>
            {countries.map((country) => <option key={country} value={country}>{country}</option>)}
          </select>
          <input placeholder="Job title" value={titleFilter} onChange={(e) => setTitleFilter(e.target.value)} />
          <button type="button" onClick={() => { void loadInsights(); }}>Load Insights</button>
        </div>
        {insightsError && <div className="alert error">{insightsError}</div>}
        {insights && (
          <div className="stats-grid">
            <div className="stat-card"><strong>Employees</strong><span>{insights.employees_count}</span></div>
            <div className="stat-card"><strong>Min salary</strong><span>{currency(insights.min_salary_cents)}</span></div>
            <div className="stat-card"><strong>Max salary</strong><span>{currency(insights.max_salary_cents)}</span></div>
            <div className="stat-card"><strong>Avg salary</strong><span>{currency(insights.avg_salary_cents)}</span></div>
            <div className="stat-card"><strong>Avg for title</strong><span>{currency(insights.avg_salary_for_job_title_cents)}</span></div>
            <div className="stat-card"><strong>Unique titles</strong><span>{insights.unique_job_titles}</span></div>
            <div className="stat-card"><strong>Active employees</strong><span>{insights.active_employees}</span></div>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Employees</h2>
        <div className="table-controls">
          <div className="table-search">
            <input
              placeholder="Search by name, email, title, department, country, status"
              value={employeeQuery}
              onChange={(e) => {
                setEmployeeQuery(e.target.value);
                setPage(1);
              }}
            />
          </div>
        </div>
        <div className="rows-per-page">
          <label htmlFor="per-page-select">Rows per page</label>
          <select
            id="per-page-select"
            value={perPage}
            onChange={(e) => {
              setPerPage(Number(e.target.value));
              setPage(1);
            }}
          >
            <option value={10}>10</option>
            <option value={25}>25</option>
            <option value={50}>50</option>
            <option value={100}>100</option>
          </select>
        </div>
        <table>
          <thead>
            <tr>
              <th aria-sort={sortBy === "full_name" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}>
                <button type="button" className="sort-button" onClick={() => handleSort("full_name")}>
                  <span>Name</span>
                  <span className="sort-icon">{sortArrow("full_name")}</span>
                </button>
              </th>
              <th aria-sort={sortBy === "job_title" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}>
                <button type="button" className="sort-button" onClick={() => handleSort("job_title")}>
                  <span>Title</span>
                  <span className="sort-icon">{sortArrow("job_title")}</span>
                </button>
              </th>
              <th aria-sort={sortBy === "country" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}>
                <button type="button" className="sort-button" onClick={() => handleSort("country")}>
                  <span>Country</span>
                  <span className="sort-icon">{sortArrow("country")}</span>
                </button>
              </th>
              <th aria-sort={sortBy === "salary_cents" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}>
                <button type="button" className="sort-button" onClick={() => handleSort("salary_cents")}>
                  <span>Salary</span>
                  <span className="sort-icon">{sortArrow("salary_cents")}</span>
                </button>
              </th>
              <th aria-sort={sortBy === "email" ? (sortDir === "asc" ? "ascending" : "descending") : "none"}>
                <button type="button" className="sort-button" onClick={() => handleSort("email")}>
                  <span>Email</span>
                  <span className="sort-icon">{sortArrow("email")}</span>
                </button>
              </th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {!loadingEmployees && employees.length === 0 && (
              <tr>
                <td colSpan={6}>No employees found.</td>
              </tr>
            )}
            {employees.map((employee) => (
              <tr key={employee.id}>
                <td>{employee.full_name}</td>
                <td>{employee.job_title}</td>
                <td>{employee.country}</td>
                <td>{currency(employee.salary_cents)}</td>
                <td>{employee.email}</td>
                <td className="actions">
                  <button type="button" className="secondary" onClick={() => { setEditingId(employee.id || null); setForm(employee); }}>Edit</button>
                  <button
                    type="button"
                    className="danger"
                    onClick={async () => {
                      if (!employee.id) return;
                      if (!window.confirm(`Delete ${employee.full_name}?`)) return;
                      try {
                        await api.deleteEmployee(employee.id);
                        addToast("Employee deleted successfully.", "success");
                        await load(page);
                        await refreshInsightsIfVisible();
                      } catch (error) {
                        const message = error instanceof Error ? error.message : "Unable to delete employee.";
                        setGlobalError(message);
                        addToast(message, "error");
                      }
                    }}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="actions" style={{ marginTop: "1rem" }}>
          <button type="button" className="secondary" disabled={loadingEmployees || page <= 1} onClick={() => setPage((prev) => Math.max(prev - 1, 1))}>
            Previous
          </button>
          <span>
            {loadingEmployees ? "Loading employees..." : `Page ${employeesMeta?.page || page} of ${totalPages} (${employeesMeta?.total_count || 0} records)`}
          </span>
          <button
            type="button"
            className="secondary"
            disabled={loadingEmployees || !employeesMeta || page >= totalPages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}
