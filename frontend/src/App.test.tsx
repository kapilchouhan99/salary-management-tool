import React from "react";
import { render, screen, waitFor } from "@testing-library/react";
import { api } from "./api";
import { App } from "./App";

jest.mock("./api", () => ({
  api: {
    listEmployees: jest.fn().mockResolvedValue([]),
    createEmployee: jest.fn(),
    updateEmployee: jest.fn(),
    deleteEmployee: jest.fn(),
    insights: jest.fn()
  }
}));

test("renders salary management heading", async () => {
  render(<App />);
  expect(screen.getByText(/Salary Management Tool/i)).toBeInTheDocument();
  await waitFor(() => expect(api.listEmployees).toHaveBeenCalled());
  expect(screen.getByRole("button", { name: /Create Employee/i })).toBeInTheDocument();
});
