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
- Dashboard with suggested skin type, concerns, saved product recommendations, morning/evening routine previews, and daily progress
- Private skin profiles with rule-based analysis of post-wash feel, oiliness, dryness, and sensitivity
- Product matches ranked from the MongoDB catalog and refreshed whenever a profile is analyzed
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
| GET | `/skin-profile` or `/profile` | Bearer token | Get the signed-in user's skin profile |
| POST | `/profile/analyze` | Bearer token | Analyze, save, and update product recommendations for the signed-in user |
| POST / PUT | `/skin-profile` or `/profile` | Bearer token | Create or update the signed-in user's skin profile |
| GET | `/routines` | Bearer token | List the signed-in user's routines; optional `timeOfDay` filter |
| POST | `/routines` | Bearer token | Add a routine step |
| PATCH | `/routines/:id` | Bearer token | Edit a step or update its completion status |
| DELETE | `/routines/:id` | Bearer token | Delete a step |
| GET | `/products` | No | List products; optional `search`, `category`, and `skinType` filters |
| GET | `/products/recommended` | Bearer token | Get this user's saved product matches and reasons |
| GET | `/products/:id` | No | Get one product |

Private APIs scope profile and routine operations to the authenticated user. Never send a user's email or ID from the browser as proof of ownership.

## Skin analysis and product matches

The analysis scores the user's post-wash feeling, how quickly oil appears, and reported dryness:

- Oiliness: within 2 hours = 3 points, by midday = 2, by evening = 1, rarely = 0; feeling oily after washing adds 2.
- Dryness: none = 0, mild = 1, moderate = 2, severe = 3; feeling tight after washing adds 2.
- Very sensitive skin is suggested when the user reports very high sensitivity. Otherwise, oil and dry scores of 2 or more each suggest combination skin. Mild sensitivity suggests sensitive skin when both scores are below 3. If one score is at least 2 and higher than the other, that type is suggested; a tie or lower scores suggest normal skin.

Age group and selected concerns are saved but do not determine skin type.

Recommendations are selected from existing MongoDB `Product` records whose `suitableSkinTypes` include the suggested type. The API ranks those candidates using their stored product purpose/category and the selected concerns, and saves only product references and short reasons to that user's `SkinProfile`. The result is limited to the best three matches. Product image URLs are optional; no catalog items are added by the analysis flow.

The result is a general skincare suggestion, not a medical diagnosis. It is not a substitute for professional care.

## Verify the feature

1. Start the backend and frontend as described above, then sign in.
2. Open **Skin Profile**, answer the required questions, choose any concerns, and select **Analyse My Skin**.
3. Confirm the result and matching product cards appear, then reload the page to verify the profile and recommendations were saved.
4. Change an answer or concern and analyze again; the result and saved product matches should update.
5. Sign in as a different account and verify that it has its own profile and recommendations.
6. Build the production frontend with `cd frontend && npm run build`.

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
