# AGENTS.md: autograder-front

Rules for anyone changing this repository, people and coding agents alike. They come from the
project plan; when the plan and the code disagree, stop and ask the maintainer instead of
improvising.

## What this is

The web application of the DIT-UPM autograder. Each teacher runs their own deployment, serving
several GitHub organizations (one per subject, each with its own Classroom 50). The application
logs in with the deployment's administrator secret, exchanged for a session cookie, and covers:
the organizations and the state of their tokens, their classrooms, assignments (sync with
Classroom 50, adding one by hand, push watching, hidden tests, grading requests), jobs, pending
scores, the audit log and service status.

Related repositories (all public, in the `DIT-UPM` organization):

- `autograder-back`: the FastAPI service. This application talks to it only through its HTTP API.
- `Autograder`: the deployment stack and the docs.
- `autograder-template-graded-exercise-python`: the example assignment and template.

## Stack

React with TypeScript, built with Vite. React Router, TanStack Query (server state),
react-i18next, Vitest, Testing Library, Playwright, ESLint, Prettier. The image is a multi-stage
build: nginx serves the static build and proxies `/api` to the back end, so no CORS is needed.

## Architecture

Clean architecture, with VIPER as the style reference for separating responsibilities. Layers,
enforced with `eslint-plugin-boundaries` (or an equivalent):

```
domain  <-  application  <-  infrastructure, presentation  <-  app
```

| Folder (`src/`)   | What goes there                                                                                                                                                                                     |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `domain/`         | Types and pure logic. No React, no HTTP.                                                                                                                                                            |
| `application/`    | Use cases, depending on gateway interfaces (for example `AssignmentsGateway`).                                                                                                                      |
| `infrastructure/` | HTTP client (the only code that calls `fetch`), API adapters implementing the gateways and mapping API shapes to domain types, API types generated from the back end's OpenAPI (`api/schema.d.ts`). |
| `presentation/`   | Pages, components, view models (hooks), routes.                                                                                                                                                     |
| `i18n/locales/`   | `en.json` (source of truth), `es.json`.                                                                                                                                                             |
| `app/`            | Composition root: providers, router, dependency wiring.                                                                                                                                             |

- Components never call `fetch` directly; they go through view models, use cases and gateways.
- API types are generated with `openapi-typescript` from `api/openapi.json`, a snapshot of the
  back end at the version in `api/BACKEND_VERSION`. To follow a new back-end version, change
  `api/BACKEND_VERSION` and run `npm run api:update` in the same pull request. CI checks that the
  snapshot matches that version and that the types match the snapshot.
- The back end serves its routes at the root; the browser calls them under `/api`, and nginx (or
  Vite in development) strips the prefix. Requests that change something send
  `X-Requested-With: autograder`, which the back end requires with the session cookie.
- The session is a server-side session in an `HttpOnly` cookie. Never store tokens in
  `localStorage`, `sessionStorage` or anything else the page's scripts can read.

## Language and i18n

- English for code, identifiers, comments, docs and commit messages.
- No literal UI strings in components: every visible string goes through an i18n key, enforced
  with an ESLint rule (`i18next/no-literal-string` on `src/presentation` and `src/app`). Route
  paths live in `src/presentation/urls.ts`. `en.json` is the reference; every other locale has
  the same keys, plural forms aside (`npm run check:locales`, run by CI).
- Text the service writes in English (warnings, failure reasons, token errors) is shown as it is,
  marked `lang="en"`.
- The language selector remembers the choice in the browser; the browser language is the default.
- Back-end errors arrive as `{"code", "message", "params"}`: translate by `code`, with the back
  end's English `message` as the fallback.

## Security invariants

The grade must stay trustworthy with public source code. The back end enforces the invariants
(see `docs/security.md` in `Autograder`); this application must never weaken them. In particular,
never display hidden tests' inputs, expected outputs or student outputs anywhere a student could
see them, and never put secrets in the repository or in the built bundle.

## Material

No secrets and no real course material, ever. Examples and test data come only from the example
assignment or are synthetic.

## Tests

- Tests, linters, type checking and the locale check pass before every commit.
- Unit tests (Vitest + Testing Library) use no network: fake the gateways.
- Playwright runs the end-to-end smoke test.

## Git

- One branch and one pull request per task. Never push to `main` directly.
- Conventional commit messages (`feat: ...`, `fix: ...`, `test: ...`, `docs: ...`, `chore: ...`).
- Never force-push, rewrite history, delete branches or change repository settings without the
  maintainer's explicit approval.

## Licensing

GNU AGPL-3.0-or-later. Source files carry `// SPDX-License-Identifier: AGPL-3.0-or-later` as their
first line.

## Running

Node 24 (`.nvmrc`) and npm. In development Vite proxies `/api` to the back end at `BACKEND_URL`
(default `http://localhost:8000`), which must run with `SESSION_COOKIE_SECURE=false` to log in
over plain HTTP.

```bash
npm ci
npm run dev             # development server
npm test                # unit tests (Vitest)
npm run test:e2e        # Playwright smoke test of the production build (no back end needed)
npm run lint            # ESLint, including the i18n and layer rules
npm run typecheck
npm run check:locales
npm run format:check
npm run build
npm run api:update      # regenerate api/openapi.json and the types (needs Docker or $PYTHON)
docker build -t autograder-front .
```

All of these must pass before every commit. CI (`.github/workflows/ci.yml`) runs them on every
pull request; `publish.yml` publishes `ghcr.io/dit-upm/autograder-front` on every push to `main`
(`latest`, `sha-<commit>`) and on tags `v<version>` matching `package.json`: tag only with the
maintainer's approval. In workflows, pin actions by commit SHA, start from `permissions: {}`, and
never interpolate `${{ }}` expressions straight into `run:` scripts (pass them through `env:`).
