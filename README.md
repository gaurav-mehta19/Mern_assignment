# UserHub — MERN Stack User Management System

A production-quality User Management System with Role-Based Access Control (RBAC) built with the MERN stack.

## Tech Stack

- **Frontend:** React 18 (Vite), React Router v6, Context API, Axios
- **Backend:** Node.js, Express
- **Database:** MongoDB with Mongoose
- **Auth:** JWT (access token 15m + refresh token 7d via httpOnly cookie)
- **Styling:** Global CSS only — no Tailwind, no component libraries
- **Deployment:** Render (backend) + Vercel (frontend)

---

## Deployed URLs

| Service  | URL |
|----------|-----|
| Frontend | `https://<your-app>.vercel.app` |
| Backend  | `https://<your-api>.onrender.com` |

---

## Seeded Login Credentials

| Role    | Email              | Password     |
|---------|--------------------|--------------|
| Admin   | admin@test.com     | Admin@123    |
| Manager | manager@test.com   | Manager@123  |
| User    | user@test.com      | User@1234    |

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
PORT=5000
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
VITE_API_URL=http://localhost:5000/api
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

Open [http://localhost:5173](http://localhost:5173)

---

## Environment Variables

### Backend (`server/.env`)

| Variable            | Description                        | Example               |
|---------------------|------------------------------------|-----------------------|
| `PORT`              | Server port                        | `5000`                |
| `MONGO_URI`         | MongoDB connection string          | `mongodb+srv://...`   |
| `JWT_ACCESS_SECRET` | Secret for access tokens           | random 32+ char string|
| `JWT_REFRESH_SECRET`| Secret for refresh tokens          | random 32+ char string|
| `JWT_ACCESS_EXPIRY` | Access token TTL                   | `15m`                 |
| `JWT_REFRESH_EXPIRY`| Refresh token TTL                  | `7d`                  |
| `NODE_ENV`          | Environment                        | `development`         |
| `CLIENT_URL`        | Allowed CORS origin                | `http://localhost:5173`|

### Frontend (`client/.env`)

| Variable        | Description              | Example                       |
|-----------------|--------------------------|-------------------------------|
| `VITE_API_URL`  | Backend API base URL     | `http://localhost:5000/api`   |

---

## API Endpoints

### Auth

| Method | Endpoint           | Access  | Description              |
|--------|--------------------|---------|--------------------------|
| POST   | `/api/auth/login`  | Public  | Login with email+password|
| POST   | `/api/auth/refresh`| Public  | Refresh access token     |
| POST   | `/api/auth/logout` | Auth    | Logout + clear cookie    |

### Users

| Method | Endpoint         | Access           | Description                     |
|--------|------------------|------------------|---------------------------------|
| GET    | `/api/users`     | Admin, Manager   | List users (paginated+filters)  |
| POST   | `/api/users`     | Admin            | Create user                     |
| GET    | `/api/users/:id` | Admin, Manager   | Get user by ID                  |
| PUT    | `/api/users/:id` | Admin            | Update user                     |
| DELETE | `/api/users/:id` | Admin            | Deactivate user (soft delete)   |

### Profile

| Method | Endpoint       | Access | Description              |
|--------|----------------|--------|--------------------------|
| GET    | `/api/profile` | Auth   | Get own profile          |
| PUT    | `/api/profile` | Auth   | Update name or password  |

All responses follow:
```json
{ "success": true,  "message": "...", "data": {} }
{ "success": false, "message": "...", "error": "..." }
```

---

## RBAC Rules

| Action           | Admin | Manager           | User |
|------------------|-------|-------------------|------|
| View all users   | ✅    | ✅ (non-admins)   | ❌   |
| Create user      | ✅    | ❌                | ❌   |
| Edit any user    | ✅    | ❌                | ❌   |
| Delete/deactivate| ✅    | ❌                | ❌   |
| Change role      | ✅    | ❌                | ❌   |
| View own profile | ✅    | ✅                | ✅   |
| Edit own profile | ✅    | ✅ (name+pass)    | ✅ (name+pass) |

---

## Folder Structure

```
assignment/
├── server/
│   ├── config/          # DB connection, env exports
│   ├── constants/       # ROLES object
│   ├── models/          # Mongoose schemas
│   ├── repositories/    # All DB queries (no business logic)
│   ├── services/        # Business logic (calls repository)
│   ├── controllers/     # HTTP req/res (calls service)
│   ├── routes/          # Route definitions + middleware
│   ├── middlewares/     # auth, role, validate, error
│   ├── validators/      # express-validator schemas
│   ├── utils/           # jwt, hash, response, asyncHandler, AppError
│   ├── seed/            # Database seed script
│   ├── app.js           # Express app setup
│   └── server.js        # Entry point
│
└── client/
    └── src/
        ├── api/          # axios instance + API calls
        ├── context/      # AuthContext
        ├── hooks/        # useAuth, useUsers
        ├── components/
        │   ├── layout/   # Navbar, Sidebar
        │   ├── common/   # Button, Input, Modal, Badge, Table, Spinner
        │   └── guards/   # ProtectedRoute, RoleGuard
        ├── pages/        # Login, Dashboard, UserList, UserDetail, CreateUser, Profile
        ├── styles/       # global.css (complete design system)
        └── utils/        # roleHelpers
```

---

## Auth Flow

1. **Login** — POST `/api/auth/login` → returns access token (15m) in JSON + refresh token (7d) in httpOnly cookie
2. **Requests** — attach `Authorization: Bearer <accessToken>` header
3. **Refresh** — on 401, axios interceptor calls `/api/auth/refresh` → issues new access token → retries original request
4. **Logout** — clears refresh token from DB and clears cookie
5. **Inactive users** — rejected at login with 403

## Security Highlights

- Passwords hashed with bcrypt (12 rounds)
- `password` and `refreshToken` fields excluded from all query results
- Refresh token stored **hashed** in DB
- Input validation via `express-validator` on all mutation endpoints
- Managers cannot view or touch admin accounts
- Users cannot escalate their own role
- JWT secrets in env, never hardcoded
