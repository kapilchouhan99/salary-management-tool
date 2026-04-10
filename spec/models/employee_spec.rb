require "rails_helper"

RSpec.describe Employee, type: :model do
  subject(:employee) do
    described_class.new(
      full_name: "Jane Doe",
      job_title: "Data Analyst",
      country: "India",
      salary_cents: 900_000,
      email: "jane.doe@example.com",
      department: "Finance",
      hired_on: Date.current,
      status: "active"
    )
  end

  it "is valid with valid attributes" do
    expect(employee).to be_valid
  end

  it "requires a unique email" do
    described_class.create!(employee.attributes)
    duplicate = described_class.new(employee.attributes)

    expect(duplicate).not_to be_valid
    expect(duplicate.errors[:email]).to include("has already been taken")
  end

  it "requires a valid email format" do
    employee.email = "invalid_email"

    expect(employee).not_to be_valid
    expect(employee.errors[:email]).to include("is invalid")
  end

  it "rejects a future hired_on date" do
    employee.email = "future.hire@example.com"
    employee.hired_on = Date.current + 1

    expect(employee).not_to be_valid
    expect(employee.errors[:hired_on]).to include("cannot be in the future")
  end

  it "requires salary_cents to be non-negative integer" do
    employee.salary_cents = -1

    expect(employee).not_to be_valid
    expect(employee.errors[:salary_cents]).to be_present
  end
end
