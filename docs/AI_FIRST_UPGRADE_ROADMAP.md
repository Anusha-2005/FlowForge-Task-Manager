# FlowForge Upgrade Roadmap — AI-first

This roadmap is based on the current `main` branch structure. Work is being isolated on `feat/ai-workload-coach`; `main` is unchanged.

## Product direction

Evolve FlowForge into an AI-assisted team project management platform. Keep the existing React + Vite, Express, MySQL, Socket.IO and Docker architecture. Do not add a second database or replace the current stack.

The AI feature must be useful, explainable and safe: recommendations should cite the task facts that caused them, never invent task data, and clearly distinguish deterministic rules from model-generated suggestions.

## Repository baseline observed

- Frontend already contains `AiWorkloadCoach.jsx`, mounted in `DashboardPage.jsx`.
- The current coach computes priority scores and project-health messages in the browser. It is a deterministic heuristic, not an LLM/ML integration.
- Backend is CommonJS Express with MySQL models/services and Socket.IO.
- Existing issue records include priority, status, due date and estimated effort, which are enough for a useful first recommendation service.
- Existing backend tests use Node's built-in `node:test` runner.
- Existing CI includes backend/frontend checks and Docker validation.
- The socket server currently accepts project-room join events without authenticating the socket or checking project membership. Treat this as a security blocker before relying on collaboration features.
- The database module contains a sizeable in-memory fallback/demo store. Production must not silently fall back to this store.
- Docker Compose and README currently include development credentials/defaults that must be replaced or clearly fenced as local-only.

## Delivery plan

### Milestone 0 — Baseline and safety (first)
1. Preserve `main`; work only on this feature branch.
2. Add regression tests around current recommendation rules and edge cases (missing due dates, overdue tasks, completed tasks, invalid effort).
3. Make recommendation logic a pure, deterministic backend module with explicit reason codes and a versioned response contract.
4. Keep a rule-based fallback so the dashboard remains useful when no AI provider key is configured.
5. Add AI-provider configuration through environment variables only; never commit API keys or send passwords/tokens to the provider.

### Milestone 1 — AI Workload Coach (primary product upgrade)
1. Add an authenticated endpoint for a user's assigned unresolved tasks and project context.
2. Generate a compact, minimized task summary on the server; send only task fields needed for planning (title may be omitted or redacted, plus priority/status/due date/effort).
3. Introduce a provider adapter with strict timeout, response-size limit, schema validation and graceful fallback.
4. Ask the model for: recommended next task, workload risks, suggested sequence and short explanations grounded in supplied task IDs.
5. Validate every returned task ID against the input set. Reject unsupported claims and fall back to deterministic recommendations.
6. Display the recommendation, confidence/limitations, evidence and fallback state in the existing dashboard component.
7. Add unit tests for prompt construction, malformed model output, unknown task IDs, provider timeout and no-key fallback.

### Milestone 2 — Data and security reliability
1. Remove silent production in-memory database fallback; fail fast in production if MySQL is unavailable.
2. Remove personal/demo credentials from source and provide an explicit opt-in seed script with synthetic demo data.
3. Replace SQL string-splitting startup initialization with versioned migrations.
4. Authenticate Socket.IO handshakes and authorize project-room joins using the same project membership rules as REST APIs.
5. Restrict notification broadcasts to the intended user's authenticated socket room.

### Milestone 3 — Collaboration and auditability
1. Add append-only activity/audit events for issue creation, updates, assignment, status changes and deletion.
2. Add activity timeline API with pagination and project-level authorization.
3. Add real-time updates for activity events without exposing events across projects.
4. Add integration tests for cross-user and cross-project authorization boundaries.

### Milestone 4 — Production readiness
1. Replace development defaults in Compose with required environment variables and a non-root database user.
2. Add health/readiness checks and graceful shutdown for HTTP, Socket.IO and MySQL pool.
3. Add API integration tests against an isolated MySQL service in CI.
4. Make frontend lint actually run ESLint (the current frontend lint script only prints a success message).
5. Update README with correct repository URL, accurate setup instructions, environment reference, architecture diagram, screenshots and a short demo flow.

## First implementation slice

The first code slice should be the AI recommendation contract and pure recommendation engine, followed by tests. This is the safest foundation because it can be verified without requiring a paid AI API key. The LLM adapter should be layered on only after the deterministic baseline and authorization boundary are tested.

## Acceptance criteria

- Existing task management flows continue to work.
- AI is never represented as active when only heuristic fallback is running.
- Every recommendation includes evidence based on existing task fields.
- Model output cannot introduce task IDs or facts that were not supplied.
- Missing provider configuration, timeouts and invalid responses never break the dashboard.
- No secrets, user passwords, JWTs or unnecessary personal data are sent to an AI provider.
- All backend tests, frontend tests, lint and production builds pass before merging.
