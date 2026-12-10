# AGENTS.md: autograder-front

Rules for anyone changing this repository, people and coding agents alike. They come from the
project plan; when the plan and the code disagree, stop and ask the maintainer instead of
improvising.

## What this is

The web application of the DIT-UPM autograder: login with GitHub, the organizations and
classrooms a teacher can manage, assignments (sync with Classroom 50, push watching, hidden tests,
grading requests), jobs, pending scores and service status.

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

| Folder (`src/`) | What goes there |
|---|---|
| `domain/` | Types and pure logic. No React, no HTTP. |
| `application/` | Use cases, depending on gateway interfaces (for example `AssignmentsGateway`). |
| `infrastructure/` | HTTP client, API adapters implementing the gateways, session handling, API types generated from the back end's OpenAPI. |
| `presentation/` | Pages, components, view models (hooks), routes. |
| `i18n/locales/` | `en.json` (source of truth), `es.json`. |
| `app/` | Composition root: providers, router, dependency wiring. |

- Components never call `fetch` directly; they go through view models, use cases and gateways.
- API types are generated from the back end's `/openapi.json` with `openapi-typescript`. When the
  back end's API changes, regenerate them in the same pull request. CI checks they are current.
- The session is a server-side session in an `HttpOnly` cookie. Never store tokens in
  `localStorage`, `sessionStorage` or anything else the page's scripts can read.

## Language and i18n

- English for code, identifiers, comments, docs and commit messages.
- No literal UI strings in components: every visible string goes through an i18n key, enforced
  with an ESLint rule. `en.json` is the reference; every other locale has the same keys (CI fails
  if a locale has keys `en.json` lacks, and reports the ones it misses).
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

(Available from Phase 5.)

```bash
npm ci
npm run dev           # development server
npm test              # unit tests
npm run lint          # ESLint, including the i18n and layer rules
npm run build
```
