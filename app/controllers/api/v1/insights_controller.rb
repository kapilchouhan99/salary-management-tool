class Api::V1::InsightsController < ApplicationController
  def index
    country = params[:country].to_s.strip
    title = params[:job_title].to_s.strip

    scope = Employee.all
    scope = scope.for_country(country) unless country.empty?

    salary_stats = scope.pick(Arel.sql("MIN(salary_cents)"), Arel.sql("MAX(salary_cents)"), Arel.sql("AVG(salary_cents)"))
    country_job_scope = title.empty? ? scope.none : scope.for_job_title(title)
    avg_for_title = country_job_scope.pick(Arel.sql("AVG(salary_cents)"))

    render json: {
      employees_count: scope.count,
      min_salary_cents: salary_stats[0]&.to_i,
      max_salary_cents: salary_stats[1]&.to_i,
      avg_salary_cents: salary_stats[2]&.to_f&.round,
      avg_salary_for_job_title_cents: avg_for_title&.to_f&.round,
      unique_job_titles: scope.distinct.count(:job_title),
      active_employees: scope.where(status: "active").count
    }
  end
end
