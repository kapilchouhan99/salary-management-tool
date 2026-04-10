# Salary Management Tool

End-to-end salary management application for ~10,000 employees, built for HR persona workflows.

## Stack
- Backend: Ruby on Rails API (stable, v8), SQLite
- Frontend: React + TypeScript

## Features
- Employee CRUD via UI and API
- Salary insights by country and job title
- Extra metrics: employee count, active employees, unique titles
- Responsive UI optimized for small screens
- Seed script for 10,000 employees from first/last name dictionaries

## Run backend
```bash
source ~/.rvm/scripts/rvm && rvm use 3.3.0
bundle install
bin/rails db:migrate
bin/rails db:seed
bin/rails server
```

Backend runs on `http://localhost:3000`.

## Run frontend
```bash
cd frontend
npm install
npm start
```

Frontend runs on `http://localhost:3001` (or next free port). Set `REACT_APP_API_BASE` if needed.

## Tests
Backend:
```bash
source ~/.rvm/scripts/rvm && rvm use 3.3.0
bin/rails test
```

Frontend:
```bash
cd frontend
npm test -- --watchAll=false
```
