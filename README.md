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

Follow this order: MongoDB Atlas → GitHub → Render → Vercel → set `CLIENT_URL` on Render to the Vercel URL and redeploy the backend.

### 1. MongoDB Atlas

Create a free Atlas cluster and database user, then allow the app host under Network Access. Copy the real connection string and replace the sample local value in `backend/.env` or Render's `MONGO_URI`, for example `mongodb+srv://USER:PASSWORD@REAL-CLUSTER.mongodb.net/library?retryWrites=true&w=majority` (URL-encode special characters in the password). From `backend`, run `npm install` and then `npm run seed` once against Atlas. Do not leave placeholder values such as `<cluster>` in the URI.

### 2. GitHub

Create an empty GitHub repository, then run from the project root:

```powershell
git add .
git commit -m "Prepare library system for deployment"
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPOSITORY.git
git branch -M main
git push -u origin main
```

### 3. Render backend

Create a Web Service connected to the repository. Set Root Directory to `backend`, Build Command to `npm install`, and Start Command to `npm start`. Add `PORT` (Render supplies this), `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=1d`, `CLIENT_URL` (your Vercel URL), and `PUBLIC_URL` (your Render URL). The free tier sleeps, so the first request may take about 50 seconds. Check `/api/health` and `/api-docs.json` after deployment.

### 4. Vercel frontend

Import the repository, set Root Directory to `frontend`, choose the Vite framework preset, and add `VITE_API_URL=https://your-backend.onrender.com/api`.

### Assignment links

| Item | Value |
|---|---|
| GitHub Repository | `<fill in after creating your repository>` |
| Frontend URL | `<fill in after Vercel deployment>` |
| Backend URL | `<fill in after Render deployment>` |

## Screenshots

Add screenshots of the student catalogue, admin dashboard, and request management here after deployment.

### Troubleshooting

- CORS error: set Render `CLIENT_URL` to the exact Vercel origin, without a trailing slash, then redeploy.
- 401 after deploy: log in again and verify the frontend is using the correct API URL.
- Blank page on refresh: confirm Vercel uses the included `vercel.json` SPA rewrite.
- Render cold start: wait for the free service to wake, sometimes about 50 seconds.
- Wrong `VITE_API_URL`: use the Render URL ending in `/api`.
- Atlas connection refused: check the database user, password encoding, cluster status, and Network Access allowlist.
