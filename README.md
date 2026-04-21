# UserHub — MERN Stack REST API with RBAC & Task Management

A production-quality REST API with JWT authentication, role-based access control, and full task CRUD — built with the MERN stack. Includes a React frontend for interacting with all APIs.

## Tech Stack

- **Frontend:** React 18 (Vite), React Router v6, Context API, Axios
- **Backend:** Node.js, Express, API versioned at `/api/v1`
- **Database:** MongoDB with Mongoose
- **Auth:** JWT (access token 15m + refresh token 7d via httpOnly cookie)
- **Security:** Helmet, express-rate-limit, bcrypt (12 rounds), input validation
- **Docs:** Swagger UI at `/api-docs`
- **Logging:** Morgan HTTP logger
- **Deployment:** Render (backend) + Vercel (frontend)

---

## Deployed URLs

| Service  | URL |
|----------|-----|
| Frontend | https://mern-assignment-chi.vercel.app |
| Backend  | https://mern-assignment-cnan.onrender.com |
| API Docs | https://mern-assignment-cnan.onrender.com/api-docs |

---

## Seeded Login Credentials

| Role     | Email             | Password     |
|----------|-------------------|--------------|
| Admin    | alice@test.com    | Admin@123    |
| Admin    | bob@test.com      | Admin@123    |
| Manager  | carol@test.com    | Manager@123  |
| Manager  | david@test.com    | Manager@123  |
| User     | frank@test.com    | User@1234    |
| User     | grace@test.com    | User@1234    |
| Inactive | mia@test.com      | User@1234    |

Or register a new account at `/register` (role defaults to `user`).

---

## Local Setup

### Prerequisites
- Node.js 18+
- MongoDB Atlas account (or local MongoDB)

### 1. Clone & install

```bash
git clone <repo-url>
cd assignment

# Install backend deps
cd server && npm install

# Install frontend deps
cd ../client && npm install
```

### 2. Configure environment variables

**Backend** — create `server/.env` from the example:
```bash
cp server/.env.example server/.env
```

Fill in:
```
PORT=3001
MONGO_URI=mongodb+srv://<user>:<pass>@<cluster>.mongodb.net/<db>
JWT_ACCESS_SECRET=<random-secret-min-32-chars>
JWT_REFRESH_SECRET=<different-random-secret>
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

**Frontend** — create `client/.env` from the example:
```bash
cp client/.env.example client/.env
```

Fill in:
```
VITE_API_URL=http://localhost:3001/api/v1
```

### 3. Seed the database

```bash
cd server && npm run seed
```

### 4. Run in development

```bash
# Terminal 1 — backend
cd server && npm run dev

# Terminal 2 — frontend
cd client && npm run dev
```

- Frontend: [http://localhost:5173](http://localhost:5173)
- API Docs (Swagger): [http://localhost:3001/api-docs](http://localhost:3001/api-docs)

---

## API Documentation

Interactive Swagger UI is available at **`/api-docs`** when the server is running.

All responses follow:
```json
{ "success": true,  "message": "...", "data": {} }
{ "success": false, "message": "...", "error": "..." }
```

### Auth Endpoints (`/api/v1/auth/`)

| Method | Endpoint              | Access  | Description                      |
|--------|-----------------------|---------|----------------------------------|
| POST   | `/auth/register`      | Public  | Self-register (role = user)      |
| POST   | `/auth/login`         | Public  | Login, returns access token      |
| POST   | `/auth/refresh`       | Cookie  | Refresh access token             |
| POST   | `/auth/logout`        | Auth    | Logout, invalidate refresh token |

### User Endpoints (`/api/v1/users/`)

| Method | Endpoint         | Access           | Description                     |
|--------|------------------|------------------|---------------------------------|
| GET    | `/users`         | Admin, Manager   | List users (paginated+filters)  |
| POST   | `/users`         | Admin            | Create user with role           |
| GET    | `/users/:id`     | Admin, Manager   | Get user by ID                  |
| PUT    | `/users/:id`     | Admin            | Update user                     |
| DELETE | `/users/:id`     | Admin            | Deactivate user (soft delete)   |

### Profile Endpoints

| Method | Endpoint       | Access | Description              |
|--------|----------------|--------|--------------------------|
| GET    | `/profile`     | Auth   | Get own profile          |
| PUT    | `/profile`     | Auth   | Update name or password  |

### Task Endpoints (`/api/v1/tasks/`)

| Method | Endpoint       | Access | Description                                  |
|--------|----------------|--------|----------------------------------------------|
| GET    | `/tasks`       | Auth   | Get tasks (own for users, all for admin/mgr) |
| POST   | `/tasks`       | Auth   | Create task; admin/manager can assign via `assignedUserId` |
| GET    | `/tasks/:id`   | Auth   | Get task by ID (owner or admin/manager)      |
| PUT    | `/tasks/:id`   | Auth   | Update task (owner or admin/manager)         |
| DELETE | `/tasks/:id`   | Auth   | Delete task (owner or admin/manager)         |

**Task fields:** `title` (required), `description`, `status` (pending/in-progress/completed), `priority` (low/medium/high), `dueDate`, `assignedUserId` (admin/manager only — MongoDB ObjectId of the target user)

---

## RBAC Rules

### Users

| Action           | Admin | Manager           | User |
|------------------|-------|-------------------|------|
| Register         | ✅    | ✅                | ✅   |
| View all users   | ✅    | ✅ (non-admins)   | ❌   |
| Create user      | ✅    | ❌                | ❌   |
| Edit any user    | ✅    | ❌                | ❌   |
| Deactivate user  | ✅    | ❌                | ❌   |
| View own profile | ✅    | ✅                | ✅   |

### Tasks

| Action              | Admin | Manager | User           |
|---------------------|-------|---------|----------------|
| View all tasks      | ✅    | ✅      | Own tasks only |
| Create task         | ✅    | ✅      | ✅             |
| Assign task to user | ✅    | ✅      | ❌             |
| Edit task           | ✅    | ✅      | Own tasks only |
| Reassign task       | ✅    | ✅      | ❌             |
| Delete task         | ✅    | ✅      | Own tasks only |

---

## Folder Structure

```
assignment/
├── server/
│   ├── config/          # DB connection, env exports, swagger spec
│   ├── constants/       # ROLES object
│   ├── models/          # User.model.js, Task.model.js
│   ├── repositories/    # All DB queries (no business logic)
│   ├── services/        # Business logic (calls repository)
│   ├── controllers/     # HTTP req/res (calls service)
│   ├── routes/          # user.routes.js, task.routes.js
│   ├── middlewares/     # auth, role, validate, error
│   ├── validators/      # user.validator.js, task.validator.js
│   ├── utils/           # jwt, hash, response, asyncHandler, AppError
│   ├── seed/            # Database seed script
│   ├── app.js           # Express app (helmet, rate-limit, morgan, swagger)
│   └── server.js        # Entry point
│
└── client/
    └── src/
        ├── api/          # axiosInstance, auth.api.js, users.api.js, tasks.api.js
        ├── context/      # AuthContext (login, logout, refresh)
        ├── hooks/        # useAuth, useUsers
        ├── components/
        │   ├── layout/   # Navbar, Sidebar
        │   ├── common/   # Button, Input, Modal, Badge, Table, Spinner
        │   └── guards/   # ProtectedRoute, RoleGuard
        ├── pages/        # Login, Register, Dashboard, UserList, UserDetail,
        │                 # CreateUser, Profile, TaskList, TaskDetail, CreateTask
        ├── styles/       # global.css (complete design system)
        └── utils/        # roleHelpers
```

---

## Auth Flow

1. **Register** — `POST /api/v1/auth/register` → creates account with role `user`
2. **Login** — `POST /api/v1/auth/login` → returns `accessToken` (15m) in JSON + `refreshToken` (7d) in httpOnly cookie
3. **Requests** — attach `Authorization: Bearer <accessToken>` header
4. **Auto-refresh** — on 401, axios interceptor calls `/auth/refresh` → issues new token → retries original request automatically
5. **Logout** — clears refresh token from DB and browser cookie

---

## Security

- Passwords hashed with **bcrypt** (12 rounds)
- Refresh tokens stored **hashed** in MongoDB (not plaintext)
- `password` and `refreshToken` fields excluded from all query results
- **Helmet** sets secure HTTP headers (XSS, clickjacking, MIME sniffing protection)
- **Rate limiting**: 200 req/15min globally; 20 req/15min on auth routes (brute-force protection)
- **Input validation** via `express-validator` on all mutation endpoints (422 on failure)
- Managers cannot view or touch admin accounts
- JWT secrets stored in env variables, never hardcoded

---

## Scalability Notes

This project is designed for horizontal scalability:

1. **Stateless JWT** — No server-side session storage; any node in a cluster can handle any request. Refresh tokens are stored in MongoDB, which scales independently.

2. **Database** — MongoDB Atlas supports sharding and read replicas. Indexes on `userId+status` (tasks) and unique email (users) ensure query performance at scale. Switching to cursor-based pagination (instead of skip/limit) handles millions of records.

3. **Caching** — A Redis layer (not yet implemented) would cache frequently read data (e.g., user profiles, task lists) and reduce DB load by 70-90% for read-heavy workloads.

4. **Microservices path** — The Repository → Service → Controller layering means Auth, Users, and Tasks can be extracted into separate microservices (with an API Gateway) without rewriting business logic.

5. **Container-ready** — The 12-factor app pattern (env vars, no local state) makes Docker + Kubernetes deployment straightforward. A `docker-compose.yml` would wire the server, client, and MongoDB containers.

6. **Load balancing** — Since tokens are stateless and DB is external, any load balancer (NGINX, AWS ALB) can distribute requests across multiple server instances without sticky sessions.
