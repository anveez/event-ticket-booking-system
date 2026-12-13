
# Event Ticket Booking System

A full-stack web application for browsing events, booking tickets, managing bookings, and administering event listings.

## Features

### User Features
- User registration and login with JWT authentication.
- Browse available events.
- Search and filter events.
- View event details and ticket availability.
- Book multiple tickets.
- View personal booking history.
- Cancel eligible bookings.

### Admin Features
- Admin-only protected dashboard.
- Create, update, and delete events.
- Add available seats to events.
- Manage event information.

### Technical Features
- REST API architecture.
- Password hashing using bcrypt.
- JWT-based authentication and role-based authorization.
- PostgreSQL database with Prisma ORM.
- Transaction-based booking and seat management.
- Backend tests using Jest and Supertest.
- Frontend tests using Vitest and React Testing Library.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React, TypeScript, Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| API Requests | Axios |
| Backend | Node.js, Express, TypeScript |
| Database | PostgreSQL |
| ORM | Prisma |
| Authentication | JWT, bcrypt |
| Backend Testing | Jest, Supertest |
| Frontend Testing | Vitest, React Testing Library |

## Project Structure

```text
ticket_bokking/
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── src/
│   ├── .env.example
│   └── package.json
├── screenshots/
├── prompts/
└── README.md
```

## Prerequisites

- Node.js and npm
- PostgreSQL
- Git

## Installation and Setup

### 1. Clone the Repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd ticket_bokking
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure the following environment variables:

```env
DATABASE_URL="your_postgresql_connection_string"
JWT_SECRET="your_secure_jwt_secret"
PORT=5000
ADMIN_NAME="Project Administrator"
ADMIN_EMAIL="admin@example.com"
ADMIN_PASSWORD="your_strong_admin_password"
```

Run database migrations:

```bash
npx prisma migrate dev
```

Generate the Prisma Client if required:

```bash
npx prisma generate
```

Create the admin account:

```bash
npx ts-node-dev --transpile-only .\prisma\seed.ts
```

Start the backend:

```bash
npm run dev
```

Backend default URL:

`http://localhost:5000`

### 3. Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file using `.env.example` as a reference.

Configure:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

Open the local URL displayed by Vite in your browser.

## Testing

### Backend Tests

Run all backend tests:

```bash
npm test
```

Run backend tests with coverage:

```bash
npm run test:coverage
```

### Frontend Tests

```bash
npm test
```

### Test Report

Add the actual results from your completed test runs below.

| Test Suite | Test Results | Coverage |
|---|---|---|
| Backend - Jest | 10 suites passed, 51 tests passed | 87.36% statements, 68.94% branches, 96.66% functions, 86.19% lines |
| Frontend - Vitest | 1 test file passed, 4 tests passed | Not configured |

## Screenshots

Add genuine application screenshots to the `screenshots/` folder.

Suggested screenshots:

- Login page
- Registration page
- User dashboard
- Event booking interface
- My Bookings page
- Admin dashboard

## My AI Usage

I used ChatGPT as an AI-assisted development tool throughout this project.

AI assistance was used to:
- Understand project requirements and plan implementation.
- Draft and review backend API logic.
- Assist with frontend components and styling.
- Understand database integration and Prisma operations.
- Debug errors encountered during development.
- Develop and troubleshoot automated tests.
- Prepare project documentation.

I reviewed the generated suggestions, integrated the code into the project, executed commands locally, tested the application, and corrected issues encountered during implementation.

AI assistance helped speed up development and debugging while allowing me to learn about full-stack application development, testing, database management, and software engineering practices.

## Author

**Anvitha Prasad**

GitHub: https://github.com/anveez

LinkedIn: https://www.linkedin.com/in/anvithaprasad

## License

This project was developed for educational and portfolio purposes.
