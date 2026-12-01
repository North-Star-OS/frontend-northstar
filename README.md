# Northstar frontend

React, TypeScript, Vite, and Tailwind frontend for the Northstar school and college ERP. The UI follows the supplied Northstar School OS reference and uses the backend API for authentication, institutions, roles, and users.

## Requirements

- Node.js 22.22 or newer
- npm
- The backend running at `http://localhost:5000` (or a configured proxy target)

## Run locally

```sh
cp .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api` to `http://localhost:5000`. Set `VITE_API_PROXY_TARGET` in `.env` to use a different backend host; `VITE_API_BASE_URL` defaults to `/api/v1`.

The backend must be configured and seeded with a super-admin account before signing in. See the backend README for MongoDB, Redis, seed credentials, and invitation email setup. The app uses the backend's console email provider for password reset and invitation links when configured that way.

## Checks

```sh
npm run typecheck
npm run lint
npm test
npm run build
npm run e2e
```

The Playwright browser checks exercise unauthenticated routing, login validation, recovery navigation, and narrow/desktop layout. The final cross-role scenario requires seeded super-admin credentials, an operational backend, and access to the backend's development email output.

## Add a feature

Create `src/features/<feature>` with feature-owned API functions, query keys and hooks, types, schemas, components, and pages. Export the public surface from `index.ts`, add routes in `src/app/router/router.tsx`, and add navigation only when that role should see it. Keep shared components and session/API primitives under `src/shared`; shared code must not import a feature. Read API response contracts from the backend and keep list filters and pagination in search parameters so links remain shareable.
