# Product and Architecture Notes

## Persona and goals
- **Primary user:** HR Manager
- **Primary jobs:** manage workforce records quickly and understand compensation fairness at country/title level.

## Product framing
- Fast CRUD operations for employee lifecycle management.
- Salary insights to support compensation reviews.
- Mobile-friendly layout for HR operations on smaller screens.

## Architecture
- **Backend:** Ruby on Rails API (v8, stable), SQLite.
- **Frontend:** React + TypeScript, consumes Rails REST API.
- **Data model:** `Employee` with identity, role, geo, salary, and employment fields.
- **Insights endpoint:** aggregated SQL (min/max/avg, title-specific average, active count, unique roles).

## Trade-offs
- SQLite chosen for interview simplicity and deterministic local setup.
- Single-table model is enough for current scope; can evolve into normalized country/title refs later.
- Salary stored as integer cents to avoid floating-point money bugs.

## Performance considerations
- Seed script uses `insert_all!` (bulk insert) for 10,000 rows.
- Indexes on `country`, `job_title`, `status`, and `(country, job_title)` for filter/insight speed.
