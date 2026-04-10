require "benchmark"

first_names = File.readlines(Rails.root.join("db/first_names.txt"), chomp: true)
last_names = File.readlines(Rails.root.join("db/last_names.txt"), chomp: true)

countries = %w[India USA Germany Canada UK Brazil Japan Australia]
job_titles = ["Software Engineer", "Senior Software Engineer", "Product Manager", "HR Specialist", "Data Analyst", "Finance Manager", "Designer", "QA Engineer"]
departments = ["Engineering", "Product", "HR", "Finance", "Design", "Quality"]
statuses = Employee::STATUSES

Employee.delete_all

benchmark = Benchmark.measure do
  rows = []

  10_000.times do |i|
    first_name = first_names.sample
    last_name = last_names.sample
    full_name = "#{first_name} #{last_name}"
    country = countries[i % countries.length]
    title = job_titles[i % job_titles.length]

    rows << {
      full_name: full_name,
      job_title: title,
      country: country,
      salary_cents: rand(400_000..4_000_000),
      email: "#{first_name.downcase}.#{last_name.downcase}.#{i}@example.com",
      department: departments[i % departments.length],
      hired_on: Date.today - rand(0..3650),
      status: statuses[i % statuses.length],
      created_at: Time.current,
      updated_at: Time.current
    }
  end

  Employee.insert_all!(rows)
end

puts "Seeded #{Employee.count} employees in #{benchmark.real.round(2)}s"
