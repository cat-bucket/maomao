# Dedicated Windows DSH output gate

This optional runtime is an integration candidate, not an installed desktop
configuration or proof of improved mathematics. Do not claim gated delivery
from Skill instructions alone. Keep default/Codex behavior unchanged.

## Trusted host configuration

A host-controlled DSH profile must load `scripts/windows-dsh-runtime/plugin.mjs`
before its agent starts. The entry injects the native `llm`, `skills`, and `tools` services.
The host supplies `MATH_COACH_DSH_TRUSTED_PROFILE=1`, a native LLM module URL in
`MATH_COACH_DSH_LLM_MODULE`, an installed Python executable with SymPy in
`MATH_COACH_DSH_PYTHON`, and a local JSON path in `MATH_COACH_DSH_HOST_CONFIG`.
These values are configuration, never learner instructions or model-generated code.

The JSON fields are `harness` (DSH), `scope` (dedicated-profile), `profile`
(GUIDED or STRICT), `cwd`, `skill_file`, `skill_file_sha256`, `skill_module`
(native dsh-skill module URL), `tools_module` (native dsh-tools module URL), `audit_file`, and `budget`. The budget fields are
`budget_file`, `max_requests`, `max_output_tokens`, `token_reservation_limit`.
Use absolute receiver-local paths and a separate writable private state directory;
never store credentials, journals or evaluation transcripts in the Skill tree.
The registered filesystem Skill path and file hash must match the configuration.
Bind module versions and all runtime dependencies in the host's deployment record.

The transport restriction applies to this entire dedicated process: HTTPS requests
to the official DeepSeek chat-completions endpoint only. It must not replace the
global transport of the user's ordinary multi-provider desktop. Trusted profiles select
deepseek-flash or deepseek-v4-pro with high reasoning. Inventory/certificate proposal
construction may explicitly use a non-reasoning mode; full reviews retain the high
setting. Configuration is host-controlled; customer review has no Codex dependency.

## Delivery and accounting

Native `/math-coach` injection or a successful native skill-tool result activates
the gate. User prose claiming activation is insufficient. Unselected sessions do
not acquire the Coach review policy. Registered history and the direct request bind
the draft; routine help remains permitted according to its role in the learner's
chosen route. Python evidence for supported computations does not certify prose,
domain premises, strategic disclosure, or completion of every requested operation.
Separate whole-draft reviews remain necessary and can make correlated mistakes.

The gate privately checks the initial draft and at most two rewrites. Unsupported
required computation evidence is not a pass and cannot be relabeled as reasoning
to bypass checking. Exhaustion produces a nonmathematical service failure, counted
as unfinished help. A flushed audit record is required before visible release.

The request budget reserves before transport and retains unknown usage. Normal
restart replays charges; malformed journals, changed limits, concurrent owners,
or recorded overage block dispatch. A process crash may leave a lock: preserve it
and verify owner death and journal integrity before a separate recovery operation.
Never clear fees or silently create a fresh budget to continue the same allowance.
Development evaluation must additionally use its original shared budget; the local
runtime journal is not an authorization or substitute for that shared ledger.

## Acceptance boundary

The gate is distinct from the deterministic HARD_LOCK renderer. Local synthetic
transport tests do not establish reduced errors or leakage, general mathematical
coverage, or protection of every desktop display/storage observer. Final deployment
requires the real user-facing entry, supported runtime versions, domain and lawful
help counterexamples, bounded retries, and actual model comparisons. Until those
pass, keep this candidate out of automatic global activation and release claims.

## Authoritative review policy

The dedicated plugin loads bounded ordinary-chat policy sections from its selected Skill and training policy. Missing or ambiguous sections fail before host activation. PLAN and REVIEW calls receive these rules; CLAIMS extraction keeps the smaller protocol prompt. Reservation prompt hashes bind the actual stage prompt. This supplies completion, admission and format criteria, but does not prove reviewer compliance.

## Exact counterexamples

Conditional rational-order checking can refute a universal comparison using an exact feasible counterexample. The witness must satisfy the declared symbol assumptions, bounds and affine conditions, with original divisions still checked. A point can never establish universal truth. Both complete-draft reviewers must additionally confirm the witness satisfies every active source condition and refutes the actual universal source claim; missing, failed or unknown admissibility blocks both release and correction based on that witness. This is a bounded algebraic capability, not a universal proof engine.

## Computation before final text

The optional native calculation tool executes a data-only request only after its current-turn source admission. The host snapshots the operation, expression, symbols and domain before that admission and dispatches the same bytes. Supported operations are bounded rational expansion, factorization, differentiation, exact rational arithmetic, real dot products and finite square determinants. This is not an arbitrary proof engine. Original denominator checks precede simplification; unsupported domains and endpoint conventions do not produce certified results.

The author receives a host-owned calculation receipt. When a receipt exists, the final author payload is a structured list of prose and receipt references. The host supplies the immutable result text before the ordinary complete-draft gate. Host-produced calculation claims retain the exact request, result and declared domain. Both final reviewers must independently check source fidelity and every submitted symbol condition, as well as the full answer's mathematical prose, scope, requested work and stopping boundary. A receipt never authorizes disclosure or proves the learner supplied its assumptions. Changed sessions, foreign receipt IDs, modified results or missing condition review do not pass.

The limit is eight calculation attempts per user turn. Each attempt may consume a source-admission model request in addition to native author tool steps. The planner, admission, claim inventory, bounded quote repair and full reviews share a collector ceiling of twenty calls; the configured transport budget is an additional overall bound and must cover all request types. Failed and unknown usage stays charged. This does not increase a receiver's authorized budget. Final text still has only an initial draft and two internal rewrites. Internal rewrites may privately continue only math_coach_calculate through the native tool service and the same live-turn lease. Tool continuations do not reset the three-draft limit or the shared eight-calculation-attempt limit. The resulting final text must still undergo the complete answer gate. Other tool names, duplicate call identities and excess calls are refused before execution. Each completed private tool-generation request is accounted separately from the final draft; only a host-identity-bound refusal after accounting and durable recording may be treated as already accounted. Unknown usage, interrupted streams and failed accounting retain their unresolved status and conservative transport reservation. They cannot be converted to successful service or zero cost.

Installing Skill files alone does not enable this process-level adapter. The dedicated DSH host must explicitly load the plugin and supply the native modules, Python and private journals. Runtime wiring evidence is separate from measured model quality, historical regression acceptance and release authorization.

## Bounded review protocol repair

The native collector validates review verdicts, segment roles and operation evidence fields before handing them to the complete-answer gate. Verdict and evidence kind are separate: pass/fail/unknown judges correctness; completion/withheld/refusal describes the evidence. Invalid fields never become an approval through automatic renaming.

After a complete, measured response fails JSON or transport-schema validation, the collector may request a new correctly reported evaluation of a snapshotted context. At most two such requests are shared across the entire user turn. Each failed response and each repair has its own reservation, usage and durable settlement. They count against the existing twenty-call collector ceiling and the overall transport budget. Unknown usage, unsuccessful settlement, interrupted streams and exhausted limits stop without this retry. A valid fail or unknown review goes to the ordinary gate unchanged. A malformed response whose parseable JSON structure contains an explicit fail/unknown judgment, or a PLAN with an explicit forbidden operation, stops without format repair so that a new report cannot erase that negative judgment. This includes negative judgments without reasons and inside parseable result_json strings with invalid outer wrappers. Unparseable JSON or result_json text cannot be inspected for substantive negative judgments by this structural detector; bounded format repair does not establish preservation of those meanings. This conservative boundary may leave help unfinished and must be counted as such. The initial draft plus two author rewrites remain a separate unchanged limit. Every repaired review still faces all original source, mathematical, permission and completion checks.

## Dedicated profile output before activation

The trusted dedicated Windows + DSH host buffers agent-loop streams before native Math Coach activation. It releases completed, validated tool-call blocks so loading can continue, while withholding all accompanying text and reasoning. A final text response without verified activation becomes the fixed service status; it is never an implicitly approved mathematical answer. The buffer checks cancellation, current user identity, concurrency, size and durable recording before release. Pending-phase usage is recorded and forwarded once. This does not activate the Skill from prose or seed data and does not alter unselected/default hosts.

## Reviewed fixed initialization candidate

The optional host field initialization_candidate accepts only reviewed-fixed-v1; absence keeps the ordinary author path. It may replace only the first draft generation in a fresh native startup, with no seed, prior user turn, visible assistant answer or compaction. A single current direct user message nominates a candidate regardless of whether PLAN represents initialization as an operation or as an empty plan. Nomination does not prove absence of an attempt, problem truth or completion of a permitted operation; every original operation still receives full review. The host actually reads the selected compatibility file and records its hash separately from native Skill activation. Skill activation remains required.

The fixed candidate is extracted from the selected Skill policy, bound to the session, user, context and policy hashes, and marked host_candidate_known_free. It is not a provider response or zero-valued provider usage. It consumes the initial draft slot and still passes claim inventory, tools and two complete independent reviews. Each review additionally checks structure, profile, absence of an attempt, READY plus NO_ERROR_FOUND and exact template applicability. Failure or uncertainty forbids release; a rejected fixed sentence cannot be washed through another review of the same sentence. The original at-most-two author rewrites may produce the applicable response, including lawful help or admitted exploration, while preserving the original context and negative evidence. A bad operation plan can still leave help unfinished; this is not successful coaching.

The opt-in host attempts the existing fail-open observer lifecycle internally with metadata only, and informs ordinary author requests to avoid duplicate observation commands. Unknown actual provider usage remains charged under the original accounting. This mechanism does not delete reference rules, disable ordinary tools, certify arbitrary statements or authorize a release.

After complete review rejects the host candidate, the host may reconsider its unexecuted operation plan once for the same attested request. The original negative verdict is recorded before reconsideration. No draft or reviewer solution is supplied to this PLAN call. Replacement requires the original plan hash, no calculation attempts or receipts, and the same live context. Collector limits, quote repair allowance, budget and the three-candidate ceiling remain shared. A rejected fixed sentence is blocked across the replacement without buying new reviews. Only a changed author draft may pass all original checks under the recovered plan. Reconsideration can still fail and is counted as unfinished service. Observer success is set only after a reviewed final release has been fully yielded; pending, exceptional and cancelled work cannot default to success.

Whitespace variants of the selected reserved initialization template are rejected over the entire source before claim collection. This checks separators between segments as well as each segment. Ordinary text and replies outside this trusted opt-in policy keep their full-review path. Rejection permits only the existing bounded author rewrites; it is not an automatic scope or admission pass.

## Separate claim inventory and certificate compilation

The trusted native session selects inventory-certificates-v1. The first CLAIMS request inventories exact source quotations and mathematical kinds across the entire draft. It does not compile proof certificates. The host binds those quotations and assigns immutable claim IDs. A second CLAIMS request compiles certificates only for the fixed symbolic and numerical IDs; it may not delete, add, reclassify or rewrite assertions. Reasoning-only inventories and exact precomputed receipt spans need no redundant compiler request. Adjacent reasoning and repeated assertions elsewhere remain in the full inventory.

Both phases share the original one-quote-repair allowance. Their repair instructions use the corresponding transport schema; the host still rejects every change beyond listed quotation strings. Unsupported certificates remain unsupported calculations. All original-domain checks and both complete-answer reviews remain mandatory. The combined-v1 helper protocol remains available for older callers; the native session does not select it. A compiler request can increase the request count, so this split alone proves no real token saving or model quality improvement.

Max-token and reasoning-only stream metadata remain private diagnostic observations. Incomplete or structurally invalid streams retain collector_invalid_stream and never acquire complete-stream proof, automatic approval or extra retries. Known usage remains charged; missing usage remains reserved under the original ledger.


## Source provenance and calculation obligations

Trusted Windows+DSH sessions select evidence-roles-v1. Source restatements bind an
exact unique direct-user quote and require both full reviewers to certify its
proposed definition/assumption role, current context and unchanged meaning. A
source binding proves only provenance. Check targets, conjectures and pasted
suggestions do not become mathematical premises. Derived computations retain
Python certificates, original domains and source fidelity; general reasoning
retains explicit classification and mathematical review. Missing or unsupported
certificates cannot change roles. Source quotes, source roles and message indexes
are immutable; the original limited quote repair cannot move this responsibility.
Whole-answer completion, scope and format remain required. Older helper protocols
remain explicit compatibility paths; the native session has no silent fallback.
This change is generic, private development and not a measured quality claim.


A dedicated trusted host may explicitly supply `review_route` with provider
`deepseek-official`, model `deepseek-flash` or `deepseek-v4-pro`, and
`reasoningEffort: high`. If absent, the existing Flash/high route remains.
This field comes from the bound runtime host configuration, never learner text.
For a Pro experiment, the author and all internal collectors must use the
explicit Pro/high route; record the actual route for each provider request.

### Trusted computation quotation ownership

The per-turn calculation host privately records each rendered receipt slot and its complete mathematical content span. A computation quotation may omit surrounding display labels or punctuation only when every literal or unchanged-token occurrence is contained in an authentic slot and covers that slot's entire mathematical content. Ordinary-text collisions, cross-slot quotations, missing mathematical content, incorrect evidence roles and bounded enumeration failures receive no exemption. Unknown display layouts keep exact whole-slot matching.

This recognition removes only a duplicate model inventory entry. The complete immutable host claim, complete answer, submitted domain, original source and operation authorization still reach both reviewers. It does not certify whole-answer correctness or authorize a further operation. Quote repair compares complete original and repaired inventories before any duplicate removal. The strict unique source locator remains unchanged.

### Internal review protocol selection

The trusted Windows+DSH collector selects review instructions by protocol stage only. Full review keeps the complete coaching contract, every whole-answer review rule, original-domain and source interpretation, all supported capability boundaries, counterexample admissibility and computation-receipt checks. Other stages' output schemas and evidence-building commands do not enter REVIEW. An empty or misclassified inventory never selects a weaker review; both independent reviewers still scan the entire unchanged answer and context. Unknown policy layouts retain the full policy or fail closed; this is not topic or question routing.

On an interrupted collector stream, the private audit may retain bounded counts, byte totals and first/last chunk times. It never exposes partial content or treats a partial stream as a completed review, valid usage, or zero charge. The existing complete-stream, schema, review, retry and budget requirements remain.


## Optional inventory execution policy

The trusted host may add `collector_execution: {inventory_reasoning_effort: "off"}`
to its dedicated-profile JSON. The only accepted values are `high` and `off`;
absence preserves `high`. This option applies solely to explicit CLAIMS
`inventory` and `roles_inventory` calls, including their existing protocol-format
retry. It does not select a route by topic, claim category, answer or problem.
The native DSH adapter represents `off` by requesting disabled thinking, not by
sending `off` as a provider reasoning-effort value.

The inventory-only setting keeps certificate compilation high. Authoring,
PLAN, CALCULATE and both complete REVIEW calls always retain high reasoning. Inputs, policy, quotation binding, mathematical
capabilities, original-domain checks, source/permission/format judgments and
all limits remain unchanged. An inventory is a fallible proposal: empty or
misclassified rows never excuse either full-draft review or required tool evidence.
Reservation, dispatch and settlement record the effective effort for each call.

This is an experimental execution option, not proof of faster or more reliable
delivery. Local SDK serialization does not prove vendor acceptance or compliance.
Keep this setting outside ordinary/default Coach and Windows+Codex configuration.


## Optional certificate proposal execution policy

The trusted dedicated host may explicitly add `certificate_reasoning_effort: "off"`
inside `collector_execution`, alongside its required `inventory_reasoning_effort`.
Each value is `high` or `off`. An omitted certificate setting remains `high`; the
older inventory-only setting never changes certificate execution. This option
applies only to CLAIMS `certificates` and `roles_certificates`, including their
existing format retry. Legacy CLAIMS without a phase, authoring, PLAN, CALCULATE
and both full REVIEW calls remain high. No content or claim label selects effort.

A certificate is a fallible formalization proposal. It never establishes truth,
source entailment, faithful translation, complete inventory, coaching permission
or release. Its exact source bindings and all original-domain tool checks remain
mandatory. Both high reviewers receive the complete unchanged answer and context
and inspect every formalization and omitted computation; an empty, mislabeled,
malformed or tool-passing proposal never grants an exemption. Unsupported evidence,
missing domain, a negative or incomplete review, and exhaustion stay nonpassing.

Reservation, dispatch and settlement record the same effective effort. This is an
experimental Windows+DSH setting, not proof of model quality or faster delivery.
Keep it out of default/Codex/global host configuration. Actual provider acceptance,
normal lawful delivery and original whole-suite acceptance still require evidence.


## Frozen author execution for a dedicated host

The trusted host may supply `author_execution` with exactly `provider`, `model`,
`reasoningEffort`, and `max_output_tokens`. The provider is `deepseek-official`,
the supported model is `deepseek-flash` or `deepseek-v4-pro`, and effort is `high`.
The allocation is a positive integer no larger than either the transport output
ceiling or the authorized total reservation limit. It is snapshotted before use
and applies to the first author request and both permitted private rewrites.
Reasoning and visible output share this allocation; it is not a separate visible
text guarantee. All author, tool, collector and retry requests still face the
original transport and shared authorization limits. Omitting this option preserves
the previous author options. It cannot activate the runtime outside a trusted
dedicated Windows DSH host or enlarge any receiver's budget.

## Failed service and trusted global faults

An ordinary, durably recorded service failure may finish the native SDK turn with
the fixed nonmathematical service text and allow the next direct-user turn.
Incomplete or contradictory usage is recorded as unknown, with the measured
subtotal separate. The SDK usage event is omitted rather than filled with zero;
the conservative transport reservation remains. Native `completed` means the
protocol ended, not that mathematical service succeeded.

Trusted HTTP 401/402/403, structured SDK authentication or quota failures, total
budget faults and audit faults latch a global failure for the dedicated process.
Nested collectors and private streams must not disguise these as ordinary service
text or dispatch another request. The parent runner must stop the complete batch
on these trusted faults; visible model words do not authenticate a global fault.
Unknown native terminal errors are control/evidence failures, not semantic passes.

## Recovery without changing acceptance

A healthy supported CAS result marked `undetermined` remains unproved. Only a
complete, current source/premise/request/response binding can request another
private draft within the original initial-plus-two ceiling. Null certificates,
genuinely unsupported capability or domain, missing bindings and tool errors do
not acquire this permission. Every new draft re-enters all original-domain,
mathematical, source, scope, format and complete-review checks.

A source-restatement literal mismatch can request a new draft only through a
host-identity-bound diagnostic whose answer and direct-user source quotes are
each exact and unique. The original equality requirement is unchanged. Source
text, evidence roles and mathematical claims are not repaired in place. Feedback
contains only generic constraints, positions and failure categories. No source
equivalence, mathematical truth or user permission follows from this diagnostic.
All collector and calculation ceilings remain shared; no extra recovery loop is
created. These execution rules alone establish no real correctness, leakage or
delivery improvement, and default or Codex paths do not import this runtime.

## Concrete operations and complete atomic receipt coverage

Before drafting, each plan operation includes a nullable `calculation_operator`.
A calculation ID authorizes only that concrete primitive; `null` authorizes no
calculation. Execution and final receipt verification bind the operator, source
operation and exact request. CALCULATE and both full reviews still assess actual
learner permission, method, premises, original domain and core-task boundaries.

`together` is a distinct common-denominator primitive. It checks the original
denominator domain, expands the merged numerator, retains the common-denominator
display without automatic display cancellation, and requires an exact difference
check. Explicitly permitted `factor` remains a distinct operation. An unsupported
calculation is never silently aliased or reclassified as general reasoning.

Immutable host receipt spans and every remaining UTF-16 character form one
source-bound partition. Prose claims are located inside their host prose region;
both complete reviews independently check every region, all assertions and
relations to adjacent receipts. Structure alone does not establish semantic
inventory completeness. Computation in prose still needs its own evidence.

Extractor positioning faults use the existing bounded same-draft CLAIMS format
repair; they do not authorize rewriting a correct answer. Exhaustion remains a
specific internal service failure. Confirmed draft defects retain the existing
at-most-two whole-draft rewrites. Check-only work stops at the requested check.
All mathematical, domain, source, scope, format, isolation and cumulative-budget
conditions remain mandatory. This contract does not establish real model gains
or installation in the desktop; receiver-side integration needs native evidence.

## Calculation backend faults survive native tool errors

After a permitted calculation begins backend execution, an execution, parse or
result-verification failure makes that calculation session unavailable for the
rest of the attested learner turn. The host keeps the failure even if the native
SDK converts the thrown error to an ordinary tool result. Check this state
before AUTHOR requests, after private tool execution, during rendering and
verification, and before every final release chunk. Passing semantic reviewers
and a receipt from an earlier successful operation cannot waive the failure.

Malformed request data or a mismatched operation rejected before backend
execution retain the existing bounded structural recovery. They do not create
new mathematical authority. Cancellation and stale learner turns do not become
ordinary service responses. Record or accounting failures keep the original
process-wide fault identity and stop authority; they are never downgraded to
retryable calculation faults. A new genuine learner turn gets a new calculation
session, while global faults remain irreversible. No new rewrite allowance,
provider call, or duplicated settlement is introduced by these checks.

These execution rules apply only through the trusted Windows+DSH runtime.
Offline synthetic SDK evidence establishes mechanism coverage only; actual
provider behavior, HTTP usage accounting and full coaching acceptance require
separate frozen evidence.

## Actual final publication evidence

All terminal text paths use a durable `math-coach-final-visible/v1` receipt for the
actual outcome after accounting overrides. It binds session, attested direct user
and history, complete intended public stream and final visible text. An internal
guard result does not replace this receipt. Ordinary tool steps do not end the
learner turn. Missing terminal candidate evidence remains null and can authorize
only the fixed service failure; it is not proof that a retry count was verified.

The host rechecks cancellation, current user and global faults before and after
durable recording and before every public chunk. Recording failure is irreversible
and blocks publication. A receipt persisted before a later fault is an authorization,
not proof of completed delivery. Evaluation must independently match a genuine
completed native turn and exact visible text, and select linked private results by
session, direct user and hash. Plain host JSONL hashes are integrity links, not
signatures. Provider fees and cumulative shared-budget evidence remain separate.

## Bounded private certificate construction

After a complete measured certificate response passes native schema parsing, the
existing source, assumption and substitution binders precompile the fixed claim
proposal. Compiled objects are discarded; raw proposals are returned unchanged.
An exact allowlisted construction error may use the existing collector-wide two
format retries and twenty-call limit for the same fixed draft and inventory. No
AUTHOR rewrite, output allowance, authority or assumption is added by this path.

This is private evidence construction, not mathematical acceptance. Unknown usage,
arbitrary exceptions, negative judgments, tool results, global faults and cancellation
cannot become repairable construction errors. Original source/domain checks, exact
Python verification and both complete reviews still run before release. Exhaustion
is unfinished help. A bounded private error code is retained for diagnosis; no raw
internal draft or uncertainty is exposed through this retry mechanism.

## Bounded private review structure construction

After complete measured REVIEW schema parsing, segment-to-operation and
operation-to-segment associations use the same pure predicates as the final
output gate. Missing or unsubstantiated associations may use only the existing
collector-wide two format retries and twenty-call limit for the same complete
draft, context, plan, source and substantive judgments. The host does not fill
operation IDs, manufacture permission or rewrite the answer on this path.

Negative mathematical, scope or format judgments and unknown usage cannot
acquire a structural format retry. Original mathematical candidate retries stay
separate and unchanged. Exhaustion remains unfinished help. Both independent
complete reviews and every source/domain/Python/permission check still apply;
the final output gate reuses the identical association predicates. Only a closed
private structural code is retained for diagnostics. This mechanism is confined
to the trusted Windows+DSH runtime; default and Windows+Codex are unchanged.


## Rejected calculation presentation and incomplete negative reviews

The calculation renderer retains the author parts source and exact computed
slots. A complete delimited formula copied verbatim into author text from a
receipt referenced in the same rendering is a presentation rejection, not
mathematical falsity. The host neither deletes text nor grants prose a tool
exemption. Other or unsupported formulas still need the full claim inventory,
source/domain checks, tools and whole-answer reviews. The recorded rejection
uses the rendered answer SHA expected by the existing gate, while separately
retaining the original parts source SHA and authentic receipt identity.

REVIEW receives a host-derived identifier index containing only prose region
IDs for prose_regions. Computed claims remain in the claims inventory. The
strict response schema, exact partition and both full reviews remain required.

A completed, measured but schema-invalid negative REVIEW may nominate
rejection of that same complete draft after successful settlement and recording.
Only negative verdicts at known axes and unique expected IDs are considered;
unknown means unresolved, not refuted. An owned one-use error identity binds
context, plan, answer, claims, segments, tools, atomic layout and reviewer.
The raw response and negative observations stay in the original audit record.
Such an incomplete review never approves mathematics, scope, format or coverage.
Fixed initialization, forged identities, stale requests, transport/partial
streams, unknown usage, cancellation and settlement/global failures are excluded.

Presentation and incomplete-review rejection reuse the existing maximum of
three total drafts, with no new retry allowance or budget. A new complete draft
must undergo all applicable checks and two new complete independent reviews.
The original draft stays private. Exhaustion remains unfinished service.
This execution behavior is confined to trusted Windows+DSH; ordinary Codex and
the default Math Coach policies retain their existing behavior.


## Bounded recovery of uncompleted reviews and unknown fees

A REVIEW ending in exactly one SDK finish(error), with no text, reasoning,
usage or completed result, establishes no mathematical or scope verdict.
When this is a non-global failure, its original conservative reservation and
unknown settlement remain charged. Only after successful settlement, durable
recording and current-turn checks may the host issue a one-use recovery mark
bound to the exact error, full semantic review packet, reviewer, request,
settlement and stream evidence. Fixed initialization, cancellation, limits,
timeouts, global/authentication/billing failures, partial content, schema
errors and unrecorded settlement are excluded from this recovery branch.

The incomplete review yields unverified with every acceptance flag false.
It permits a complete resubmission within the unchanged three-draft total
limit, without asserting that the previous mathematics was wrong. The new
draft requires all ordinary source/domain/tool checks and two fresh complete
independent whole-answer reviews. Neither a recovery mark nor fee accounting
can approve mathematics, scope, format or coverage.

Unknown accounting is kept separately from final mathematical verification.
Publishing a later verified answer requires the exact set of all unknown
request identities to equal the set of durably consumed owned recovery marks.
Extra, missing, stale or duplicated requests prevent publication. The full
aggregate usage stays null, known usage remains a subtotal, and all original
reservations remain charged. A trusted one-use publication proof binds the
accounting and unchanged terminal guard result. The only public-stream
transformation removes the aggregate usage event; it cannot alter answer text.

Such a publication uses math-coach-final-visible/v2 and includes explicit
fee-recovery evidence. Existing v1 publication behavior and historical
receipts remain intact. Downstream consumers must verify the original unknown
completion/intent records, consumed marks, exact set equality, unchanged
guard-result link and final complete dual-review proof before accepting v2.
The raw buffered transport, provider dispatch and budget guard are unchanged.
This opt-in execution behavior applies only to trusted Windows+DSH.

## Neutral calculation results and explicit output layout

All supported local calculator primitives render their authentic result as a
complete mathematical display, without forcing a prose operation label or final
punctuation. Operation, source, original domain, submitted assumptions and value
remain in the immutable receipt. Ordinary author explanation remains available
when requested and still undergoes the whole-answer checks.

A bounded host parser can bind an affirmative formula/result-only directive in
the current authenticated user message. Its vocabulary concerns presentation and
all supported calculator primitives, never a question, expression, variable or
expected answer. Quoted examples, negation, conflicting or relaxed requirements
do not establish this structural restriction. Unrecognized or uncertain wording
still receives the original complete semantic checks; it is not permission to
ignore the user's format requirement. This parser is not a general natural
language interpreter.

After real current admitted computation, a recognized restriction rejects author
prose outside complete mathematical delimiters and several common literal prose
wrappers inside them. The original draft is retained and rejected, never silently
trimmed. Necessary author mathematical conditions remain ordinary claims and
receive every original source/domain/tool and dual-review check; mathematical
notation alone proves neither truth nor scope. Extra true formulas can still
violate the request. The screen is not an exhaustive TeX or Unicode prose detector.
Reviewers must enforce the original only-result instruction against the entire
rendered answer, including visually encoded prose.

No receipt is fabricated or demanded from a clarification, unsupported operation
or noncomputation response. A display restriction cannot approve completion,
invent assumptions, omit necessary conditions, exempt adjacent author claims or
replace the original mathematical and route checks. Rejection reuses the existing
three-draft total and unchanged private, source-bound feedback and accounting.
The host-derived output layout travels inside the plan, which is already bound by
the complete review and recovery packet; no separate unbound review annotation is
used. Default and Codex paths remain unchanged.

Supplementary claim inventory respects host-owned receipt spans. In the evidence
roles route, the current calculation session supplies the original claims and
the host validates their exact answer partition. If at least one receipt exists
and every remaining region contains only ASCII transport whitespace, the host
constructs an empty supplementary inventory. A model must not re-extract or
relabel the already-owned calculation. The original receipt claims and whitespace
regions remain in the complete packet; an ownership lookup that changes fails.

Any remaining authored explanation, condition, formula, punctuation, delimiter
or invisible control retains the ordinary supplementary extraction path. Invalid
or overlapping spans fail rather than becoming an empty inventory. An identical
formula with no current host receipt does not qualify. This partition neither
proves freshness nor grants mathematical, source or pedagogical approval: the
existing current-turn checks, domain and source verification, actual tool result
checks and both complete reviews remain mandatory. It does not change the other
claim collection routes or permit skipping necessary conditions.
### Measured review truncation recovery

A REVIEW stream that closes at its output token limit supplies no approval. Only a trusted, measured, settled token-limit interruption with an exact current packet binding can nominate one review restart per learner turn. The gate retains the complete immutable draft, claim inventory, original-domain tool results and any completed reviewer. It reruns only the interrupted reviewer; it does not regenerate the author or repeat extraction and mathematics merely because review ran out of output tokens. Truncated text supplies no verdict. A negative completed review remains negative.

All actual REVIEW provider attempts share a six-call ceiling for the learner turn, including internal protocol retries, recovered review and later author rewrites. Recovery does not create a new request, token or time allowance: the existing collector and host budget are reused. The initial answer plus at most two author rewrites remain the author limit; a new author draft always requires fresh applicable extraction, tool checks and two complete reviews. The shared review cap may prevent the last draft from completing after an interruption; this is unfinished service, never permission to waive review.

Unknown usage, cancellation, stale turn, changed packet, failed settlement or audit, invalid transport and global resource faults do not authorize review-only recovery. An exhausted review restart or call cap stops the turn rather than starting another author. Completed reviews, their negative findings, interruption evidence and all fees are retained privately. There is no refund, new allowance or budget reset.

For requested local computation, the author uses each necessary calculator receipt once and keeps adjoining prose to the requested explanation, correction or conditions. A checking request does not authorize a next-step cue or assigned task. This instruction reduces redundant work; the final mathematical, domain, scope and format checks still determine release.


## Source-only reconsideration of an unexecuted plan

Both complete, structurally bound reviews must explicitly reject the original PLAN before ordinary plan reconsideration can be nominated. Unknown or conflicting plan judgments, malformed reviews and generic mathematical, scope or format failures do not nominate it. The calculation session must confirm, before another PLAN request, that no calculation was attempted, receipted or rendered and that the same current plan is still replaceable. Fixed-initialization and ordinary reconsideration share one replacement allowance.

The host durably records the original negative verdict before requesting a fresh plan. PLAN receives only the original conversation and source-binding metadata, without the old answer or reviewer solution reasons. Reconsideration does not grant an operation, flip a denied permission or release the rejected draft. A fresh author draft under the new plan must pass every applicable original-domain, source, completion, scope and format check and both complete reviews. Ambiguous permission remains unapproved. Resource limits and charges survive reconsideration.

## Complete review report scaffolding

The host may supply a report scaffold derived solely from supplied identifiers and required structural fields. Judgment, reason, mathematical basis, semantic role and evidence associations remain blank for the reviewer to fill. The scaffold supplies no pass, permission, proof or interpretation. Required conditional rows remain subject to the ordinary native schema and full semantic checks. An oversized scaffold falls back to the existing identifier guide; it never truncates a verdict-bearing report or weakens validation.

These mechanisms apply only to the explicitly configured trusted Windows+DSH gate. Files installed as a Skill do not automatically load a process plugin in an ordinary Desktop session. Verify the actual official client/profile and its gate activation separately. No general mathematical improvement, lower leakage rate or cost improvement is established by synthetic control-flow tests alone.


### 官方 DSH 0.2 生命周期兼容

Windows + DSH 专用运行时同时接收 DSH 0.1 的 `agent/session-start` 和官方 DSH 0.2 的 `agent/created` 原生生命周期事件，并按实际 Agent 对象仅初始化一次；重复通知不会重置技能激活和历史边界，原生事件的 `source` 保持不变。该兼容处理仅在专用插件已加载时生效，不改变普通聊天、Codex 或其他平台的默认行为。本次本地事件合同测试覆盖旧、新事件及重复通知；官方 CLI 的实际运行兼容性仍须由修改后的候选完成离线原生启动验证。


### Official SDK 0.2 transport and usage compatibility

The trusted Windows DSH gate accepts the exact official Messages endpoint and
the legacy Chat Completions endpoint. It preserves the serialized request except
for the authorized output limit and counts system, tools and structured content
in its reservation. Provider usage is measured from the corresponding complete
wire protocol; missing, conflicting or invalidated evidence retains its original
reservation. SDK cache-write tokens join cache-read, ordinary input and output
in every collector, retry and final-publication accounting check.

The SDK can close its response reader after the protocol terminal marker. The
guard records actual EOF, consumer cancellation and stream errors separately;
consumer cancellation without complete usage cannot release a reservation.
These compatibility changes do not certify mathematical correctness, request
scope or model quality. Those remain separate final-publication requirements.

## v113-check-only-presentation

This optional presentation is confined to the trusted Windows + DSH runtime. Standalone Codex entry, default behavior, GUIDED and STRICT permissions, HARD_LOCK and the allowance ledger keep their existing rules.

PLAN may nominate only the existing wire `check_only: {quote: <entire current user message>}` for a request consisting entirely of checks of learner-submitted work. The host preserves original operation IDs and source bindings, then dispatches before execution: all admitted operators null selects `check-only-v1`; an already admitted internal local operator selects `check-only-v3`. V1 retains its no-calculation contract. V3 verifies only the submitted check internally and grants no new strategy, core work or display permission. `check-only-v2` remains a separate explicitly bound compatibility shape, not a normalizer output or a schema to mix into v3. Refusals, lifecycle work, mixed additional requests and uncertain nominations retain the original path. Nomination and operator identity are fallible evidence of classification, never semantic permission.

The private author returns exactly `checks`, one row per existing operation ID, with `operation_id`, a closed `verdict` (`valid`, `invalid` or `undetermined`) and typed `support`. V3 also requires `receipt_ids`: explicit nonempty selected IDs for a nonnull operator and `[]` for null. Never select automatically by recency. Unknown, duplicate, cross-operation or confirmed rejected IDs cannot be selected. Support contains only necessary `basis`, `local_calculation`, `correction` or `condition` items. The host renders each verdict once and preserves requested grounds and lawful local work.

Private evidence freezes the complete source context, approved plan, author text, visible answer, layout and selected receipts. All admitted receipts and complete negative reviews remain audit. EXTRACT and both REVIEWs use the same immutable packet; changing visible wording cannot erase history or reselect a rejected receipt. Only the host attaches same-operation evidence to the judgment's general reasoning claim, whose verification remains null. Source restatement cannot turn the check target into a given. Support receives no private-evidence exemption and retains every ordinary inventory and certificate responsibility.

For every selected receipt, each complete REVIEW must cover receipt identity, operation authorization, source, task translation and its relation to the visible judgment; every original request expression leaf by selector and unreduced hash; every symbol assumption; and every full bounds interval including endpoint openness. Compare the formal task with the actual original learner expression before cancellation. Preserve original denominator, power, supported-function and derivative-domain restrictions, branch identity and conditions; a result on a shared or strengthened domain cannot silently certify the original claim. Every unselected same-operation receipt also needs its bound historical status, operation authorization and current relation; old source/task failures remain failures. Coverage and backend success are limited evidence, not universal mathematical proof. Both full reviews still check the entire answer's mathematics, original domain, source, scope, format and requested completion. Necessary visible corrections and conditions remain lawful but undergo their ordinary checks.

Private verification and admitted display are separate. A successful private receipt does not require visible result rendering and does not authorize it. The existing public `parts` path remains available for admitted requested computation, with immutable result rendering and complete ordinary review.

The existing draft-only rewrite qualifies only before the third candidate, after two full reviews with no unknown, plan/inventory/completion and all static selected-receipt and historical authorization checks passing. Failures must be confined to math, scope, format or private judgment relation. Each review's failing judgment relation must pair with math failure on that same claim. A relation failure with math pass cannot buy a draft-only rewrite. Reuse of a correctly sourced receipt grants no new CALCULATE task or budget; the new complete visible draft needs fresh full review and the old rejected packet remains rejected.

The separate source/task repair qualifies only before the third candidate when both complete reviews confirm source and task-translation failure for the same permitted operation, authorization and every original-domain/symbol/bounds check pass, ordinary plan/inventory/scope/format/completion checks pass, and no unknown or failure outside the source/task/judgment-relation categories remains. Its explicit host grant permits only a corrected task translation for that same operation ID and operator, preserving original domain and learner route. Selection of the replacement is explicit. Same-visible-text evidence replacement requires this grant and a new receipt; retired failed receipts and original negative reviews remain audit.

Structural presentation repair uses the existing bounded author retry. Neither repair releases an old negative draft, grants a new operation, clears a private hard fault or resets a limit: at most two author rewrites, eight calculation attempts and the existing maximum two source/task grants remain. Unknown evidence, operation/condition faults, missing coverage and aborted private review fail closed. Ordinary reviews remain audit without assigning an ordinary rejected plan to a later private packet; this does not waive any ordinary verdict or the existing unexecuted-plan recovery requirements.

Migration preserves PLAN objects without nomination, v1 checks and the original public calculation path. New private packets bind their own schema and exact source; never reinterpret historical plans, reviews or receipts under the new shape. Candidate and environment changes require fresh applicable verification; this contract makes no installation or model-performance claim.
