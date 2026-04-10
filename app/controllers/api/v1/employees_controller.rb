class Api::V1::EmployeesController < ApplicationController
  DEFAULT_PAGE = 1
  DEFAULT_PER_PAGE = 25
  MAX_PER_PAGE = 100
  SORTABLE_COLUMNS = %w[full_name job_title country salary_cents email].freeze
  DEFAULT_SORT_BY = "full_name"
  DEFAULT_SORT_DIR = "asc"

  def index
    employees = Employee.search(params[:query]).order(parsed_sort_by => parsed_sort_dir)
    page = parsed_page
    per_page = parsed_per_page
    total_count = employees.count
    paginated_employees = employees.offset((page - 1) * per_page).limit(per_page)

    render json: {
      data: paginated_employees,
      meta: {
        page: page,
        per_page: per_page,
        total_count: total_count,
        total_pages: (total_count.to_f / per_page).ceil
      }
    }
  end

  def show
    render json: employee
  end

  def create
    record = Employee.new(employee_params)
    if record.save
      render json: record, status: :created
    else
      render json: { errors: record.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def update
    if employee.update(employee_params)
      render json: employee
    else
      render json: { errors: employee.errors.full_messages }, status: :unprocessable_entity
    end
  end

  def destroy
    employee.destroy
    head :no_content
  end

  private

  def employee
    @employee ||= Employee.find(params[:id])
  end

  def employee_params
    params.require(:employee).permit(:full_name, :job_title, :country, :salary_cents, :email, :department, :hired_on, :status)
  end

  def parsed_page
    page = params[:page].to_i
    page.positive? ? page : DEFAULT_PAGE
  end

  def parsed_per_page
    per_page = params[:per_page].to_i
    return DEFAULT_PER_PAGE unless per_page.positive?

    [per_page, MAX_PER_PAGE].min
  end

  def parsed_sort_by
    sort_by = params[:sort_by].to_s
    SORTABLE_COLUMNS.include?(sort_by) ? sort_by : DEFAULT_SORT_BY
  end

  def parsed_sort_dir
    direction = params[:sort_dir].to_s.downcase
    %w[asc desc].include?(direction) ? direction : DEFAULT_SORT_DIR
  end
end
