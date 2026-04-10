require "test_helper"

class EmployeeTest < ActiveSupport::TestCase
  test "valid employee" do
    employee = Employee.new(
      full_name: "John Doe",
      job_title: "Software Engineer",
      country: "India",
      salary_cents: 1_000_000,
      email: "john@example.com",
      department: "Engineering",
      hired_on: Date.today,
      status: "active"
    )

    assert employee.valid?
  end

  test "requires unique email" do
    existing = employees(:one)
    dup = existing.dup
    dup.full_name = "Other Name"

    assert_not dup.valid?
  end
end
