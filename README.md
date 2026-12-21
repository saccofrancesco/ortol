# Ortol

A minimal Angular frontend and ASP.NET Core backend with a shared development
launcher. Opening the frontend makes a request to the backend and displays
**Hello World**, providing a simple check that the local setup works.

## Prerequisites

Install these before setting up the repository:

- Git.
- .NET **10 SDK** (the runtime alone is not enough).
- Node.js **24.15.0 or newer within version 24**, with npm.
  The frontend declares npm **11.21.3** as its package manager.

Check your installation:

```sh
git --version
dotnet --version
node --version
npm --version
```

Angular CLI is installed locally with the frontend dependencies; a global
installation is not required. No database, environment variables, secrets, or
HTTPS development certificate setup is needed for the current application.

## First-time setup

Clone this repository, then open a terminal in the `ortol` root directory.
Install both sets of JavaScript dependencies and restore the backend:

```sh
npm ci
npm --prefix frontend ci
dotnet restore backend
```

The root package installs the shared launcher (`concurrently`). The frontend
package installs Angular and its development tools. Each has its own
`package.json` and `package-lock.json`; installing root dependencies does not
install frontend dependencies.

Use `npm ci` again in the relevant directory after pulling dependency changes.
Keep both lockfiles committed so teammates install the same dependency versions.
`dotnet run` also restores backend dependencies automatically when needed.

## Start the application

From the repository root:

```sh
npm start
```

This launches both processes and prefixes their terminal output with `backend`
and `frontend`:

| Application | Address | Command used by the launcher |
| --- | --- | --- |
| Frontend | http://localhost:4200 | `npm --prefix frontend start` (`ng serve`) |
| Backend | http://localhost:5116 | `dotnet run --project backend --launch-profile http` |

Wait until Angular prints its local URL and the backend prints
`Application started`, then open **http://localhost:4200**. The page initially
shows `Loading…`, followed by **Hello World** when the request succeeds.

Press **Ctrl+C** in the launcher terminal to stop both applications. The launcher
uses `--kill-others`, so when either process exits, the other is stopped too.
Angular rebuilds and reloads when frontend files change. The backend uses
`dotnet run`, so restart it after changing backend code.

To run the applications independently, use separate terminals from the root:

```sh
npm run start:backend
```

```sh
npm run start:frontend
```

## Repository structure

```text
ortol/
├── package.json                  # Shared development launcher scripts
├── package-lock.json             # Launcher dependency versions
├── backend/
│   ├── backend.csproj            # ASP.NET Core project targeting .NET 10
│   ├── Program.cs                # Registers and maps API controllers
│   ├── Controllers/
│   │   └── HelloController.cs     # GET /api/hello endpoint
│   ├── Properties/
│   │   └── launchSettings.json   # Local HTTP port and Development environment
│   ├── appsettings.json          # Application and logging configuration
│   ├── appsettings.Development.json
│   ├── backend.http              # Sample API request for HTTP-enabled editors
│   └── .gitignore
└── frontend/
    ├── package.json              # Angular scripts and dependencies
    ├── package-lock.json         # Frontend dependency versions
    ├── angular.json              # Build, development server, and test settings
    ├── proxy.conf.json           # Forwards development API requests
    ├── tsconfig*.json            # TypeScript configuration
    ├── src/
    │   ├── main.ts               # Bootstraps Angular
    │   ├── index.html            # HTML entry point
    │   ├── styles.css            # Global styles
    │   └── app/
    │       ├── app.config.ts     # Registers Angular HttpClient
    │       ├── app.ts            # Requests the backend message
    │       ├── app.html          # Displays loading, response, or error text
    │       └── app.spec.ts       # Response and error handling tests
    └── .gitignore
```

The frontend uses Angular 22, TypeScript, a standalone root component, and a
signal for the displayed message. The backend uses ASP.NET Core controllers.
Generated folders such as `node_modules/`, `dist/`, `.angular/cache/`, `bin/`,
and `obj/` are ignored by Git.

## How the connection works

```text
Browser → Angular dev server :4200 → ASP.NET Core :5116
                  GET /api/hello → HelloController
                  ← 200 text/plain: Hello World
```

The component requests the relative URL `/api/hello` using Angular `HttpClient`.
The development server loads `frontend/proxy.conf.json` through `angular.json`
and forwards `/api/**` to `http://localhost:5116`. The browser makes a same-origin
request to the frontend, so this setup does not require backend CORS settings.

`HelloController` returns plain text. The component displays the returned value;
if the request fails, it asks you to start the backend and refresh the page.

The backend port is configured in `backend/Properties/launchSettings.json`.
If you change it, update the target in `frontend/proxy.conf.json` and restart
both processes. The frontend defaults to port 4200.

The proxy is a development-server feature. A production deployment must serve
the frontend build and route `/api` requests to the backend separately; the
root launcher does not configure production hosting.

## Build and test

Run these commands from the repository root:

```sh
dotnet build backend
npm --prefix frontend run build
npm --prefix frontend test -- --watch=false
```

The frontend build is written under `frontend/dist/frontend/`; backend build
output is under `backend/bin/`. The Angular tests check that the backend response
is displayed and that a failed request shows a recovery message. They mock HTTP;
they do not require a running backend. There is currently no backend test project.

For an integration smoke check, start both applications and open the frontend.
You can also open these URLs directly; both should return `Hello World`:

- http://localhost:5116/api/hello — backend directly.
- http://localhost:4200/api/hello — backend through the frontend proxy.

## Troubleshooting

- **Missing dependencies or commands:** check the prerequisite versions and run
  both `npm ci` commands from the setup section. Run launcher commands from the
  repository root.
- **Page reports that the backend is unreachable:** wait for the backend's
  `Application started` message, then refresh. Check the direct backend URL and
  ensure the proxy target matches the backend port.
- **Port already in use:** stop the previous process using port 4200 or 5116,
  then restart the launcher. Use the actual frontend URL printed in the terminal
  if Angular offers an alternative port.
- **Backend edits do not appear:** restart the backend; the shared launcher uses
  `dotnet run`, not `dotnet watch`.

## Team workflow

We work from a shared `main` branch, with one short-lived branch per task and a
pull request (PR) for every change. Keep `main` working and ready for teammates
to use. Do not push directly to `main` or create permanent frontend/backend
integration branches.

### Before starting a task

1. Follow the setup instructions and confirm that the frontend displays
   **Hello World** on your first checkout.
2. Create or choose an issue with a clear goal and expected result. Assign one
   owner and agree on responsibilities with your frontend or backend teammate.
3. Coordinate overlapping changes to the same components, controllers, or
   configuration files. For work spanning both applications, agree on the API
   endpoint, request, response, and errors before implementation. Record that
   contract in the issue so both sides can work against it.
4. Check your working tree, then create a branch from updated `main`:

```sh
git status
git switch main
git pull --ff-only
git switch -c feature/frontend-login
```

Before switching branches, commit any existing work on its current branch or
save it with `git stash push -u` and restore it on the appropriate branch later.
Do not carry unrelated changes into a new task.

`git pull --ff-only` updates the local branch only when Git can move it forward
without a merge commit. If it fails because local and remote history diverged,
inspect the local commits with a teammate before proceeding; do not reset or
force-push to bypass the problem.

Use descriptive names such as `feature/frontend-login`,
`feature/backend-login`, `fix/frontend-validation`, or `docs/setup-guide`.
Replace the example branch names in these commands with your own.

### While working

Keep commits focused on one coherent change. Review the diff before staging
and committing; stage only the files belonging to the task. Push your branch:

```sh
git push -u origin feature/frontend-login
```

Subsequent pushes only require `git push`. Open a draft PR early when useful so
teammates can see the work in progress. Mention the related issue and any API
or shared-file changes. Keep PRs small enough for someone else to review.

### Update your branch and resolve conflicts

Before requesting the final review, bring the latest `main` into your task
branch. First commit your current work and confirm that `git status` is clean.
Then, while on your task branch:

```sh
git fetch origin
git merge origin/main
```

This updates your task branch; it does not change `main`. If there are conflicts:

1. Run `git status` to identify the affected files.
2. Open each file and resolve the conflicting sections, removing conflict
   markers. Preserve the intended behavior of both changes; ask the author of
   the other change when the correct result is unclear.
3. Stage each resolved file with `git add path/to/file` (using its actual path).
4. Run the relevant builds and tests from the [Build and test](#build-and-test)
   section, and check the frontend/backend interaction if affected.
5. Run `git status` to confirm all conflicts are resolved, then finish the merge
   with `git commit` and publish it with `git push`.

If the merge completes without conflicts, Git normally creates the merge commit
itself; run the checks and `git push`. To cancel an unfinished merge and return
to the pre-merge state, use `git merge --abort`.

The PR author owns conflict resolution, with help from the teammates whose code
is involved. Resolve conflicts in the task branch before merging the PR into
`main`. GitHub blocks PR merges with unresolved conflicts, but a conflict-free
merge still needs testing: code can combine cleanly and behave incorrectly.

### Review and merge

Before marking a PR ready:

- Explain what changed, link the issue, and state how you checked it.
- Run builds and tests for the affected application. For API changes, run both
  applications and check the complete request flow.
- Update documentation when setup, commands, or behavior change.
- Request a review from the other person working in your area. For API contract
  changes, involve a reviewer from the other area too.

Address review comments and obtain at least one teammate's approval before
merging. If new commits change the reviewed code, request another review.
If `main` has moved in the meantime, update the branch and repeat the relevant
checks before merging.

Use **Squash and merge** on GitHub so each PR becomes one focused commit on
`main`, with a descriptive title. Delete the remote task branch after merging.
For the next task:

```sh
git switch main
git pull --ff-only
git switch -c feature/next-task
```

After dependency changes, repeat the relevant installation commands from
[First-time setup](#first-time-setup).

