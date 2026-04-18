# ARCHITECTURE.md — Daily Check-In System

## Overview

A Next.js App Router application with a PostgreSQL database (via Prisma), email delivery via Nodemailer + Mailpit, and a Docker Compose setup for local development. No external dependencies required — everything runs locally.

---

## System Architecture

```
┌─────────────────────────────────────────────┐
│              docker compose                  │
│                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  │
│  │  Next.js │  │ Postgres │  │ Mailpit  │  │
│  │  :3000   │  │  :5432   │  │  :8025   │  │
│  └────┬─────┘  └────┬─────┘  └────┬─────┘  │
│       │              │              │        │
│       └──────────────┴──────────────┘        │
└─────────────────────────────────────────────┘
```

- **Next.js** — app server, API routes, UI
- **PostgreSQL** — user and check-in data via Prisma
- **Mailpit** — local SMTP server, web UI at `localhost:8025` to verify emails

---

## Database Schema (Prisma)

```prisma
model User {
  id         String      @id @default(cuid())
  name       String
  email      String      @unique
  createdAt  DateTime    @default(now())
  checkIns   CheckIn[]
}

model CheckIn {
  id          String    @id @default(cuid())
  token       String    @unique @default(cuid())
  userId      String
  user        User      @relation(fields: [userId], references: [id])
  date        DateTime  @default(now())
  completedAt DateTime?

  // Responses
  breatheNote   String?   // optional — breathe step may be guidance only
  reflection    String?
  gratitude     String?
  intention     String?

  createdAt   DateTime  @default(now())
}
```

---

## Folder Structure

```
src/
  app/
    page.tsx                    # Sign-up page (SSR)
    layout.tsx
    error.tsx
    loading.tsx
    api/
      signup/
        route.ts                # POST — create user, send emails
      checkin/
        complete/
          route.ts              # POST — save check-in responses
  features/
    signup/
      components/
        SignupForm/
          SignupForm.tsx
          SignupForm.test.tsx
          index.ts
      index.ts
    checkin/
      components/
        CheckInFlow/
          CheckInFlow.tsx        # Client component — manages step state
          CheckInFlow.test.tsx
          index.ts
        steps/
          BreatheStep/
            BreatheStep.tsx
            BreatheStep.test.tsx
            index.ts
          ReflectStep/
          GratitudeStep/
          IntentionStep/
        ProgressIndicator/
          ProgressIndicator.tsx
          ProgressIndicator.test.tsx
          index.ts
      hooks/
        useCheckIn.ts            # Step progression and form state
        useCheckIn.test.ts
      types.ts
      index.ts
  lib/
    db/
      prisma.ts                  # Prisma client singleton
    email/
      mailer.ts                  # Nodemailer transport (Mailpit SMTP)
      templates/
        welcome.ts               # Welcome email HTML
        checkin.ts               # Daily check-in email HTML with token link
    firebase/
      client.ts                  # Firebase client SDK (App Hosting config only)
  types/
    index.ts
  providers/
    AppProviders.tsx
e2e/
  signup.spec.ts
  checkin.spec.ts
prisma/
  schema.prisma
  seed.ts                        # Optional: seed a test user + check-in
docker/
  Dockerfile
  Dockerfile.dev
docker-compose.yml
.env.example
```

---

## API Routes

### `POST /api/signup`
**Body:** `{ name: string, email: string }`
**Actions:**
1. Validate input
2. Create `User` record in PostgreSQL
3. Create `CheckIn` record with unique token
4. Send welcome email via Mailpit
5. Send check-in email with link: `http://localhost:3000/checkin/[token]`
6. Return `{ success: true }`

**Errors:** 400 if email already registered, 500 on mail/DB failure

### `GET /checkin/[token]`
- Page route — looks up check-in by token
- If not found or already completed: show appropriate state
- If valid: render `<CheckInFlow>`

### `POST /api/checkin/complete`
**Body:** `{ token: string, reflection: string, gratitude: string, intention: string }`
**Actions:**
1. Find check-in by token
2. Validate not already completed
3. Save responses + set `completedAt`
4. Return `{ success: true }`

---

## Check-In Flow (Client-side)

4 steps managed by `useCheckIn` hook:

```
Step 1: Breathe     — Guidance text, breathing animation, "I'm ready" button
Step 2: Reflect     — "How are you feeling right now?" textarea
Step 3: Gratitude   — "What are you grateful for today?" textarea
Step 4: Intention   — "What one thing will you do today?" textarea + Submit
```

State shape:
```typescript
type CheckInState = {
  step: 1 | 2 | 3 | 4
  reflection: string
  gratitude: string
  intention: string
  submitting: boolean
  submitted: boolean
  error: string | null
}
```

---

## Email Templates

### Welcome email
- Warm, on-brand HTML
- Confirms sign-up
- Sets expectation for daily check-in email

### Daily check-in email
- Warm subject line e.g. "Your Daily Check-In is ready 🌱"
- Brief intro
- Single CTA button: "Start your check-in"
- Link: `http://localhost:3000/checkin/[token]`

---

## Docker Compose Services

```yaml
services:
  app:
    build: .
    ports: ["3000:3000"]
    depends_on: [db, mailpit]
    environment:
      DATABASE_URL: postgresql://postgres:postgres@db:5432/checkin
      SMTP_HOST: mailpit
      SMTP_PORT: 1025
      APP_URL: http://localhost:3000

  db:
    image: postgres:16-alpine
    environment:
      POSTGRES_DB: checkin
      POSTGRES_USER: postgres
      POSTGRES_PASSWORD: postgres
    volumes: [postgres_data:/var/lib/postgresql/data]

  mailpit:
    image: axllent/mailpit
    ports:
      - "8025:8025"   # Web UI
      - "1025:1025"   # SMTP

volumes:
  postgres_data:
```

---

## Environment Variables

```env
DATABASE_URL=postgresql://postgres:postgres@db:5432/checkin
SMTP_HOST=mailpit
SMTP_PORT=1025
APP_URL=http://localhost:3000
```

No secrets required — all local services.

---

## Testing Strategy

| Layer | Tool | What's tested |
|---|---|---|
| Unit | Vitest | useCheckIn hook, email template generation, API input validation |
| Component | RTL | SignupForm, CheckInFlow step progression, ProgressIndicator |
| E2E | Playwright | Sign up flow, check-in flow end-to-end |

---

## Tradeoffs & Decisions

| Decision | Chosen | Alternative | Reason |
|---|---|---|---|
| Database | PostgreSQL + Prisma | Firestore | Docker-native, simpler local setup, no emulator needed |
| Email | Nodemailer + Mailpit | Firebase Extensions | Self-contained, matches brief requirement exactly |
| Scheduling | Sign-up triggers immediate check-in email | Cron job | Avoids scheduler complexity in Docker; documented in REFLECTION.md |
| Auth | None — token-based access | Firebase Auth | Brief doesn't require password auth; token link is sufficient |
| Check-in flow | Single page, client-side steps | Separate routes per step | Better UX, simpler state management, faster to build |
