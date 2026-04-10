require "test_helper"

class Api::V1::EmployeesControllerTest < ActionDispatch::IntegrationTest
  setup do
    @employee = employees(:one)
  end

  test "should get index" do
    get api_v1_employees_url, as: :json
    assert_response :success

    body = JSON.parse(response.body)
    assert body.key?("data")
    assert body.key?("meta")
    assert_equal 1, body["meta"]["page"]
    assert_equal 25, body["meta"]["per_page"]
    assert body["meta"]["total_count"].is_a?(Integer)
    assert body["meta"]["total_pages"].is_a?(Integer)
  end

  test "index respects page and per_page params" do
    get "#{api_v1_employees_url}?page=1&per_page=1"
    assert_response :success

    body = JSON.parse(response.body)
    assert_equal 1, body["data"].size
    assert_equal 1, body["meta"]["per_page"]
  end

  test "should create employee" do
    assert_difference("Employee.count") do
      post api_v1_employees_url, params: {
        employee: {
          full_name: "Jane Doe",
          job_title: "Data Analyst",
          country: "USA",
          salary_cents: 900_000,
          email: "jane.doe@example.com",
          department: "Finance",
          hired_on: Date.today,
          status: "active"
        }
      }, as: :json
    end

    assert_response :created
  end

  test "should update employee" do
    patch api_v1_employee_url(@employee), params: { employee: { salary_cents: 1_200_000 } }, as: :json
    assert_response :success
  end

  test "should destroy employee" do
    assert_difference("Employee.count", -1) do
      delete api_v1_employee_url(@employee), as: :json
    end

    assert_response :no_content
  end
end
