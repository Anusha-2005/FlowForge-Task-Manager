# AI Workload Coach

The coach helps a team member decide what to work on next. It highlights one assigned task, explains the choice, and lists alternatives. Selecting a task opens its project board. The coach does not reassign tasks or change their priority, status, or deadline.

**Current behavior at `2192954`** — The authenticated controller calls `getWorkloadRecommendations(req.user.id)` without provider configuration. The normal API flow returns deterministic, rule-based recommendations. The optional AI adapter, response validation, and fallback paths have been tested with mocks. No live AI provider is connected.

## Architecture and request flow

The React dashboard runs on Vite. Its workload service calls a Node.js and Express endpoint. The backend coach service coordinates the MySQL-backed issue model, the rule-based recommendation engine, and the optional AI adapter. The dashboard receives the result over HTTP.

```mermaid
flowchart TD
    A["Authenticated dashboard"] --> B["GET /api/workload/recommendations"]
    B --> C["Retrieve unresolved tasks assigned to this user"]
    C --> D["Rule-based engine builds the baseline"]
    D -->|No pending tasks| E["Empty result"]
    D -->|Current API flow| R["Rule-based result"]
    D -->|Provider configured and tasks available| P["Optional AI adapter"]
    P -->|Response| V["Parse and validate candidate IDs"]
    P -->|Timeout or provider error| F["Deterministic fallback"]
    V -->|Invalid| F
    V -->|Valid| I["AI-assisted result"]
    E --> U["Dashboard"]
    R --> U
    F --> U
    I --> U
```

1. The dashboard requests recommendations for the signed-in user. The controller takes the user ID from the authenticated request.
2. `workloadCoachService` calls `issueModel.findAssignedUnresolved(userId)`. The client cannot select a different assignee for this request.
3. `workloadRecommendationService` ranks the retrieved tasks and builds the baseline. With no pending tasks, the service returns immediately.
4. Without provider configuration, the baseline stands. When configured in tests, the adapter sends selected task metadata from the baseline to a mock provider.
5. The adapter parses the response and checks the selected IDs. It builds the result from the original candidate objects. If the adapter throws, the service returns the baseline with a fallback explanation.
6. `AiWorkloadCoach` shows the primary recommendation, the reason, and ranked alternatives. Project health uses dashboard project metrics independently of the recommendation request.

## How the baseline ranks work

| Factor | What it contributes |
| --- | --- |
| Deadline | Overdue work and approaching deadlines signal time pressure. |
| Priority | The assigned priority distinguishes urgent work from lower-priority tasks. |
| Workflow status | The engine considers the task's current stage, including work already in progress. |
| Estimated effort | Available estimates help the engine account for task size. The dashboard shows effort points when supplied. |

These signals contribute to a combined ranking. A deadline label alone does not determine the order. The dashboard formats dates for the viewer and distinguishes overdue, due today, due tomorrow, and due soon.

## API

`GET /api/workload/recommendations` requires an authenticated user. No request body or assignee ID is needed.

The following illustrative response shows selected fields using entirely synthetic data. At the example generation time, the first task is overdue.

```json
{
  "engine": "rules",
  "generatedAt": "2026-12-22T09:00:00.000Z",
  "pendingCount": 2,
  "recommendedTask": {
    "taskId": "demo-101",
    "projectId": "demo-project",
    "projectKey": "DEMO",
    "title": "Review the sample release checklist",
    "priority": "URGENT",
    "status": "IN_PROGRESS",
    "dueDate": "2026-12-21",
    "estimatedEffort": 3
  },
  "nextTasks": [
    {
      "taskId": "demo-102",
      "projectId": "demo-project",
      "projectKey": "DEMO",
      "title": "Prepare the demo agenda",
      "priority": "HIGH",
      "status": "TODO",
      "dueDate": "2026-12-24",
      "estimatedEffort": 1
    }
  ],
  "explanation": "The checklist is overdue, marked urgent, and already in progress."
}
```

## Reading the dashboard

| Display | Response signal | Meaning |
| --- | --- | --- |
| Rule-based | `engine: "rules"` without a fallback reason | The baseline was returned normally. This is the current default. |
| AI-assisted | `engine: "ai-assisted"` without a fallback reason | The adapter accepted a validated selection from the baseline candidates. |
| Rule-based fallback | A nonempty `fallbackReason` | A provider or validation failure occurred. The original ranking remains available. This label takes precedence over the engine label. |

The dashboard omits the source label for an unknown engine without a fallback reason. It shows a loading message while the request runs and a caught-up message when the pending count is zero and no recommendations remain. An incomplete response does not establish that the user has finished all work.

## Error handling and security boundaries

- **Access scope.** The server derives the assignee from the authenticated request. AI selection is narrower still. Only IDs from the baseline's `recommendedTask` and `nextTasks` are eligible, even if the user has other assigned tasks.
- **Provider output.** The adapter requires `recommendedTaskId` to be a string or explicit `null`, and `nextTaskIds` to be an array of strings. It rejects malformed JSON, unknown IDs, repeated alternatives, and a primary ID repeated among the alternatives. It retains at most three alternatives and limits the explanation to 500 characters.
- **Provider failure.** A timeout, provider exception, or failed validation preserves the deterministic result and adds `fallbackReason`. An unconfigured provider does not trigger a failure warning.
- **Request failure.** If the dashboard cannot obtain recommendations, it offers **Try again**. This retries the coach request independently. A failed request cannot supply a baseline for the dashboard to display.
- **Data handling.** Candidate metadata can include task titles, priority, status, due dates, estimates, and reason codes. Titles can contain sensitive project information. Review disclosure and retention requirements before enabling an external provider.

## Test coverage and verification history

| Area | Evidence |
| --- | --- |
| Backend rules and access scope | Node.js tests cover recommendation edge cases, user-scoped retrieval, missing user context, and route integration. |
| Provider adapter | Six targeted tests passed after validation changes in `1a05e2d`. Coverage includes malformed selections, candidate restrictions, mock request data, and provider failure. |
| Coach service | Four permanent tests in `backend/test/workloadCoachFallback.test.js` passed at `1252057`. A valid mock response changed the selection. Invalid output, a stalled request, and an unavailable provider each preserved the full baseline apart from the fallback message. |
| Dashboard | The UI review for `2192954` recorded 32 mock browser assertions across both themes, including 375 px and 1080 px layouts, missing fields, labels, retry, and project callbacks. Targeted ESLint, four progress and deadline utility tests, and an isolated Vite build passed. |

The browser checks used temporary mock fixtures. The isolated build excluded project-specific Vite configuration and environment-file loading. These checks do not establish a complete project build, a live provider integration, or an authenticated end-to-end test.

## Limitations and future improvements

1. Add server-side runtime provider configuration and wire it into the authenticated flow after reviewing data handling. Retain the deterministic default and test both enabled and disabled paths.
2. The adapter can reorder only the baseline shortlist. Evaluate shortlist quality before considering a wider candidate set.
3. Add permanent browser regression tests for retry, null fields, source labels, responsive layouts, and navigation through an authenticated test session with synthetic tasks.

## Screenshots to capture

Capture the running application with synthetic project data. The paths below are suggestions for future captures. No screenshots are included here.

| Suggested path | Capture |
| --- | --- |
| `docs/images/coach-primary.png` | Desktop dashboard showing **Start here**, the reason, priority, deadline, and effort. |
| `docs/images/coach-alternatives.png` | **Up next** and project health with several assigned tasks. |
| `docs/images/coach-rules.png` | The current **Rule-based** label and recommendation. |
| `docs/images/coach-fallback.png` | A genuine fallback warning and preserved ranking once a configured test deployment can exercise this path. |
| `docs/images/coach-mobile.png` | Narrow dashboard with wrapping task details and stacked project health. |

Keep personal details out of the frame. Do not present a mock render as a live provider result.

## Two-minute demonstration

1. Open a signed-in demo dashboard with an overdue urgent task and a later, lower-priority task. Point out the **Rule-based** label.
2. Walk through **Start here** and explain how the deadline, priority, workflow stage, and effort inform the recommendation.
3. Compare **Up next** with the primary task. Open its project board, return to the dashboard, and show project health at mobile width.
4. Explain the optional AI path using the diagram. From `backend/`, run `node --test test/workloadCoachFallback.test.js` to demonstrate the four mock scenarios. Point out that the normal API currently runs without a live provider.
