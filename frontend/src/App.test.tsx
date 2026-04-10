import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { api } from "./api";
import { App } from "./App";

jest.mock("./api", () => ({
  api: {
    listEmployees: jest.fn().mockResolvedValue({
      data: [],
      meta: { page: 1, per_page: 25, total_count: 0, total_pages: 1 }
    }),
    createEmployee: jest.fn(),
    updateEmployee: jest.fn(),
    deleteEmployee: jest.fn(),
    insights: jest.fn()
  }
}));

const mockedApi = api as jest.Mocked<typeof api>;

beforeEach(() => {
  jest.clearAllMocks();
  mockedApi.listEmployees.mockResolvedValue({
    data: [],
    meta: { page: 1, per_page: 25, total_count: 0, total_pages: 1 }
  });
  mockedApi.createEmployee.mockResolvedValue({ id: 99 } as never);
  mockedApi.updateEmployee.mockResolvedValue({ id: 1 } as never);
  mockedApi.deleteEmployee.mockResolvedValue(undefined as never);
  mockedApi.insights.mockResolvedValue({
    employees_count: 1,
    min_salary_cents: 500000,
    max_salary_cents: 500000,
    avg_salary_cents: 500000,
    avg_salary_for_job_title_cents: 500000,
    unique_job_titles: 1,
    active_employees: 1
  });
});

test("renders salary management heading", async () => {
  render(<App />);
  expect(screen.getByText(/Salary Management Tool/i)).toBeInTheDocument();
  await waitFor(() => expect(api.listEmployees).toHaveBeenCalled());
  expect(screen.getByRole("button", { name: /Create Employee/i })).toBeInTheDocument();
});

test("creates employee from form", async () => {
  render(<App />);
  await waitFor(() => expect(mockedApi.listEmployees).toHaveBeenCalledTimes(1));

  fireEvent.change(screen.getByPlaceholderText("full_name"), { target: { value: "Jane Doe" } });
  fireEvent.change(screen.getByPlaceholderText("job_title"), { target: { value: "Data Analyst" } });
  fireEvent.change(screen.getByPlaceholderText("country"), { target: { value: "India" } });
  fireEvent.change(screen.getByPlaceholderText("salary_cents"), { target: { value: "900000" } });
  fireEvent.change(screen.getByPlaceholderText("email"), { target: { value: "jane@example.com" } });
  fireEvent.change(screen.getByPlaceholderText("department"), { target: { value: "Finance" } });
  fireEvent.change(screen.getByPlaceholderText("hired_on"), { target: { value: "2026-01-01" } });
  fireEvent.change(screen.getByPlaceholderText("status"), { target: { value: "active" } });

  fireEvent.click(screen.getByRole("button", { name: /Create Employee/i }));

  await waitFor(() => expect(mockedApi.createEmployee).toHaveBeenCalledTimes(1));
});

test("edits employee salary", async () => {
  mockedApi.listEmployees.mockResolvedValueOnce({
    data: [
      {
        id: 1,
        full_name: "Alex Carter",
        job_title: "Software Engineer",
        country: "India",
        salary_cents: 1000000,
        email: "alex@example.com",
        department: "Engineering",
        hired_on: "2022-01-01",
        status: "active"
      }
    ],
    meta: { page: 1, per_page: 25, total_count: 1, total_pages: 1 }
  });

  render(<App />);
  await waitFor(() => expect(screen.getByText("Alex Carter")).toBeInTheDocument());

  fireEvent.click(screen.getByRole("button", { name: /Edit/i }));
  fireEvent.change(screen.getByPlaceholderText("salary_cents"), { target: { value: "1200000" } });
  fireEvent.click(screen.getByRole("button", { name: /Save Changes/i }));

  await waitFor(() => expect(mockedApi.updateEmployee).toHaveBeenCalledWith(1, expect.objectContaining({ salary_cents: 1200000 })));
});

test("loads insights for job title filter", async () => {
  mockedApi.listEmployees.mockResolvedValueOnce({
    data: [
      {
        id: 2,
        full_name: "Maya Scott",
        job_title: "Software Engineer",
        country: "India",
        salary_cents: 1100000,
        email: "maya@example.com",
        department: "Engineering",
        hired_on: "2021-01-01",
        status: "active"
      }
    ],
    meta: { page: 1, per_page: 25, total_count: 1, total_pages: 1 }
  });

  render(<App />);
  await waitFor(() => expect(screen.getByRole("button", { name: /Load Insights/i })).toBeInTheDocument());
  fireEvent.change(screen.getByPlaceholderText("Job title"), { target: { value: "Software Engineer" } });
  fireEvent.click(screen.getByRole("button", { name: /Load Insights/i }));

  await waitFor(() => expect(mockedApi.insights).toHaveBeenCalledWith("", "Software Engineer"));
  await waitFor(() => expect(screen.getAllByText(/employees:\s*1/i).length).toBeGreaterThan(0));
});
