# GigFlow — Smart Leads Dashboard

A full-stack leads management system built for ServiceHive's technical assignment. GigFlow lets sales teams capture, track, and manage leads with role-based access, real-time filtering, and CSV export.

---

## Live Demo

| Service  | URL                              |
| -------- | -------------------------------- |
| Frontend | `https://gigflow.vercel.app`     |
| Backend  | `https://gigflow-api.render.com` |

**Demo credentials**

| Role  | Email                    | Password    |
| ----- | ------------------------ | ----------- |
| Admin | `admin@gigflow.dev`      | `Admin@123` |
| Sales | `sales@gigflow.dev`      | `Sales@123` |

---

## Feature Overview

### Authentication & Authorization
- JWT-based auth with 7-day token expiry
- Two roles: **Admin** (full access) and **Sales** (own leads only)
- Password hashing with bcrypt (12 rounds)
- Rate limiting on login/register endpoints (10 req / 15 min)
- Protected routes on both frontend and backend

### Leads Management
- **CRUD** — Create, read, update, delete leads
- **Role-scoped views** — Sales users see only their own leads; Admins see all
- **Filters** — by status (`New / Contacted / Qualified / Lost`) and source (`Website / Instagram / Referral`)
- **Search** — real-time debounced search on name and email (400ms)
- **Sort** — latest or oldest first
- **Pagination** — server-side, 10 leads per page
- **CSV Export** — exports current filtered view

### Dashboard
- Stats cards: total leads, qualified, contacted, lost
- Visual bar charts for leads by source and pipeline status
- Fully reactive — updates when leads change

### User Management *(Admin only)*
- View all registered users
- Toggle user roles between Admin and Sales

### UX & Design
- Dark / light mode toggle (persisted in `localStorage`)
- Responsive — works on mobile, tablet, and desktop
- Skeleton loaders for all async states
- Toast notifications for every action
- Empty states with contextual CTAs

---

## Tech Stack

### Backend
| Layer         | Technology                  |
| ------------- | --------------------------- |
| Runtime       | Node.js 20 + TypeScript     |
| Framework     | Express.js                  |
| Database      | MongoDB + Mongoose           |
| Auth          | JWT (`jsonwebtoken`)         |
| Validation    | `express-validator` + Zod   |
| Security      | Helmet, CORS, rate-limit     |
| Logging       | Winston + Morgan             |

### Frontend
| Layer         | Technology                  |
| ------------- | --------------------------- |
| Framework     | React 18 + TypeScript       |
| Build tool    | Vite                        |
| Styling       | Tailwind CSS                |
| State         | Zustand (with persistence)  |
| Forms         | React Hook Form + Zod       |
| HTTP client   | Axios (with interceptors)   |
| Routing       | React Router v6             |
| Notifications | react-hot-toast             |

---

## Project Structure

```
gigflow/
├── backend/
│   ├── src/
│   │   ├── config/          # DB connection, env config
│   │   ├── controllers/     # auth.controller, lead.controller
│   │   ├── middleware/       # auth, errorHandler, validators
│   │   ├── models/          # User, Lead (Mongoose schemas)
│   │   ├── routes/          # auth.routes, lead.routes
│   │   ├── types/           # Shared TypeScript interfaces
│   │   ├── utils/           # logger, response helpers
│   │   └── index.ts         # Express app entrypoint
│   ├── .env.example
│   ├── Dockerfile
│   ├── package.json
│   └── tsconfig.json
│
├── frontend/
│   ├── src/
│   │   ├── components/
│   │   │   ├── layout/      # Sidebar (responsive)
│   │   │   ├── leads/       # LeadFormModal
│   │   │   ├── ui/          # StatusBadge, StatCard, Skeleton, ConfirmDialog…
│   │   │   └── ProtectedRoute.tsx
│   │   ├── hooks/           # useLeads, useDebounce, useDarkMode
│   │   ├── pages/           # DashboardPage, LeadsPage, UsersPage, AuthPages
│   │   ├── services/        # api.ts (axios), authService, leadService
│   │   ├── store/           # authStore (Zustand)
│   │   ├── types/           # Shared TS types
│   │   ├── App.tsx          # Router
│   │   └── main.tsx
│   ├── .env.example
│   ├── Dockerfile
│   ├── nginx.conf
│   ├── package.json
│   └── vite.config.ts
│
├── docker-compose.yml
└── README.md
```

---

## API Reference

### Auth
| Method | Endpoint                       | Access | Description        |
| ------ | ------------------------------ | ------ | ------------------ |
| POST   | `/api/auth/register`           | Public | Create account     |
| POST   | `/api/auth/login`              | Public | Login, get JWT     |
| GET    | `/api/auth/me`                 | Any    | Current user info  |
| GET    | `/api/auth/users`              | Admin  | List all users     |
| PATCH  | `/api/auth/users/:id/role`     | Admin  | Update user role   |

### Leads
| Method | Endpoint                       | Access        | Description                     |
| ------ | ------------------------------ | ------------- | ------------------------------- |
| GET    | `/api/leads`                   | Any           | List leads (paginated, filtered)|
| POST   | `/api/leads`                   | Any           | Create lead                     |
| GET    | `/api/leads/stats`             | Any           | Aggregated stats                |
| GET    | `/api/leads/export`            | Any           | CSV export of current filter    |
| GET    | `/api/leads/:id`               | Any           | Get single lead                 |
| PUT    | `/api/leads/:id`               | Owner / Admin | Update lead                     |
| DELETE | `/api/leads/:id`               | Admin only    | Delete lead                     |

#### Query params for `GET /api/leads`
| Param    | Type   | Values                              |
| -------- | ------ | ----------------------------------- |
| `status` | string | `New`, `Contacted`, `Qualified`, `Lost` |
| `source` | string | `Website`, `Instagram`, `Referral`  |
| `search` | string | Matches name or email               |
| `sort`   | string | `latest` (default) or `oldest`      |
| `page`   | number | Default: 1                          |
| `limit`  | number | Default: 10, max: 100               |

---

## Local Setup

### Prerequisites
- Node.js ≥ 18
- MongoDB (local or Atlas URI)
- npm or pnpm

### 1. Clone the repo
```bash
git clone https://github.com/your-username/gigflow.git
cd gigflow
```

### 2. Backend setup
```bash
cd backend
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET
npm install
npm run dev
# → http://localhost:5000
```

### 3. Frontend setup
```bash
cd ../frontend
cp .env.example .env
# Edit .env — VITE_API_URL=http://localhost:5000/api
npm install
npm run dev
# → http://localhost:3000
```

### 4. Docker (optional — runs everything)
```bash
# From project root
cp .env.example .env   # set JWT_SECRET
docker-compose up --build
# Frontend → http://localhost:3000
# Backend  → http://localhost:5000
```

---

## Environment Variables

### Backend `.env`
```env
PORT=5000
NODE_ENV=development
MONGODB_URI=mongodb://localhost:27017/gigflow
JWT_SECRET=your_super_secret_key_min_32_chars
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:3000
```

### Frontend `.env`
```env
VITE_API_URL=http://localhost:5000/api
```

---

## Database Schema

### User
```
name        String  (2–100 chars)
email       String  (unique, lowercase)
password    String  (bcrypt, hidden from responses)
role        Enum    admin | sales
timestamps  createdAt, updatedAt
```

### Lead
```
name        String  (2–100 chars)
email       String  (lowercase)
phone       String  (optional)
company     String  (optional)
status      Enum    New | Contacted | Qualified | Lost
source      Enum    Website | Instagram | Referral
notes       String  (optional, max 1000)
assignedTo  Ref → User (optional)
createdBy   Ref → User (required)
timestamps  createdAt, updatedAt

Indexes: { name, email } text, { status, source }, { createdAt }
```

---

## Security Measures

- Helmet.js sets secure HTTP headers
- CORS locked to `CLIENT_URL`
- Rate limiting: 100 req/15 min globally; 10 req/15 min on auth routes
- JWT tokens expire in 7 days; 401 auto-logouts on frontend
- Passwords never returned in API responses (Mongoose `select: false`)
- Input validation on all routes via `express-validator`
- Mongoose schema-level validation as secondary guard
- Role-based access enforced on every protected endpoint

---

## Deployment

### Frontend → Vercel
```bash
# In Vercel dashboard:
# Root directory: frontend
# Build command: npm run build
# Output directory: dist
# Environment variable: VITE_API_URL=<your_backend_url>/api
```

### Backend → Render
```bash
# Root directory: backend
# Build command: npm install && npm run build
# Start command: node dist/index.js
# Add all env vars in Render dashboard
```

### Database → MongoDB Atlas
- Create a free M0 cluster
- Whitelist `0.0.0.0/0` (or Render IP)
- Use the connection string as `MONGODB_URI`

---

## Hiring Workflow Demo

The 2-minute Loom recording covers:
1. Register as Admin → Dashboard overview
2. Create a new lead with all fields
3. Filter leads by status + search
4. Edit a lead's status from New → Qualified
5. Export filtered leads as CSV
6. Register a Sales user → show scoped view
7. Admin toggles Sales user to Admin role

---

## Author

Built with ❤️ for ServiceHive's Full Stack Internship assignment.
