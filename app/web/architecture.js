"use strict";

const dataset = window.ARCHITECTURE_DATA;
const byId = new Map(dataset.functions.map((fn) => [fn.id, fn]));
const incomingByTarget = new Map();
const outgoingBySource = new Map();
for (const edge of dataset.edges) {
  if (!incomingByTarget.has(edge.target)) incomingByTarget.set(edge.target, []);
  if (!outgoingBySource.has(edge.source)) outgoingBySource.set(edge.source, []);
  incomingByTarget.get(edge.target).push(edge);
  outgoingBySource.get(edge.source).push(edge);
}

const state = {
  view: "flow",
  query: "",
  area: "all",
  costs: new Set(),
  selected: null,
  zoom: 1,
  panX: 30,
  panY: 30,
  dragging: false,
  dragStart: null,
};

const elements = {
  summary: document.querySelector("#summary-strip"),
  signalCount: document.querySelector("#signal-count"),
  areaFilters: document.querySelector("#area-filters"),
  search: document.querySelector("#function-search"),
  graph: document.querySelector("#graph"),
  graphWrap: document.querySelector("#graph-wrap"),
  viewport: document.querySelector("#viewport"),
  edgeLayer: document.querySelector("#edge-layer"),
  nodeLayer: document.querySelector("#node-layer"),
  emptyMap: document.querySelector("#empty-map"),
  visibleCount: document.querySelector("#visible-count"),
  signalsView: document.querySelector("#signals-view"),
  detailEmpty: document.querySelector("#detail-empty"),
  detailContent: document.querySelector("#detail-content"),
  stageEyebrow: document.querySelector("#stage-eyebrow"),
  stageTitle: document.querySelector("#stage-title"),
};

const AREA_RULES = [
  ["Entrypoints", (module) => module === "app.main" || module === "app.bootstrap" || module.startsWith("scripts.")],
  ["Agent loop", (module) => module.startsWith("app.agent")],
  ["Retrieval", (module) => module.startsWith("app.retrieval") || module.startsWith("app.embeddings")],
  ["Tools", (module) => module.startsWith("app.tools") || module.startsWith("app.adapters")],
  ["Access", (module) => module.includes("auth") || module.startsWith("app.repositories")],
  ["Models & config", (module) => module.startsWith("app.schemas") || module.startsWith("app.llm") || module === "app.config"],
  ["Other", () => true],
];

function areaFor(fn) {
  return AREA_RULES.find(([, test]) => test(fn.module))[0];
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function initializeSummary() {
  const labels = [
    [dataset.summary.functions, "functions"],
    [dataset.summary.connections, "calls traced"],
    [dataset.summary.modules, "modules"],
  ];
  elements.summary.innerHTML = labels.map(([value, label]) =>
    `<span class="summary-item"><strong>${value}</strong>${label}</span>`
  ).join("");
  elements.signalCount.textContent = dataset.summary.signals;
}

function initializeAreas() {
  const counts = new Map();
  for (const fn of dataset.functions) counts.set(areaFor(fn), (counts.get(areaFor(fn)) || 0) + 1);
  elements.areaFilters.innerHTML = AREA_RULES.map(([name]) => `
    <button class="area-button" type="button" data-area="${escapeHtml(name)}">
      <span>${escapeHtml(name)}</span><span>${counts.get(name) || 0}</span>
    </button>
  `).join("");
}

function baseMatches(fn) {
  const query = state.query.toLowerCase();
  const matchesQuery = !query || `${fn.name} ${fn.qualname} ${fn.file} ${fn.module}`.toLowerCase().includes(query);
  const matchesArea = state.area === "all" || areaFor(fn) === state.area;
  const matchesCost = state.costs.size === 0 || [...state.costs].every((cost) => fn.costHints.includes(cost));
  return matchesQuery && matchesArea && matchesCost;
}

function visibleFunctions() {
  const explicitFilter = state.query || state.area !== "all" || state.costs.size;
  let candidates = dataset.functions.filter(baseMatches);
  if (!explicitFilter) {
    const seeds = new Set(dataset.hotFunctions.slice(0, 22));
    for (const edge of dataset.edges) {
      if (seeds.has(edge.source) || seeds.has(edge.target)) {
        seeds.add(edge.source);
        seeds.add(edge.target);
      }
      if (seeds.size >= 58) break;
    }
    candidates = candidates.filter((fn) => seeds.has(fn.id));
  }
  return candidates.slice(0, 90);
}

function svgElement(name, attributes = {}) {
  const element = document.createElementNS("http://www.w3.org/2000/svg", name);
  for (const [key, value] of Object.entries(attributes)) element.setAttribute(key, value);
  return element;
}

function nodeWidth(fn) {
  return Math.min(240, Math.max(164, fn.name.length * 7.2 + 36));
}

function renderGraph({ fit = true } = {}) {
  elements.edgeLayer.replaceChildren();
  elements.nodeLayer.replaceChildren();
  const functions = visibleFunctions();
  const visibleIds = new Set(functions.map((fn) => fn.id));
  const edges = dataset.edges.filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target));
  elements.emptyMap.hidden = functions.length > 0;
  elements.visibleCount.textContent = `${functions.length} shown · ${edges.length} links`;
  if (!functions.length) return;

  const grouped = new Map();
  for (const fn of functions) {
    const area = areaFor(fn);
    if (!grouped.has(area)) grouped.set(area, []);
    grouped.get(area).push(fn);
  }

  const positions = new Map();
  const lanes = [...grouped.entries()];
  const laneWidth = 290;
  const rowHeight = 82;
  const laneGap = 34;
  let maxRows = 1;
  lanes.forEach(([area, items], laneIndex) => {
    items.sort((a, b) => (b.incoming + b.outgoing) - (a.incoming + a.outgoing) || a.name.localeCompare(b.name));
    maxRows = Math.max(maxRows, items.length);
    const x = 40 + laneIndex * (laneWidth + laneGap);
    const label = svgElement("text", { x, y: 18, class: "lane-label" });
    label.textContent = area;
    elements.nodeLayer.append(label);
    const rule = svgElement("line", { x1: x - 14, y1: 32, x2: x + laneWidth - 20, y2: 32, class: "lane-rule" });
    elements.nodeLayer.append(rule);
    items.forEach((fn, row) => positions.set(fn.id, { x, y: 50 + row * rowHeight, width: nodeWidth(fn), height: 54 }));
  });

  for (const edge of edges) {
    const source = positions.get(edge.source);
    const target = positions.get(edge.target);
    if (!source || !target) continue;
    const sx = source.x + source.width;
    const sy = source.y + source.height / 2;
    const tx = target.x;
    const ty = target.y + target.height / 2;
    const direction = tx >= sx ? 1 : -1;
    const bend = Math.max(44, Math.abs(tx - sx) * 0.42) * direction;
    const path = svgElement("path", {
      d: `M ${sx} ${sy} C ${sx + bend} ${sy}, ${tx - bend} ${ty}, ${tx} ${ty}`,
      class: "edge",
      "data-source": edge.source,
      "data-target": edge.target,
    });
    elements.edgeLayer.append(path);
  }

  for (const fn of functions) {
    const position = positions.get(fn.id);
    const group = svgElement("g", { class: "node", transform: `translate(${position.x},${position.y})`, tabindex: "0", role: "button", "aria-label": `${fn.qualname}, ${fn.params.length} parameters` });
    group.dataset.id = fn.id;
    group.append(svgElement("rect", { width: position.width, height: position.height, rx: 7 }));
    group.append(svgElement("circle", { cx: 0, cy: 27, r: 3.2, class: "node-port" }));
    group.append(svgElement("circle", { cx: position.width, cy: 27, r: 3.2, class: "node-port" }));
    const name = svgElement("text", { x: 13, y: 22, class: "node-name" });
    name.textContent = fn.name.length > 28 ? `${fn.name.slice(0, 26)}…` : fn.name;
    const meta = svgElement("text", { x: 13, y: 39, class: "node-meta" });
    meta.textContent = `${fn.params.length} params  ·  ${fn.incoming} in  ${fn.outgoing} out`;
    group.append(name, meta);
    fn.costHints.forEach((cost, index) => group.append(svgElement("circle", { cx: position.width - 11 - index * 10, cy: 11, r: 3, class: `cost-mark ${cost}` })));
    group.addEventListener("click", () => selectFunction(fn.id));
    group.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") { event.preventDefault(); selectFunction(fn.id); }
    });
    elements.nodeLayer.append(group);
  }

  const width = 80 + lanes.length * (laneWidth + laneGap);
  const height = 80 + maxRows * rowHeight;
  elements.graph.setAttribute("viewBox", `0 0 ${Math.max(width, 800)} ${Math.max(height, 560)}`);
  elements.graph.dataset.contentWidth = width;
  elements.graph.dataset.contentHeight = height;
  if (fit) fitMap(); else applyTransform();
  updateSelectionStyles();
}

function applyTransform() {
  elements.viewport.style.transform = `translate(${state.panX}px, ${state.panY}px) scale(${state.zoom})`;
}

function fitMap() {
  state.zoom = 1;
  state.panX = 0;
  state.panY = 0;
  elements.viewport.style.transform = "";
}

function selectFunction(id) {
  state.selected = id;
  const fn = byId.get(id);
  if (!fn) return;
  renderDetails(fn);
  updateSelectionStyles();
}

function updateSelectionStyles() {
  const selected = state.selected;
  const neighbors = new Set([selected]);
  if (selected) {
    for (const edge of incomingByTarget.get(selected) || []) neighbors.add(edge.source);
    for (const edge of outgoingBySource.get(selected) || []) neighbors.add(edge.target);
  }
  for (const node of elements.nodeLayer.querySelectorAll(".node")) {
    node.classList.toggle("selected", node.dataset.id === selected);
    node.classList.toggle("dimmed", Boolean(selected) && !neighbors.has(node.dataset.id));
  }
  for (const edge of elements.edgeLayer.querySelectorAll(".edge")) {
    const connected = edge.dataset.source === selected || edge.dataset.target === selected;
    edge.classList.toggle("selected", connected);
    edge.classList.toggle("dimmed", Boolean(selected) && !connected);
  }
}

function signatureFor(fn) {
  const params = fn.params.map((param) => {
    const type = param.annotation && param.annotation !== "Any" ? `: ${param.annotation}` : "";
    const fallback = param.default !== null ? ` = ${param.default}` : "";
    return `${param.name}${type}${fallback}`;
  }).join(", ");
  return `${fn.async ? "async " : ""}${fn.name}(${params}) → ${fn.returns}`;
}

function incomingOrigins(fn, parameterName) {
  return (incomingByTarget.get(fn.id) || []).flatMap((edge) =>
    edge.args.filter((arg) => arg.parameter === parameterName).map((arg) => ({ ...arg, edge, caller: byId.get(edge.source) }))
  );
}

function renderDetails(fn) {
  elements.detailEmpty.hidden = true;
  elements.detailContent.hidden = false;
  const params = fn.params.map((param) => {
    const origins = incomingOrigins(fn, param.name);
    const originRows = origins.length ? origins.map((origin) => `
      <div class="origin-row">
        <div class="origin-from"><span>${escapeHtml(origin.caller?.name || "caller")} · line ${origin.edge.line}</span><span class="origin-badge">${escapeHtml(origin.category)}</span></div>
        <code class="origin-expression">${escapeHtml(origin.expression)}</code>
        <span class="origin-note">${escapeHtml(origin.origin)}</span>
      </div>
    `).join("") : `<div class="origin-row"><p class="no-origin">No internal caller was resolved. This may be an entrypoint, dependency injection value, callback, or dynamic call.</p></div>`;
    return `
      <div class="parameter-card">
        <div class="parameter-title"><code>${escapeHtml(param.name)}</code><span>${escapeHtml(param.annotation || "Any")}${param.default !== null ? ` · default ${escapeHtml(param.default)}` : ""}</span></div>
        ${originRows}
      </div>`;
  }).join("");

  const incoming = incomingByTarget.get(fn.id) || [];
  const outgoing = outgoingBySource.get(fn.id) || [];
  const connectionButton = (id, direction) => {
    const target = byId.get(id);
    return `<button class="connection-button" type="button" data-select="${escapeHtml(id)}"><span>${direction} ${escapeHtml(target?.name || id)}</span><span>↗</span></button>`;
  };
  elements.detailContent.innerHTML = `
    <header class="detail-header">
      <p class="detail-breadcrumb">${escapeHtml(areaFor(fn))} / ${escapeHtml(fn.module)}</p>
      <h2>${escapeHtml(fn.qualname)}</h2>
      <p class="detail-signature">${escapeHtml(signatureFor(fn))}</p>
      <span class="detail-file">${escapeHtml(fn.file)}:${fn.line}</span>
    </header>
    <section class="detail-section">
      <h3>Parameters <span>${fn.params.length}</span></h3>
      ${params || '<p class="no-origin">This function has no explicit parameters.</p>'}
    </section>
    ${fn.costHints.length ? `<section class="detail-section"><h3>Potentially expensive work</h3><div class="cost-list">${fn.costHints.map((cost) => `<span class="cost-chip"><span class="cost-dot ${cost}"></span>${escapeHtml(cost)}</span>`).join("")}</div></section>` : ""}
    <section class="detail-section">
      <h3>Connections <span>${incoming.length} in · ${outgoing.length} out</span></h3>
      <div class="connection-list">
        ${incoming.slice(0, 8).map((edge) => connectionButton(edge.source, "←")).join("")}
        ${outgoing.slice(0, 8).map((edge) => connectionButton(edge.target, "→")).join("")}
        ${!incoming.length && !outgoing.length ? '<p class="no-origin">No internal calls were resolved for this function.</p>' : ""}
      </div>
    </section>`;
  elements.detailContent.querySelectorAll("[data-select]").forEach((button) => button.addEventListener("click", () => selectFunction(button.dataset.select)));
}

function renderSignals() {
  const signals = dataset.signals;
  if (!signals.length) {
    elements.signalsView.innerHTML = '<div class="clean-signal"><strong>No exact reuse signals found</strong><p>The map can still reveal repeated expensive dependencies.</p></div>';
    return;
  }
  elements.signalsView.innerHTML = `
    <p class="signal-intro">These are static-analysis leads, not automatic verdicts. Open a signal and verify whether the repeated call is intentional, cacheable, or a candidate for a shared helper.</p>
    <div class="signal-grid">${signals.map((signal, index) => {
      const ids = signal.kind === "repeated-call" ? [signal.source, signal.target] : signal.functions;
      const path = ids.map((id) => `${byId.get(id)?.file}:${byId.get(id)?.line}`).join(" → ");
      return `<article class="signal-card" tabindex="0" data-signal="${index}">
        <div class="signal-card-header"><h3>${escapeHtml(signal.title)}</h3><span class="signal-kind">${signal.kind === "repeated-call" ? "Repeated call" : "Shared shape"}</span></div>
        <p>${escapeHtml(signal.detail)}</p><span class="signal-path">${escapeHtml(path)}</span>
      </article>`;
    }).join("")}</div>`;
  elements.signalsView.querySelectorAll("[data-signal]").forEach((card) => {
    const open = () => {
      const signal = signals[Number(card.dataset.signal)];
      const id = signal.source || signal.functions[0];
      setView("flow");
      selectFunction(id);
    };
    card.addEventListener("click", open);
    card.addEventListener("keydown", (event) => { if (event.key === "Enter") open(); });
  });
}

function setView(view) {
  state.view = view;
  document.querySelectorAll(".view-tab").forEach((tab) => tab.classList.toggle("active", tab.dataset.view === view));
  elements.graphWrap.hidden = view !== "flow";
  elements.signalsView.hidden = view !== "signals";
  elements.stageEyebrow.textContent = view === "flow" ? "Repository overview" : "Refactor queue";
  elements.stageTitle.textContent = view === "flow" ? "How functions pass work to each other" : "Repeated work worth inspecting";
  if (view === "signals") renderSignals();
}

function refreshFilters() {
  document.querySelectorAll(".area-button").forEach((button) => button.classList.toggle("active", button.dataset.area === state.area));
  state.selected = null;
  elements.detailContent.hidden = true;
  elements.detailEmpty.hidden = false;
  renderGraph();
}

elements.search.addEventListener("input", () => { state.query = elements.search.value.trim(); refreshFilters(); });
document.querySelector("#clear-module").addEventListener("click", () => { state.area = "all"; refreshFilters(); });
elements.areaFilters.addEventListener("click", (event) => {
  const button = event.target.closest("[data-area]");
  if (!button) return;
  state.area = state.area === button.dataset.area ? "all" : button.dataset.area;
  refreshFilters();
});
document.querySelectorAll("[data-cost]").forEach((checkbox) => checkbox.addEventListener("change", () => {
  if (checkbox.checked) state.costs.add(checkbox.value); else state.costs.delete(checkbox.value);
  refreshFilters();
}));
document.querySelectorAll(".view-tab").forEach((tab) => tab.addEventListener("click", () => setView(tab.dataset.view)));
document.querySelector("#fit-map").addEventListener("click", fitMap);
document.querySelector("#zoom-in").addEventListener("click", () => { state.zoom = Math.min(2.2, state.zoom + .15); applyTransform(); });
document.querySelector("#zoom-out").addEventListener("click", () => { state.zoom = Math.max(.45, state.zoom - .15); applyTransform(); });

elements.graphWrap.addEventListener("wheel", (event) => {
  event.preventDefault();
  state.zoom = Math.max(.45, Math.min(2.2, state.zoom + (event.deltaY < 0 ? .08 : -.08)));
  applyTransform();
}, { passive: false });
elements.graphWrap.addEventListener("pointerdown", (event) => {
  if (event.target.closest(".node")) return;
  state.dragging = true;
  state.dragStart = { x: event.clientX - state.panX, y: event.clientY - state.panY };
  elements.graphWrap.classList.add("dragging");
  elements.graphWrap.setPointerCapture(event.pointerId);
});
elements.graphWrap.addEventListener("pointermove", (event) => {
  if (!state.dragging) return;
  state.panX = event.clientX - state.dragStart.x;
  state.panY = event.clientY - state.dragStart.y;
  applyTransform();
});
elements.graphWrap.addEventListener("pointerup", () => { state.dragging = false; elements.graphWrap.classList.remove("dragging"); });
document.addEventListener("keydown", (event) => {
  if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") { event.preventDefault(); elements.search.focus(); }
  if (event.key === "Escape" && document.activeElement === elements.search) { elements.search.value = ""; state.query = ""; elements.search.blur(); refreshFilters(); }
});

initializeSummary();
initializeAreas();
renderGraph();
