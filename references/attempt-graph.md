# Attempt Graph contract

## Closed vocabularies

Node kinds:

`problem`, `goal`, `subgoal`, `strategy`, `claim`, `operation`, `result`, `obstacle`, `insight`, `question`, `checkpoint`, `merge`

This is the storage vocabulary, not an actor allowlist. In `HARD_LOCK`, Coach may create only `obstacle`, `question`, and `checkpoint` nodes; in particular, it may not create a `merge` node. A possible merge is represented by a `possibly_equivalent_to` edge until the user confirms it.

Node statuses:

`proposed`, `verified`, `refuted`, `unresolved`, `conditional`

Node origins:

`user`, `coach`, `tool`

Every user attempt node stores `attempt_role=local_step`,
`attempt_role=exploratory_idea`, or `attempt_role=conclusion` in bounded
metadata. A conclusion is always a `result`; changing `node_kind` cannot
downgrade it to a local claim.

An exploratory node also stores `idea_type`, `connection_target_id`,
`connection_reason`, and the closed `route_progress` classification. An
`auxiliary_claim` is a user `subgoal`; `strategy`, `generalization`,
`special_case`, `analogy`, `counterexample_test`, and `reduction` are user
`strategy` nodes. The Harness appends one user-origin `contributes_to` edge to
the cited existing node. It creates no branch automatically. Missing or invalid
connection data creates no node or edge.

Research incubation is a projection, not a graph patch. A targeted question,
obstacle map, or provisional conditional conjecture may reference only one or
two existing learner-owned nodes on the active branch. The Incubator may select
those validated IDs and a closed question code, but it may not create or
update a node, edge, membership, branch, status, completion assessment, or hint
state. A provisional conditional conjecture enters the graph only if the
learner confirms it, supplies their own connection reason, and resubmits it as
an `exploratory_idea`.

The first accepted substantive step on a branch receives an active dependency edge to that branch's verified `problem` node. A user `checkpoint` is a route-closure attestation, not a mathematical shortcut. The conclusion gate accepts it only when it is the latest user proof node, is verified, has a substantive predecessor, reaches `problem` through active dependency/resolution closure, and leaves no open obligation on the active branch. A rejected conclusion also creates a session-wide repair obstacle. The next claim does not inherit the failed result's dependency path, and no branch can submit another conclusion until a guarded, dependency-closed resolver clears that obstacle.

Edge kinds:

`derives_from`, `depends_on`, `supports`, `contradicts`, `blocks`, `resolves`, `alternative_to`, `refines`, `revisits`, `contributes_to`, `equivalent_to`, `possibly_equivalent_to`

Branch statuses:

`active`, `paused`, `exhausted`, `merged`

These are operational history, not mathematical route judgments. In
particular, `exhausted` means only that no continuation was recorded at that
time. Completion review separately uses `UNKNOWN`, `VALID_SO_FAR`,
`NEEDS_REPAIR`, `ROUTE_READY`, `VERIFIED_SOLVED`, or
`MATHEMATICALLY_BLOCKED`, and it may correct an earlier provisional judgment.
`MATHEMATICALLY_BLOCKED` requires a scoped obstruction that rules out every
continuation within that scope; a refuted node never supplies that conclusion
by itself.

## Append-only history

Never delete or overwrite a historical edge. A correction marks the old edge inactive, records a superseding event, and appends a replacement edge. Node status changes append events and keep timestamps. `possibly_equivalent_to` can be proposed without merging branches; only an explicit user graph action naming both that candidate edge and an associated non-default branch may add `equivalent_to` and mark the named branch `merged`. The current/default branch and branches unrelated to either candidate-edge endpoint are invalid merge targets.

The Coach-origin blocking edge of a rejected-conclusion repair obstacle is an exception to ordinary user edge correction: the local API refuses to invalidate it or replace another edge with a user-origin resolution. Its history remains append-only, and only a guarded Coach-origin `resolves` edge can satisfy it.

Completion assessments are a separate append-only projection tied to a hash of
turn and graph state. They do not rewrite nodes, edges, branches, or prior
assessments. A post-solution review may cite only IDs present in the frozen
projection used by its confirmed assessment.

Branch projections may update their current name, status, default selection, or recalled selection. Each such action must append an event containing the branch ID and the complete old/new values needed to replay the change. Creating, renaming, switching, pausing, revisiting, correcting, and confirming a merge must never be represented by an action name alone. The active/default branch cannot be paused until the learner switches to another branch.

## GraphPatch validation

Before a transaction, validate:

1. every referenced node and branch exists either in SQLite or earlier in the same patch;
2. all kinds, statuses, origins, and edge types belong to the closed vocabularies;
3. Coach origin restrictions are satisfied for the current mode;
4. each status transition is allowed;
5. each non-problem node belongs to at least one branch;
6. directed dependency edges do not create a cycle;
7. a merge has explicit user confirmation;
8. IDs are generated by the Harness, not trusted from model text.

Commit the visible turn, node/edge changes, branch membership, and corresponding events in one SQLite transaction. Roll back all of them on any failure.

## Context selection

Build a new bounded context for every model call. Include:

- policy version, mode, sealed state, and exact problem;
- global branch digest, at most 1500 estimated tokens;
- at most 24 nodes around the active branch;
- verified facts, refuted claims, and open obligations;
- five most recent visible turns;
- at most 12 nodes from one user-named old branch;
- current input.

The whole packet is limited to 12000 estimated tokens. Drop old visible turns first, then inactive-branch digest detail. Never drop mode, exact problem, current input, or open obligations. Do not load the entire event history.

An unresolved or conditional node is an open obligation unless an active `resolves` edge points to it from a verified resolver whose own active dependencies are closed. Context selection, branch obstacle counts, hint targeting, and the final conclusion gate use recursive fail-closed closure; a shallow verified label cannot hide an unresolved dependency. Inactive edges do not count, and any dependency/resolver cycle remains open.

## Local route-summary projection

The local summary selects exactly the active/default branch plus direct shared
predecessor nodes reached by active dependency, derivation, support, refine, or
contribution edges. It does not traverse arbitrary inactive branches and does
not mutate membership.

Only recorded learner text may be quoted. Stored `proposed` renders as
`unresolved`; other visible attempt statuses are `verified`, `refuted`,
`unresolved`, or `conditional`. The renderer may compute exact normalized
duplicates and the closed route status `UNKNOWN|VALID_SO_FAR|NEEDS_REPAIR`.
It may not infer a new derivation, a use of an unused condition, or a
`MATHEMATICALLY_BLOCKED` judgment.
