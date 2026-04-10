export type Employee = {
  id?: number;
  full_name: string;
  job_title: string;
  country: string;
  salary_cents: number;
  email: string;
  department: string;
  hired_on: string;
  status: string;
};

export type Insights = {
  employees_count: number;
  min_salary_cents: number | null;
  max_salary_cents: number | null;
  avg_salary_cents: number | null;
  avg_salary_for_job_title_cents: number | null;
  unique_job_titles: number;
  active_employees: number;
};

export type EmployeesMeta = {
  page: number;
  per_page: number;
  total_count: number;
  total_pages: number;
};

export type EmployeesListResponse = {
  data: Employee[];
  meta: EmployeesMeta;
};
