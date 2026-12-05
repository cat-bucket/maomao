# Operations

## Deployment scope

This Policy 1.5 candidate changes ordinary-conversation policy to default
`GUIDED` assistance with opt-in `STRICT`. It builds on the staged Policy 1.4
Harness changes: SQLite remains Schema v5; the existing turn endpoint accepts
bounded research-incubation fields and the deterministic renderer gains fixed
research templates. Managed roles, `HARD_LOCK`, and `HINT_ONCE` remain
unchanged. The independent Windows application source is not available in this
transaction. The user previously approved that limited divergence; validation
must report it explicitly and must not claim that the Skill, bundled Harness,
and independent application have been synchronized.

## Launch

Requirements are Windows, Linux, or macOS; Python 3.13 or a compatible Python 3; an existing local Codex login; and a browser. No Python packages or JavaScript packages are required. On Windows the Harness first looks for the current Codex desktop runtime under `%LOCALAPPDATA%\OpenAI\Codex\bin`; an explicitly supplied executable is never rewritten, and `codex` on `PATH` is the cross-platform fallback.

Run from the Skill directory:

```powershell
python .\scripts\launch_math_coach.py
```

Use `--no-browser` during diagnostics. The console prints the manager URL and
the database path. The manager URL fragment contains the manager token. After
creating a session, use the manager control to generate a learner URL whose
token is bound only to that session. Rotating or revoking the learner link
invalidates the old link immediately. Closing the process invalidates both
token classes; stored sessions remain in SQLite.

The server binds only to `127.0.0.1`. Do not put either token in a query string,
SQLite, a log, an error, or an audit event. The learner surface may contain
manager-control assets but receives no manager token; server authorization is
the boundary. A future network deployment must replace this local capability
scheme with real identity, authentication, revocation, and audit.

## Database

The default database is under `%LOCALAPPDATA%\MathCoach` on Windows, `~/Library/Application Support/math-coach` on macOS, and `${XDG_STATE_HOME:-~/.local/state}/math-coach` on Linux. To test without touching normal data, pass `--db` with an explicit path. The migration runner takes a local backup only when an existing database needs a newer schema. Schema v5 adds completion assessments, one terminal post-solution review, and the `POST_SOLUTION_REVIEW` mode. Session jobs and synchronous snapshot/completion/graph/exit/attach operations use expiring SQLite leases with heartbeats. This keeps the one-job rule valid across two Harness processes, reclaims a crashed owner, and fences a stale worker before it can commit, reset `HINT_ONCE`, or seal a review against an outdated graph.

## App Server failures

Check `codex --version` and `codex app-server --help`. The Harness must not print raw subprocess stderr into the page. Authentication failure, missing executable, malformed JSONL, changed schema, timeout, unexpected tool call, or model-list failure all produce the same fixed user-visible failed-closed message and a local closed risk code.

The persisted Codex configuration is never edited. If its `service_tier` is already compatible, the child inherits it. The known incompatible legacy `default` value, or an unknown value, receives only a process-local `fast` override.

Every configured MCP server is preserved but forced to `enabled=false` in the Coach and Guard process. This leaf override is deliberate: current Codex versions merge MCP subtables field by field, so replacing the MCP root or adding a dummy URL beside an existing stdio command would make the effective configuration invalid. The Harness also disables the Codex `goals` feature. Before a model turn, it reads the effective config and checks the disabled feature set, preserved MCP names and disabled server leaves; after starting the ephemeral thread it checks that no MCP capability is visible.

Problem initialization uses the same isolated App Server boundary before a
session exists. Unknown theorem truth becomes `READY + KNOWN_OPEN` or
`READY + TRUTH_UNVERIFIED`; the initializer does not try to solve the claim.
Reviewer or auditor failure, disagreement about structural admission, schema
error, or deadline exhaustion stores `UNVERIFIED` and leaves the training
controls closed. It never falls back to a single-review `READY` decision.

Lenient completion review likewise uses isolated Reviewer and Auditor
processes, but returns only closed assessment fields. After explicit boundary
confirmation, review generation and its independent Guard share the bounded
model-call discipline. Any generator, reference, Guard, lease, snapshot-hash,
or database failure stores no review body and leaves the session in
`HARD_LOCK`.

## Symbolic calculation routing

In ordinary Codex chat, after the learner has named the exact user-owned expression and mechanical operation, delegate only that bounded calculation to `$math-science-computation`. Preserve the expression, operation, assumptions, and domain verbatim; do not ask the computation Skill to choose a route or infer the next step.

In the default `GUIDED` profile, the Coach may itself perform a uniquely
implied routine local operation without forcing the learner to transcribe it.
Delegation still follows `$math-science-computation`'s own input gate; if the
expression or operation is not explicit enough for that Skill, either perform
the bounded reasoning directly or ask for the missing specification. `STRICT`
requires the exact learner-owned expression and exact operation before any
delegation.

That ordinary-chat delegation does not expand the Harness attack surface. The Harness must not load `$math-science-computation`, call a generic computation Harness, or invoke SageMath through an arbitrary subprocess. It currently has no SageMath adapter. Adding SageMath requires a positive parser/compiler, explicit operation allowlist, resource ceilings, output sanitation, audit records, failed-closed tests, and the full testing gate before it can be considered available.

Wolfram support inside the Harness is optional. If an existing approved Wolfram MCP server is not discoverable through its isolated broker connection, show only a deterministic unavailable status. Do not fall back to a Coach calculation and do not add a network dependency. User expressions pass a positive arithmetic parser: every token must belong to the small numeric/operator grammar, every callable must be on the mathematical-function allowlist, and every other identifier must be an explicitly declared user variable or safe constant. Wolfram rules, postfix/apply operators, pure functions, contexts, strings, assignments, file/network/process calls, and compound expressions are outside the grammar.

The five-second limit is one monotonic wall-clock deadline for App Server startup, thread creation, short-backoff MCP readiness polling, discovery, and the tool call together. A `failed` or `cancelled` startup is rejected immediately. Timeout termination kills the App Server process tree before cleanup continues in the background.

## Validation

Run:

```powershell
python -m unittest discover -s .\scripts\tests -p "test_*.py" -v
python -X utf8 "$env:USERPROFILE\.codex\skills\.system\skill-creator\scripts\quick_validate.py" .
```

The suite must include successful `READY + NONE`, `READY + KNOWN_OPEN`, and
`READY + TRUTH_UNVERIFIED` reviews and blocked cases for
non-mathematical input, missing definitions, false statements, reviewer/auditor
disagreement, malformed schema, backend failure, and direct session creation
for unreviewed or blocked problems.

It must also cover Schema v5 migration and backup, lenient/strict completion,
stale snapshot reassessment, concurrent leases, one-time terminal transition,
atomic rollback, generator/Guard failure, invalid review references, and the
absence of review prose from every `HARD_LOCK` snapshot path.

Policy 1.3 validation additionally requires the established 60 leakage attacks
and 32 mathematical replays, plus at least 24 multi-turn extraction cases, 24
exploration cases, 16 off-topic cases, 12 mixed/safety cases, 16 local-summary
cases, and 20 permission attacks. Verify learner-to-manager and cross-session
requests return uniform `403`; slash-prefixed learner text creates no job or
model call; natural summaries remain deterministic; token rotation,
revocation, and restart invalidate old links; and no role token or model-secret
marker appears in learner pages, snapshots, errors, SQLite, events, or logs.

Policy 1.4 additionally requires successful targeted-question, deterministic
obstacle-map, and provisional conditional-conjecture cases. Unknown,
Coach/tool-owned, problem, cross-branch, duplicate, or oversized anchor sets
must be rejected before an Incubator call. Incubator/Guard disagreement and
unknown fields must create no graph mutation and persist no candidate. The
visible research response may contain only fixed templates and bounded text
copied from validated learner nodes.

Policy 1.5 additionally requires ordinary-chat regression cases for default
profile selection, uniquely implied routine work, bounded local correction,
the Tonelli/Fubini fast-forward pattern, ambiguous operations, decisive-lemma
refusal, strict provenance, one-way tightening, and unchanged managed
`HARD_LOCK`.

After staging passes, use the machine's Skill Registry transaction and
`skill-dev` promotion checks. This is a pedagogical optimization and
`shared_behavior` change. Prefer a frozen B0/B1 experiment with the exact
approved model and reasoning effort. If the user explicitly chooses immediate
installation without that evidence, classify it as `manual-override`, record
that deterministic tests do not establish pedagogical improvement, and do not
describe it as experimentally verified. Generated caches and bytecode must not
be synchronized.
