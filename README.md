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
