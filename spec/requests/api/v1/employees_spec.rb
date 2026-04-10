require "rails_helper"

RSpec.describe "Api::V1::Employees", type: :request do
  let(:base_path) { "/api/v1/employees" }
  let!(:employee) do
    Employee.create!(
      full_name: "Alex Carter",
      job_title: "Software Engineer",
      country: "India",
      salary_cents: 1_000_000,
      email: "alex.carter@example.com",
      department: "Engineering",
      hired_on: Date.parse("2022-01-01"),
      status: "active"
    )
  end
  let!(:employee_two) do
    Employee.create!(
      full_name: "Maya Scott",
      job_title: "Data Analyst",
      country: "USA",
      salary_cents: 1_100_000,
      email: "maya.scott@example.com",
      department: "Finance",
      hired_on: Date.parse("2021-01-01"),
      status: "active"
    )
  end

  def json_response
    JSON.parse(response.body)
  end

  it "lists employees with pagination metadata" do
    get "#{base_path}?page=1&per_page=1"

    expect(response).to have_http_status(:ok)
    expect(json_response["data"].size).to eq(1)
    expect(json_response["meta"]["page"]).to eq(1)
    expect(json_response["meta"]["per_page"]).to eq(1)
    expect(json_response["meta"]["total_count"]).to be >= 1
    expect(json_response["meta"]["total_pages"]).to be >= 1
  end

  it "filters employees by search query" do
    get "#{base_path}?query=maya"

    expect(response).to have_http_status(:ok)
    names = json_response["data"].map { |record| record["full_name"] }
    expect(names).to all(match(/maya/i))
    expect(names).to include("Maya Scott")
  end

  it "sorts employees by supported column and direction" do
    get "#{base_path}?sort_by=salary_cents&sort_dir=desc"

    expect(response).to have_http_status(:ok)
    salaries = json_response["data"].map { |record| record["salary_cents"] }
    expect(salaries).to eq(salaries.sort.reverse)
  end

  it "shows employee" do
    get "#{base_path}/#{employee.id}"

    expect(response).to have_http_status(:ok)
    expect(json_response["id"]).to eq(employee.id)
  end

  it "returns 404 for unknown employee" do
    get "#{base_path}/999999"

    expect(response).to have_http_status(:not_found)
    expect(json_response["error"]).to eq("Resource not found")
  end

  it "creates employee with valid payload" do
    payload = {
      employee: {
        full_name: "Jane Doe",
        job_title: "Data Analyst",
        country: "USA",
        salary_cents: 900_000,
        email: "jane.doe@example.com",
        department: "Finance",
        hired_on: Date.current,
        status: "active"
      }
    }

    expect { post base_path, params: payload, as: :json }.to change(Employee, :count).by(1)
    expect(response).to have_http_status(:created)
  end

  it "returns validation errors when create payload is invalid" do
    post base_path, params: { employee: { full_name: "", email: "bad" } }, as: :json

    expect(response).to have_http_status(:unprocessable_entity)
    expect(json_response["errors"]).to be_present
  end

  it "returns bad request when employee param is missing" do
    post base_path, params: {}, as: :json

    expect(response).to have_http_status(:bad_request)
    expect(json_response["error"]).to include("param is missing")
  end

  it "updates employee with valid payload" do
    patch "#{base_path}/#{employee.id}", params: { employee: { salary_cents: 1_200_000 } }, as: :json

    expect(response).to have_http_status(:ok)
    expect(employee.reload.salary_cents).to eq(1_200_000)
  end

  it "returns validation errors when update payload is invalid" do
    patch "#{base_path}/#{employee.id}", params: { employee: { email: "invalid" } }, as: :json

    expect(response).to have_http_status(:unprocessable_entity)
    expect(json_response["errors"]).to be_present
  end

  it "deletes employee" do
    expect { delete "#{base_path}/#{employee.id}", as: :json }.to change(Employee, :count).by(-1)
    expect(response).to have_http_status(:no_content)
  end
end
