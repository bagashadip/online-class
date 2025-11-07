
# Boilerplate - Online Class (Backend)

This repository contains the backend for the Online Class project built with NestJS and Prisma.

This README adds a clear, versioned list of project requirements and explicit setup steps so contributors can get started quickly.

## Requirements (tested / recommended versions)

The project was developed and tested against the following versions (see `package.json` for dependencies):

- Node.js: >= 18.16.0 (works with Node 18.x and Node 20.x LTS)
- npm: >= 9.0.0 (bundled with Node >=18) or Yarn (if you prefer)
- Docker: >= 20.10.0 (for containerized development)
- Docker Compose: v2+
- Prisma (CLI & client): ^4.16.2
- NestJS (framework & CLI): ^10.x (see `@nestjs/*` entries in `package.json`)
- TypeScript: ^5.1.6
- ts-node: ^10.9.1

Key dev & runtime package versions (from `package.json` at time of writing):

- `@nestjs/core`: ^10.0.5
- `@nestjs/cli`: ^10.1.4
- `prisma`: ^4.16.2 / `@prisma/client`: ^4.16.2
- `typescript`: ^5.1.6
- `ts-node`: ^10.9.1

Notes:
- These are the versions the repository was validated against. You may be able to run the project with newer minor/patch releases, but if you encounter issues, try matching the versions above.
- The project should run on macOS, Linux or Windows (via WSL). Docker is optional but recommended for parity with production.

## Quickstart — Local (Node/npm)

1. Install Node.js (recommended with nvm):

```bash
# install nvm (if not already installed), then:
nvm install 18
nvm use 18
node -v
npm -v
```

2. Install dependencies:

```bash
npm install
```

3. Prepare environment variables:

- Create a `.env` in the project root and add the required environment variables (DB connection, JWT secret, SMTP creds, etc.). There is no `.env.example` shipped; please copy values from your environment or request an example from the project maintainers.

4. Run Prisma generate / migrations (development):

```bash
# generate client
npm run migrate:refresh

# run dev with watch
npm run dev
```

This will start the NestJS application in watch mode on the default port defined by the application (check `src/main.ts` or configs).

## Quickstart — Docker

If you prefer Docker, you can use `docker-compose` (repository has `docker-compose.yml`):

```bash
# build and start (attached)
docker compose up --build

# in background
docker compose up -d --build
```

## Prisma / Database

Available npm scripts (see `package.json`):

- `npm run migrate` — run Prisma migrations and generate client (used for deploy / CI)
- `npm run migrate:create --name=NAME` — create a new migration (dev only)
- `npm run migrate:refresh` — regenerate Prisma client (and any dev refresh tasks)
- `npm run seed` — run seeders at `prisma/seeders`

Examples:

```bash
# create a migration (dev)
npm run migrate:create --name=add-new-field

# apply migrations (deploy)
npm run migrate

# run seeders
npm run seed
```

Migration files are stored under `prisma/migrations/` and the main Prisma schema is in `prisma/schema.prisma`.

## Common Commands

- Install dependencies: `npm install`
- Run dev server: `npm run dev`
- Build for production: `npm run build`
- Start built app: `npm run prod` or `node dist/main`
- Lint & format: `npm run lint` and `npm run format`
- Run tests: `npm run test` (unit), `npm run test:e2e` (e2e)

## API documentation (Swagger)

When you run the application locally in non-production mode (for example with `npm run dev`), the Swagger UI for the API is exposed by the backend.

- Default local URL: `http://localhost:3000/swagger`
- If you set a custom port via `APP_PORT` the URL becomes: `http://localhost:<APP_PORT>/swagger`
- If you set a global `BASE_PATH` (via the `BASE_PATH` environment variable), the Swagger path will be prefixed. Example:

	- `BASE_PATH=api` and default port -> `http://localhost:3000/api/swagger`

Notes:

- Swagger is only enabled when `process.env.NODE_ENV != 'production'` (so it won't be available in production builds by default).
- The NestJS application registers Swagger at the `/swagger` path and respects the global prefix (`useGlobalPrefix: true`).
- If running inside Docker, ensure the container port is published to your host (for example `-p 3000:3000`) and use `localhost` or the mapped host/port to access the UI.

If you don't see the docs after starting the app, check:

```bash
# verify the app is listening on the expected port
curl -I http://localhost:3000/swagger || true

# or inspect logs from docker-compose
docker compose logs -f
```

## Notes for Contributors

- When adding or updating dependencies, try to keep them within the same major version family used in this repo (see `package.json`).
- For migrations: use `npm run migrate:create` during development and `npm run migrate` to apply migrations in CI/production.
- Keep the `@prisma/client` and `prisma` package versions aligned to avoid runtime issues.

## Troubleshooting

- If you see TypeScript / build errors, ensure `node -v` and `npm -v` match the recommended versions above and then run:

```bash
npm ci
npm run build
```

- If Prisma client complains about missing generated files run:

```bash
npx prisma generate
```

## Where to find things

- Prisma schema: `prisma/schema.prisma`
- Migrations: `prisma/migrations/`
- Seeders: `prisma/seeders`
- NestJS apps are under `src/apps/`

---

If you'd like, I can also:

- Add a `.env.example` file with common env names (no secrets),
- Add a short `CONTRIBUTING.md` with expected local dev workflow, or
- Create a Git pre-commit hook that runs lint/format.

Tell me which of those you'd like next.

