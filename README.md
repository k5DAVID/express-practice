# Expense Tracker API
A REST API for managing expense, built with Express and PostgreSQL.

## Tech
- Node.js and Express
- PostgreSQL on Neon (pg)
- dotenv, cors

## Setup
1. Run `npm install`
2. Create a `.env` file containing `DATABASE_URL=your-neon-connection-string`
3. Run `node server.js`

## Routes
- `GET /expenses` : list all
- `GET /expenses/:id` : get one
- `POST /expenses` : add (title and amount required)
- `PUT /expenses/:id` : update
- `DELETE /expenses/:id` : delete
