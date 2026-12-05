(function () {
  "use strict";

  function pureId(value) {
    if (typeof value === "number") return String(value);
    return typeof value === "string" ? value : "";
  }

  function buildTurnRequest(fields) {
    const raw = typeof fields.inputText === "string" ? fields.inputText : "";
    const common = {
      node_kind: pureId(fields.nodeKind),
      named_branch_id: pureId(fields.namedBranchId) || null
    };
    const kind = pureId(fields.kind);
    const body = { kind, content: raw, ...common };
    if (kind === "attempt") {
      body.attempt_role = pureId(fields.attemptRole) || "local_step";
      if (body.attempt_role === "exploratory_idea") {
        body.idea_type = pureId(fields.ideaType);
        body.connection_target_id = pureId(fields.connectionTargetId);
        body.connection_reason = typeof fields.connectionReason === "string" ?
          fields.connectionReason : "";
      }
    }
    const branchId = pureId(fields.branchId);
    if (branchId) body.branch_id = branchId;
    if (kind === "calculation" && fields.calculation && typeof fields.calculation === "object") {
      body.calculation = { ...fields.calculation };
    }
    if (kind === "reflection") {
      body.reflection_mode = pureId(fields.reflectionMode) || "experience_card";
      const title = typeof fields.experienceTitle === "string" ? fields.experienceTitle.trim() : "";
      if (body.reflection_mode === "research_incubation") {
        body.incubation_type = pureId(fields.incubationType);
        const rawAnchors = typeof fields.incubationAnchorIds === "string" ?
          fields.incubationAnchorIds : "";
        body.anchor_node_ids = rawAnchors.split(/[\s,，;；]+/).map((value) => value.trim()).filter(Boolean);
      } else {
        if (title) body.experience_title = title;
      }
    }
    return body;
  }

  function buildConfirmMergeRequest(edgeId, branchId) {
    const edge = pureId(edgeId);
    const branch = pureId(branchId);
    if (!edge || !branch) return null;
    return { action: "confirm_merge", edge_id: edge, branch_id: branch };
  }

  function mergeBranchIdsForEdge(edge, nodes, memberships, branches, currentBranchId) {
    if (!edge || typeof edge !== "object") return [];
    const sourceId = pureId(edge.source_node_id || edge.source_id || edge.from_node_id || edge.source);
    const targetId = pureId(edge.target_node_id || edge.target_id || edge.to_node_id || edge.target);
    const endpointIds = new Set([sourceId, targetId].filter(Boolean));
    const branchById = new Map((Array.isArray(branches) ? branches : []).filter((branch) => {
      return branch && typeof branch === "object" && pureId(branch.id);
    }).map((branch) => [pureId(branch.id), branch]));
    const associated = [];
    const endpointsWithMembership = new Set();
    for (const membership of Array.isArray(memberships) ? memberships : []) {
      if (!membership || typeof membership !== "object" || membership.active === false) continue;
      const nodeId = pureId(membership.node_id);
      if (endpointIds.has(nodeId)) {
        endpointsWithMembership.add(nodeId);
        associated.push(pureId(membership.branch_id));
      }
    }
    for (const node of Array.isArray(nodes) ? nodes : []) {
      if (!node || typeof node !== "object" || !endpointIds.has(pureId(node.id)) ||
          endpointsWithMembership.has(pureId(node.id))) continue;
      associated.push(pureId(node.branch_id || node.branch));
    }
    const current = pureId(currentBranchId);
    return [...new Set(associated)].filter((branchId) => {
      const branch = branchById.get(branchId);
      const status = branch ? pureId(branch.status) : "";
      return Boolean(branchId) && branchId !== "unassigned" && branchId !== current &&
        Boolean(branch) && status !== "active" && status !== "merged";
    });
  }

  if (typeof module !== "undefined" && module.exports) {
    module.exports = { buildTurnRequest, buildConfirmMergeRequest, mergeBranchIdsForEdge };
    return;
  }

  const fragment = new URLSearchParams(window.location.hash.slice(1));
  const accessToken = ( fragment.get("token") || "" );
  const surfaceRole = fragment.get("role") === "learner" ||
    window.location.pathname.startsWith("/learner/") ? "learner" : "manager";
  const initialSessionId = fragment.get("session") || "";
  window.history.replaceState(null, "", `${window.location.pathname}${window.location.search}`);

  const NS = "http://www.w3.org/2000/svg";
  const TERMINAL_JOB_STATES = new Set(["completed", "failed", "cancelled"]);
  const EDGE_TYPES = new Set([
    "derives_from", "depends_on", "supports", "contradicts", "blocks", "resolves",
    "alternative_to", "refines", "revisits", "contributes_to", "equivalent_to",
    "possibly_equivalent_to"
  ]);
  const MODE_HARD = "HARD_LOCK";
  const MODE_HINT = "HINT_ONCE";
  const MODE_REVIEW = "POST_SOLUTION_REVIEW";
  const AUTO_POLL_WINDOW_MS = 330000;
  const JOB_POLL_INTERVAL_MS = 1000;

  const state = {
    problemId: "",
    sessionId: initialSessionId,
    role: surfaceRole,
    mode: MODE_HARD,
    sealed: false,
    busy: false,
    pollingJob: false,
    currentJobId: "",
    snapshot: null,
    safeItems: [],
    nodes: [],
    edges: [],
    branches: [],
    memberships: [],
    activeBranchId: "",
    mergeCandidates: new Map(),
    completionAssessment: null
  };

  const el = {
    tokenWarning: document.getElementById("tokenWarning"),
    hintNotice: document.getElementById("hintNotice"),
    modeBadge: document.getElementById("modeBadge"),
    sessionState: document.getElementById("sessionState"),
    exitButton: document.getElementById("exitButton"),
    problemForm: document.getElementById("problemForm"),
    problemStatement: document.getElementById("problemStatement"),
    problemIdLabel: document.getElementById("problemIdLabel"),
    sessionIdLabel: document.getElementById("sessionIdLabel"),
    attemptSection: document.getElementById("attemptSection"),
    turnForm: document.getElementById("turnForm"),
    turnKind: document.getElementById("turnKind"),
    attemptRole: document.getElementById("attemptRole"),
    nodeKind: document.getElementById("nodeKind"),
    namedBranchSelect: document.getElementById("namedBranchSelect"),
    turnContent: document.getElementById("turnContent"),
    submitTurn: document.getElementById("submitTurn"),
    routeSummaryButton: document.getElementById("routeSummaryButton"),
    createLearnerLinkButton: document.getElementById("createLearnerLinkButton"),
    revokeLearnerLinkButton: document.getElementById("revokeLearnerLinkButton"),
    managerHintButton: document.getElementById("managerHintButton"),
    loadAuditButton: document.getElementById("loadAuditButton"),
    learnerLink: document.getElementById("learnerLink"),
    permissionAudit: document.getElementById("permissionAudit"),
    calculationFields: document.getElementById("calculationFields"),
    anchorNode: document.getElementById("anchorNode"),
    calculationEngine: document.getElementById("calculationEngine"),
    wolframFields: document.getElementById("wolframFields"),
    wolframVariableFields: document.getElementById("wolframVariableFields"),
    calculationOperation: document.getElementById("calculationOperation"),
    calculationExpression: document.getElementById("calculationExpression"),
    calculationVariable: document.getElementById("calculationVariable"),
    calculationValue: document.getElementById("calculationValue"),
    reflectionFields: document.getElementById("reflectionFields"),
    reflectionMode: document.getElementById("reflectionMode"),
    experienceCardFields: document.getElementById("experienceCardFields"),
    researchIncubationFields: document.getElementById("researchIncubationFields"),
    incubationType: document.getElementById("incubationType"),
    incubationAnchorIds: document.getElementById("incubationAnchorIds"),
    ideaFields: document.getElementById("ideaFields"),
    ideaType: document.getElementById("ideaType"),
    connectionTargetId: document.getElementById("connectionTargetId"),
    connectionReason: document.getElementById("connectionReason"),
    experienceTitle: document.getElementById("experienceTitle"),
    refreshButton: document.getElementById("refreshButton"),
    receiptBanner: document.getElementById("receiptBanner"),
    receiptDetail: document.getElementById("receiptDetail"),
    resumeJobButton: document.getElementById("resumeJobButton"),
    statusBanner: document.getElementById("statusBanner"),
    transcript: document.getElementById("transcript"),
    safeMessageTemplate: document.getElementById("safeMessageTemplate"),
    graphLayer: document.getElementById("graphLayer"),
    attemptGraph: document.getElementById("attemptGraph"),
    graphEmpty: document.getElementById("graphEmpty"),
    branchSelect: document.getElementById("branchSelect"),
    branchName: document.getElementById("branchName"),
    branchCreateForm: document.getElementById("branchCreateForm"),
    newBranchName: document.getElementById("newBranchName"),
    branchFromNode: document.getElementById("branchFromNode"),
    branchSwitchForm: document.getElementById("branchSwitchForm"),
    branchRenameForm: document.getElementById("branchRenameForm"),
    branchPauseForm: document.getElementById("branchPauseForm"),
    edgeCorrectionForm: document.getElementById("edgeCorrectionForm"),
    edgeSelect: document.getElementById("edgeSelect"),
    edgeSource: document.getElementById("edgeSource"),
    edgeTarget: document.getElementById("edgeTarget"),
    edgeType: document.getElementById("edgeType"),
    mergeForm: document.getElementById("mergeForm"),
    mergeSelect: document.getElementById("mergeSelect"),
    mergeBranchSelect: document.getElementById("mergeBranchSelect"),
    mergeCandidateNote: document.getElementById("mergeCandidateNote"),
    experienceCards: document.getElementById("experienceCards"),
    completionPolicy: document.getElementById("completionPolicy"),
    completionReviewButton: document.getElementById("completionReviewButton"),
    completionStatus: document.getElementById("completionStatus"),
    completionConfirmation: document.getElementById("completionConfirmation"),
    completionBoundaryCheck: document.getElementById("completionBoundaryCheck"),
    confirmCompletionReviewButton: document.getElementById("confirmCompletionReviewButton"),
    postSolutionReview: document.getElementById("postSolutionReview"),
    postSolutionReviewBody: document.getElementById("postSolutionReviewBody")
  };

  function setStatus(message, tone) {
    el.statusBanner.textContent = message;
    el.statusBanner.className = "status-banner";
    if (tone === "error" || tone === "success") {
      el.statusBanner.classList.add(tone);
    }
  }

  function setReceipt(visible, detail) {
    el.receiptBanner.hidden = !visible;
    if (detail) {
      el.receiptDetail.textContent = detail;
    }
  }

  function setBusy(busy) {
    state.busy = Boolean(busy) || Boolean(state.currentJobId);
    const learner = state.role === "learner";
    const enabled = learner && Boolean(state.sessionId) && !state.sealed &&
      !state.busy && Boolean(accessToken);
    el.turnKind.disabled = !enabled;
    el.attemptRole.disabled = !enabled || el.turnKind.value !== "attempt";
    el.nodeKind.disabled = !enabled || (
      el.turnKind.value === "attempt" && el.attemptRole.value === "conclusion"
    );
    const ideaEnabled = enabled && el.turnKind.value === "attempt" &&
      el.attemptRole.value === "exploratory_idea";
    el.ideaType.disabled = !ideaEnabled;
    el.connectionTargetId.disabled = !ideaEnabled;
    el.connectionReason.disabled = !ideaEnabled;
    el.namedBranchSelect.disabled = !enabled || state.branches.length < 2;
    el.turnContent.disabled = !enabled;
    el.experienceTitle.disabled = !enabled;
    el.reflectionMode.disabled = !enabled || el.turnKind.value !== "reflection";
    const incubationEnabled = enabled && el.turnKind.value === "reflection" &&
      el.reflectionMode.value === "research_incubation";
    el.incubationType.disabled = !incubationEnabled;
    el.incubationAnchorIds.disabled = !incubationEnabled;
    el.submitTurn.disabled = !enabled;
    el.routeSummaryButton.disabled = !enabled;
    el.refreshButton.disabled = !state.sessionId || state.busy || !accessToken;
    el.exitButton.disabled = state.role !== "manager" || !state.sessionId ||
      state.sealed || state.busy || !accessToken;
    el.problemStatement.disabled = state.role !== "manager" || state.busy ||
      Boolean(state.sessionId) || !accessToken;
    const problemSubmit = el.problemForm.querySelector("button[type='submit']");
    problemSubmit.disabled = state.role !== "manager" || state.busy ||
      Boolean(state.sessionId) || !accessToken;
    el.createLearnerLinkButton.disabled = state.role !== "manager" ||
      !state.sessionId || state.busy || !accessToken;
    el.revokeLearnerLinkButton.disabled = state.role !== "manager" ||
      !state.sessionId || state.busy || !accessToken;
    el.managerHintButton.disabled = state.role !== "manager" ||
      !state.sessionId || state.sealed || state.busy || !accessToken;
    el.loadAuditButton.disabled = state.role !== "manager" ||
      state.busy || !accessToken;
    const canResume = Boolean(state.currentJobId) && !state.pollingJob && Boolean(accessToken);
    el.resumeJobButton.hidden = !canResume;
    el.resumeJobButton.disabled = !canResume;
    const completionEnabled = state.role === "manager" && Boolean(state.sessionId) && !state.sealed &&
      state.mode === MODE_HARD && !state.busy && Boolean(accessToken);
    el.completionPolicy.disabled = !completionEnabled;
    el.completionReviewButton.disabled = !completionEnabled;
    el.confirmCompletionReviewButton.disabled = !completionEnabled ||
      !state.completionAssessment ||
      state.completionAssessment.requires_confirmation !== true ||
      !el.completionBoundaryCheck.checked;
    updateGraphControlState();
    if (state.snapshot) renderExperienceCards(state.snapshot);
  }

  function setMode(mode, sealed) {
    state.mode = mode === MODE_HINT ? MODE_HINT : (mode === MODE_REVIEW ? MODE_REVIEW : MODE_HARD);
    state.sealed = Boolean(sealed) || mode === "SEALED" || mode === MODE_REVIEW;
    el.modeBadge.className = "mode-badge";
    if (state.mode === MODE_REVIEW) {
      el.modeBadge.textContent = MODE_REVIEW;
      el.modeBadge.classList.add("post-review");
      el.sessionState.textContent = "复盘已生成并封存";
      el.hintNotice.hidden = true;
    } else if (state.sealed) {
      el.modeBadge.textContent = "SEALED";
      el.modeBadge.classList.add("sealed");
      el.sessionState.textContent = "会话已封存";
      el.hintNotice.hidden = true;
    } else if (state.mode === MODE_HINT) {
      el.modeBadge.textContent = MODE_HINT;
      el.modeBadge.classList.add("hint-once");
      el.sessionState.textContent = "一次性提示检查中";
      el.hintNotice.hidden = false;
    } else {
      el.modeBadge.textContent = MODE_HARD;
      el.modeBadge.classList.add("hard-lock");
      el.sessionState.textContent = state.sessionId ? "训练中" : "尚未开始";
      el.hintNotice.hidden = true;
    }
    setBusy(state.busy);
  }

  function paintOnce() {
    return new Promise((resolve) => window.requestAnimationFrame(() => resolve()));
  }

  function safeHttpMessage(status) {
    if (status === 400) return "提交内容未通过输入检查，请补全具体步骤与依据。";
    if (status === 401 || status === 403) return "本地访问令牌无效，请从启动器重新打开。";
    if (status === 404) return "当前训练记录不存在，请刷新或重新开始。";
    if (status === 409) return "当前会话已有一项检查正在运行，请稍后再试。";
    if (status === 423) return "这个训练会话已经封存。";
    if (status >= 500) return "本轮检查未能安全完成，请把当前步骤再拆小一些。";
    return "本地请求未完成，请稍后重试。";
  }

  async function api(path, options) {
    const settings = options || {};
    const headers = {
      "Accept": "application/json",
      "X-Math-Coach-Token": accessToken
    };
    if (settings.body !== undefined) {
      headers["Content-Type"] = "application/json";
    }
    const response = await window.fetch(path, {
      method: settings.method || "GET",
      headers,
      body: settings.body === undefined ? undefined : JSON.stringify(settings.body),
      credentials: "omit",
      cache: "no-store",
      redirect: "error"
    });
    if (!response.ok) {
      const error = new Error(safeHttpMessage(response.status));
      error.status = response.status;
      throw error;
    }
    if (response.status === 204) {
      return {};
    }
    return response.json();
  }

  function firstString(value, keys) {
    if (!value || typeof value !== "object") return "";
    for (const key of keys) {
      if (typeof value[key] === "string" && value[key].trim()) {
        return value[key];
      }
    }
    return "";
  }

  function safeVisibleValue(payload) {
    if (!payload || typeof payload !== "object") return null;
    if (payload.safe_visible !== undefined) return payload.safe_visible;
    if (payload.visible_response !== undefined) return payload.visible_response;
    if (payload.safe_text !== undefined) return payload.safe_text;
    if (payload.result && typeof payload.result === "object" && payload.result.safe_visible !== undefined) {
      return payload.result.safe_visible;
    }
    if (payload.result && typeof payload.result === "object" && payload.result.visible_response !== undefined) {
      return payload.result.visible_response;
    }
    return null;
  }

  function safeItem(value, metadata) {
    const meta = metadata || {};
    if (typeof value === "string") {
      return {
        id: meta.id || "",
        text: value,
        kind: meta.kind || "feedback",
        detail: "",
        tone: meta.tone || "",
        time: meta.time || ""
      };
    }
    if (!value || typeof value !== "object") return null;
    const text = firstString(value, ["text", "message", "feedback"]);
    if (!text) return null;
    const kind = firstString(value, ["kind", "label", "code"]) || "feedback";
    const detail = firstString(value, ["detail", "reason", "calculation"]);
    const toneValue = firstString(value, ["tone", "role", "status"]);
    const tone = ["warning", "error", "user"].includes(toneValue) ? toneValue : "";
    const time = firstString(value, ["created_at", "time"]);
    return { id: meta.id || "", text, kind, detail, tone, time };
  }

  function collectSafeItems(value, metadata) {
    if (Array.isArray(value)) {
      return value.map((item, index) => safeItem(item, {
        ...(metadata || {}),
        id: metadata && metadata.id ? `${metadata.id}:${index}` : ""
      })).filter(Boolean);
    }
    if (value && typeof value === "object" && Array.isArray(value.messages)) {
      return value.messages.map((item, index) => safeItem(item, {
        ...(metadata || {}),
        id: metadata && metadata.id ? `${metadata.id}:${index}` : ""
      })).filter(Boolean);
    }
    const one = safeItem(value, metadata);
    return one ? [one] : [];
  }

  function safeItemsFromSnapshot(snapshot) {
    const direct = collectSafeItems(safeVisibleValue(snapshot), { id: "snapshot" });
    const messages = Array.isArray(snapshot && snapshot.messages) ? snapshot.messages : [];
    const messageItems = [];
    for (const message of messages) {
      if (!message || typeof message !== "object") continue;
      const visible = safeVisibleValue(message);
      if (visible === null) continue;
      const role = firstString(message, ["role"]);
      messageItems.push(...collectSafeItems(visible, {
        id: cleanId(message.turn_id) ? `turn:${cleanId(message.turn_id)}` : `message:${cleanId(message.seq)}:${role}`,
        kind: role === "coach" ? "feedback" : "user",
        tone: role === "user" ? "user" : "",
        time: firstString(message, ["created_at", "time"])
      }));
    }
    if (messageItems.length) return [...direct, ...messageItems];
    const turns = Array.isArray(snapshot && snapshot.turns) ? snapshot.turns : [];
    const items = [];
    for (const turn of turns) {
      if (!turn || typeof turn !== "object") continue;
      const visible = safeVisibleValue(turn);
      if (visible === null) continue;
      items.push(...collectSafeItems(visible, {
        id: cleanId(turn.id) ? `turn:${cleanId(turn.id)}` : `turn-seq:${cleanId(turn.seq)}`,
        time: firstString(turn, ["created_at", "time"])
      }));
    }
    return [...direct, ...items];
  }

  function safeItemKey(item) {
    return item.id || `${item.kind}\u0000${item.text}\u0000${item.detail}`;
  }

  function mergeSafeItems(items) {
    const merged = new Map(state.safeItems.map((item) => [safeItemKey(item), item]));
    for (const item of items) merged.set(safeItemKey(item), item);
    state.safeItems = [...merged.values()];
    renderSafeItems(state.safeItems);
  }

  function renderSafeItems(items) {
    el.transcript.replaceChildren();
    if (!items.length) {
      const empty = document.createElement("div");
      empty.className = "empty-state";
      const heading = document.createElement("h3");
      heading.textContent = "尚无可显示的安全反馈";
      const copy = document.createElement("p");
      copy.textContent = "提交一条包含具体做法和依据的尝试后，检查结果会出现在这里。";
      empty.append(heading, copy);
      el.transcript.append(empty);
      return;
    }
    for (const item of items) {
      const fragmentNode = el.safeMessageTemplate.content.cloneNode(true);
      const article = fragmentNode.querySelector("article");
      fragmentNode.querySelector(".message-kind").textContent = item.kind;
      fragmentNode.querySelector("time").textContent = item.time;
      fragmentNode.querySelector(".message-text").textContent = item.text;
      const detail = fragmentNode.querySelector(".message-detail");
      if (item.detail) {
        detail.textContent = item.detail;
        detail.hidden = false;
      }
      if (item.tone) article.classList.add(item.tone);
      el.transcript.append(fragmentNode);
    }
    el.transcript.scrollTop = el.transcript.scrollHeight;
  }

  function updateModeFrom(payload) {
    if (!payload || typeof payload !== "object") return;
    const session = payload.session && typeof payload.session === "object" ? payload.session : null;
    const mode = firstString(payload, ["mode", "lock_mode"]) || firstString(session, ["mode", "lock_mode"]);
    const status = firstString(payload, ["session_status", "status"]) || firstString(session, ["status"]);
    const sealed = status === "sealed" || status === "archived" || Boolean(payload.sealed) || Boolean(session && session.sealed);
    if (mode || sealed) setMode(mode || state.mode, sealed);
  }

  function graphData(snapshot) {
    const graph = snapshot && snapshot.graph && typeof snapshot.graph === "object" ? snapshot.graph : {};
    return {
      nodes: Array.isArray(graph.nodes) ? graph.nodes : (Array.isArray(snapshot && snapshot.nodes) ? snapshot.nodes : []),
      edges: Array.isArray(graph.edges) ? graph.edges : (Array.isArray(snapshot && snapshot.edges) ? snapshot.edges : []),
      branches: Array.isArray(graph.branches) ? graph.branches : (Array.isArray(snapshot && snapshot.branches) ? snapshot.branches : []),
      branchMembers: Array.isArray(graph.branch_members) ? graph.branch_members : (
        Array.isArray(snapshot && snapshot.branch_members) ? snapshot.branch_members : []
      )
    };
  }

  function cleanId(value) {
    if (typeof value === "number") return String(value);
    return typeof value === "string" ? value : "";
  }

  function nodeBranchId(node) {
    const memberships = state.memberships.filter((membership) => {
      return membership.active !== false && cleanId(membership.node_id) === cleanId(node.id);
    });
    if (memberships.length) {
      const active = memberships.find((membership) => cleanId(membership.branch_id) === state.activeBranchId);
      return cleanId((active || memberships[0]).branch_id);
    }
    return cleanId(node.branch_id || node.branch || "unassigned");
  }

  function nodeBranchIds(node) {
    const branchIds = state.memberships.filter((membership) => {
      return membership.active !== false && cleanId(membership.node_id) === cleanId(node.id);
    }).map((membership) => cleanId(membership.branch_id)).filter(Boolean);
    return branchIds.length ? [...new Set(branchIds)] : [nodeBranchId(node)];
  }

  function nodeLabel(node) {
    const fallback = `${firstString(node, ["kind", "type"]) || "node"} ${cleanId(node.id)}`;
    const origin = firstString(node, ["origin", "source"]);
    if (origin === "coach") return fallback;
    const label = firstString(node, ["safe_label", "label", "title", "text"]);
    const chosen = label || fallback;
    return chosen.length > 22 ? `${chosen.slice(0, 21)}…` : chosen;
  }

  function svgElement(name, attributes) {
    const node = document.createElementNS(NS, name);
    for (const [key, value] of Object.entries(attributes || {})) {
      node.setAttribute(key, String(value));
    }
    return node;
  }

  function branchOrder(data) {
    const declared = data.branches.map((branch) => cleanId(branch.id)).filter(Boolean);
    const discovered = data.nodes.flatMap(nodeBranchIds).filter(Boolean);
    return [...new Set([...declared, ...discovered, "unassigned"])].filter((id) => {
      return id !== "unassigned" || data.nodes.some((node) => nodeBranchId(node) === "unassigned");
    });
  }

  function renderGraph(data) {
    state.nodes = data.nodes.filter((node) => node && typeof node === "object" && cleanId(node.id));
    state.edges = data.edges.filter((edge) => edge && typeof edge === "object" && cleanId(edge.id));
    state.branches = data.branches.filter((branch) => branch && typeof branch === "object" && cleanId(branch.id));
    state.memberships = data.branchMembers.filter((membership) => {
      return membership && typeof membership === "object" && cleanId(membership.node_id) && cleanId(membership.branch_id);
    });
    el.graphLayer.replaceChildren();
    el.graphEmpty.hidden = state.nodes.length > 0;

    const branchIds = branchOrder({ nodes: state.nodes, branches: state.branches });
    const laneHeight = 120;
    const width = Math.max(720, 155 + Math.max(1, ...branchIds.map((branchId) => {
      return state.nodes.filter((node) => nodeBranchIds(node).includes(branchId)).length;
    })) * 145);
    const height = Math.max(420, 70 + Math.max(1, branchIds.length) * laneHeight);
    el.attemptGraph.setAttribute("viewBox", `0 0 ${width} ${height}`);
    el.attemptGraph.style.minWidth = `${Math.min(1320, width)}px`;
    el.attemptGraph.style.height = `${Math.min(780, height)}px`;

    const positions = new Map();
    branchIds.forEach((branchId, laneIndex) => {
      const y = 68 + laneIndex * laneHeight;
      const branch = state.branches.find((item) => cleanId(item.id) === branchId);
      const name = firstString(branch, ["name", "label", "title"]) || branchId;
      const guide = svgElement("line", { x1: 90, y1: y, x2: width - 25, y2: y, class: "branch-guide" });
      const label = svgElement("text", { x: 12, y: y + 4, class: "branch-label" });
      label.textContent = name.length > 12 ? `${name.slice(0, 11)}…` : name;
      el.graphLayer.append(guide, label);

      const laneNodes = state.nodes.filter((node) => nodeBranchIds(node).includes(branchId));
      laneNodes.forEach((node, index) => {
        const id = cleanId(node.id);
        const locations = positions.get(id) || [];
        locations.push({ x: 115 + index * 145, y, branchId });
        positions.set(id, locations);
      });
    });

    const incoming = new Map();
    for (const edge of state.edges) {
      const targetId = cleanId(edge.target_node_id || edge.target_id || edge.to_node_id || edge.target);
      incoming.set(targetId, (incoming.get(targetId) || 0) + 1);
    }

    for (const edge of state.edges) {
      const sourceId = cleanId(edge.source_node_id || edge.source_id || edge.from_node_id || edge.source);
      const targetId = cleanId(edge.target_node_id || edge.target_id || edge.to_node_id || edge.target);
      const sourceLocations = positions.get(sourceId) || [];
      const targetLocations = positions.get(targetId) || [];
      if (!sourceLocations.length || !targetLocations.length) continue;
      let source = sourceLocations[0];
      let target = targetLocations[0];
      const shared = sourceLocations.find((left) => targetLocations.some((right) => right.branchId === left.branchId));
      if (shared) {
        source = shared;
        target = targetLocations.find((right) => right.branchId === shared.branchId) || target;
      }
      const line = svgElement("path", {
        d: `M ${source.x + 52} ${source.y} C ${source.x + 78} ${source.y}, ${target.x - 30} ${target.y}, ${target.x - 4} ${target.y}`,
        class: `graph-edge${edge.active === false ? " inactive" : ""}`
      });
      const relation = firstString(edge, ["kind", "type", "edge_type", "relation"]);
      const title = svgElement("title");
      title.textContent = relation || "relation";
      line.append(title);
      el.graphLayer.append(line);
    }

    for (const node of state.nodes) {
      const id = cleanId(node.id);
      const nodePositions = positions.get(id) || [];
      if (!nodePositions.length) continue;
      const origin = firstString(node, ["origin", "source"]);
      const status = firstString(node, ["status"]);
      const kind = firstString(node, ["kind", "type"]);
      const commonObstacle = kind === "obstacle" && ((incoming.get(id) || 0) > 1 || node.common === true);
      for (const position of nodePositions) {
        const group = svgElement("g", {
          class: `graph-node ${["user", "coach", "tool"].includes(origin) ? origin : "user"} ${status || "unresolved"} ${kind || ""}`,
          transform: `translate(${position.x - 4}, ${position.y - 30})`,
          tabindex: "0",
          role: "group",
          "aria-label": `${nodeLabel(node)}，${origin || "unknown"}，${status || "unresolved"}`
        });
        if (kind === "merge") {
          group.append(svgElement("polygon", { points: "52,0 104,30 52,60 0,30" }));
        } else {
          group.append(svgElement("rect", { x: 0, y: 0, width: 104, height: 60, rx: 7 }));
        }
        const title = svgElement("text", { x: 9, y: 24, class: "node-title" });
        title.textContent = nodeLabel(node);
        const meta = svgElement("text", { x: 9, y: 44, class: "node-meta" });
        meta.textContent = `${kind || "node"} · ${status || "unresolved"}`;
        group.append(title, meta);
        if (commonObstacle) {
          const marker = svgElement("circle", { cx: 99, cy: 5, r: 10, class: "common-marker" });
          const markerText = svgElement("text", { x: 99, y: 8, class: "common-marker-text" });
          markerText.textContent = "共";
          group.append(marker, markerText);
        }
        el.graphLayer.append(group);
      }
    }

    populateGraphControls();
  }

  function replaceOptions(select, items, placeholder) {
    select.replaceChildren();
    if (!items.length) {
      const option = document.createElement("option");
      option.value = "";
      option.textContent = placeholder;
      select.append(option);
      return;
    }
    for (const item of items) {
      const option = document.createElement("option");
      option.value = item.value;
      option.textContent = item.label;
      select.append(option);
    }
  }

  function populateGraphControls() {
    const branchItems = state.branches.map((branch) => ({
      value: cleanId(branch.id),
      label: `${firstString(branch, ["name", "label", "title"]) || cleanId(branch.id)} · ${firstString(branch, ["status"]) || "active"}`
    }));
    replaceOptions(el.branchSelect, branchItems, "暂无分支");

    const nodeItems = state.nodes.map((node) => ({ value: cleanId(node.id), label: nodeLabel(node) }));
    replaceOptions(el.edgeSource, nodeItems, "暂无节点");
    replaceOptions(el.edgeTarget, nodeItems, "暂无节点");
    replaceOptions(el.branchFromNode, [{ value: "", label: "从空路线开始" }, ...nodeItems], "从空路线开始");

    const edgeItems = state.edges.map((edge) => {
      const source = cleanId(edge.source_node_id || edge.source_id || edge.from_node_id || edge.source);
      const target = cleanId(edge.target_node_id || edge.target_id || edge.to_node_id || edge.target);
      const relation = firstString(edge, ["kind", "type", "edge_type", "relation"]);
      return { value: cleanId(edge.id), label: `${source} —${relation || "relation"}→ ${target}` };
    });
    replaceOptions(el.edgeSelect, edgeItems, "暂无连线");

    state.mergeCandidates = new Map();
    const mergeItems = state.edges.filter((edge) => {
      return firstString(edge, ["kind", "type", "edge_type", "relation"]) === "possibly_equivalent_to" && edge.active !== false;
    }).map((edge) => {
      const edgeId = cleanId(edge.id);
      const source = cleanId(edge.source_node_id || edge.source_id || edge.from_node_id || edge.source);
      const target = cleanId(edge.target_node_id || edge.target_id || edge.to_node_id || edge.target);
      const branchItems = mergeBranchIdsForEdge(
        edge, state.nodes, state.memberships, state.branches, state.activeBranchId
      ).map((branchId) => {
        const branch = state.branches.find((item) => cleanId(item.id) === branchId);
        return {
          value: branchId,
          label: `${firstString(branch, ["name", "label", "title"]) || branchId} · ${branchId}`
        };
      });
      if (!edgeId || !branchItems.length) return null;
      state.mergeCandidates.set(edgeId, { edgeId, source, target, branchItems });
      return { value: edgeId, label: `${source} ↔ ${target} · ${branchItems.length} 条关联分支` };
    }).filter(Boolean);
    replaceOptions(
      el.mergeSelect,
      mergeItems.length ? [{ value: "", label: "请选择候选关系" }, ...mergeItems] : [],
      "暂无可确认的候选"
    );
    updateMergeCandidateUI();
    const previousBranches = branchItems.filter((item) => item.value !== state.activeBranchId);
    replaceOptions(
      el.namedBranchSelect,
      [{ value: "", label: "不带入旧分支" }, ...previousBranches],
      "没有其他分支"
    );
    if (state.activeBranchId && branchItems.some((item) => item.value === state.activeBranchId)) {
      el.branchSelect.value = state.activeBranchId;
    }
    updateGraphControlState();
  }

  function updateMergeCandidateUI() {
    const mergeChoice = state.mergeCandidates.get(el.mergeSelect.value);
    if (!mergeChoice) {
      replaceOptions(el.mergeBranchSelect, [], "先选择候选关系");
      el.mergeCandidateNote.textContent = "候选边只允许合并与其端点相连、且不是当前默认分支的其他分支。";
      updateGraphControlState();
      return;
    }
    replaceOptions(
      el.mergeBranchSelect,
      [{ value: "", label: "请选择待合并分支" }, ...mergeChoice.branchItems],
      "没有可合并分支"
    );
    el.mergeCandidateNote.textContent = `候选边 ${mergeChoice.source} ↔ ${mergeChoice.target}；下列分支均与端点相连，当前默认分支已过滤。`;
    updateGraphControlState();
  }

  function updateGraphControlState() {
    const enabled = Boolean(state.sessionId) && !state.sealed && !state.busy && Boolean(accessToken);
    const hasBranches = enabled && state.branches.length > 0;
    const hasNodes = enabled && state.nodes.length > 0;
    const hasEdges = enabled && state.edges.length > 0;
    const hasMerges = enabled && state.mergeCandidates.size > 0;
    const selectedMerge = state.mergeCandidates.get(el.mergeSelect.value);
    const validMergeBranch = Boolean(selectedMerge) && selectedMerge.branchItems.some((item) => {
      return item.value === el.mergeBranchSelect.value;
    });
    el.branchSelect.disabled = !hasBranches;
    el.branchName.disabled = !hasBranches;
    el.newBranchName.disabled = !enabled;
    el.branchFromNode.disabled = !enabled;
    el.branchCreateForm.querySelector("button").disabled = !enabled;
    el.branchSwitchForm.querySelector("button").disabled = !hasBranches;
    el.branchRenameForm.querySelector("button").disabled = !hasBranches;
    el.branchPauseForm.querySelector("button").disabled = !hasBranches ||
      el.branchSelect.value === state.activeBranchId;
    el.edgeSelect.disabled = !hasEdges;
    el.edgeSource.disabled = !hasNodes;
    el.edgeTarget.disabled = !hasNodes;
    el.edgeType.disabled = !hasEdges;
    el.edgeCorrectionForm.querySelector("button").disabled = !hasEdges || !hasNodes;
    el.mergeSelect.disabled = !hasMerges;
    el.mergeBranchSelect.disabled = !hasMerges || !selectedMerge;
    el.mergeForm.querySelector("button").disabled = !hasMerges || !validMergeBranch;
  }

  function renderExperienceCards(snapshot) {
    const cardMap = new Map();
    const addCards = (items, currentProblem) => {
      if (!Array.isArray(items)) return;
      for (const item of items) {
        if (!item || typeof item !== "object") continue;
        const id = cleanId(item.id);
        if (!id) continue;
        cardMap.set(id, { ...item, current_problem: currentProblem || item.current_problem === true });
      }
    };
    addCards(snapshot && snapshot.experience_cards, false);
    addCards(snapshot && snapshot.current_experience_cards, true);
    addCards(snapshot && snapshot.pending_experience_cards, true);
    const cards = Array.from(cardMap.values());
    el.experienceCards.replaceChildren();
    if (!cards.length) {
      const empty = document.createElement("p");
      empty.className = "empty-copy";
      empty.textContent = "暂无可用经验卡。";
      el.experienceCards.append(empty);
      return;
    }
    for (const card of cards) {
      if (!card || typeof card !== "object") continue;
      const id = cleanId(card.id);
      const title = firstString(card, ["title", "safe_title"]);
      if (!id || !title) continue;
      const row = document.createElement("div");
      row.className = "experience-card";
      const label = document.createElement("span");
      label.textContent = title;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "small-button";
      if (card.current_problem === true && card.status === "pending") {
        button.textContent = "确认经验卡";
        button.disabled = state.sealed || state.busy;
        button.addEventListener("click", () => confirmExperienceCard(id));
      } else if (card.current_problem === true) {
        button.textContent = "已确认";
        button.disabled = true;
      } else {
        button.textContent = card.attached === true ? "已带入" : "带入本题";
        button.disabled = card.attached === true || state.sealed || state.busy;
        button.addEventListener("click", () => attachExperienceCard(id));
      }
      row.append(label, button);
      el.experienceCards.append(row);
    }
  }

  function renderCompletionAssessment(assessment) {
    if (!assessment || typeof assessment !== "object") {
      state.completionAssessment = null;
      el.completionStatus.textContent = "尚未请求完成检查。";
      el.completionConfirmation.hidden = true;
      el.completionBoundaryCheck.checked = false;
      return;
    }
    const normalized = {
      assessment_id: pureId(assessment.assessment_id || assessment.id),
      policy: pureId(assessment.policy),
      completion_status: pureId(assessment.completion_status),
      route_id: pureId(assessment.route_id),
      issue_code: pureId(assessment.issue_code),
      requires_confirmation: assessment.requires_confirmation === true,
      graph_snapshot_sha256: pureId(assessment.graph_snapshot_sha256)
    };
    state.completionAssessment = normalized;
    const labels = {
      ROUTE_READY: "完成检查：ROUTE_READY（宽松标准）。",
      VERIFIED_SOLVED: "完成检查：VERIFIED_SOLVED（严格标准）。",
      NOT_COMPLETE: `完成检查：尚未通过；问题码 ${normalized.issue_code || "INSUFFICIENT_EVIDENCE"}。`
    };
    el.completionStatus.textContent = labels[normalized.completion_status] ||
      "完成检查返回了无法识别的封闭状态。";
    el.completionConfirmation.hidden = !normalized.requires_confirmation;
    if (!normalized.requires_confirmation) el.completionBoundaryCheck.checked = false;
    setBusy(state.busy);
  }

  function renderPostSolutionReview(snapshot) {
    const review = snapshot && snapshot.post_solution_review;
    const allowed = state.mode === MODE_REVIEW && review && typeof review === "object" &&
      typeof review.visible_review === "string";
    el.postSolutionReview.hidden = !allowed;
    el.postSolutionReviewBody.textContent = allowed ? review.visible_review : "";
  }

  function acceptSnapshot(snapshot) {
    state.snapshot = snapshot;
    const session = snapshot && snapshot.session && typeof snapshot.session === "object" ? snapshot.session : {};
    state.activeBranchId = cleanId(session.default_branch_id || snapshot.default_branch_id);
    updateModeFrom(snapshot);
    mergeSafeItems(safeItemsFromSnapshot(snapshot));
    renderGraph(graphData(snapshot));
    renderExperienceCards(snapshot);
    renderCompletionAssessment(snapshot && snapshot.completion_assessment);
    renderPostSolutionReview(snapshot);
  }

  function sessionEndpoint(suffix) {
    const id = encodeURIComponent(state.sessionId);
    if (state.role === "learner") return `/learner/api/sessions/${id}${suffix}`;
    return `/manager/api/sessions/${id}${suffix}`;
  }

  async function loadSnapshot() {
    if (!state.sessionId) return;
    try {
      const snapshot = await api(sessionEndpoint("/snapshot"));
      acceptSnapshot(snapshot);
    } catch (error) {
      setStatus(error.message, "error");
    }
  }

  function getId(payload, keys) {
    const direct = firstString(payload, keys);
    if (direct) return direct;
    if (payload && payload.result && typeof payload.result === "object") {
      return firstString(payload.result, keys);
    }
    return "";
  }

  async function createProblem(event) {
    event.preventDefault();
    if (!accessToken || state.busy || state.sessionId) return;
    const statement = el.problemStatement.value.trim();
    if (!statement) {
      setStatus("请先填写完整题目。", "error");
      return;
    }
    setBusy(true);
    state.safeItems = [];
    setReceipt(true, "正在检查题目是否属于数学问题、题意是否完整，以及题设是否可可靠接受。");
    await paintOnce();
    try {
      const problem = await api("/manager/api/problems", { method: "POST", body: { statement } });
      state.problemId = getId(problem, ["problem_id", "id"]);
      if (!state.problemId) throw new Error("题目已保存，但后端没有返回题目标识。");
      el.problemIdLabel.textContent = state.problemId;
      const initializationStatus = firstString(problem, ["initialization_status", "review_status"]);
      if (initializationStatus !== "READY") {
        state.safeItems.push({
          role: "coach",
          safe_visible: safeText(problem) || "题目初始化未通过，本次训练不会开始。",
        });
        renderSafeConversation();
        setStatus(safeText(problem) || "题目初始化未通过，本次训练不会开始。", "error");
        return;
      }
      const session = await api(`/manager/api/problems/${encodeURIComponent(state.problemId)}/sessions`, { method: "POST", body: {} });
      state.sessionId = getId(session, ["session_id", "id"]);
      if (!state.sessionId) throw new Error("会话已建立，但后端没有返回会话标识。");
      el.sessionIdLabel.textContent = state.sessionId;
      el.attemptSection.setAttribute("aria-disabled", "false");
      setMode(MODE_HARD, false);
      setStatus("HARD_LOCK 会话已建立。请提交你的第一步和理由。", "success");
      updateModeFrom(session);
      await loadSnapshot();
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      setReceipt(false);
      setBusy(false);
    }
  }

  function turnPayload(raw) {
    const kind = el.turnKind.value;
    let calculation = null;
    if (kind === "calculation") {
      calculation = {
        anchor_node_id: el.anchorNode.value.trim(),
        engine: el.calculationEngine.value,
        operation: el.calculationEngine.value === "python" ? "evaluate" : el.calculationOperation.value,
        expression: el.calculationExpression.value.trim(),
        variable: el.calculationVariable.value.trim(),
        value: el.calculationValue.value.trim()
      };
    }
    return buildTurnRequest({
      inputText: raw,
      kind,
      attemptRole: el.attemptRole.value,
      nodeKind: el.nodeKind.value,
      namedBranchId: el.namedBranchSelect.value,
      branchId: el.branchSelect.value,
      experienceTitle: el.experienceTitle.value,
      reflectionMode: el.reflectionMode.value,
      incubationType: el.incubationType.value,
      incubationAnchorIds: el.incubationAnchorIds.value,
      calculation,
      ideaType: el.ideaType.value,
      connectionTargetId: el.connectionTargetId.value.trim(),
      connectionReason: el.connectionReason.value
    });
  }

  function markJobQueryPaused(detail) {
    setReceipt(true, detail || "任务仍可能运行；自动查询已暂停，可点击“继续查询任务”恢复。" );
    setStatus("任务仍可能在后端运行。界面保持锁定；请点击“继续查询任务”恢复查询。" );
  }

  async function pollJob(jobId) {
    state.pollingJob = true;
    setBusy(true);
    const started = Date.now();
    try {
      while (Date.now() - started < AUTO_POLL_WINDOW_MS) {
        let job;
        try {
          job = await api(
            state.role === "learner" ?
              `/learner/api/sessions/${encodeURIComponent(state.sessionId)}/jobs/${encodeURIComponent(jobId)}` :
              `/api/jobs/${encodeURIComponent(jobId)}`
          );
        } catch (error) {
          if (error && error.status === 404) {
            state.currentJobId = "";
            setReceipt(false);
            await loadSnapshot();
            setStatus("任务查询记录已过期；已从会话快照恢复最新的安全结果。", "success");
            return { expired: true };
          }
          markJobQueryPaused(`查询暂时中断：${error.message}。任务仍可能运行，可恢复查询。`);
          return null;
        }
        updateModeFrom(job);
        const status = firstString(job, ["status", "state"]);
        if (TERMINAL_JOB_STATES.has(status)) {
          const result = job.result && typeof job.result === "object" ? job.result : {};
          const turnId = cleanId(result.turn_id);
          const visible = collectSafeItems(safeVisibleValue(job), { id: turnId ? `turn:${turnId}` : `job:${jobId}` });
          if (visible.length) mergeSafeItems(visible);
          state.currentJobId = "";
          setReceipt(false);
          if (status === "completed") {
            setStatus("检查完成。路线图和当前模式已更新。", "success");
          } else {
            setStatus("本轮检查未能安全完成；请把当前步骤再拆小一些。", "error");
          }
          return job;
        }
        el.receiptDetail.textContent = status === "running" ? "Coach 与 Leak Guard 正在独立检查。" : "任务已排队，等待安全检查。";
        await new Promise((resolve) => window.setTimeout(resolve, JOB_POLL_INTERVAL_MS));
      }
      markJobQueryPaused("已达到330秒自动查询窗口；任务仍可能运行，可点击“继续查询任务”恢复。" );
      return null;
    } finally {
      state.pollingJob = false;
      setBusy(Boolean(state.currentJobId));
    }
  }

  async function submitTurn(event) {
    event.preventDefault();
    if (!state.sessionId || state.busy || state.sealed) return;
    const raw = el.turnContent.value;
    if (!raw.trim()) {
      setStatus("请写出具体步骤和所用依据。", "error");
      return;
    }
    if (el.turnKind.value === "calculation") {
      if (!el.anchorNode.value.trim() || !el.calculationExpression.value.trim()) {
        setStatus("指定计算必须引用一个用户节点，并填写要处理的表达式。", "error");
        return;
      }
    }
    if (
      el.turnKind.value === "attempt" &&
      el.attemptRole.value === "exploratory_idea" &&
      (
        !el.ideaType.value ||
        !el.connectionTargetId.value.trim() ||
        el.connectionReason.value.trim().length < 4
      )
    ) {
      setStatus(
        "请填写探索类型、要连接的现有节点，以及它使用哪条条件、推进哪个目标、为什么有关。",
        "error"
      );
      return;
    }
    if (
      el.turnKind.value === "reflection" &&
      el.reflectionMode.value === "research_incubation"
    ) {
      const anchors = el.incubationAnchorIds.value
        .split(/[\s,，;；]+/)
        .map((value) => value.trim())
        .filter(Boolean);
      const expected = el.incubationType.value === "conditional_conjecture" ? 2 : 1;
      if (anchors.length < expected || anchors.length > 2) {
        setStatus(
          expected === 2 ?
            "条件性猜想需要恰好引用两个自己已经提出的节点。" :
            "研究孵化需要引用一至两个自己已经提出的节点。",
          "error"
        );
        return;
      }
    }

    setBusy(true);
    setReceipt(true, "输入门正在检查提交格式。");
    await paintOnce();
    try {
      const accepted = await api(sessionEndpoint("/turns"), {
        method: "POST",
        body: turnPayload(raw)
      });
      el.turnContent.value = "";
      if (el.turnKind.value === "reflection") {
        el.experienceTitle.value = "";
        el.incubationAnchorIds.value = "";
      }
      const jobId = getId(accepted, ["job_id", "id"]);
      updateModeFrom(accepted);
      let terminalJob = null;
      if (jobId) {
        state.currentJobId = jobId;
        terminalJob = await pollJob(jobId);
      } else {
        const visible = collectSafeItems(safeVisibleValue(accepted), { id: `turn-receipt:${Date.now()}` });
        if (visible.length) mergeSafeItems(visible);
        setStatus("提交已经由安全渲染器处理。", "success");
      }
      if (!jobId || terminalJob) await loadSnapshot();
    } catch (error) {
      if (state.currentJobId) {
        markJobQueryPaused(`查询中断：${error.message}。任务仍可能运行，可恢复查询。`);
      } else {
        setStatus(error.message, "error");
      }
    } finally {
      if (state.currentJobId) {
        setBusy(true);
      } else {
        setReceipt(false);
        setBusy(false);
      }
    }
  }

  async function resumeCurrentJob() {
    if (!state.currentJobId || state.pollingJob || !accessToken) return;
    const jobId = state.currentJobId;
    setReceipt(true, "正在恢复查询；任务完成前仍保持输入锁定。" );
    const terminalJob = await pollJob(jobId);
    if (terminalJob) await loadSnapshot();
    if (state.currentJobId) {
      setBusy(true);
    } else {
      setReceipt(false);
      setBusy(false);
    }
  }

  async function requestRouteSummary() {
    if (state.role !== "learner" || state.busy || state.sealed || !state.sessionId) return;
    setBusy(true);
    try {
      const result = await api(sessionEndpoint("/route-summary"), {
        method: "POST",
        body: {}
      });
      const visible = collectSafeItems(safeVisibleValue(result), { id: `route-summary:${Date.now()}` });
      if (visible.length) mergeSafeItems(visible);
      setStatus("已整理当前活动分支；没有生成答案或下一步。", "success");
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function createLearnerLink() {
    if (state.role !== "manager" || !state.sessionId || state.busy) return;
    setBusy(true);
    try {
      const result = await api(sessionEndpoint("/learner-token"), {
        method: "POST",
        body: {}
      });
      el.learnerLink.value = firstString(result, ["learner_url"]);
      setStatus("学习者链接已生成；此前的学习者链接已经失效。", "success");
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function revokeLearnerLink() {
    if (state.role !== "manager" || !state.sessionId || state.busy) return;
    setBusy(true);
    try {
      await api(sessionEndpoint("/learner-token"), { method: "DELETE" });
      el.learnerLink.value = "";
      setStatus("学习者链接已撤销；旧链接立即失效。", "success");
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function loadPermissionAudit() {
    if (state.role !== "manager" || state.busy) return;
    setBusy(true);
    try {
      const result = await api("/manager/api/audit-events");
      const events = Array.isArray(result.events) ? result.events : [];
      el.permissionAudit.textContent = events.map((item) => {
        const time = typeof item.timestamp === "number" ?
          new Date(item.timestamp * 1000).toLocaleString() : "";
        return `${time}  ${pureId(item.role)}  ${pureId(item.action)}  ${item.allowed === true ? "允许" : "拒绝"}  ${pureId(item.session_id)}`;
      }).join("\n") || "暂无权限审计事件。";
      el.permissionAudit.hidden = false;
      setStatus("权限审计已刷新；令牌值不会出现在审计中。", "success");
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      setBusy(false);
    }
  }

  async function approveManagerHint() {
    if (state.role !== "manager" || !state.sessionId || state.busy || state.sealed) return;
    setBusy(true);
    setReceipt(true, "管理者已批准一次提示，正在执行独立安全检查。");
    try {
      const accepted = await api(sessionEndpoint("/hint"), {
        method: "POST",
        body: {}
      });
      const jobId = getId(accepted, ["job_id", "id"]);
      if (jobId) {
        state.currentJobId = jobId;
        await pollJob(jobId);
        await loadSnapshot();
      }
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      if (!state.currentJobId) {
        setReceipt(false);
        setBusy(false);
      }
    }
  }

  async function requestCompletionReview() {
    if (!state.sessionId || state.busy || state.sealed || state.mode !== MODE_HARD) return;
    setBusy(true);
    setReceipt(true, "正在执行封闭完成检查；此阶段不会返回复盘正文。");
    await paintOnce();
    try {
      const result = await api(
        sessionEndpoint("/completion-review"),
        { method: "POST", body: { policy: el.completionPolicy.value } }
      );
      renderCompletionAssessment(result);
      const passed = result.requires_confirmation === true;
      setStatus(
        passed ? "完成检查通过。确认边界后才会生成并封存完整复盘。" :
          "完成检查未通过；训练仍处于 HARD_LOCK。",
        passed ? "success" : "error"
      );
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      setReceipt(false);
      setBusy(false);
    }
  }

  async function confirmCompletionReview() {
    const assessment = state.completionAssessment;
    if (!state.sessionId || state.busy || state.sealed || state.mode !== MODE_HARD ||
        !assessment || assessment.requires_confirmation !== true ||
        !el.completionBoundaryCheck.checked) return;
    setBusy(true);
    setReceipt(true, "正在生成结构化复盘并交给独立 Guard；失败时仍保持 HARD_LOCK。");
    await paintOnce();
    try {
      const result = await api(
        sessionEndpoint("/completion-review"),
        {
          method: "POST",
          body: {
            confirm: true,
            assessment_id: assessment.assessment_id,
            graph_snapshot_sha256: assessment.graph_snapshot_sha256
          }
        }
      );
      if (result.stale_assessment_replaced === true) {
        renderCompletionAssessment(result);
        setStatus("路线记录已经变化，旧判定已失效；系统已重新完成封闭检查，请再次确认。", "error");
      } else if (result.review_generated === true) {
        updateModeFrom(result);
        setStatus("完整复盘已生成并封存；本会话不能恢复训练。", "success");
        await loadSnapshot();
      } else {
        setStatus(
          safeText(result) || "复盘生成失败；会话仍保持 HARD_LOCK，候选正文没有保存。",
          "error"
        );
      }
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      setReceipt(false);
      setBusy(false);
    }
  }

  async function requestExit() {
    if (!state.sessionId || state.busy || state.sealed) return;
    const confirmed = window.confirm("确认封存这个 Math Coach 会话？封存后不能在本会话中解锁或索取答案。");
    if (!confirmed) return;
    setBusy(true);
    setReceipt(true, "正在本地封存会话；此操作不会调用模型。");
    await paintOnce();
    try {
      const response = await api(sessionEndpoint("/seal"), {
        method: "POST",
        body: { confirm: true }
      });
      updateModeFrom(response);
      setMode(MODE_HARD, true);
      setStatus("会话已封存。若要直接答案，请把题目复制到新的普通 Codex 线程。", "success");
      await loadSnapshot();
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      setReceipt(false);
      setBusy(false);
    }
  }

  async function graphAction(body, successMessage) {
    if (!state.sessionId || state.busy || state.sealed) return;
    setBusy(true);
    setReceipt(true, "正在验证路线图修改并执行原子写入。");
    await paintOnce();
    try {
      const result = await api(sessionEndpoint("/graph-actions"), {
        method: "POST",
        body
      });
      updateModeFrom(result);
      setStatus(successMessage, "success");
      await loadSnapshot();
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      setReceipt(false);
      setBusy(false);
    }
  }

  async function attachExperienceCard(cardId) {
    if (!state.sessionId || state.busy || state.sealed) return;
    setBusy(true);
    setReceipt(true, "正在把你选定的经验卡带入本题。");
    await paintOnce();
    try {
      await api(`/api/experience-cards/${encodeURIComponent(cardId)}/confirm`, {
        method: "POST",
        body: { session_id: state.sessionId, action: "attach" }
      });
      setStatus("经验卡已由你确认带入本题。", "success");
      await loadSnapshot();
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      setReceipt(false);
      setBusy(false);
    }
  }

  async function confirmExperienceCard(cardId) {
    if (!state.sessionId || state.busy || state.sealed) return;
    setBusy(true);
    setReceipt(true, "正在确认这张经验卡。反思正文不会显示在其他题目的卡片列表中。");
    await paintOnce();
    try {
      await api(`/api/experience-cards/${encodeURIComponent(cardId)}/confirm`, {
        method: "POST",
        body: { confirm: true }
      });
      setStatus("经验卡已确认；其他题目只会先看到它的标题。", "success");
      await loadSnapshot();
    } catch (error) {
      setStatus(error.message, "error");
    } finally {
      setReceipt(false);
      setBusy(false);
    }
  }

  el.problemForm.addEventListener("submit", createProblem);
  el.turnForm.addEventListener("submit", submitTurn);
  el.routeSummaryButton.addEventListener("click", requestRouteSummary);
  el.createLearnerLinkButton.addEventListener("click", createLearnerLink);
  el.revokeLearnerLinkButton.addEventListener("click", revokeLearnerLink);
  el.managerHintButton.addEventListener("click", approveManagerHint);
  el.loadAuditButton.addEventListener("click", loadPermissionAudit);
  el.exitButton.addEventListener("click", requestExit);
  el.completionReviewButton.addEventListener("click", requestCompletionReview);
  el.confirmCompletionReviewButton.addEventListener("click", confirmCompletionReview);
  el.completionBoundaryCheck.addEventListener("change", () => setBusy(state.busy));
  el.refreshButton.addEventListener("click", loadSnapshot);
  el.resumeJobButton.addEventListener("click", resumeCurrentJob);
  el.turnKind.addEventListener("change", () => {
    el.calculationFields.hidden = el.turnKind.value !== "calculation";
    el.reflectionFields.hidden = el.turnKind.value !== "reflection";
    setBusy(state.busy);
  });
  el.reflectionMode.addEventListener("change", () => {
    const incubation = el.reflectionMode.value === "research_incubation";
    el.experienceCardFields.hidden = incubation;
    el.researchIncubationFields.hidden = !incubation;
    setBusy(state.busy);
  });
  el.attemptRole.addEventListener("change", () => {
    if (el.attemptRole.value === "conclusion") {
      el.nodeKind.value = "result";
    } else if (el.attemptRole.value === "exploratory_idea") {
      el.nodeKind.value = "strategy";
    }
    el.ideaFields.hidden = el.attemptRole.value !== "exploratory_idea";
    setBusy(state.busy);
  });
  el.calculationEngine.addEventListener("change", () => {
    const wolfram = el.calculationEngine.value === "wolfram";
    el.wolframFields.hidden = !wolfram;
    el.wolframVariableFields.hidden = !wolfram;
  });

  el.branchCreateForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = el.newBranchName.value.trim();
    if (!name) {
      setStatus("请填写新路线名称。", "error");
      return;
    }
    const body = { action: "create_branch", name, set_active: true };
    if (el.branchFromNode.value) body.from_node_id = el.branchFromNode.value;
    graphAction(body, "新路线已建立并切换为当前路线。");
  });

  el.branchSwitchForm.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!el.branchSelect.value) return;
    graphAction({ action: "switch_branch", branch_id: el.branchSelect.value }, "当前分支已切换。");
  });

  el.branchRenameForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const name = el.branchName.value.trim();
    if (!el.branchSelect.value || !name) {
      setStatus("请选择分支并填写新名称。", "error");
      return;
    }
    graphAction({ action: "rename_branch", branch_id: el.branchSelect.value, name }, "分支名称已更新。");
  });

  el.branchPauseForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const branchId = el.branchSelect.value;
    if (!branchId || branchId === state.activeBranchId) {
      setStatus("请先切换到另一条分支，再暂停这条分支。", "error");
      return;
    }
    graphAction({ action: "pause_branch", branch_id: branchId }, "所选分支已暂停。");
  });

  el.edgeCorrectionForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const edgeId = el.edgeSelect.value;
    const sourceId = el.edgeSource.value;
    const targetId = el.edgeTarget.value;
    const relation = el.edgeType.value;
    if (!edgeId || !sourceId || !targetId || !EDGE_TYPES.has(relation)) {
      setStatus("请选择旧连线、新起点、新终点和合法关系。", "error");
      return;
    }
    graphAction({
      action: "correct_edge",
      edge_id: edgeId,
      replacement: { source_id: sourceId, target_id: targetId, type: relation }
    }, "旧连线已标为失效，并追加了你确认的新连线。");
  });

  el.mergeForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const mergeChoice = state.mergeCandidates.get(el.mergeSelect.value);
    const body = buildConfirmMergeRequest(el.mergeSelect.value, el.mergeBranchSelect.value);
    const branchAllowed = Boolean(mergeChoice) && mergeChoice.branchItems.some((item) => {
      return item.value === el.mergeBranchSelect.value;
    });
    if (!body || !branchAllowed) {
      setStatus("请选择候选关系，以及与候选边端点相连的非当前分支。", "error");
      return;
    }
    graphAction(body, "候选合并及待合并分支已由你确认。");
  });
  el.mergeSelect.addEventListener("change", updateMergeCandidateUI);
  el.mergeBranchSelect.addEventListener("change", updateGraphControlState);
  el.branchSelect.addEventListener("change", updateGraphControlState);

  if (!accessToken) {
    el.tokenWarning.hidden = false;
    setStatus("缺少本地访问令牌，界面已停止发送请求。", "error");
  }
  for (const node of document.querySelectorAll(".manager-only")) {
    node.hidden = state.role !== "manager";
  }
  for (const node of document.querySelectorAll(".learner-only")) {
    node.hidden = state.role !== "learner";
  }
  if (state.role === "learner" && state.sessionId) {
    el.sessionIdLabel.textContent = state.sessionId;
    el.attemptSection.setAttribute("aria-disabled", "false");
  }
  setMode(MODE_HARD, false);
  setBusy(false);
  if (state.role === "learner" && state.sessionId && accessToken) {
    loadSnapshot();
  }
})();
