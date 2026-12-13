# Clinic Appointment Management

A full-stack web app for managing clinic appointments: adding appointments by doctor type, date and price, tracking availability, and preventing double booking.

Built with the help of AI tools.

## Features

- Add and delete appointments, and switch them between available and occupied
- Double-booking prevention: one appointment per doctor type at any given minute
- Filter by doctor type, date and availability
- Validation on both client and server: future dates only, minimum price of 20
- Clear error messages when a request fails
- Responsive layout

## Tech stack

| Layer | Technologies |
|---|---|
| Client | React 19, Vite, Context API, Axios, MUI Date Pickers, Day.js |
| Server | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| Testing | Jest, Supertest |

## How double booking is prevented

The server checks for an existing appointment before saving. Two simultaneous requests could both pass that check, so a unique index on doctor type and date in MongoDB ensures that only one is saved. The other receives a `409 Conflict` response. An automated test covers this by sending five identical requests at once.

## Getting started

You need [Node.js](https://nodejs.org) and a local [MongoDB](https://www.mongodb.com/try/download/community) server running on port 27017.

**1. Start the server**

Copy `server/.env.example` to `server/.env`, then run:

```bash
cd server
npm install
npm run dev
```

**2. Start the client** in a second terminal

```bash
cd client
npm install
npm run dev
```

Open http://localhost:5173. The client expects the API on port 5000.

## Running the tests

```bash
cd server
npm test
```

The tests need MongoDB running. They use a separate database, which is deleted when they finish.

## API

Base URL: `http://localhost:5000/api/queues`

| Method | Path | Description |
|---|---|---|
| GET | `/` | List all appointments |
| POST | `/` | Create an appointment |
| PUT | `/:id` | Toggle availability |
| DELETE | `/:id` | Delete an appointment |

Example body for `POST`:

```json
{
  "type": "Family",
  "queueDate": "2030-01-10T10:00:00Z",
  "price": 100,
  "isAvailable": true
}
```

`type` is one of `Family`, `Womens` or `Children`.

## Project structure

```
client/
  src/
    components/   UI components
    context/      Shared state and API calls
server/
  models/         Mongoose schema and validation
  routes/         API routes
  tests/          Automated API tests
  app.js          Express app
  index.js        Database connection and server startup
```
