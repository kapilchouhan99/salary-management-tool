class CreateEmployees < ActiveRecord::Migration[8.0]
  def change
    create_table :employees do |t|
      t.string :full_name, null: false
      t.string :job_title, null: false
      t.string :country, null: false
      t.integer :salary_cents, null: false
      t.string :email, null: false
      t.string :department, null: false
      t.date :hired_on, null: false
      t.string :status, null: false

      t.timestamps
    end

    add_index :employees, :country
    add_index :employees, :job_title
    add_index :employees, :status
    add_index :employees, :email, unique: true
    add_index :employees, [:country, :job_title]
  end
end
