# Project Structure Guide — Codomax Journal

Frontend files live in `public/` and are served directly by Express (`express.static("public")`) alongside the Node.js + Express + MongoDB backend at the project root.

## Directory Tree

```text
Codomax-Blog Application/
├── public/
│   ├── index.html                  # Home / Blog Feed (Hero, Featured, Search, Category Filter)
│   ├── login.html                  # Login form connected to POST /api/auth/login
│   ├── register.html               # Registration form connected to POST /api/auth/register
│   ├── dashboard.html              # Protected Author Dashboard (profile, user's blogs, Edit/Delete)
│   ├── create.html                 # Protected Create & Edit Blog Editor (?edit=<id>)
│   ├── post.html                   # Single blog reading view (?id=<ObjectId>)
│   ├── css/
│   │   ├── style.css               # Design tokens, dark/light themes, layout, header, footer
│   │   ├── components.css          # Buttons, badges, cards, forms, article typography, toast
│   │   ├── dashboard.css           # Dashboard sidebar, stats grid, manage list, split editor
│   │   └── responsive.css          # Tablet (<=980px) & Mobile (<=720px) breakpoints
│   ├── js/
│   │   ├── data.js                 # JWT session storage & fetch() API client (Bearer auth)
│   │   ├── main.js                 # Theme toggle, mobile nav, auth nav, home search & filters
│   │   ├── auth.js                 # Login & Register API calls + JWT session storage
│   │   ├── dashboard.js            # Protected profile (/api/auth/me), user's blogs & Delete
│   │   ├── create.js               # Protected Create (POST) & Edit (PUT) with live preview
│   │   └── post.js                 # Single post reader (?id=), related articles, owner Edit button
│   └── assets/
│       ├── icons/favicon.svg
│       └── images/
│           ├── avatar-author.svg
│           └── cover-editorial-1..6.svg
├── api/
│   └── index.js                    # Vercel serverless entrypoint exporting Express app
├── config/
│   └── db.js                       # Serverless-cached Mongoose connection helper
├── middleware/
│   └── authMiddleware.js           # Verifies Bearer JWT and attaches req.user
├── models/
│   ├── User.js                     # User Mongoose schema & model
│   └── Blog.js                     # Blog Mongoose schema & model (with authorId ref)
├── controllers/
│   ├── authController.js           # Register, Login (JWT), and Get Profile (/api/auth/me)
│   └── blogController.js           # Full CRUD + ownership authorization checks
├── routes/
│   ├── authRoutes.js               # /api/auth routes
│   └── blogRoutes.js               # /api/blogs routes
├── scripts/
│   └── seedBlogs.js                # Initial sample article seeder
├── docs/
│   └── PROJECT_STRUCTURE.md
├── .env                            # Local environment secrets (ignored by Git)
├── .env.example                    # Environment variable template
├── .gitignore
├── package.json
├── server.js                       # Express server + MongoDB startup sequence
└── vercel.json                     # Vercel cleanUrls & /api/* rewrite rules
```
