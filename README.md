# Codomax Journal — Full Stack Blog Application

An editorial-style full-stack blogging platform built incrementally across all six modules of the **Codomax Full Stack Development Internship**.

---

## Live Application & Repository

- **Live Deployment URL:** `[Pending Deployment — deploy to Render in Phase 5]`
- **GitHub Repository:** [https://github.com/adity2905/Blog-Application](https://github.com/adity2905/Blog-Application)

---

## Main Features

- **Editorial Blog Feed:** Featured spotlight, latest articles grid, live keyword search, category filters, and Light/Dark theme toggle.
- **Responsive Design:** Adaptive layout across desktop, tablet, and mobile devices with collapsible mobile navigation.
- **JWT Authentication:** User registration & login with `bcryptjs` password hashing (`10` salt rounds) and signed `jsonwebtoken` Bearer tokens.
- **Protected Dashboard & Editor:** Unauthenticated users are redirected to login; authenticated profiles load from `GET /api/auth/me`.
- **Full CRUD + Ownership:** Create, read, update (`PUT /api/blogs/:id`), and delete (`DELETE /api/blogs/:id`) blog posts with server-side ownership enforcement (`403 Forbidden` for non-owners or legacy seeded posts).
- **Live Editorial Preview:** Real-time preview and word/reading-time calculation while writing or editing posts.

---

## Technology Stack

- **Frontend:** HTML5, CSS3 (custom properties, Flexbox, CSS Grid), Vanilla JavaScript (`fetch()`)
- **Backend:** Node.js (`>=20.19.0`), Express.js (`^5.3.0`), CommonJS (`require` / `module.exports`)
- **Database:** MongoDB (Local or MongoDB Atlas) with Mongoose (`^9.13.2`)
- **Security & Config:** `bcryptjs`, `jsonwebtoken`, `dotenv`

---

## Project Folder Structure

```text
Codomax-Blog Application/
├── public/
│   ├── index.html                  # Home / Blog Feed
│   ├── login.html                  # Login Page
│   ├── register.html               # Register Page
│   ├── dashboard.html              # Protected Author Dashboard
│   ├── create.html                 # Protected Create & Edit Blog Editor (?edit=<id>)
│   ├── post.html                   # Single Blog Reader (?id=<ObjectId>)
│   ├── css/
│   │   ├── style.css
│   │   ├── components.css
│   │   ├── dashboard.css
│   │   └── responsive.css
│   ├── js/
│   │   ├── data.js                 # JWT session helpers & fetch() API client
│   │   ├── main.js                 # Theme, mobile nav, auth navbar, Home search & filters
│   │   ├── auth.js                 # Login & Register form handling
│   │   ├── dashboard.js            # Protected profile (/api/auth/me), user's blogs & Delete
│   │   ├── create.js               # Protected Create (POST) & Edit (PUT) with live preview
│   │   └── post.js                 # Public article reader & owner-only Edit link
│   └── assets/
│       ├── icons/favicon.svg
│       └── images/
├── api/
│   └── index.js                    # Vercel serverless entrypoint (exports Express app)
├── config/
│   └── db.js                       # Mongoose connection helper (reads MONGODB_URI)
├── middleware/
│   └── authMiddleware.js           # Verifies Bearer JWT & attaches req.user
├── models/
│   ├── User.js                     # User schema (unique email, bcrypt passwordHash)
│   └── Blog.js                     # Blog schema (title, category, content, authorId ref, timestamps)
├── controllers/
│   ├── authController.js           # Register, Login (JWT), and Get Profile (/api/auth/me)
│   └── blogController.js           # Full CRUD + ownership checks
├── routes/
│   ├── authRoutes.js               # /api/auth routes
│   └── blogRoutes.js               # /api/blogs routes
├── scripts/
│   └── seedBlogs.js                # One-time initial editorial blog seeder
├── docs/
│   ├── PROJECT_STRUCTURE.md
│   └── screenshots/
│       └── README.md               # Screenshot capture checklist
├── .env.example                    # Safe environment variable template
├── .gitignore                      # Excludes node_modules and .env
├── package.json
├── server.js                       # Express server & MongoDB startup sequence
└── vercel.json                     # Vercel cleanUrls & /api/* rewrite configuration
```

---

## Installation & Local Development Setup

### 1. Clone & Install Dependencies
```bash
git clone https://github.com/adity2905/Blog-Application.git
cd Blog-Application
npm install
```

### 2. Required Environment Variables
Create a `.env` file in the project root (copy `.env.example` as a starting point):

| Variable | Required | Description |
| :--- | :--- | :--- |
| `PORT` | No | Server port (defaults to `3000`; Render provides this automatically) |
| `NODE_ENV` | No | Set to `production` in hosting environments |
| `MONGODB_URI` | Yes | Local MongoDB or MongoDB Atlas connection string |
| `JWT_SECRET` | Yes | Long random signing key (use a separate strong secret in production) |
| `JWT_EXPIRES_IN` | No | Token lifetime (defaults to `7d`) |

### 3. Seed Initial Sample Articles (Optional)
```bash
npm run seed
```

### 4. Run Locally
```bash
npm start
# Or with auto-reload during development:
npm run dev
```
Open **`http://localhost:3000`** in your browser.

---

## API Endpoint Documentation

| Method | Endpoint | Access | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/health` | Public | Returns server and live MongoDB connection state |
| `POST` | `/api/auth/register` | Public | Validates fields, checks duplicate email (`409`), hashes password, returns JWT + user |
| `POST` | `/api/auth/login` | Public | Verifies email/password (`401` if invalid), returns JWT + user |
| `GET` | `/api/auth/me` | Protected (`Bearer JWT`) | Returns authenticated user profile (`passwordHash` omitted) |
| `GET` | `/api/blogs` | Public | Lists all blogs from MongoDB sorted newest first |
| `GET` | `/api/blogs/:id` | Public | Fetches a single blog (`400` invalid ObjectId, `404` missing) |
| `POST` | `/api/blogs` | Protected (`Bearer JWT`) | Creates blog with `authorId` derived strictly from `req.user._id` |
| `PUT` | `/api/blogs/:id` | Protected + Owner Only | Updates blog (`403` if caller is not the owner) |
| `DELETE` | `/api/blogs/:id` | Protected + Owner Only | Deletes blog (`403` if caller is not the owner) |

---

## Authentication & Authorization Overview

1. Passwords are salted and hashed with `bcryptjs` (`10` rounds) before saving in MongoDB (`users` collection). `passwordHash` is stripped from all JSON responses.
2. On login/registration, the server signs a JWT (`sub: user._id`) using `process.env.JWT_SECRET`.
3. `middleware/authMiddleware.js` validates `Authorization: Bearer <token>`, loads the user from MongoDB into `req.user`, and rejects missing/invalid/expired tokens with `401`.
4. `POST /api/blogs` assigns `authorId` from `req.user._id` (ignoring any client-supplied author fields). `PUT` and `DELETE` verify `blog.authorId.toString() === req.user._id.toString()` (`403` otherwise). Legacy seeded blogs (`authorId: null`) are publicly readable and protected against edits/deletes.

---

## MongoDB Atlas Setup Overview

1. Create a free `M0` cluster on [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a database user (**Security → Database Access**) with read/write privileges.
3. Configure **Security → Network Access** (allow `0.0.0.0/0` for dynamic cloud hosting IPs like Render free tier).
4. Copy the Node.js driver connection string and target database `/codomax-blog`:
   ```text
   mongodb+srv://<db_username>:<db_password>@cluster0.xxxxx.mongodb.net/codomax-blog?retryWrites=true&w=majority
   ```
5. To populate the 6 initial editorial blogs in Atlas without duplicating existing records, run `npm run seed` once with `MONGODB_URI` pointing to Atlas (it skips seeding if `blogs` already has documents).

---

## Deployment Instructions (Vercel — Recommended / Primary)

Vercel serves `public/` directly from its edge CDN (with `cleanUrls: true` in `vercel.json`) and routes `/api/*` requests to our Express serverless function (`api/index.js`):

1. Push this repository to GitHub (`https://github.com/adity2905/Blog-Application`), ensuring `.env` is excluded.
2. On [Vercel](https://vercel.com/new), import **`adity2905/Blog-Application`**.
3. Keep **Framework Preset** as **`Other`** (leave Build Command & Output Directory as default—Vercel detects `public/` and `api/index.js` automatically via `vercel.json`).
4. Add **Environment Variables** in Vercel:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `<your MongoDB Atlas connection string>`
   - `JWT_SECRET` = `<a new strong random production secret>`
   - `JWT_EXPIRES_IN` = `7d`
5. Click **Deploy**, verify `/api/health` returns `200` with `"database": "connected"`, and ensure MongoDB Atlas Network Access allows `0.0.0.0/0` (for dynamic serverless IPs).

*(Alternative: Render Web Service also works out of the box using Build Command `npm install` and Start Command `npm start`.)*

---

## Project Screenshots

Capture screenshots following [docs/screenshots/README.md](docs/screenshots/README.md) and place them inside `docs/screenshots/`:

- `docs/screenshots/home.png` — Home Page
- `docs/screenshots/login.png` — Login Page
- `docs/screenshots/register.png` — Registration Page
- `docs/screenshots/dashboard.png` — Author Dashboard
- `docs/screenshots/create-blog.png` — Create Blog Page
- `docs/screenshots/single-post.png` — Individual Blog Page
- `docs/screenshots/edit-blog.png` — Edit Blog Page
- `docs/screenshots/atlas-collections.png` — MongoDB Atlas Collections
- `docs/screenshots/github-repo.png` — GitHub Repository
- `docs/screenshots/live-deployed.png` — Live Deployed Application

---

## Known Limitations

- **Token Storage:** The frontend stores JWTs in `localStorage` for educational simplicity, which is susceptible to XSS; hardened production apps should prefer `HttpOnly`, `Secure`, `SameSite` cookies.
- **Seeded Posts:** Legacy seeded articles have `authorId: null` and cannot be edited or deleted via the UI/API by regular users.
- **Free Tier Cold Starts:** Free cloud hosting tiers (such as Render Free) sleep after inactivity.
