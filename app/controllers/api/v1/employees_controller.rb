class Api::V1::EmployeesController < ApplicationController
  def index
    employees = Employee.order(:id)
    render json: employees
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
end
