# Team Avianta — To-Do List Web Application

## ATF AI Challenge — Stage 4: Team Warmup

## Project Overview

Team Avianta is developing a secure, user-friendly To-Do List Web Application that enables users to organise personal lists, manage tasks and track their productivity.

The project demonstrates collaborative software development, frontend engineering, backend integration, database management, authentication, security and application deployment.

## Project Status

The functional frontend prototype has been implemented using Next.js, React, TypeScript and Tailwind CSS.

The application currently supports list and task management using React state. Supabase browser and server client helpers are configured, and Supabase Auth is connected to the login, signup and logout flows. Persistent database storage and Row Level Security policies are still under development.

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

## Features Under Development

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

After signing up or logging in, the app opens the todo workspace. Lists and tasks currently remain in browser state and reset after a refresh.

## Database and Authentication

Supabase Auth is connected to the login and signup forms. Email confirmation uses `/auth/callback`, and the root `proxy.ts` refreshes sessions and redirects unauthenticated users to `/login`. Add your local and deployed app URLs (including `/auth/callback`) to the Supabase project's allowed redirect URLs.

Browser and server client helpers are available under `utils/supabase/`. Lists and tasks are still stored in client state, so persistent storage and Row Level Security policies for user-owned data remain to be implemented.

Environment variable names are listed in `.env.example`. The ignored `.env.local` file contains local project values and should not be committed.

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
- Todo lists and tasks are not yet stored in Supabase.
- Row Level Security for user-owned todo data remains pending.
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
