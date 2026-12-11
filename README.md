# Library Management System

A full-stack library management system. Students can browse, search and request books, track due dates, cancel pending requests, and monitor their borrowing. Administrators get a dashboard, catalogue controls, request decisions, returns, overdue tracking, and student summaries.

## Stack

- Backend: Node.js, Express, MongoDB/Mongoose, bcryptjs, JWT, dotenv, CORS
- Frontend: React, Vite, React Router, Axios, plain CSS
- Testing: real HTTP API checks with `mongodb-memory-server`

## Features

- Student registration/login, catalogue search and category/availability filters, requests, cancellations, request status, and due-date summaries.
- Admin dashboard with catalogue and circulation statistics, issued and overdue tracking, request approval/rejection/returns, student list, and full book CRUD with ISBN and copy management.
- JWT authentication, role guards, hashed passwords, API validation, OpenAPI/Swagger docs, and responsive interfaces.

## Prerequisites

Install Node.js LTS and npm. For normal development, install MongoDB locally or use MongoDB Atlas. The automated API test suite uses an in-memory MongoDB and does not require a database service.

## Windows setup and running

```powershell
cd C:\Users\Deepu\Downloads\library\backend
npm install
Copy-Item .env.example .env
# Default is local MongoDB at mongodb://127.0.0.1:27017/library.
# Start MongoDB locally, or replace MONGO_URI with your real Atlas connection string.
npm run seed
npm run dev
```

In another PowerShell window:

```powershell
cd C:\Users\Deepu\Downloads\library\frontend
npm install
Copy-Item .env.example .env
npm run dev
```

Open the Vite URL shown in the terminal. The API defaults to `http://localhost:5000`.

This project uses Rollup's WebAssembly fallback in the frontend because some managed Windows machines block Rollup's native `.node` module through Application Control. It is slower than the native binary but works with the same Vite commands.

Seeded admin: `admin@library.com` / `Admin@123`. Demo students: `aarav.student@example.com` and `maya.student@example.com`, both use `Student@123`. `npm run seed` is idempotent and inserts a varied sample catalogue and request data.

Environment variables: `PORT` is the API port; `MONGO_URI` is the MongoDB connection string; `JWT_SECRET` signs tokens; `JWT_EXPIRES_IN` controls token lifetime; `VITE_API_URL` is the frontend API base URL and should include `/api`.

## API reference

All protected routes use `Authorization: Bearer <token>`.

| Method | Route | Access | Body/query |
|---|---|---|---|
| GET | `/api/health` | Public | — |
| POST | `/api/auth/register` | Public | `{name,email,password}` |
| POST | `/api/auth/login` | Public | `{email,password}` |
| GET | `/api/auth/me` | Logged-in | — |
| GET | `/api/books` | Logged-in | `?search=&category=&availability=available\|unavailable&sort=title\|newest\|availability` |
| GET | `/api/books/categories` | Logged-in | — |
| GET | `/api/books/:id` | Logged-in | — |
| POST | `/api/books` | Admin | `{title,author,category,isbn?,copies,description?}` |
| PUT | `/api/books/:id` | Admin | Any book fields to update |
| PATCH | `/api/books/:id/copies` | Admin | `{copies}` |
| DELETE | `/api/books/:id` | Admin | — |
| POST | `/api/requests` | Student | `{bookId}` |
| GET | `/api/requests/my` | Student | — |
| GET | `/api/requests` | Admin | `?status=&search=&limit=` |
| PUT | `/api/requests/:id` | Admin | `{status:"approved"\|"rejected"}` |
| PATCH | `/api/requests/:id/return` | Admin | — |
| DELETE | `/api/requests/:id` | Student (own pending) | — |
| GET | `/api/admin/stats` | Admin | — |
| GET | `/api/admin/students` | Admin | `?search=` |

Request approval sets a 14-day due date. ISBN values are unique; available copies are adjusted through issue/return and stock management.

## Import all endpoints into Postman using a link

Start the backend first, then open Postman desktop: **Import → Link**, paste `http://localhost:5000/api-docs.json`, and select **Import**.

## Postman demo script

Import `backend/postman/Library_API.postman_collection.json`, set `baseUrl`, and run these steps: register a student; log in as the seeded admin; let the login test save the token; add a book; get books; update the book; delete a test book; log in as the student and try to add a book to see `403`; request a book as the student; log in as admin and list requests; approve the request.

## Verification

```powershell
cd backend
npm run test:api
cd ..\frontend
npm run build
```

The API test covers authentication, authorization, CRUD, request lifecycle, availability, duplicate requests, and password exposure. See `REVIEW_LOG.md` for the review history and environment notes.

## Deployment

For a temporary class/demo presentation, deploy with `DEMO_MODE=true`. This starts the included sample accounts, books and requests directly in backend memory; no Atlas account or database is needed. Registrations and changes can be used by visitors while the Render process is running, but they are shared server-side demo data, not private browser-only storage, and reset whenever Render restarts or sleeps. Do not use demo mode for real user data. For durable storage, use MongoDB Atlas and `DEMO_MODE=false` with `MONGO_URI` set.

### 1. Push the project to GitHub

Connect the existing GitHub repository to Render and Vercel. Never commit `.env` files. The project `.gitignore` excludes them.

### 2. Deploy the backend on Render (no database demo)

Create **New → Web Service**, connect this repository, and set Root Directory to `backend`, Build Command to `npm install`, and Start Command to `npm start`. Select the Free instance. Add environment variables: `DEMO_MODE=true`, `JWT_SECRET` (a long private random value), `JWT_EXPIRES_IN=7d`, `CLIENT_URL=https://example.invalid` temporarily, and `NODE_ENV=production`. Render supplies `PORT`; do not add `MONGO_URI` for demo mode. After deployment, open `/api/health` and `/api-docs`. A free service sleeps while idle, and its in-memory changes reset on restarts/sleep.

### 3. Deploy the frontend on Vercel

Import the same repository as a Vercel project. Set Root Directory to `frontend`, Framework Preset to Vite, Build Command to `npm run build`, Output Directory to `dist`. Add `VITE_API_URL=https://YOUR-RENDER-SERVICE.onrender.com/api` (include `/api`, no trailing slash), then deploy.

### 4. Connect frontend and backend

In Render, change `CLIENT_URL` to the exact Vercel origin, with no trailing slash, then save and redeploy/restart the service. Otherwise browser requests will be blocked by CORS.

For a persistent production deployment, create an Atlas database, change `DEMO_MODE=false`, and set `MONGO_URI` privately in Render. Use `npm run seed` against that database once to load sample data.

### Assignment links

| Item | Value |
|---|---|
| GitHub Repository | `<fill in after creating your repository>` |
| Frontend URL | `<fill in after Vercel deployment>` |
| Backend URL | `<fill in after Render deployment>` |
| Swagger URL | `<backend URL>/api-docs` |

## Screenshots

Add screenshots of the student catalogue, admin dashboard, and request management here after deployment.

### Troubleshooting

- CORS error: set Render `CLIENT_URL` to the exact Vercel origin, without a trailing slash, then redeploy.
- 401 after deploy: log in again and verify the frontend is using the correct API URL.
- Blank page on refresh: confirm Vercel uses the included `vercel.json` SPA rewrite.
- Render cold start: wait for the free service to wake, sometimes about 50 seconds.
- Wrong `VITE_API_URL`: use the Render URL ending in `/api`.
- Atlas connection refused: check the database user, password encoding, cluster status, and Network Access allowlist.
