# autograder-front

The web application of the DIT-UPM autograder, used by teachers to manage assignments, hidden
tests, grading and scores. Each teacher runs their own deployment, serving several GitHub
organizations, one per subject, each with its own Classroom 50.

It talks only to [`autograder-back`](https://github.com/DIT-UPM/autograder-back), through its
HTTP API. The deployment stack and the docs are in
[`Autograder`](https://github.com/DIT-UPM/Autograder).

In English and Spanish; the language follows the browser and can be changed in the page.

## What it does

- Log in with the deployment's administrator secret, exchanged for an `HttpOnly` session cookie:
  the secret is never kept in the browser.
- Organizations, the state of their tokens, and their classrooms.
- Assignments: sync with Classroom 50 (the changes are shown before they are applied), add one by
  hand, change its settings, push watching, hidden tests editor with validation, grading requests
  (every student or some, up to a moment, forced), stop grading.
- Grading jobs, with filters, and the result of each test.
- Pending scores, and writing them to Classroom 50 now.
- The audit log and the service status.

## The image

`ghcr.io/dit-upm/autograder-front`: nginx (unprivileged, port 8080) serving the build and proxying
`/api` to the back end, with the prefix stripped, so the browser sees one origin.

| Variable      | Default                       |                                   |
| ------------- | ----------------------------- | --------------------------------- |
| `BACKEND_URL` | `http://autograder-back:8000` | Where nginx reaches the back end. |

nginx sends the client's address in `X-Forwarded-For`; the back end has to trust it (uvicorn's
`FORWARDED_ALLOW_IPS`) for the failed-login limit to count each client separately.

## Development

See [AGENTS.md](AGENTS.md) for the architecture, the rules and every command.

```bash
npm ci
BACKEND_URL=http://localhost:8000 npm run dev
```

## License

[GNU AGPL-3.0-or-later](LICENSE).
