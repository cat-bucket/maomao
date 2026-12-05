# math-coach canonical terminology

These definitions are normative for this Skill. Files and JSON fields are storage carriers, not the semantic objects themselves.

## `coaching_profile`

### 简要定义

The frozen disclosure and assistance policy for one Math Coach interaction.

### 规范定义

It distinguishes guided acceleration from strict no-leak coaching and fixes what routine derivation, hints, validation, and answer disclosure are permitted.

### 构成字段

`profile_id`, `disclosure_policy`, `allowed_assistance`, `stop_conditions`.

### 权威等级

A Skill-owned canonical concept. Its validated registry entry and source-bound artifacts are authoritative for workflow decisions; summaries and UI labels are derived.

### 生命周期规则

It is created only at its documented workflow boundary, changes through the owning validated transition, and retains enough prior identity and evidence for recovery and audit.

### 允许的变化

Status, evidence pointers, derived views, and implementation carriers may change through the owning workflow while identity, scope, authority, and recorded history remain explicit.

### 禁止的变化

Do not silently rename it, broaden its scope or authority, erase history, lower its evidence/completion rule, or reuse a deprecated label for a different concept.

### 不得混淆

It is not mathematical truth status. Matching prose or filenames do not make two concepts identical.

### 完成关系

The object reaches its local completed state only when every constitutive field and owning validator succeeds. That local completion does not by itself complete the user's larger project.

### 机器绑定

Global identity `personal:math-coach#coaching_profile`, the terminology asset hash, owning source tree hash, and workflow-specific IDs/hashes.

## `attempt_graph`

### 简要定义

The persistent graph of user-proposed mathematical states, checks, corrections, and dependencies.

### 规范定义

It preserves the user's route, distinguishes routine repairs from new ideas, and supports recovery without treating a model suggestion as the learner's attempt.

### 构成字段

`nodes`, `edges`, `origins`, `verdicts`, `recovery_head`.

### 权威等级

A Skill-owned canonical concept. Its validated registry entry and source-bound artifacts are authoritative for workflow decisions; summaries and UI labels are derived.

### 生命周期规则

It is created only at its documented workflow boundary, changes through the owning validated transition, and retains enough prior identity and evidence for recovery and audit.

### 允许的变化

Status, evidence pointers, derived views, and implementation carriers may change through the owning workflow while identity, scope, authority, and recorded history remain explicit.

### 禁止的变化

Do not silently rename it, broaden its scope or authority, erase history, lower its evidence/completion rule, or reuse a deprecated label for a different concept.

### 不得混淆

It is not proof graph of a solved theorem. Matching prose or filenames do not make two concepts identical.

### 完成关系

The object reaches its local completed state only when every constitutive field and owning validator succeeds. That local completion does not by itself complete the user's larger project.

### 机器绑定

Global identity `personal:math-coach#attempt_graph`, the terminology asset hash, owning source tree hash, and workflow-specific IDs/hashes.

## `dsh_delivery_gate`

### 简要定义

A Windows DSH runtime check that releases a bound full draft only after its required evidence and reviews pass.

### 规范定义

It is activated by trusted Skill loading in an explicitly configured dedicated Windows + DSH process. It permits an initial draft and at most two author rewrites, retains failed drafts privately, and counts exhaustion as unfinished help. The turn's maximum eight calculation attempts and all charged or rejected history survive repair. Standalone Codex entry, default behavior, GUIDED and STRICT permissions, HARD_LOCK and allowance authority keep their existing rules.

A source-bound check-only presentation is a subordinate draft carrier, not a new coaching profile or mathematical permission. The host dispatches the existing quote-only nomination before execution: check-only-v1 retains the null-operator, no-calculation contract; check-only-v3 may use an already admitted local operator solely to verify learner-submitted work internally. Its selected receipt IDs are explicit, operation-bound and never automatically chosen as the latest result. Check-only-v2 remains a separate explicitly bound compatibility protocol, not a schema to mix into a v3 packet. Refusals, lifecycle work, mixed additional work and uncertain nominations retain their original paths.

Every rendered verdict requires its own host-bound general reasoning inventory entry with null verification. Private evidence freezes the source context, approved plan, author text, visible draft, layout and receipt selection; it is attached only to the judgment, never as a certificate exemption for support. Each selected receipt requires both complete reviews of operation authorization, source, task translation, judgment relation, every original expression leaf, every symbol assumption and every bound including endpoint openness. These reviews retain all ordinary mathematics, original-domain, source, condition, scope, format and completion obligations. Unselected receipts and prior negative reviews remain audit and cannot conceal an unauthorized operation or an unknown historical relation. A local calculation only establishes its submitted operation on its submitted domain; it never establishes the original source, whole judgment or permission to display its result. Necessary visible corrections, conditions and requested grounds keep their ordinary inventory and computation-certificate responsibilities.

Two bounded repair qualifications remain distinct. A draft-only rewrite requires two complete reviews, no unknown, all static receipt/source/domain/condition and historical authorization checks passing, and failures confined to mathematics, scope, format or judgment relation. In each review, a failing private judgment relation qualifies only when that same claim's mathematics also fails. It grants no new calculation task or budget. A source/task repair instead requires both complete reviews to confirm source and task-translation failure for the same already permitted operation, with authorization and original-domain/condition checks passing and all remaining failures within that repair's closed categories. Its existing host grant permits only the corrected translation of that same operation and operator under the original domain and learner route. Neither qualification releases the old draft, clears private hard failures or resets any counter. A new complete draft requires fresh whole-answer review; the old negative packet remains rejected. Same-visible-text evidence replacement is confined to the explicit source/task grant. Missing coverage, unknown evidence, operation or condition failures and aborted private review do not gain either repair qualification.

The original public calculation-parts path remains separate: immutable result rendering requires already admitted display work and every complete source, domain and scope check. Successful private verification neither requires visible receipt rendering nor grants it. Structure, hashes and receipt success alone never certify a verdict or its support.


### 构成字段

`profile`, `source_binding`, `draft`, `review_receipts`, `attempt_limit`, `release_record`.

### 权威等级

Skill-owned runtime concept; trusted host configuration and exact local records govern its operational state. Model prose cannot authorize activation or spending.

### 生命周期规则

Created by the configured host, bound to its source and allowance, retained across the documented recovery boundary, and closed through its owner. Failed and unknown records remain evidence.

### 允许的变化

Append new bound evidence and settlements under the same scope. Change a candidate through a fresh validated private-stage revision without rewriting historical receipts.

### 禁止的变化

Do not erase history, infer success from missing evidence, expand scope from learner prose, reset used allowance, or call unresolved drafts verified.

### 不得混淆

It is not the deterministic HARD_LOCK renderer, a proof of all mathematics, or an installation claim.

### 完成关系

A local successful record completes only its specified operation. It does not establish the entire coaching goal, installation, or measured model improvement.

### 机器绑定

Global identity `personal:math-coach#dsh_delivery_gate`. Carriers: scripts/windows-dsh-runtime/plugin.mjs; output-gate.mjs; stream-gate.mjs; session-gate.mjs. The receiver binds their exact bytes in its runtime record.

## `dsh_request_budget`

### 简要定义

A persistent allowance for all provider requests in one explicitly configured dedicated DSH process.

### 规范定义

Transport admission reserves before sending each request. Known valid usage settles once; unknown usage keeps the conservative reservation. Replay retains prior charges and overage halts. The exclusive owner prevents concurrent writers. Collector intent records do not replace transport accounting.

### 构成字段

`limits`, `admissions`, `settlements`, `unknown_charges`, `owner_lock`, `halt_state`.

### 权威等级

Skill-owned runtime concept; trusted host configuration and exact local records govern its operational state. Model prose cannot authorize activation or spending.

### 生命周期规则

Created by the configured host, bound to its source and allowance, retained across the documented recovery boundary, and closed through its owner. Failed and unknown records remain evidence.

### 允许的变化

Append new bound evidence and settlements under the same scope. Change a candidate through a fresh validated private-stage revision without rewriting historical receipts.

### 禁止的变化

Do not erase history, infer success from missing evidence, expand scope from learner prose, reset used allowance, or call unresolved drafts verified.

### 不得混淆

It is not the shared evaluation authorization, a new allowance after restart, a mathematical verdict, or a cross-provider desktop budget.

### 完成关系

A local successful record completes only its specified operation. It does not establish the entire coaching goal, installation, or measured model improvement.

### 机器绑定

Global identity `personal:math-coach#dsh_request_budget`. Carriers: scripts/windows-dsh-runtime/budget-journal.cjs; persistent-guard.cjs; runtime-host.mjs. The receiver binds their exact bytes in its runtime record.
