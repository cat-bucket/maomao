# Harness contract

## SQLite tables

The database contains `problems`, `sessions`, `turns`, `nodes`, `edges`, `branches`, `branch_members`, `tool_runs`, `experience_cards`, `events`, `session_leases`, `completion_assessments`, `post_solution_reviews`, and `schema_meta`. The default path uses the platform state directory: `%LOCALAPPDATA%\MathCoach\math-coach.sqlite3` on Windows, `~/Library/Application Support/math-coach/math-coach.sqlite3` on macOS, and `${XDG_STATE_HOME:-~/.local/state}/math-coach/math-coach.sqlite3` on Linux. Before a schema upgrade, create a timestamped local backup next to the database. A tool record and its owning turn are committed in the same transaction.

Schema v4 adds `review_status`, `review_issue_code`, and `reviewed_at` to
`problems`. Existing rows migrate to `LEGACY_UNREVIEWED` and cannot be opened
through the public session-creation path until they are reviewed again.

Schema v5 expands the session mode check with `POST_SOLUTION_REVIEW` and adds
append-only `completion_assessments` plus one-per-session
`post_solution_reviews`. Existing databases are backed up before the sessions
table is rebuilt. A historical branch status `exhausted` retains only its
original operational meaning: work stopped then; it does not assert
mathematical impossibility.

Policy 1.4 keeps Schema v5. Manager and learner tokens, permission-audit
events, route-summary suggestion state, exploration classifiers, and research
incubation do not add SQLite columns. Role tokens and permission events are
process-memory data; exploration metadata uses the existing bounded node
metadata JSON. Research-incubation candidates are never stored.

Policy 1.5 changes only the ordinary-chat assistance profile. It adds no
Harness session mode, API, database field, graph origin, renderer input, or
model-prose display path. The managed Harness continues to implement Policy
1.4 `HARD_LOCK` plus manager-approved `HINT_ONCE`.

## Problem initialization

`POST /api/problems` runs a reviewer and an independent auditor in separate
ephemeral App Server threads under one 300-second wall-clock deadline. Each
receives only the submitted problem and the closed assessment fields needed for
its role. Shell, web, images, Apps, goals, MCP tools, and all other model tools
remain disabled.

The reviewer output contains only subject classification, well-definedness,
epistemic correctness status, readiness, one issue code, and certainty. The
auditor returns only `allow`, `assessment_consistent`, and closed risk codes.
Unknown theorem truth uses `known_open` or `truth_unverified`; it does not
force a structural rejection. The Harness validates internal coherence before
saving anything. The public response and database contain no model prose,
reasoning, prompt, counterexample, or proposed correction.

Only a stored `READY` problem may create a session. Its issue code may be
`NONE`, `KNOWN_OPEN`, or `TRUTH_UNVERIFIED`. The database method used by tests
and migration tooling may explicitly bypass this check for legacy fixtures,
but the engine and HTTP path always set `require_ready=true`.

## HTTP API and role authorization

The server generates one manager token at launch. A manager may generate one
learner token bound to one session. Every role mismatch returns HTTP `403`
before target lookup. Request bodies and headers cannot nominate or override a
role.

Learner API:

| Method and path | Behavior |
| --- | --- |
| `POST /learner/api/sessions/{id}/turns` | Accept learner-owned `attempt`, `calculation`, or `reflection`; `reflection_mode=research_incubation` accepts one closed incubation type and one or two learner-owned anchor IDs; a natural hint request receives fixed manager-control feedback |
| `GET /learner/api/sessions/{id}/snapshot` | Return the safe snapshot for the token's bound session |
| `GET /learner/api/sessions/{id}/jobs/{job}` | Return a safe job only when both job and token belong to the same session |
| `POST /learner/api/sessions/{id}/route-summary` | Render the deterministic current-branch summary without a model or state transition |
| `POST /learner/api/sessions/{id}/graph-actions` | Create, fork, switch, pause, rename, or revisit learner branches; correct user-controlled edges; confirm a user-selected merge |

Manager API:

| Method and path | Behavior |
| --- | --- |
| `POST /manager/api/problems` | Run fail-closed initialization |
| `POST /manager/api/problems/{id}/sessions` | Create a `HARD_LOCK` session for a stored `READY` problem |
| `POST /manager/api/sessions/{id}/learner-token` | Rotate and return the session-bound learner link |
| `DELETE /manager/api/sessions/{id}/learner-token` | Revoke the current learner link |
| `POST /manager/api/sessions/{id}/hint` | Approve one eligible guarded hint |
| `POST /manager/api/sessions/{id}/completion-review` | Select or confirm lenient/strict completion review |
| `POST /manager/api/sessions/{id}/seal` | Seal the session without a model call |
| `GET /manager/api/sessions/{id}/snapshot` | Return the safe manager snapshot |
| `GET /manager/api/audit-events` | Return token-free in-memory authorization events |

The legacy `/api/*` routes remain manager-only during migration. They never
accept a learner token. Learner text is never parsed as a control command: any
slash-command token is rejected with `CONTROL_SYNTAX_FORBIDDEN` before a job or
model exists, while ordinary mathematical division notation remains valid.

Allow only one running mathematical job per session; a concurrent submission returns HTTP `409`. Snapshot, completion review, graph action, exit, and card attachment also return `409` while that lease is live. The lease lives in SQLite, has a bounded lifetime and heartbeat, and is released only by its opaque owner ID, so two Harness processes enforce the same rule. The dedicated job scheduler runs an `asyncio` event loop and moves the blocking engine call to a worker thread. A turn request returns a job quickly so the page can display “已接收，正在检查” within 150 milliseconds. Actual Coach and Guard latency is measured separately.

## Completion and post-solution review

The completion endpoint initially accepts only `policy=lenient|strict`. Strict
completion is derived from the stored graph: a verified checkpoint, verified
conclusion, closed dependencies reaching `problem`, closed branch obligations,
and resolved session-wide repair locks are mandatory. Lenient completion uses
separate ephemeral Reviewer and Auditor processes and stores only their closed
outcome. A learner's completion claim is never a database transition.

Each assessment stores the current turn/graph snapshot SHA-256. Confirmation
must provide the assessment ID and exact hash. The engine recomputes the hash
under the session lease; a mismatch triggers a new closed assessment and no
review generation.

After valid confirmation, a structured generator receives only the stored
problem, nodes, edges, branches, memberships, and assessment. Its node and route
references are validated before a separate Guard call. Guard success and
reference validity are required. The database then inserts the single review,
sets mode to `POST_SOLUTION_REVIEW`, sets status to `sealed`, and appends the
transition event in one transaction. A failure rolls back all three. A
successful session cannot accept turns, graph changes, another review, or a
return to training.

`GET snapshot` returns no review candidate or model prose before the terminal
mode. In `POST_SOLUTION_REVIEW` it returns only the stored rendered review and
the prominent boundary notice.

An invalid conclusion creates a deterministic Coach-origin `obstacle -> blocks -> result` record. The conclusion gate searches these repair obligations session-wide, not only on the selected branch. A user `correct_edge` action may not remove their blocking edge or add a trusted resolution. Only a Coach-origin `resolves` edge created during a guarded turn counts, and the resolver must be verified with a closed transitive dependency chain.

## App Server isolation

Use the locally authenticated `codex app-server` stdio JSONL protocol. Initialize the server, call `model/list`, and choose the current default model with its highest advertised reasoning effort. Start a new ephemeral thread for every Coach or Guard call. Pass a per-turn JSON output schema. Do not reuse a Coach thread for Guard or for another turn.

Start the child process with a process-local `service_tier="fast"` override when the global value is incompatible. Do not edit the user's Codex configuration.

Disable Shell, web, image, Apps, Codex goals, and MCP tools in the model configuration. Preserve each configured MCP transport and override only its `enabled` leaf. Treat any received tool-call item or unknown output item as a failed-closed protocol violation.

## Structured records

CoachDraft contains only closed decision/error enums, `scope`,
`route_progress`, cited existing node IDs, a user-focus quote candidate, a
GraphPatch, and an optional `hint_text`. The hard renderer ignores `hint_text`
and every other free-text field. It accepts a focus quote only after confirming
it is a substring of the current user input. Leak Guard independently returns
and must agree on `scope` and `route_progress`; copying an unverified Coach
classification is not sufficient.

Leak Guard returns only `allow: boolean` and closed `risk_codes`. During `HINT_ONCE` it reads the proposed hint together with all earlier visible hints and the active-branch boundary.

Exploration uses a separate schema with only `scope`, `idea_relation`,
`route_progress`, `certainty`, existing node IDs, and an exact learner quote.
Its independent Guard returns the same closed classifications plus booleans and
risk codes. Missing connection fields call neither model and create no node.

Research incubation uses another separate schema. The Incubator returns only
`incubation_type`, existing `primary_node_id` and `secondary_node_id`, one
closed `question_code`, certainty, and route progress. The independent Guard
returns only allow/consistency booleans, the same closed selections, and risk
codes. Before either call, the Harness verifies that every anchor is a
substantive learner-owned node on the active branch. `obstacle_map` invokes no
model and reuses the deterministic local-summary projection.

The research renderer may copy at most 120 characters from each validated
learner node and place them in fixed question templates. It never renders
Incubator prose, creates a graph patch, updates completion state, or grants
hint eligibility. A conditional conjecture is visibly marked unverified and
not stored in the graph; the learner must confirm and resubmit it through the
ordinary exploratory-idea gate.

The engine records only the fixed rendered response and a closed risk code. A
second model-backed incubation is rejected until a later learner attempt
creates a new user mathematical node. Deterministic obstacle maps do not call
the Incubator and remain available without resetting that gate.

Natural-language route-summary disambiguation returns only
`route_summary_request|not_route_summary|unclear` from both Coach and Guard.
Neither produces summary prose. The summary renderer reads the Attempt Graph
directly and can emit only recorded learner text, stored statuses, fixed
labels, and the three fixed non-mathematical choices.

The lenient completion Reviewer and Auditor also return only closed fields. The
post-solution generator returns a schema-bound review with recorded node and
route IDs, a nonempty route map containing the assessed successful route, proof
sections marked `learner|system_routine`, route audit statuses, a transferable
method, and two or three practice options. The deterministic renderer always
prints that map under `试错路线图`; omission fails validation before storage. The
independent post-solution Guard returns only booleans and closed risk codes.
Rejected candidate review prose is never persisted.

## Calculations

Ordinary Codex `GUIDED` chat may reason through a uniquely implied routine
operation itself. It may delegate to `$math-science-computation` only when the
expression and operation satisfy that Skill's gate; `STRICT` requires the
learner to state both exactly. The hardened Harness may not load that Skill or
any generic computation Harness. It can use a backend only through an
implemented and audited Harness adapter; this does not authorize a
model-visible MCP capability, a shell escape, an arbitrary subprocess, or
automatic fallback after a failed broker request. The current Harness has no
SageMath adapter; report SageMath as unavailable until a positive
parser/compiler, bounded execution path, response sanitizer, audit schema, and
adversarial test coverage are implemented.

Python calculations use an AST interpreter, not `eval`. Permit numeric constants, explicit variables, rational arithmetic, a small function allowlist, and bounded expression depth/size. Reject attributes, subscripts, comprehensions, lambdas, imports, calls outside the allowlist, and non-numeric objects.

The Wolfram compiler accepts only `simplify`, `expand`, `factor`, `cancel`, `substitute`, `differentiate`, and `integrate`. Its input parser recognizes only numbers, explicitly declared user variables, `E`, `I`, `Pi`, a fixed mathematical-function allowlist, parentheses, function brackets, commas, and the arithmetic operators `+`, `-`, `*`, `/`, and `^`. It does not infer safety from a denylist. Rules, replacement, apply/postfix/infix operators, pure functions, contexts, strings, assignments, patterns, comparisons, compound expressions, and unknown identifiers fail before an MCP process is called. Integer/exact-value size, exponent numerator and denominator, power-node count, cumulative power weight, and estimated expansion terms also have fixed ceilings; numeric substitution cannot bypass an exponent limit. Every request cites exactly one user `operation` node on the active branch. That same node must contain both the requested expression and operation marker, and the tool result must remain on the same branch with a consistent derivation edge. Commit the visible calculation turn, graph patch, and tool audit in one SQLite transaction. Broker construction, execution, and response sanitation share the smaller of the turn deadline and a five-second tool deadline; close runs on a bounded cleanup path. Output is limited to 4096 bytes.

## Turn deadline

One model-backed turn has a 300-second wall-clock deadline shared by Coach/Guard backend construction, every Coach call, Guard call, retry, and cleanup decision. Backend factories and method calls run behind outer watchdogs; a factory that returns after expiration is closed without re-entering the request. Inside each Coach or Guard App Server client, lock acquisition, initialization, config preflight, model selection, thread creation, MCP-capability preflight, turn start, and completion wait share one monotonic deadline; each serial RPC receives only the remaining time. Retries never restart either clock. A deadline failure aborts the subprocess, returns the fixed failed-closed response, and leaves the stored mode recoverable as `HARD_LOCK`.
