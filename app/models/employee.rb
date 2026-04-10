class Employee < ApplicationRecord
  STATUSES = %w[active leave terminated].freeze
  EMAIL_REGEX = URI::MailTo::EMAIL_REGEXP

  validates :full_name, :job_title, :country, :email, :department, :hired_on, :status, presence: true
  validates :salary_cents, numericality: { only_integer: true, greater_than_or_equal_to: 0 }
  validates :email, uniqueness: true
  validates :email, format: { with: EMAIL_REGEX }
  validates :status, inclusion: { in: STATUSES }
  validate :hired_on_cannot_be_in_future

  scope :for_country, ->(country) { where(country: country) }
  scope :for_job_title, ->(job_title) { where(job_title: job_title) }
  scope :search, lambda { |term|
    query = term.to_s.strip
    next all if query.empty?

    sanitized = ActiveRecord::Base.sanitize_sql_like(query)
    wildcard = "%#{sanitized}%"
    where(
      "full_name LIKE :q OR email LIKE :q OR job_title LIKE :q OR department LIKE :q OR country LIKE :q OR status LIKE :q",
      q: wildcard
    )
  }

  private

  def hired_on_cannot_be_in_future
    return if hired_on.blank?
    return unless hired_on > Date.current

    errors.add(:hired_on, "cannot be in the future")
  end
end
