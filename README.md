# Sweety - Blood Glucose Tracker

Record up to four glucose readings a day and view daily, month-to-date and previous-month reports.

**Stack:** React (Vite), Axios, Node.js, Express, PostgreSQL, JWT, bcrypt, Jest, Supertest.

## Requirements

Node.js 20.19+ (or 22.12+) and PostgreSQL 13+.

## Install

    cd server
    npm install
    cd ../client
    npm install

## Database setup

Run in `psql` or pgAdmin as a superuser, one statement at a time:

    CREATE USER sweety_user WITH PASSWORD 'change_me';
    CREATE DATABASE sweety OWNER sweety_user;
    CREATE DATABASE sweety_test OWNER sweety_user;

Copy the environment files (Windows: use `copy` instead of `cp`):

    cp server/.env.example server/.env
    cp client/.env.example client/.env

Set `JWT_SECRET` in `server/.env`. To generate one:

    node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"

Create the tables and the demo data:

    cd server
    npm run db:init
    npm run seed

Demo login: `demo@sweety.test` / `Demo@1234`

The seed adds readings from the start of last month to today. Running it again replaces only the demo user.

## Run

Server (http://localhost:5000):

    cd server
    npm run dev

Client (http://localhost:5173), in a second terminal:

    cd client
    npm run dev

## Tests

    cd server
    npm test

Tests use `TEST_DATABASE_URL` and erase that database, so its name must end in `_test`.

## API

| Method | Endpoint |
| --- | --- |
| POST | /api/auth/register, /api/auth/login |
| GET | /api/auth/me |
| GET, POST | /api/readings (GET accepts ?from=&to=) |
| GET, PUT, DELETE | /api/readings/:id |
| GET | /api/reports/daily?date= |
| GET | /api/reports/month-to-date, /api/reports/previous-month |

## Notes

### Assumptions

- "Today" uses `APP_TIMEZONE` (default Asia/Kolkata).
- Past dates are allowed back to 1900-01-01.
- One reading per slot per day also applies when editing.
- Passwords are 8 to 72 bytes.

### With more time

- Keep the token in an httpOnly cookie instead of localStorage.
- Rate-limit login and registration.
- Add frontend tests and end-to-end tests.
- Paginate the history list.
- Keep the user on the page with a retry option when the server is down at reload.
- Add a trend chart and CSV export.
