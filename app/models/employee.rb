class Employee < ApplicationRecord
  STATUSES = %w[active leave terminated].freeze

  validates :full_name, :job_title, :country, :email, :department, :hired_on, :status, presence: true
  validates :salary_cents, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :email, uniqueness: true
  validates :status, inclusion: { in: STATUSES }

  scope :for_country, ->(country) { where(country: country) }
  scope :for_job_title, ->(job_title) { where(job_title: job_title) }
end
