# Enterprise RBAC SaaS

Production-oriented RBAC SaaS starter with Angular 20 frontend and Node.js + Express + MongoDB backend.

## Stack

- Frontend: Angular 20, NgModules, Angular Material, Reactive Forms, RxJS
- Backend: Node.js, Express, MongoDB, Mongoose, JWT access/refresh tokens
- Security: route guards, permission-aware UI, API authorization middleware, password hashing

## Structure

```text
frontend/
backend/
```

## Backend features

- JWT auth with access and refresh tokens
- RBAC model: User -> Role -> Permissions
- Users, roles, permissions, dashboard, and settings APIs
- Search and pagination support on list endpoints
- Audit log model for important actions
- Audit log API and frontend view for demo-ready compliance traceability
- Seed script for default permissions, roles, and admin user

## Frontend features

- AppModule-based Angular architecture
- Lazy-loaded feature modules
- Shared admin shell with responsive sidebar and topbar
- Reactive login, register, profile, and CRUD forms
- Role-based route protection and UI visibility
- Angular Material tables, dialogs, snackbars, and cards

## Setup

### 1. Install dependencies

```bash
cd backend && npm install
cd ../frontend && npm install
```

### 2. Configure environment

```bash
cd backend
cp .env.example .env
```

Update values in `.env` if your MongoDB or secrets differ.

### 3. Seed database

```bash
cd backend
npm run seed
```

Default admin credentials:

- Email: `admin@rbacsaas.com`
- Password: `Admin@12345`

### 4. Run backend

```bash
cd backend
npm run dev
```

API runs on `http://localhost:5000`.

### 5. Run frontend

```bash
cd frontend
npm start
```

App runs on `http://localhost:4200`.

## API overview

### Auth

- `POST /api/auth/register`
- `POST /api/auth/login`
- `POST /api/auth/refresh`
- `GET /api/auth/me`
- `POST /api/auth/logout`

### Users

- `GET /api/users`
- `POST /api/users`
- `PUT /api/users/:id`
- `DELETE /api/users/:id`

### Roles

- `GET /api/roles`
- `POST /api/roles`
- `PUT /api/roles/:id`
- `DELETE /api/roles/:id`

### Permissions

- `GET /api/permissions`
- `POST /api/permissions`
- `PUT /api/permissions/:id`
- `DELETE /api/permissions/:id`

### Settings

- `GET /api/settings/profile`
- `PUT /api/settings/profile`
- `PUT /api/settings/password`

### Audit Logs

- `GET /api/audit-logs`

## Notes

- Use the seed script before signing in as admin.
- Angular environment files currently point to `http://localhost:5000/api`.
- This codebase is structured to be extended with charts, audit log screens, and deployment config.