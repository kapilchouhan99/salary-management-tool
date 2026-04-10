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

export function App() {
  const [perPage, setPerPage] = useState(25);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [employeesMeta, setEmployeesMeta] = useState<EmployeesMeta | null>(null);
  const [page, setPage] = useState(1);
  const [form, setForm] = useState<Employee>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [countryFilter, setCountryFilter] = useState("");
  const [titleFilter, setTitleFilter] = useState("");

  const load = async (nextPage = page) => {
    const response = await api.listEmployees(nextPage, perPage);
    setEmployees(response.data);
    setEmployeesMeta(response.meta);
  };

  useEffect(() => { void load(page); }, [page, perPage]);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await api.updateEmployee(editingId, form);
    } else {
      await api.createEmployee(form);
    }
    setForm(emptyForm);
    setEditingId(null);
    await load(page);
  };

  const countries = useMemo(() => Array.from(new Set(employees.map((e) => e.country))), [employees]);

  return (
    <div className="container">
      <h1>Salary Management Tool</h1>

      <section className="card">
        <h2>{editingId ? "Update Employee" : "Add Employee"}</h2>
        <form className="grid" onSubmit={onSubmit}>
          {Object.entries(form).map(([key, value]) => (
            key === "id" ? null : (
              <input
                key={key}
                placeholder={key}
                value={String(value)}
                onChange={(e) => setForm((prev) => ({ ...prev, [key]: key === "salary_cents" ? Number(e.target.value) : e.target.value }))}
                required={key !== "salary_cents"}
              />
            )
          ))}
          <button type="submit">{editingId ? "Save Changes" : "Create Employee"}</button>
          {editingId && <button type="button" className="secondary" onClick={() => { setEditingId(null); setForm(emptyForm); }}>Cancel</button>}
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
          <button type="button" onClick={async () => setInsights(await api.insights(countryFilter, titleFilter))}>Load Insights</button>
        </div>
        {insights && (
          <div className="grid">
            <div>Employees: {insights.employees_count}</div>
            <div>Min salary: {currency(insights.min_salary_cents)}</div>
            <div>Max salary: {currency(insights.max_salary_cents)}</div>
            <div>Avg salary: {currency(insights.avg_salary_cents)}</div>
            <div>Avg for title: {currency(insights.avg_salary_for_job_title_cents)}</div>
            <div>Unique titles: {insights.unique_job_titles}</div>
            <div>Active employees: {insights.active_employees}</div>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Employees</h2>
        <div className="actions" style={{ marginBottom: "1rem" }}>
          <label htmlFor="per-page-select">Rows per page:</label>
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
              <th>Name</th><th>Title</th><th>Country</th><th>Salary</th><th>Email</th><th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {employees.map((employee) => (
              <tr key={employee.id}>
                <td>{employee.full_name}</td>
                <td>{employee.job_title}</td>
                <td>{employee.country}</td>
                <td>{currency(employee.salary_cents)}</td>
                <td>{employee.email}</td>
                <td className="actions">
                  <button type="button" className="secondary" onClick={() => { setEditingId(employee.id || null); setForm(employee); }}>Edit</button>
                  <button type="button" className="danger" onClick={async () => { if (employee.id) { await api.deleteEmployee(employee.id); await load(page); } }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="actions" style={{ marginTop: "1rem" }}>
          <button type="button" className="secondary" disabled={page <= 1} onClick={() => setPage((prev) => Math.max(prev - 1, 1))}>
            Previous
          </button>
          <span>
            Page {employeesMeta?.page || page} of {employeesMeta?.total_pages || 1} ({employeesMeta?.total_count || 0} records)
          </span>
          <button
            type="button"
            className="secondary"
            disabled={!employeesMeta || page >= employeesMeta.total_pages}
            onClick={() => setPage((prev) => prev + 1)}
          >
            Next
          </button>
        </div>
      </section>
    </div>
  );
}
