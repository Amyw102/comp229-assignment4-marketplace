# Dress Store Marketplace — JWT Authentication

A full-stack dress store marketplace built with **Node.js, Express, MongoDB,
Mongoose and EJS**, extended for **COMP229 Web Application Development —
Assignment 4** with a JSON Web Token (JWT) authentication system.

**Repository:** https://github.com/Amyw102/comp229-assignment4-marketplace

## What was added in Assignment 4

Assignment 3 delivered the marketplace database, REST API and EJS catalogue.
Assignment 4 adds user accounts and a complete login / logout flow:

- User registration with **bcrypt** password hashing.
- Login with email and password, issuing a signed **JWT**.
- Login, register and dashboard pages rendered with EJS.
- Logout that clears the JWT cookie and returns the visitor to the storefront.
- Protected `/dashboard` page and protected product write endpoints.
- A seeded **admin** account and a seeded **customer** account for testing.

## Tech stack

- Node.js and Express 4
- MongoDB 9 with Mongoose 9
- EJS templates with plain CSS
- `jsonwebtoken` for signing and verifying JWTs
- `bcryptjs` for password hashing
- `cookie-parser` for the HttpOnly auth cookie
- CORS and dotenv

## Demo accounts

| Role | Email | Password |
| --- | --- | --- |
| Admin | `admin@dressroom.test` | `Dressroom123!` |
| Customer | `customer@dressroom.test` | `Customer123!` |

The seed script creates these accounts. The passwords are stored only as bcrypt
hashes in the `users` collection.

## Getting started

```bash
npm install
copy .env.example .env
npm run seed
npm start
```

Open **http://localhost:3000/**.

| URL | Purpose |
| --- | --- |
| `http://localhost:3000/` | Storefront catalogue |
| `http://localhost:3000/login` | Login form |
| `http://localhost:3000/register` | Registration form |
| `http://localhost:3000/dashboard` | Protected account page |
| `http://localhost:3000/api/products` | Products REST API |
| `http://localhost:3000/api/auth` | Authentication REST API |

## Environment variables

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `3000` | HTTP port |
| `MONGODB_URI` | `mongodb://127.0.0.1:27017/Marketplace` | MongoDB connection |
| `JWT_SECRET` | development fallback | Secret used to sign and verify JWTs — set a long random value in `.env` |
| `JWT_EXPIRES_IN` | `1h` | Lifetime of the signed token |

## Authentication API

| Method | URL | Auth | Action |
| --- | --- | --- | --- |
| POST | `/api/auth/register` | Public | Create an account; returns a JWT and the public user |
| POST | `/api/auth/login` | Public | Check email + password; returns a JWT and the public user |
| GET | `/api/auth/me` | Bearer token | Return the signed-in user |
| POST | `/api/auth/logout` | Public | Clear the auth cookie; returns a confirmation message |

### Examples

```bash
# Register
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"New User\",\"email\":\"new@example.com\",\"password\":\"Password123!\"}"

# Login and copy the token from the response
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"admin@dressroom.test\",\"password\":\"Dressroom123!\"}"

# Use the token
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <token>"
```

### Products API and authentication

Reading products is public. **Writing** products now requires a valid JWT:

| Method | URL | Auth |
| --- | --- | --- |
| GET | `/api/products` | Public |
| GET | `/api/products?name=kw` | Public |
| GET | `/api/products/published` | Public |
| GET | `/api/products/:id` | Public |
| POST | `/api/products` | JWT required |
| PUT | `/api/products/:id` | JWT required |
| DELETE | `/api/products/:id` | JWT required |
| DELETE | `/api/products` | JWT required |

Requests without a token receive `401 Unauthorized`.

## How the JWT flow works

1. The user submits the login form (or calls `POST /api/auth/login`).
2. The server finds the user by email and compares the password with
   `bcrypt.compare` against the stored hash.
3. On success the server signs a JWT with `JWT_SECRET` using **HS256** and a
   one-hour expiry. The payload contains `sub` (user id), `name`, `email` and
   `role` — never the password.
4. For pages, the token is stored in an **HttpOnly** cookie named `token`, so
   browser JavaScript cannot read it. For API clients, the token is returned in
   the JSON response and sent back as `Authorization: Bearer <token>`.
5. `attachUser` middleware verifies the token on every request and loads the
   user. `verifyToken` protects `/dashboard` (redirecting guests to `/login`)
   and the product write endpoints (returning `401` JSON).
6. Logout clears the cookie with `res.clearCookie('token')` and redirects to
   the storefront with a confirmation notice. API clients discard their token.

## Page routes

| Method | URL | Access | Action |
| --- | --- | --- | --- |
| GET | `/login` | Guest | Show the login form |
| POST | `/login` | Guest | Verify credentials, set the JWT cookie, redirect to `/dashboard` or `next` |
| GET | `/register` | Guest | Show the registration form |
| POST | `/register` | Guest | Create the account (bcrypt hash), set the JWT cookie, redirect |
| POST | `/logout` | Any | Clear the JWT cookie and redirect to `/?loggedOut=1` |
| GET | `/dashboard` | JWT required | Protected account page with profile, JWT session and store stats |

## Project structure

```
COMP229-Assignment4-Marketplace/
├── config/
│   ├── auth.js                # JWT secret, expiry and cookie settings
│   └── db.js                  # Mongoose connection
├── controllers/
│   ├── auth.controller.js     # API + page auth handlers
│   └── product.controller.js  # CRUD, search and published logic
├── middleware/
│   ├── auth.middleware.js     # attachUser, verifyToken
│   └── errorHandler.js
├── models/
│   ├── user.model.js          # users collection (bcrypt hash, role)
│   ├── product.model.js
│   └── category.model.js
├── public/
│   ├── css/style.css          # storefront, auth pages and dashboard
│   └── favicon.svg
├── routes/
│   ├── auth.api.routes.js     # /api/auth
│   ├── auth.page.routes.js    # /login, /register, /logout, /dashboard
│   ├── product.routes.js      # /api/products (writes protected)
│   └── store.routes.js        # EJS catalogue
├── screenshots/               # login/logout flow and API test captures
├── seed/seed.js               # products, categories, demo users
├── utils/escapeRegex.js
├── views/
│   ├── partials/              # head, header (login state), footer
│   ├── login.ejs
│   ├── register.ejs
│   ├── dashboard.ejs
│   ├── index.ejs
│   ├── 404.ejs
│   └── error.ejs
├── docs/                      # Assignment 4 Word report and PDF preview
├── .env.example
├── package.json
├── README.md
└── server.js
```

## Screenshots and report

The submission document in `docs/` includes:

1. The JWT authentication flow diagram.
2. The login form, an invalid-login error and the registration form.
3. The protected dashboard after a successful login.
4. The storefront header in the signed-in state.
5. The storefront after logout with the "signed out" notice.
6. The protected dashboard after registering a new account.
7. The JWT API test console (7 requests, all passed).

All individual PNG files are in `screenshots/`.

## Assignment requirements

| Requirement | Where |
| --- | --- |
| Based on Assignment 3 marketplace | Products, categories, EJS catalogue, REST API preserved |
| Login / logout using JWT | `controllers/auth.controller.js`, `middleware/auth.middleware.js`, `routes/auth.*` |
| Front-end login forms | `views/login.ejs`, `views/register.ejs`, header auth controls |
| Protected content | `/dashboard`, product POST/PUT/DELETE |
| Password security | bcryptjs hashing in registration and seed |
| JWT description | Word report, Section 3 (500+ words) |
| Screenshots | `screenshots/` and Word report, Section 4 |
| Zip + GitHub | Submission archive and repository link |
