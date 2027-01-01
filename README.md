# Team Avianta — To-Do List Web Application

## ATF AI Challenge — Stage 4: Team Warmup

## Project Overview

Team Avianta is developing a secure, user-friendly To-Do List Web Application that enables users to organise personal lists, manage tasks and track their progress.

The project aims to demonstrate collaborative software development, authentication, database integration, data security, and public deployment.

## Project Status

The Next.js project foundation has been established. Application functionality, backend integration, security, testing, and deployment are currently under development.

## Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 16.5.3 | Web application framework |
| React 19.3.1 | User interface |
| TypeScript | Type-safe development |
| Tailwind CSS 4.3.3 | Styling and responsive design |
| Node.js | Development runtime |
| npm | Dependency management |
| Supabase | Planned authentication and backend integration |
| PostgreSQL | Planned persistent database |
| Git and GitHub | Version control and collaboration |

## Target Features

- User registration, login and logout.
- Create, rename and delete personal lists.
- Add, edit and delete tasks.
- Mark tasks as completed or outstanding.
- Display outstanding task counts.
- Persistent server-side data storage.
- Secure separation of individual users' data.
- Responsive mobile and desktop interface.

## Local Installation

### Prerequisites

- Git
- Node.js (version 24 recommended)
- npm

### Installation Steps

Clone the repository:

```bash
git clone https://github.com/Team-Avianta/team-avianta-todolist.git
```

Navigate into the project directory:

```bash
cd team-avianta-todolist
```

Install dependencies:

```bash
npm ci
```

Start the development server:

```bash
npm run dev
```

Open http://localhost:3000 in your browser.

## Available Commands

| Command | Description |
|---|---|
| npm run dev | Start development server |
| npm run build | Create production build |
| npm start | Start production application |
| npm run lint | Run code quality checks |

## Database and Authentication

Supabase is the planned backend platform for authentication and PostgreSQL database storage.

Row Level Security (RLS) will be implemented to ensure users can only access and modify their own information.

Environment configuration instructions will be updated after backend integration.

Confidential credentials must never be committed to GitHub.

## Testing

The application will undergo:

- Functional testing.
- Authentication testing.
- Database persistence testing.
- User data isolation testing.
- Mobile and desktop responsiveness testing.
- Cross-browser testing.
- Production deployment verification.

## Deployment

Deployment status: Pending verification.

A public HTTPS application URL will be provided after successful deployment and testing.

## Known Issues and Limitations

- The inspected main branch snapshot contains the default Next.js starter interface.
- The functional frontend requires repository integration.
- Backend and authentication integration are pending verification.
- Database security policies require implementation and testing.
- Production build and browser compatibility require verification.

This section will be updated as development progresses.

## Team Members

| Member | Responsibility |
|---|---|
| Olisaemeka Ekwenem | Team Lead and Project Coordination |
| Hope Decardi-Nelson | Technical Lead and Backend Integration |
| Timothy Oladapo | Quality Assurance and Testing |
| Kosisochukwu Nwaonyeoma (Jennifer) | Documentation, Frontend Support and Submission Preparation |
| Chukwuma Akubue | Development Coordination and Submission |

## Contribution Guidelines

- Work on separate Git branches.
- Submit changes through pull requests.
- Review changes before merging.
- Never commit confidential credentials.
- Communicate technical blockers promptly.

## Official Repository

https://github.com/Team-Avianta/team-avianta-todolist

---

**Team Avianta | ATF AI Challenge 2027**
