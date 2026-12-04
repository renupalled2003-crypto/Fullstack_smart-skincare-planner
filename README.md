# Smart Skincare Planner - GlowPlan

GlowPlan is a beginner-friendly skincare organizer built with React, Express, MongoDB Atlas, and Mongoose. User accounts, skin profiles, routines, completion dates, and product-guide records are stored in MongoDB. The browser keeps only the authentication token and a small display cache for the signed-in user.

> GlowPlan is an educational organizer, not a medical diagnosis or treatment tool. Patch-test new products and consult a qualified dermatologist about persistent or serious skin concerns.

## Requirements

- Node.js LTS and npm
- A MongoDB Atlas cluster and database user
- Network access to the Atlas cluster from your current IP address

## 1. Configure MongoDB Atlas

1. Create a MongoDB Atlas cluster and a database user.
2. In Atlas Network Access, allow your current IP address.
3. Copy the cluster connection string. Replace its username and password with the database user's credentials and select a database name such as `smart_skincare_planner`.
4. If the password contains reserved URL characters, percent-encode them in the URI.

Do not share your connection string or commit it to source control.

## 2. Configure `backend/.env`

The project already has a local `backend/.env`. **Do not replace it.** Open it in your editor and carefully update or add the following keys, preserving any other settings:

```env
MONGO_URI=mongodb+srv://<database-user>:<encoded-password>@<your-cluster-host>/smart_skincare_planner?retryWrites=true&w=majority
PORT=3000
JWT_SECRET=<a-random-secret-at-least-32-characters-long>
```

Use the real Atlas connection string in place of the example URI. Generate a local signing secret with:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Copy the generated value into `JWT_SECRET`. Keep `.env` private; `.gitignore` excludes it. The backend refuses to start without an Atlas URI and a JWT secret of at least 32 characters.

## 3. Install and start the backend

In a terminal:

```bash
cd backend
npm install
npm run dev
```

Wait for both `MongoDB connected successfully` and `Server running on http://localhost:3000`. If the connection fails, check the Atlas URI, database user/password, and Atlas Network Access. Verify the API with `http://localhost:3000/api/health`.

## 4. Add sample product-guide data

In a second terminal:

```bash
cd backend
npm run seed:products
```

The seed command inserts or updates the sample catalog in MongoDB, so it can safely be run again. Product-guide pages read from the database; the sample list is not hardcoded in the frontend.

## 5. Install and start the frontend

In another terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the Vite URL, usually `http://localhost:5173`. Vite proxies `/api` requests to the backend on port `3000`. For a separately hosted API, set `VITE_API_URL` in the frontend environment to its `/api` URL and set `FRONTEND_URL` on the backend to the allowed frontend origin. Multiple comma-separated origins are supported.

## Features

- Registration with input validation, duplicate-email handling, and bcrypt password hashing
- JWT login, protected pages, session restoration, and logout
- Dashboard with skin type, morning/evening routine previews, daily progress, and database-backed product recommendations
- Private skin profiles with skin type, concerns, age group, sensitivity, allergies, and notes
- Per-user morning/evening routines with create, edit, delete, and daily completion tracking
- MongoDB-backed product guide with text search, category filters, and skin-type filters
- User profile page for updating the display name
- Responsive layout for desktop, tablet, and mobile

## API

All routes are prefixed with `/api`.

| Method | Route | Authentication | Description |
| --- | --- | --- | --- |
| GET | `/health` | No | API and database health |
| POST | `/auth/register` | No | Create an account and return a JWT |
| POST | `/auth/login` | No | Verify credentials and return a JWT |
| GET | `/auth/me` | Bearer token | Get the signed-in account |
| PUT | `/auth/me` | Bearer token | Update the account display name |
| GET | `/skin-profile` | Bearer token | Get the signed-in user's skin profile |
| POST / PUT | `/skin-profile` | Bearer token | Create or update the signed-in user's skin profile |
| GET | `/routines` | Bearer token | List the signed-in user's routines; optional `timeOfDay` filter |
| POST | `/routines` | Bearer token | Add a routine step |
| PATCH | `/routines/:id` | Bearer token | Edit a step or update its completion status |
| DELETE | `/routines/:id` | Bearer token | Delete a step |
| GET | `/products` | No | List products; optional `search`, `category`, and `skinType` filters |
| GET | `/products/:id` | No | Get one product |

Private APIs scope profile and routine operations to the authenticated user. Never send a user's email or ID from the browser as proof of ownership.

## Project structure

```text
smart-skincare-planner/
  backend/
    config/db.js
    middleware/authMiddleware.js
    models/                 # User, SkinProfile, Routine, Product
    routes/                 # auth, skin profile, routines, products
    scripts/seedProducts.js
    server.js
  frontend/
    src/
      api.js
      auth.jsx
      components/
      pages/
      utils/
    vite.config.js
```
