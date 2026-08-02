# Testing the Authentication Flow

Follow these instructions to spin up the local PostgreSQL database, apply Prisma schemas, run frontend/backend servers, and test registration/login actions.

## Prerequisites
- Make sure you have **Docker Desktop** installed and running on your machine.

---

## Step 1: Start PostgreSQL Database
Spin up the PostgreSQL container in the background using docker-compose:
```bash
docker compose up -d
```

---

## Step 2: Push Database Schema
Apply the database models to the newly created PostgreSQL container:
```bash
# From the root directory
npm run db:push --workspace=backend
```
*(Or navigate to `/backend` and run `npx prisma db push`)*

---

## Step 3: Run Dev Servers
Start both the Next.js frontend and Express backend concurrently:
```bash
# In one terminal:
npm run dev:backend

# In another terminal:
npm run dev:frontend
```

---

## Step 4: Test in Browser
1. Open **http://localhost:3000** in your browser.
2. Click the **Sign In** button in the navbar.
3. Switch to the **Sign up** tab to register a new user:
   - Fill in your Name, Email, and Password (password must be at least 8 characters, with uppercase, lowercase, numbers, and symbols to satisfy our Zod validation rule).
   - Click register.
4. Try logging out using the User Menu in the top right, and logging back in.
5. Inspect the Cookies inside developer tools (F12 -> Application -> Cookies) to verify the HTTP-only secure cookie (`jid`) refresh token is correctly stored.
