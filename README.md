# Team Avianta — To-Do List Web Application

## ATF AI Challenge — Stage 4: Team Warmup

## Project Overview

Team Avianta is developing a secure, user-friendly To-Do List Web Application that enables users to organise personal lists, manage tasks and track their productivity.

The project demonstrates collaborative software development, frontend engineering, backend integration, database management, authentication, security and application deployment.

## Project Status

The functional frontend prototype has been implemented using Next.js, React, TypeScript and Tailwind CSS.

The application currently supports list and task management using React state. Supabase browser and server client helpers are configured, and the Next.js proxy refreshes Supabase sessions. Authentication flows, persistent database storage and security policies are still under development.

## Implemented Features

- Create, rename and delete lists.
- Add, edit and delete tasks.
- Mark tasks as completed or outstanding.
- Display completed and outstanding task counts.
- Validate empty list names and task titles.
- Confirm list deletion.
- Display empty-state messages.
- Responsive mobile and desktop layout.

## Features Under Development

- User registration.
- Secure login and logout.
- Supabase authentication.
- Persistent PostgreSQL database storage.
- User-specific lists and tasks.
- Row Level Security (RLS).
- Public HTTPS deployment.

## Technology Stack

| Technology | Version | Purpose |
|---|---|---|
| Next.js | 16.5.3 | Web application framework |
| React | 19.3.1 | User interface |
| TypeScript | 5.9.3 | Type-safe development |
| Tailwind CSS | 4.3.3 | Styling and responsive design |
| Supabase SDK | 2.121.0 | Backend integration |
| `@supabase/ssr` | 0.12.7 | Supabase clients and cookie-based sessions |
| PostgreSQL | Pending integration | Persistent database |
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

The repository includes an ignored `.env.local` with the Supabase project URL and publishable key. Supply your own values for `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` if needed; do not commit environment files.

Open the following address in your browser:

http://localhost:3000

## Available Commands

| Command | Description |
|---|---|
| npm run dev | Start development server |
| npm run build | Create production build |
| npm start | Start production application |
| npm run lint | Run code quality checks |

## Application Usage

1. Open the application.
2. Create a new list.
3. Select a list from the sidebar.
4. Add tasks to the selected list.
5. Edit or delete existing tasks.
6. Mark tasks as completed or outstanding.
7. Monitor the task count.
8. Rename or delete lists when necessary.

Authentication and persistent storage will be available after successful backend integration.

## Database and Authentication

Supabase is the selected backend platform for user authentication and PostgreSQL database storage. Browser and server client helpers are available under `utils/supabase/`; the root `proxy.ts` refreshes auth sessions and forwards updated cookies.

The login and signup forms are not yet connected to Supabase, and Row Level Security still needs to be implemented to ensure each authenticated user can only access and modify their own lists and tasks.

Environment variable names and database setup instructions will be documented after backend integration.

Confidential credentials must never be committed to GitHub.

## Testing

The application will undergo:

- Functional testing.
- Authentication testing.
- Database persistence testing.
- User data isolation testing.
- Mobile and desktop responsiveness testing.
- Accessibility testing.
- Cross-browser compatibility testing.
- Production deployment verification.

## Deployment

Deployment status: Pending verification.

A public HTTPS application URL will be provided after successful deployment and testing.

## Known Issues and Limitations

- Lists and tasks are currently stored in React state and reset when the page is refreshed.
- Supabase SDK is installed, but backend connectivity is not implemented in the inspected source.
- Authentication and database security remain pending.
- The browser page title retains the default Create Next App metadata.
- Browser compatibility, accessibility and production build require verification.

This section will be updated as development progresses.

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
