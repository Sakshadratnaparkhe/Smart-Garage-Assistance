# Smart Garage Assistance — Backend

A multi-role REST API for a vehicle-owner ↔ garage service booking platform.

## Roles
- **OWNER** — registers vehicles, searches garages, books services, tracks status, leaves reviews
- **GARAGE** — manages garage profile, accepts/updates bookings, logs work done
- **ADMIN** — verifies garages, oversees the platform

## Tech Stack
- Node.js + Express
- PostgreSQL + Prisma ORM
- JWT authentication + bcrypt password hashing
- Role-based access control middleware

## Getting Started

### 1. Prerequisites
- Node.js 18+
- A PostgreSQL database (local install, or a free hosted one like [Neon](https://neon.tech) or [Railway](https://railway.app))

### 2. Install dependencies
```bash
cd backend
npm install
```

### 3. Configure environment
```bash
cp .env.example .env
```
Then edit `.env` and set `DATABASE_URL` to your PostgreSQL connection string, and set a real `JWT_SECRET`.

### 4. Run migrations
```bash
npx prisma migrate dev --name init
```
This creates the tables in your database from `prisma/schema.prisma`.

### 5. Seed demo data (optional but recommended)
```bash
npm run seed
```
Creates one user of each role, all with password `password123`:
- `owner@example.com`
- `garage@example.com`
- `admin@example.com`

### 6. Run the server
```bash
npm run dev
```
API will be live at `http://localhost:5000`. Check `GET /health` to confirm it's running.

## API Overview

| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | /api/auth/register | Public | Create account |
| POST | /api/auth/login | Public | Get JWT |
| GET | /api/auth/me | Any | Current user profile |
| POST | /api/vehicles | OWNER | Add a vehicle |
| GET | /api/vehicles | OWNER | List my vehicles |
| GET | /api/garages | Public | Search/browse garages |
| GET | /api/garages/me | GARAGE | View my garage profile |
| PUT | /api/garages/me | GARAGE | Update my garage profile |
| PATCH | /api/garages/:id/verify | ADMIN | Approve a garage |
| POST | /api/bookings | OWNER | Book a service |
| GET | /api/bookings | OWNER/GARAGE/ADMIN | List relevant bookings |
| PATCH | /api/bookings/:id/status | GARAGE/ADMIN | Update booking status |

All protected routes require `Authorization: Bearer <token>`.

## Project Structure
```
backend/
  prisma/
    schema.prisma      # data model
    seed.js             # demo data
  src/
    config/prisma.js    # Prisma client singleton
    middleware/          # authenticate, authorize (RBAC)
    controllers/          # business logic per resource
    routes/                # route definitions
    app.js                  # Express app + middleware wiring
    server.js               # entry point
```

## Next Steps
- [ ] Add review endpoints (POST/GET for garage reviews)
- [ ] Add service log + invoice endpoints (GARAGE completes a booking → logs work → generates invoice)
- [ ] Build the React frontend (owner dashboard, garage dashboard, admin dashboard)
- [ ] Deploy backend (Railway/Render) + frontend (Vercel)
- [ ] Add input validation with express-validator on all POST/PUT routes
- [ ] Add pagination to list endpoints
