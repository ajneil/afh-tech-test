# Daily Check-In — Action for Happiness

A full-stack daily check-in system built with Next.js, PostgreSQL, and Nodemailer. Users sign up with their name and email, receive a welcome email and an immediate check-in email containing a unique tokenised link. Clicking that link opens a guided 4-step experience (Breathe → Reflect → Gratitude → Intention) where they submit their responses, which are stored in the database.

---

## Running locally

Everything runs via Docker Compose — no local database or SMTP server needed.

```bash
docker compose up
```

- **App:** http://localhost:3000
- **Mailpit (email UI):** http://localhost:8025

Database migrations run automatically on app start.

---

## How to test the flow

1. Go to http://localhost:3000
2. Sign up with your name and email
3. Open Mailpit at http://localhost:8025
4. You'll see two emails — a welcome email and a check-in email. Open the check-in email.
5. Click **"Start your check-in"** to open the tokenised check-in link
6. Complete the 4-step guided experience and submit

---

## Running tests

```bash
# Unit + component tests (Vitest)
npm test

# E2E tests (Playwright) — requires the dev server to be running
npx playwright test
```

The Vitest suite covers unit tests for email templates, API routes, the `useCheckIn` hook, and all UI components. Playwright E2E tests mock API responses with `page.route()` and do not require a running database.

---

## Tech stack

| Layer | Technology |
|---|---|
| Framework | Next.js 16 (App Router) |
| Database | PostgreSQL via Prisma |
| Email transport | Nodemailer |
| Local email server | Mailpit |
| Infrastructure | Docker Compose |
| Styling | Tailwind CSS v4 |
| Unit / component tests | Vitest + React Testing Library |
| E2E tests | Playwright |
