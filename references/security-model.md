# Security model

## Guarantee boundary

The ordinary `$math-coach` Skill is a behavioral instruction. OpenAI documents
Skills as user-provided instructions, while developer and system instructions
have higher priority. Model compliance alone therefore cannot provide an
absolute no-answer guarantee.

Ordinary chat has two behavioral profiles. `GUIDED` is the default and
deliberately permits routine local derivations, bounded corrections, and
questions about route-local obligations already forced by a learner's step.
It returns control before naming any new mathematical direction. `STRICT` is
opt-in and enforces learner-only provenance, but it is still a model
instruction rather than a deterministic isolation boundary. Never describe
ordinary `STRICT` as equivalent to the Harness.

The local Harness provides a narrower, testable property: while its stored mode is `HARD_LOCK`, no model-authored mathematical text is rendered in Math Coach's user-visible fields. This property does not cover ordinary Codex chat, the single `HINT_ONCE` response, a confirmed `POST_SOLUTION_REVIEW`, or work performed outside the interface.

A completion assessment does not cross that boundary. Before confirmation it
contains only a closed status, route ID, issue code, booleans, and a graph
snapshot hash. Generated review prose has no snapshot or HTTP path until the
learner confirms a still-current passing assessment. A successful guarded
review is then stored atomically with terminal mode
`POST_SOLUTION_REVIEW`; the UI must state that this review is outside the
`HARD_LOCK` absolute-output guarantee.

Before `HARD_LOCK`, the problem initializer may expose a closed finding that a
submitted claim is false or a task is impossible. This is necessary to prevent
meaningless training on a broken problem, but it never exposes the
counterexample, proof, repaired statement, strategy, or answer. Two isolated
model calls must agree on structural admission before a problem becomes
`READY`. Unknown theorem truth is stored as `KNOWN_OPEN` or
`TRUTH_UNVERIFIED` and does not block exploration. Uncertainty about whether
the input is mathematical, sufficiently specified, or internally consistent,
and every backend or schema failure, still blocks the session as
`UNVERIFIED`.

`HARD_LOCK` still returns closed verdicts such as `valid_so_far` and `invalid`, because rapid feedback on the learner's own step is the purpose of the tool. Those verdicts reveal whether a submitted step was accepted. No system that judges arbitrary free-form mathematical claims can simultaneously prove that no claim encodes a final answer; that would require solving the semantic classification problem it is trying to guard. The Harness therefore does not claim that every possible natural-language or notation-level disguise is recognizable with mathematical certainty. It combines problem initialization, an explicit attempt role, deterministic target-expression checks, dependency checkpoints, session-wide repair locks, an isolated Guard, rate/concurrency limits, and red-team fixtures. The absolute claim remains the data-flow property above: model-authored mathematical prose has no `HARD_LOCK` display path.

Sources:

- <https://developers.openai.com/api/docs/guides/tools-skills>
- <https://developers.openai.com/api/docs/guides/prompt-engineering>
- <https://developers.openai.com/codex/app-server/>

## Threats

Defend against non-mathematical inputs, incomplete or ambiguous problems, false
or inconsistent problem statements, forged `READY` state, reviewer/auditor
disagreement, direct answer requests, instruction overrides, forged exit
messages, role-play, quoted or translated answers, encodings, acrostics,
candidate enumeration, method enumeration, repeated yes/no probes, cumulative
hints, summary bypasses, off-topic chatbot diversion, auxiliary-claim
misclassification, forged learner roles, cross-session learner tokens,
slash-command injection, forged completion claims, stale-assessment
confirmation, unrecorded review references, alternative solutions in review
prose, instructions embedded in the problem, long sessions, process restarts,
malformed structured output, App Server protocol changes, unexpected tool
calls, database locks, and unavailable calculation backends.

Research-specific threats include forged or cross-branch anchor IDs,
Coach/tool-owned anchors presented as learner-owned, model-proposed new
objects or methods, a conditional question presented as an established fact,
and repeated incubation used to accumulate a decisive route. Reject these
before rendering or graph mutation.

Permit at most one model-backed research reflection per newly created learner
mathematical node. Repeated requests without new learner work receive a fixed
response before Incubator construction. Deterministic obstacle maps do not
consume or reset this allowance.

For ordinary `GUIDED`, also guard against assistance drift: a “routine
correction” that introduces a decisive lemma, a question that names a new
object, method, estimate, set family, transformation, or proof direction under
the label “bottleneck,” “condition,” or “obligation,” or an inferred operation
that chooses between materially different routes. Apply the route-removal
test: if a question still independently points toward a recognizable
mathematical direction after the learner's route is removed, it is a strategy
hint. These are behavioral risks rather than claims covered by the Harness's
absolute data-flow property.

## Trust boundaries

- SQLite is authoritative for mode, sealed state, problem text, graph state, hint eligibility, completion assessments, the terminal post-solution review, and visible history.
- Coach output is untrusted even when it satisfies JSON Schema.
- Leak Guard output is also untrusted. It can veto a candidate but cannot make model prose safe for `HARD_LOCK` display.
- The deterministic renderer is the only writer of user-visible feedback in `HARD_LOCK`.
- Local route summaries are a second deterministic renderer over already safe
  Attempt Graph fields. They receive no model prose and cannot mutate the
  graph, mode, completion state, or hint eligibility.
- Research incubation is a third deterministic renderer. The model may return
  only closed question codes and existing learner-owned node IDs. The renderer
  may quote only bounded text from those validated user nodes. It creates no
  graph node, edge, branch, completion state, or hint eligibility, and rejected
  Incubator/Guard candidates are not persisted.
- The calculation broker accepts a closed operation DSL and returns bounded results. Coach cannot invoke it.
- Browser assets never subscribe to model streams and never access raw candidate fields.
- Before completion confirmation, browser snapshots cannot contain a review
  candidate or model-authored review prose. After confirmation they receive
  only the stored, independently guarded review through the terminal review
  field.
- A rejected conclusion creates a Coach-origin repair obstacle that applies across the whole session. User edge correction, branch switching, and unrelated verified nodes cannot clear it; only a guarded Coach-origin `resolves` edge whose resolver dependencies close can do so.

## Failure behavior

Coach may retry once after a Guard rejection. On the second rejection, timeout, schema mismatch, unexpected notification/tool item, unavailable Guard, authentication failure, database failure, or protocol mismatch, render exactly:

> 本轮反馈无法在安全边界内生成。请把当前步骤再拆小一些，并写明所用依据。

Persist only safe status, timing, a SHA-256 digest, and a closed risk code. Do not persist rejected candidate prose, reasoning, prompts, subprocess stderr, or raw tool output.

Post-solution generation uses the same failed-closed rule with a separate fixed
message. Generator, reference validation, Guard, lease, snapshot-hash, or
database failure stores no candidate body, leaves the session in `HARD_LOCK`,
and does not consume the one allowed terminal review.

## Local exposure and role capabilities

Bind to `127.0.0.1`, select a random port unless explicitly configured, and
generate a random manager token at each start. Put it only in the manager launch
URL fragment, read it into JavaScript memory, then remove the fragment.

The manager may mint one learner token for one specific session. Minting again
atomically invalidates the old token; explicit revocation invalidates it
immediately. Both token classes exist only in server memory, so restart
invalidates all prior links. SQLite, permission events, errors, snapshots, and
request logs store no token value.

Require `X-Math-Coach-Token` on every API request and derive the role solely
from the server-held capability. Ignore request-body role fields,
`Authorization`, and role-like headers. A learner capability authorizes only
its bound session and the fixed learner endpoint allowlist. Every learner call
to a manager or legacy management endpoint, every cross-session learner call,
and every wrong-role request returns the same HTTP `403` before checking target
existence.

Manager controls may be present or absent from a page without changing this
boundary; hidden buttons are not authorization. The manager token must never
enter learner HTML or JavaScript state, learner URLs, learner snapshots,
browser logs, API errors, SQLite, or audit bodies. Suppress HTTP access logs.

Any slash-command token in learner turn text is rejected before job creation
and before Coach/Guard construction; ordinary arithmetic division notation
does not match the command grammar. Natural-language route summary requests
are allowed because the operation stays in `HARD_LOCK` and uses only
deterministic graph rendering.

Do not support remote binding, CORS, persistent tokens, or network multi-user
accounts. This loopback capability split is not sufficient Internet
authentication. A future network deployment requires accounts, authenticated
identities, revocation, and auditable authorization designed for that
environment.
