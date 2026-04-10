import { Employee, EmployeesListResponse, Insights } from "./types";

const API_BASE = process.env.REACT_APP_API_BASE || "http://localhost:3000/api/v1";

async function req<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${url}`, {
    headers: { "Content-Type": "application/json" },
    ...options
  });
  if (!response.ok) {
    let message = `Request failed: ${response.status}`;
    try {
      const payload = await response.json();
      if (Array.isArray(payload?.errors) && payload.errors.length > 0) {
        message = payload.errors.join(", ");
      } else if (typeof payload?.error === "string") {
        message = payload.error;
      }
    } catch (_error) {
      // Keep fallback message when response body is not JSON.
    }
    throw new Error(message);
  }
  if (response.status === 204) return {} as T;
  return response.json();
}

export const api = {
  listEmployees: (page = 1, perPage = 25, query = "", sortBy = "full_name", sortDir = "asc") =>
    req<EmployeesListResponse>(
      `/employees?page=${page}&per_page=${perPage}&query=${encodeURIComponent(query)}&sort_by=${encodeURIComponent(sortBy)}&sort_dir=${encodeURIComponent(sortDir)}`
    ),
  createEmployee: (employee: Employee) => req<Employee>("/employees", { method: "POST", body: JSON.stringify({ employee }) }),
  updateEmployee: (id: number, employee: Employee) => req<Employee>(`/employees/${id}`, { method: "PATCH", body: JSON.stringify({ employee }) }),
  deleteEmployee: (id: number) => req<void>(`/employees/${id}`, { method: "DELETE" }),
  insights: (country: string, jobTitle: string) => req<Insights>(`/insights?country=${encodeURIComponent(country)}&job_title=${encodeURIComponent(jobTitle)}`)
};
