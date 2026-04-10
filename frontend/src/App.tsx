import React, { useEffect, useMemo, useState } from "react";
import { api } from "./api";
import { Employee, Insights } from "./types";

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
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [form, setForm] = useState<Employee>(emptyForm);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [insights, setInsights] = useState<Insights | null>(null);
  const [countryFilter, setCountryFilter] = useState("");
  const [titleFilter, setTitleFilter] = useState("");

  const load = async () => setEmployees(await api.listEmployees());
  useEffect(() => { void load(); }, []);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingId) {
      await api.updateEmployee(editingId, form);
    } else {
      await api.createEmployee(form);
    }
    setForm(emptyForm);
    setEditingId(null);
    await load();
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
                  <button type="button" className="danger" onClick={async () => { if (employee.id) { await api.deleteEmployee(employee.id); await load(); } }}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </div>
  );
}
