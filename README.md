# Multi-Tenant Notes App
A full-stack notes application with multi-tenant support. Users can sign up as members or admins under a tenant. Tenants have plans (free/pro) and can upgrade their plan.
## Features
- User authentication (signup/login) with JWT
- Multi-tenant support
- Notes CRUD (Create, Read, Update, Delete)
- Tenant plans (free/pro)
- Upgrade tenant plan when free plan limit exceeds
## Tech Stack
- Frontend: React / Next.js
- Backend: Node.js, Express
- Database: Prisma + SQLite
- Authentication: JWT
## Setup / Installation

1. Clone the repo:
   ```bash
   git clone <repo-url>
   cd <repo-folder>
2. Install dependencies:
    ```bash
    npm install
3. Configure .env:
    ```bash
    DATABASE_URL="postgresql://user:password@localhost:5432/dbname"
    JWT_SECRET="supersecretkey"
4. Run Prisma migrations:
    ```bash
    npx prisma migrate dev
5. Seed tenants:
    ```bash
    node src/seed.js
6. Start backend:
    ```bash
    node src index.js
7. Start frontend:
    ```bash
    npm run dev


### **Usage**
```markdown
## Usage
1. Signup as a new user under any tenant.
2. Login to access notes dashboard.
3. Admin users can upgrade tenant plan when note limit exceeds free plan.
4. Members can create notes according to tenant plan.


- Add new tenants dynamically via `seed.js`.
- Token-based authentication is used for secure routes.
