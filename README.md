# Women Support and Awareness Portal

A beginner-friendly MERN starter project for browsing verified information about women's rights, government schemes, helplines, and support organizations.

## Features
- Public resource list, search, category filter, and resource details
- Admin login using JWT
- Protected admin dashboard with add, edit, and delete
- Password hashing with bcrypt
- MongoDB storage with Mongoose
- React Router and Fetch API

## Project structure
- `client/` — React + Vite frontend
- `server/` — Express + MongoDB backend

## Requirements
- Node.js 20.19+ (Node 24 is suitable)
- MongoDB local installation or MongoDB Atlas account
- Postman (optional, for API testing)

## Setup

### 1. Backend
Open a terminal in `server/` and run:
```bash
npm install
```
Copy `.env.example` to `.env` and fill in your own values:
```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/women_support_portal
JWT_SECRET=replace_with_a_long_random_secret
ADMIN_NAME=Portal Admin
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=ChangeThisPassword123!
```
Create the initial admin:
```bash
npm run seed:admin
```
Start the backend:
```bash
npm run dev
```

### 2. Frontend
Open another terminal in `client/`:
```bash
npm install
```
Copy `.env.example` to `.env`:
```env
VITE_API_URL=http://localhost:5000/api
```
Start React:
```bash
npm run dev
```
Open the local URL printed by Vite (usually http://localhost:5173).

## API endpoints
- `GET /api/resources` — public list; supports `?search=` and `?category=`
- `GET /api/resources/:id` — public resource detail
- `POST /api/auth/login` — admin login
- `GET /api/auth/me` — current admin (JWT required)
- `POST /api/resources` — create (JWT required)
- `PUT /api/resources/:id` — update (JWT required)
- `DELETE /api/resources/:id` — delete (JWT required)

## Admin login
Use the email and password set in the backend `.env` file. The seed script creates the admin account. Do not publish your real `.env` file or share the admin password.

## Important content note
This starter includes sample records for development. Before submitting or publishing, verify every scheme, contact number, website, eligibility rule, and service description against the relevant official government or organization website. Replace outdated or unverified information.

## GitHub safety
Do not upload `.env`, `node_modules/`, or build output. The root `.gitignore` excludes them.
