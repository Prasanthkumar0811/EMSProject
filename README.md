# EMS – Employee Management System

A full-stack app to manage employees and departments, with role-based access.

- **Backend:** Node.js, Express, MongoDB (Mongoose), JWT
- **Frontend:** Angular 19, Angular Material, ApexCharts

## Features

- Login, forgot password, reset password and change password
- New employees get an **email invitation** and set their own password
- Dashboard with employee counts and charts
- Employees: search, filter, sort and pagination; add, edit, delete, activate and deactivate; profile photo upload
- Departments: add, edit, activate, deactivate and delete
- What each role can do:

| Role | Can do |
|---|---|
| Admin | Everything |
| Manager | View dashboard, view and edit employees, view departments |
| Employee | View their own profile, change their password |

## Project structure

```
EMS-Project/
├── Backend/                  Node.js + Express API (port 3000)
│   ├── src/
│   │   ├── config/           database, email, file upload
│   │   ├── controllers/      request handlers
│   │   ├── middlewares/      auth check, error handler
│   │   ├── models/           Mongoose schemas (User, Employee, Department)
│   │   ├── routes/           API routes
│   │   ├── scripts/          seed scripts (first admin, departments)
│   │   ├── services/         business logic
│   │   └── utils/            helpers
│   ├── uploads/              uploaded profile photos (not in Git)
│   └── .env.example          environment variables template
│
└── Frontend/EMSangular/      Angular app (port 4200)
    └── src/app/
        ├── core/             services, models, auth guard, HTTP interceptor
        ├── layout/           side navigation layout, login page layout
        ├── shared/           reusable components (avatar, stat card, ...)
        └── pages/            one folder per page
```

## Requirements

- **Node.js** 18.19 or newer (20 LTS recommended)
- **MongoDB Atlas** (free tier is fine). The backend uses MongoDB transactions, which need a replica set. Atlas provides one; a plain local `mongod` does not.
- A **Gmail account with an App Password**, for sending invitation emails. See [Google App Passwords](https://myaccount.google.com/apppasswords) (requires 2-Step Verification).

## Setup

### 1. Clone

```bash
git clone https://github.com/<your-username>/EMS-Project.git
cd EMS-Project
```

### 2. Backend

```bash
cd Backend
npm install
```

Create the environment file from the template:

```bash
cp .env.example .env        # macOS / Linux / Git Bash
copy .env.example .env      # Windows Command Prompt
```

Open `.env` and fill in your own values:

| Variable | Description |
|---|---|
| `PORT` | API port (default `3000`) |
| `MONGO_URI` | MongoDB Atlas connection string |
| `EMAIL_USER` | Gmail address that sends the emails |
| `EMAIL_PASS` | Gmail **App Password** (not your normal password) |
| `FRONTEND_URL` | Where the Angular app runs; used in email links (`http://localhost:4200`) |
| `JWT_SECRET` | Any long random string |
| `JWT_REFRESH_SECRET` | A different long random string |
| `JWT_EXPIRES_IN` | How long a login lasts (e.g. `1d`) |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | The first admin account (created by the seed script) |

> Never commit `.env`. It is already in `.gitignore`.

Create the first admin and some starter departments (run once):

```bash
npm run seed:admin
npm run seed:departments
```

Start the API:

```bash
npm run dev        # with auto-restart (development)
# or
npm start
```

You should see `MongoDB created successfully` and `Server running on PORT 3000`.

### 3. Frontend

Open a **second terminal**:

```bash
cd Frontend/EMSangular
npm install
npm start
```

Open **http://localhost:4200** and sign in with the `ADMIN_EMAIL` / `ADMIN_PASSWORD` from your `.env`.

During development, `ng serve` forwards `/api` and `/uploads` to the backend on port 3000 (see `proxy.conf.json`), so no extra configuration is needed.

## Adding users

1. Sign in as admin, go to **Employees → Add Employee**, fill in the form and choose a role.
2. The new user receives an email with an invitation link (valid for 24 hours).
3. They open the link, set a password, and can then sign in.

If the email didn't arrive or the link expired, open the employee and click **Resend invite**.

## Scripts

| Folder | Command | What it does |
|---|---|---|
| Backend | `npm run dev` | Start the API with auto-restart |
| Backend | `npm start` | Start the API |
| Backend | `npm run seed:admin` | Create the first admin from `.env` |
| Backend | `npm run seed:departments` | Add default departments (skips existing ones) |
| Frontend | `npm start` | Start the Angular dev server on port 4200 |
| Frontend | `npm run build` | Production build into `dist/` |

## API overview

All routes start with `/api`. Every route except the public auth routes needs an `Authorization: Bearer <token>` header.

| Method | Route | Access |
|---|---|---|
| POST | `/auth/login` | Public |
| POST | `/auth/accept-invitation` | Public |
| POST | `/auth/forgot-password` | Public |
| POST | `/auth/reset-password` | Public |
| POST | `/auth/logout` | Logged in |
| GET | `/auth/me` | Logged in |
| PATCH | `/auth/change-password` | Logged in |
| GET | `/employees` | Admin, Manager (supports `search`, `department`, `status`, `sort`, `order`, `page`, `limit`) |
| GET | `/employees/profile` | Logged in (own profile) |
| GET | `/employees/:id` | Admin, Manager |
| POST | `/employees` | Admin |
| PUT | `/employees/:id` | Admin, Manager |
| DELETE | `/employees/:id` | Admin |
| PATCH | `/employees/:id/status` | Admin |
| POST | `/employees/:id/resend-invitation` | Admin |
| GET | `/departments` | Admin, Manager |
| POST / PUT / DELETE | `/departments`, `/departments/:id` | Admin |
| GET | `/dashboard` | Admin, Manager |

## Troubleshooting

| Problem | Fix |
|---|---|
| `MongoDB connection failed` | Check `MONGO_URI`, and allow your IP under **Network Access** in Atlas |
| Employee creation fails with a transaction error | Use MongoDB Atlas (a replica set), not a standalone local MongoDB |
| Invitation email not sent | Use a Gmail **App Password** in `EMAIL_PASS`, not your account password |
| Invitation link says "connection refused" | The link uses `FRONTEND_URL`. `localhost` only works on the computer running the app. To use it from a phone on the same Wi‑Fi, set `FRONTEND_URL` to your computer's IP (e.g. `http://192.168.1.25:4200`) and run `npx ng serve --host 0.0.0.0` |
| Port 4200 already in use | Stop the other app, or run `npx ng serve --port 4300` |
| Logged out unexpectedly | The login token expired; adjust `JWT_EXPIRES_IN` in `.env` |
