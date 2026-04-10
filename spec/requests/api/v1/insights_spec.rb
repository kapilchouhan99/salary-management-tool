require "rails_helper"

RSpec.describe "Api::V1::Insights", type: :request do
  let(:path) { "/api/v1/insights" }

  before do
    Employee.delete_all

    Employee.create!(
      full_name: "A One",
      job_title: "Engineer",
      country: "India",
      salary_cents: 1_000_000,
      email: "a.one@example.com",
      department: "Engineering",
      hired_on: Date.parse("2020-01-01"),
      status: "active"
    )
    Employee.create!(
      full_name: "B Two",
      job_title: "Engineer",
      country: "India",
      salary_cents: 1_200_000,
      email: "b.two@example.com",
      department: "Engineering",
      hired_on: Date.parse("2021-01-01"),
      status: "leave"
    )
    Employee.create!(
      full_name: "C Three",
      job_title: "Manager",
      country: "USA",
      salary_cents: 1_500_000,
      email: "c.three@example.com",
      department: "Operations",
      hired_on: Date.parse("2022-01-01"),
      status: "active"
    )
  end

  def json_response
    JSON.parse(response.body)
  end

  it "returns overall insights without filters" do
    get path

    expect(response).to have_http_status(:ok)
    expect(json_response["employees_count"]).to eq(3)
    expect(json_response["unique_job_titles"]).to eq(2)
    expect(json_response["active_employees"]).to eq(2)
  end

  it "filters by country and returns title average when provided" do
    get "#{path}?country=India&job_title=Engineer"

    expect(response).to have_http_status(:ok)
    expect(json_response["employees_count"]).to eq(2)
    expect(json_response["avg_salary_for_job_title_cents"]).to eq(1_100_000)
  end

  it "returns nil title average when title is blank" do
    get "#{path}?country=India&job_title="

    expect(response).to have_http_status(:ok)
    expect(json_response["avg_salary_for_job_title_cents"]).to be_nil
  end
end
