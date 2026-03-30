# RBAC SaaS Demo Script

## Demo Goal

Show a clean enterprise RBAC workflow in 5 to 7 minutes.

## Before starting

- Open frontend at `http://localhost:4200`
- Keep backend running on `http://localhost:5000`
- Login with:
  - Email: `admin@rbacsaas.com`
  - Password: `Admin@12345`

## Suggested demo flow

### 1. Login and landing

- Start on the login page
- Mention JWT-based auth and refresh-token support
- Login as the seeded admin
- Point out the responsive shell, collapsible sidebar, topbar, and dark mode toggle

### 2. Dashboard overview

- Open Dashboard
- Show live stats cards for users, roles, permissions, and active users
- Explain that the same permission model powers API authorization, route guards, and UI visibility

### 3. Users management

- Open Users
- Search a user by name or email
- Create a new user and assign a role
- Edit the same user and change status or role
- Mention pagination and server-side search support

### 4. Roles and permissions

- Open Roles
- Show Admin, Manager, and User roles
- Create or edit a role and toggle permissions using checkbox mapping
- Open Permissions and show the atomic permission list such as `user:create` and `role:view`
- Explain the relationship: User -> Role -> Permissions

### 5. Audit and governance

- Open Audit Logs
- Show login events and CRUD activity already recorded
- Explain that important actions are captured with actor, action, entity, timestamp, IP, and client metadata

### 6. Settings and security

- Open Settings
- Show profile update and password change forms
- Mention secure password hashing and protected profile APIs

## Talking points

- Angular app uses AppModule and lazy-loaded feature modules
- Backend uses Express, MongoDB, JWT, middleware-based authorization, and centralized error handling
- RBAC is enforced on routes, buttons, menus, and APIs
- Seed script creates default roles, permissions, and admin account
- Audit logs support enterprise compliance and traceability

## If you want a strong closing line

"This project is not just CRUD. It demonstrates enterprise-grade RBAC enforcement across the full stack, from navigation and UI actions to protected APIs and auditability."