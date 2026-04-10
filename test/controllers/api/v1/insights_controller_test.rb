require "test_helper"

class Api::V1::InsightsControllerTest < ActionDispatch::IntegrationTest
  test "returns insights payload" do
    get "/api/v1/insights", params: { country: employees(:one).country, job_title: employees(:one).job_title }

    assert_response :success
    body = JSON.parse(response.body)
    assert body.key?("employees_count")
    assert body.key?("avg_salary_cents")
    assert body.key?("avg_salary_for_job_title_cents")
  end
end
