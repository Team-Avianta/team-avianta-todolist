# Team Avianta — Technical Documentation

## ATF AI Challenge — Stage 4: Team Warmup

## 1. Introduction

This document describes the application's technology stack, architecture, frontend implementation, proposed database structure, security requirements, frontend review findings and testing requirements.

## 2. Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 16.5.3 | Application framework |
| React | 19.3.1 | User interface and state management |
| TypeScript | 5.9.3 | Type safety |
| Tailwind CSS | 4.3.3 | Responsive styling |
| Supabase SDK | 2.121.0 | Backend integration |
| ESLint | 10.17.0 | Code quality |
| PostgreSQL | Supabase | Persistent database storage |

## 3. Application Architecture

### Current Architecture

The application uses the Next.js App Router with client-side Supabase queries protected by Supabase Auth and Row Level Security.

### Integrated Architecture

```mermaid
flowchart TD
    A[User Browser] --> B[Next.js Frontend]
    B --> C[Supabase Authentication]
    B --> D[Supabase API with user session]
    D --> E[PostgreSQL with Row Level Security]
```

The application loads lists and items from Supabase and persists create, update and delete operations. RLS policies scope data access to the authenticated user.

## 4. Project Structure

```text
team-avianta-todolist/
├── app/
│   ├── page.tsx
│   ├── layout.tsx
│   ├── globals.css
│   └── favicon.ico
├── utils/supabase/
├── proxy.ts
├── schema.sql
├── public/
├── docs/
│   ├── TECHNICAL_DOCUMENTATION.md
│   └── SUBMISSION_CHECKLIST.md
├── README.md
├── AGENTS.md
├── package.json
├── package-lock.json
├── next.config.ts
├── eslint.config.mjs
├── tsconfig.json
└── .gitignore
```

The docs directory is part of the documentation contribution.

## 5. File Responsibilities

| File | Responsibility |
|---|---|
| app/page.tsx | Main application interface and functionality |
| app/layout.tsx | Root layout and application metadata |
| app/globals.css | Global styles |
| public/ | Static assets |
| package.json | Dependencies and development scripts |
| package-lock.json | Reproducible dependency versions |
| next.config.ts | Next.js configuration |
| tsconfig.json | TypeScript configuration |
| eslint.config.mjs | Code quality configuration |
| .gitignore | Exclusion of private and generated files |
| README.md | Project overview and installation guide |

## 6. Frontend Implementation

### 6.1 List Management

The current application supports:

- Creating lists.
- Selecting lists.
- Renaming lists.
- Deleting lists.
- Confirming list deletion.
- Displaying outstanding task counts for individual lists.

### 6.2 Task Management

The application supports:

- Adding tasks.
- Editing task descriptions.
- Deleting tasks.
- Completing tasks.
- Reopening completed tasks.
- Displaying completed and outstanding task counts.

### 6.3 State Management

The application uses React's useState hook to manage:

- Lists and tasks.
- Selected list.
- New list names.
- New task titles.
- Task editing state.

React state mirrors the data loaded from Supabase. The database is the source of truth, so data is restored after a page refresh.

### 6.4 Input Validation

Empty or whitespace-only list names and task titles are rejected.

### 6.5 Responsive Design

The interface uses Tailwind CSS responsive utilities to support mobile and desktop layouts.

Actual browser and device testing remains necessary.

## 7. Supabase Database Structure

### Users

User identities are managed through Supabase Authentication.

### Lists Table

| Field | Suggested Type | Description |
|---|---|---|
| id | UUID | Unique list identifier |
| user_id | UUID | Authenticated list owner |
| name | Text | List name |
| created_at | Timestamp | Creation date |

### Items Table

| Field | Suggested Type | Description |
|---|---|---|
| id | UUID | Unique task identifier |
| list_id | UUID | Associated list |
| body | Text | Task description |
| is_done | Boolean | Completion status |
| created_at | Timestamp | Creation date |

### Proposed Entity Relationship

```mermaid
erDiagram
    USERS ||--o{ LISTS : owns
    LISTS ||--o{ TASKS : contains
```

The schema and RLS policies are defined in `schema.sql`; apply that file to the Supabase project before running the application.

## 8. Authentication and Security

The application uses:

- Supabase email/password registration, login and logout.
- Cookie-based session refresh through the Next.js proxy.
- Route protection for unauthenticated users.
- RLS policies for owner-scoped list and item access.

The database policies prevent users from reading, creating, modifying or deleting records belonging to other users. Verify isolation with separate accounts before production deployment.

Supabase service-role keys, passwords and confidential credentials must never be exposed in frontend code or committed to GitHub.

## 9. Environment Configuration

Local environment settings are stored in the ignored `.env.local` file.

The required variables are `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`; `.env.example` documents their names.

The repository currently excludes .env files through its .gitignore configuration.

## 10. Frontend Review Findings

| Finding | Priority | Recommended Action |
|---|---|---|
| Supabase CRUD and cross-user isolation are not live-tested | Critical | Test with authenticated project accounts |
| Default browser page title | Medium | Update application metadata |
| Input labels are not fully associated with controls | Medium | Improve accessibility |
| Long task titles may affect narrow layouts | Medium | Test mobile layout and text wrapping |
| Task deletion is immediate | Low | Consider confirmation or undo |

The findings are based on source inspection. Potential layout and usability issues require runtime verification.

## 11. Quality Assurance Testing

| Test | Expected Result |
|---|---|
| Create list | New list is displayed |
| Rename list | Updated name is displayed |
| Delete list | Selected list and its tasks are removed |
| Add task | New task appears in the selected list |
| Edit task | Task description is updated |
| Complete task | Task is marked complete |
| Reopen task | Task returns to outstanding status |
| Task count | Counts update accurately |
| Empty input | Invalid input is rejected |
| Refresh application | Lists and items reload from Supabase |
| User registration | New account is created |
| Login | Valid user gains access |
| Logout | Protected access is terminated |
| User isolation | Users cannot access other users' records |
| Mobile responsiveness | Interface remains usable on small screens |

## 12. Deployment Requirements

The final application must:

- Build successfully.
- Be publicly accessible through HTTPS.
- Connect securely to the production database.
- Support authentication.
- Maintain secure user-specific persistent data.
- Pass functional and security testing.

## 13. Implementation Status

### Implemented in Source

- Next.js frontend.
- List management.
- Task management.
- Task completion tracking.
- Outstanding task counts.
- Responsive layout utilities.
- Supabase Auth and cookie-based sessions.
- Supabase list/item CRUD using the configured RLS policies.

### Pending or Unverified

- Live Supabase CRUD and user-isolation testing.
- Production deployment.
- Runtime and cross-browser testing.

## 14. Source Review

Inspected source commit: 90a80f2454aad49a53ad1032e04559661d54d433

The source review confirms the functional frontend is present.

Runtime, production build and security tests have not yet been independently verified.

---

Prepared by Kosisochukwu Nwaonyeoma (Jennifer)

Documentation, Frontend Support and Submission Preparation

Team Avianta — ATF AI Challenge 2027
