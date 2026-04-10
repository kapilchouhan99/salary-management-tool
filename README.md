# Salary Management Tool

End-to-end salary management application for ~10,000 employees, built for HR persona workflows.

## Stack
- Backend: Ruby on Rails API (stable, v8), SQLite
- Frontend: React + TypeScript

## Features
- Employee CRUD via UI and API
- Employees listing pagination (`page`, `per_page`) with response metadata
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

## Deployment (quick path)
- **Backend (Render/Railway/Fly):**
  - Provision Ruby service, set startup command to `bundle exec rails server -p $PORT -e production`.
  - Add build step: `bundle install && bin/rails db:migrate`.
  - Set `RAILS_MASTER_KEY` from `config/master.key`.
- **Frontend (Vercel/Netlify):**
  - Build command: `npm run build`
  - Publish directory: `build`
  - Environment variable: `REACT_APP_API_BASE=https://<your-backend-domain>/api/v1`
- **CORS:**
  - Set backend env `FRONTEND_ORIGIN` to the deployed frontend URL.

## Demo video checklist
- Show seeding (`bin/rails db:seed`) and final employee count.
- Show CRUD from UI (create, edit, delete, list refresh).
- Show insights by country and by job title.
- Show responsive behavior on narrow viewport/mobile simulation.
- Show tests passing (`bin/rails test` and frontend `npm test`).
