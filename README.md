# Ortol

Minimal Angular frontend and ASP.NET Core backend. Opening the frontend requests
`GET /api/hello` and displays the backend response: **Hello World**.

## Prerequisites

- .NET 10 SDK
- Node.js 24.15.0 or newer within version 24 (includes npm)
- Git

## Run locally

Clone this repository and open a terminal in its root directory.

Start the backend:

```sh
dotnet run --project backend --launch-profile http
```

In a second terminal, from the repository root:

```sh
cd frontend
npm ci
npm start
```

Open http://localhost:4200. You should see **Hello World**.
`npm ci` is needed on first setup and after dependency changes.
The backend restores its dependencies automatically on first run.
No database, environment variables, or HTTPS certificate setup is required.

The Angular development server proxies `/api/**` to http://localhost:5116.
If the backend is unavailable, the page displays an error; start the backend and refresh.
Keep ports 4200 and 5116 available. The proxy applies to `npm start`; a production
host would need to forward `/api` to the backend separately.

## Checks

```sh
dotnet build backend
cd frontend
npm run build
npm test -- --watch=false
```

To check the backend directly, open http://localhost:5116/api/hello.
