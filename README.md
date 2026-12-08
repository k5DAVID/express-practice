# Expense Tracker API
Live server: https://express-practice-jrje.onrender.com (the free host sleeps when idle, so the first request can take up to a minute to wake it).
Live app: https://expense-client-umber.vercel.app (frontend repo: https://github.com/k5DAVID/expense-client)

## Features

- Users can sign up and log in. Passwords are hashed with bcrypt and never stored as plain text.
- A successful login returns a token (JWT) that expires after one hour.
- Every expense belongs to the person who created it, and each person can only see and change their own.
- Input is checked on the server, and every error comes back as `{ "error": "message" }`.
- Only the live app and lcalhost:5173 are allowed to call the API (cors), as an extra layer on top of the token check.

## Routes

| Method | Route | Needs token |
|---|---|---|
| POST | /signup | no |
| POST | /login | no |
| GET | /expenses | yes |
| GET | /expenses/:id | yes |
| POST | /expenses | yes |
| PUT | /expenses/:id | yes |
| DELETE | /expenses/:id | yes |

Send the token in a header: `Authorization: Bearer <token>`.

## Run it locally

1. Run `npm install`.
2. Create a `.env` file with `DATABASE_URL` (a Postgres connection string) and `JWT_SECRET` (a long random string).
3. Run `npm start`. The server uses port 3000 unless the host sets another one.
4. If your frontend runs on a different address, add it to the `allowedOrigins` list in `server.js`.

## Built with

Node.js, Express, PostgreSQL (Neon), bcryptjs and jsonwebtoken. Hosted on Render.