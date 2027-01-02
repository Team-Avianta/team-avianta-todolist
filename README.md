# Team Avianta — To-Do List Web Application

## ATF AI Challenge — Stage 4: Team Warmup

## Project Overview

Team Avianta is developing a secure, user-friendly To-Do List Web Application that enables users to organise personal lists, manage tasks and track their productivity.

The project demonstrates collaborative software development, frontend engineering, backend integration, database management, authentication, security and application deployment.

## Project Status

The application is deployed on Vercel and uses Supabase for authentication and persistent PostgreSQL data. The schema defines owner-scoped Row Level Security policies; cross-user enforcement is not considered validated until the two-account live test passes.

## Judge Quick Start

- **Live application:** [team-avianta-todolist.vercel.app](https://team-avianta-todolist.vercel.app)
- **Main repository:** [Team-Avianta/team-avianta-todolist](https://github.com/Team-Avianta/team-avianta-todolist) (public)
- **Demo data:** The test account has a `Judge Demo - Project Launch` list with one open task (`Review the launch checklist`) and one completed task (`Set up the project workspace`).
- **Test credentials:** Share the supplied test account email and password with judges privately. Do not put the password in this public repository.

## Implemented Features

- Create, rename and delete lists.
- Add, edit and delete tasks.
- Mark tasks as completed or outstanding.
- Display completed and outstanding task counts.
- Validate empty list names and task titles.
- Confirm list deletion.
- Display empty-state messages.
- Responsive mobile and desktop layout.
- Supabase email/password signup, login and logout.
- Email-confirmation callback and protected app routes.
- Persistent list and task create, read, update and delete operations.

## Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 16.5.3 | Web application framework |
| React | 19.3.1 | User interface |
| TypeScript | 5.9.3 | Type-safe development |
| Tailwind CSS | 4.3.3 | Styling and responsive design |
| Supabase SDK | 2.121.0 | Backend integration |
| `@supabase/ssr` | 0.12.7 | Supabase clients and cookie-based sessions |
| PostgreSQL (Supabase) | — | Persistent database with Row Level Security |
| Vercel | — | Production hosting |
| Playwright | 1.58.0 | Live browser tests |
| Node.js | 24 recommended | Development runtime |
| npm | — | Dependency management |
| Git and GitHub | — | Version control and collaboration |

## Local Installation

### Prerequisites

- Git
- Node.js (version 24 recommended)
- npm
- Internet connection

### Step 1: Clone the Repository

```bash
git clone https://github.com/Team-Avianta/team-avianta-todolist.git
```

### Step 2: Navigate into the Project Directory

```bash
cd team-avianta-todolist
```

### Step 3: Install Dependencies

```bash
npm ci
```

### Step 4: Start the Development Server

```bash
npm run dev
```

Create a local `.env.local` containing `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` from your Supabase project. This ignored file is not included in a public clone; do not commit environment files or credentials.

Open the following address in your browser:

http://localhost:3000

## Available Commands

| Command | Description |
|---|---|
| npm run dev | Start development server |
| npm run build | Create production build |
| npm start | Start production application |
| npm run lint | Run ESLint |
| npm run format | Format code and configuration files with Prettier |
| npm run format:check | Check formatting without modifying files |
| npm run test:e2e | Run live application tests with Playwright |

GitHub Actions scans repository history for secrets and runs lint/format checks on pushes and pull requests. Secret scanning uses the pinned Gitleaks CLI release and verifies its checksum, so no organization license secret is required.

Configure `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` as GitHub repository variables. For the full authenticated E2E suite, add `E2E_TEST_EMAIL`, `E2E_TEST_PASSWORD`, `E2E_SECOND_TEST_EMAIL`, and `E2E_SECOND_TEST_PASSWORD` as secrets for two distinct accounts. `E2E_BASE_URL` defaults to the Team Avianta deployment in the official repository; forks must set it to their own deployed application. Do not put credentials in workflow files.

Pushes and same-repository PRs run the full authenticated suite in either the official repository or a fork when its configuration is present. Fork-originated PRs build and smoke-test the submitted app locally with dummy Supabase configuration and no account credentials; those tests cover guest route protection and required login/signup fields, not Supabase connectivity or authenticated behavior. Cross-user isolation remains unverified until the full two-account suite passes. Fresh-account signup still requires a disposable confirmation inbox or a staging project with confirmations disabled.

## Application Usage

1. Open the application.
2. Create a new list.
3. Select a list from the sidebar.
4. Add tasks to the selected list.
5. Edit or delete existing tasks.
6. Mark tasks as completed or outstanding.
7. Monitor the task count.
8. Rename or delete lists when necessary.

After signing up or logging in, the app opens the todo workspace. Lists and tasks load from Supabase and remain available after a refresh.

## Database and Authentication

Supabase Auth is connected to the login and signup forms. Email confirmation uses `/auth/callback`, and the root `proxy.ts` refreshes sessions and redirects unauthenticated users to `/login`. Add your local and deployed app URLs (including `/auth/callback`) to the Supabase project's allowed redirect URLs.

Browser and server client helpers are available under `utils/supabase/`. The app uses the `public.lists` and `public.items` tables defined in `schema.sql`. That schema declares owner-scoped RLS policies; cross-user enforcement remains unverified until the live two-account test passes. The schema must be applied to the Supabase project before using the app.

Environment variable names are listed in `.env.example`. The ignored `.env.local` file contains local project values and should not be committed.

Confidential credentials must never be committed to GitHub.

## Testing

The automated live suite checks:

- Guest route protection and anonymous API access.
- Required fields, incorrect login credentials, duplicate signup, session persistence, and logout.
- List and item create/read/update/delete, open counts, completion toggling, and persistence after refresh.
- Anonymous authorization errors and mutual two-account read/update/delete isolation checks for lists and items.

The two-account RLS test is implemented but has not yet been validated by a passing live E2E run. Successful fresh-account signup is also unverified; it needs a disposable confirmation inbox or confirmation-disabled staging project.

## Deployment

The production application is hosted on Vercel at [https://team-avianta-todolist.vercel.app](https://team-avianta-todolist.vercel.app). The live test suite defaults to this URL; set `E2E_BASE_URL` to target a different deployment.

## Known Issues and Limitations

- Authenticated cross-user isolation still requires a passing live E2E run with two distinct test accounts.
- Successful signup with a fresh account still requires a disposable confirmation inbox or a confirmation-disabled staging project.
- A demo video has not been recorded.

## Team Members

| Name | Responsibility |
|---|---|
| Olisaemeka Ekwenem | Team Lead and Project Coordination |
| Hope Decardi-Nelson | Technical Lead and Backend Integration |
| Timothy Oladapo | Quality Assurance, Testing and Release Review |
| Kosisochukwu Nwaonyeoma (Jennifer) | Documentation, Frontend Support and Submission Preparation |
| Chukwuma Akubue | Project Originator, Development Coordination and Submission |

## Contribution Guidelines

- Work on separate Git branches.
- Coordinate before modifying shared files.
- Submit changes through pull requests.
- Review changes before merging.
- Never commit confidential credentials.
- Communicate technical blockers promptly.

## Official Repository

https://github.com/Team-Avianta/team-avianta-todolist

---

**Team Avianta | ATF AI Challenge 2027**
