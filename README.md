# NGO Field Data Collection Dashboard

A MERN-style dashboard for NGO field operations. Field workers can submit beneficiary activity records, and admins can view submitted records with search, filters, and summary totals.

## Features

- Google login
- Role selection for Field Worker or Admin
- Field data collection form
- Admin records dashboard
- MongoDB storage for users and NGO records

## Project Structure

```text
backend/
  src/
    controllers/
    db/
    models/
    routes/
    app.js
    config.js

frontend/
  src/
    Components/
    Pages/
    redux/
    utils/
```

## Environment Variables

Create `backend/.env`:

```env
MONGODB_URI=your_mongodb_connection_string
PORT=5000
GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
JWT_SECRET=your_jwt_secret
```

Create `frontend/.env`:

```env
VITE_GOOGLE_CLIENT_ID=your_google_client_id
VITE_BZENV=development
VITE_DEV_PROXY=http://localhost:5000
```

The frontend and backend Google client IDs should match.

## Run Locally

Install frontend dependencies:

```bash
cd frontend
npm install
npm run dev
```

Install backend dependencies in a second terminal:

```bash
cd backend
npm install
npm start
```

Open the frontend at:

```text
http://localhost:5173
```

## API Routes

```text
POST /api/auth/google
POST /api/records
GET  /api/records
```

## Notes

- Keep `backend/.env` private.
- Rebuild the frontend with `npm run build` before serving the production build from the backend.
