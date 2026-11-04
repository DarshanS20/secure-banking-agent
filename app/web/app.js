"use strict";

const state = {
  token: "",
  session: null,
  turns: [],
  busy: false,
  conversationId: null,
};

const elements = {
  loginView: document.querySelector("#login-view"),
  loginForm: document.querySelector("#login-form"),
  loginButton: document.querySelector("#login-button"),
  guestButton: document.querySelector("#guest-button"),
  loginError: document.querySelector("#login-error"),
  usernameInput: document.querySelector("#username-input"),
  passwordInput: document.querySelector("#password-input"),
  chatView: document.querySelector("#chat-view"),
  principalName: document.querySelector("#principal-name"),
  roleList: document.querySelector("#role-list"),
  newChatButton: document.querySelector("#new-chat-button"),
  signOutButton: document.querySelector("#sign-out-button"),
  messages: document.querySelector("#messages"),
  emptyState: document.querySelector("#empty-state"),
  chatStatus: document.querySelector("#chat-status"),
  composerForm: document.querySelector("#composer-form"),
  messageInput: document.querySelector("#message-input"),
  sendButton: document.querySelector("#send-button"),
};

class ApiError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

function cleanToken(value) {
  return value.trim().replace(/^Bearer\s+/i, "");
}

async function apiRequest(path, options = {}) {
  const headers = new Headers(options.headers || {});
  if (state.token) {
    headers.set("Authorization", `Bearer ${state.token}`);
  }
  if (options.body) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(path, { ...options, headers });
  const contentType = response.headers.get("content-type") || "";
  const payload = contentType.includes("application/json")
    ? await response.json()
    : null;

  if (!response.ok) {
    const detail = payload && typeof payload.detail === "string"
      ? payload.detail
      : `Request failed with status ${response.status}.`;
    throw new ApiError(response.status, detail);
  }
  return payload;
}

function setLoginBusy(busy) {
  elements.loginButton.disabled = busy;
  elements.guestButton.disabled = busy;
  elements.usernameInput.disabled = busy;
  elements.passwordInput.disabled = busy;
  elements.loginButton.textContent = busy ? "Checking access…" : "Sign in";
}

function setChatBusy(busy, statusText = "") {
  state.busy = busy;
  updateChatControls();
  setStatus(statusText);
}

function updateChatControls() {
  elements.messageInput.disabled = state.busy;
  elements.sendButton.disabled = state.busy;
}

function setStatus(message, isError = false) {
  elements.chatStatus.textContent = message;
  elements.chatStatus.classList.toggle("error", isError);
}

function showLogin(message = "") {
  state.session = null;
  elements.chatView.hidden = true;
  elements.loginView.hidden = false;
  elements.loginError.hidden = !message;
  elements.loginError.textContent = message;
  elements.passwordInput.value = "";
  window.setTimeout(() => elements.usernameInput.focus(), 0);
}

function showChat() {
  elements.loginView.hidden = true;
  elements.chatView.hidden = false;
  elements.principalName.textContent = state.session.principal_id;
  elements.principalName.title = state.session.principal_id;

  elements.roleList.replaceChildren();
  for (const role of state.session.roles) {
    const badge = document.createElement("span");
    badge.className = "role-badge";
    badge.textContent = role.replaceAll("_", " ");
    elements.roleList.append(badge);
  }
  const isGuest = state.session.roles.includes("guest");
  elements.chatView.classList.toggle("guest-mode", isGuest);
  for (const control of document.querySelectorAll("[data-authenticated-only]")) {
    control.hidden = isGuest;
  }
  supervisorReviewButton.hidden = !state.session.roles.includes("supervisor");
  renderConversation();
  window.setTimeout(() => elements.messageInput.focus(), 0);
}

async function establishSession(username, password) {
  const login = await apiRequest("/auth/login", {
    method: "POST",
    body: JSON.stringify({ username, password }),
  });
  state.token = cleanToken(login.access_token || "");
  state.conversationId = null;
  state.session = await apiRequest("/auth/session");
  elements.usernameInput.value = "";
  elements.passwordInput.value = "";
  showChat();
}

function establishGuestSession() {
  state.token = "";
  state.turns = [];
  state.conversationId = null;
  state.session = { principal_id: "Guest", roles: ["guest"] };
  elements.usernameInput.value = "";
  elements.passwordInput.value = "";
  showChat();
}

function signOut() {
  state.token = "";
  state.turns = [];
  state.conversationId = null;
  showLogin();
}

function resetConversation() {
  state.turns = [];
  state.conversationId = null;
  setStatus("");
  renderConversation();
  window.setTimeout(() => elements.messageInput.focus(), 0);
}

function historyFromTurns() {
  return state.turns.map(({ role, content }) => ({ role, content }));
}

function createMetaChip(className, text, title = "") {
  const chip = document.createElement("span");
  chip.className = className;
  chip.textContent = text;
  if (title) {
    chip.title = title;
  }
  return chip;
}

function renderConversation() {
  elements.messages.replaceChildren();
  if (state.turns.length === 0) {
    elements.messages.append(elements.emptyState);
    elements.emptyState.hidden = false;
    return;
  }

  for (const turn of state.turns) {
    const row = document.createElement("article");
    row.className = `message-row ${turn.role}`;

    const card = document.createElement("div");
    card.className = "message-card";

    const label = document.createElement("p");
    label.className = "message-label";
    label.textContent = turn.role === "user" ? "You" : "Rho Support";

    const content = document.createElement("p");
    content.className = "message-content";
    content.textContent = turn.content;

    card.append(label, content);
    appendPaymentControls(card, turn);

    if (turn.role === "assistant") {
      const sources = Array.isArray(turn.sources) ? turn.sources : [];
      const usage = turn.usage || {};
      if (sources.length || usage.model_calls) {
        const meta = document.createElement("div");
        meta.className = "message-meta";
        for (const source of sources) {
          meta.append(
            createMetaChip(
              "source-chip",
              `Source · ${source.title}`,
              source.document_id,
            ),
          );
        }
        if (usage.model_calls) {
          meta.append(
            createMetaChip(
              "usage-copy",
              `${usage.model_calls} model · ${usage.tool_calls || 0} tool calls`,
            ),
          );
        }
        card.append(meta);
      }
    }

    row.append(card);
    elements.messages.append(row);
  }
  elements.messages.scrollTop = elements.messages.scrollHeight;
}

function appendAssistantResponse(response) {
  state.turns.push({
    role: "assistant",
    content: response.message,
    sources: response.sources || [],
    usage: response.usage || {},
    approval: response.approval,
    paymentRunId: response.payment_run_id || response.approval?.run_id,
  });
}

function handleChatResponse(response) {
  if (response.conversation_id) state.conversationId = response.conversation_id;
  appendAssistantResponse(response);
  renderConversation();
  if (response.approval?.stage === "customer") showApproval(response, state.turns.at(-1));
  setStatus(response.status === "unable" ? "The agent could not complete this request." : "");
}

async function sendUserMessage(content) {
  const message = content.trim();
  if (!message || state.busy) {
    return;
  }
  if (state.turns.length >= 50) {
    setStatus("This conversation reached its 50-message limit. Start a new chat to continue.", true);
    return;
  }

  state.turns.push({ role: "user", content: message });
  const history = historyFromTurns();
  renderConversation();
  elements.messageInput.value = "";
  resizeComposer();
  setChatBusy(true, "Rho Support is working…");

  try {
    const response = await apiRequest("/chat", {
      method: "POST",
      body: JSON.stringify({
        messages: history,
        top_k: 5,
        ...(state.conversationId ? { conversation_id: state.conversationId } : {}),
      }),
    });
    handleChatResponse(response);
  } catch (error) {
    handleChatError(error);
  } finally {
    setChatBusy(false, elements.chatStatus.textContent);
  }
}

function handleChatError(error) {
  if (error instanceof ApiError && error.status === 401) {
    signOut();
    showLogin("Your session expired or is invalid. Please sign in again.");
    return;
  }
  const message = error instanceof Error ? error.message : "The request failed.";
  setStatus(message, true);
}

function resizeComposer() {
  elements.messageInput.style.height = "auto";
  elements.messageInput.style.height = `${Math.min(elements.messageInput.scrollHeight, 150)}px`;
}

elements.loginForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  elements.loginError.hidden = true;
  setLoginBusy(true);
  try {
    await establishSession(
      elements.usernameInput.value,
      elements.passwordInput.value,
    );
  } catch (error) {
    state.token = "";
    const message = error instanceof Error ? error.message : "Unable to sign in.";
    showLogin(message);
  } finally {
    setLoginBusy(false);
  }
});

elements.guestButton.addEventListener("click", establishGuestSession);
elements.newChatButton.addEventListener("click", resetConversation);
elements.signOutButton.addEventListener("click", signOut);
elements.composerForm.addEventListener("submit", (event) => {
  event.preventDefault();
  void sendUserMessage(elements.messageInput.value);
});
elements.messageInput.addEventListener("input", resizeComposer);
elements.messageInput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && !event.shiftKey && !event.isComposing) {
    event.preventDefault();
    elements.composerForm.requestSubmit();
  }
});
for (const suggestion of document.querySelectorAll("[data-prompt]")) {
  suggestion.addEventListener("click", () => {
    void sendUserMessage(suggestion.dataset.prompt || "");
  });
}

async function initialize() {
  showLogin();
}

void initialize();

// Approval data comes from the server; the browser sends only the decision ID.
const approvalDialog = document.createElement("dialog");
approvalDialog.className = "approval-dialog";
document.body.append(approvalDialog);

function showApproval(response, turn) {
  const approval = response.approval;
  if (!approval) return;
  approvalDialog.replaceChildren();
  const title = document.createElement("h2");
  title.id = "payment-dialog-title";
  approvalDialog.setAttribute("aria-labelledby", title.id);
  title.textContent = approval.stage === "staff" ? "Review payment" : "Confirm payment";
  approvalDialog.append(title);
  for (const action of approval.actions) {
    const details = document.createElement("p");
    details.textContent = `${action.title}: ${action.currency} ${action.amount} · ${action.source} → ${action.destination}`;
    approvalDialog.append(details);
  }
  const errorText = document.createElement("p");
  errorText.setAttribute("role", "alert");
  approvalDialog.append(errorText);
  for (const approve of [true, false]) {
    const button = document.createElement("button");
    button.textContent = approve ? "Approve" : "Reject";
    button.addEventListener("click", async () => {
      const sessionToken = state.token;
      const controls = approvalDialog.querySelectorAll("button");
      controls.forEach(control => { control.disabled = true; });
      try {
        const updated = await apiRequest(`/payments/${encodeURIComponent(approval.run_id)}/decision`, {
          method: "POST",
          body: JSON.stringify({ approval_id: approval.approval_id, approve }),
        });
        if (state.token !== sessionToken) return;
        turn.content = updated.message;
        turn.approval = updated.approval;
        turn.paymentRunId = approval.run_id;
        renderConversation();
        approvalDialog.close();
      } catch (error) {
        errorText.textContent = error.message;
      } finally {
        controls.forEach(control => { control.disabled = false; });
      }
    });
    approvalDialog.append(button);
  }
  if (!approvalDialog.open) approvalDialog.showModal();
}

function appendPaymentControls(card, turn) {
  if (!turn.paymentRunId) return;
  if (turn.approval && (turn.approval.stage === "customer" || state.session.roles.includes("supervisor"))) {
    const review = document.createElement("button");
    review.textContent = turn.approval.stage === "staff" ? "Review" : "Confirm payment";
    review.addEventListener("click", () => showApproval({ approval: turn.approval }, turn));
    card.append(review);
  }
  const refresh = document.createElement("button");
  refresh.textContent = "Check status";
  refresh.addEventListener("click", async () => {
    refresh.disabled = true;
    const sessionToken = state.token;
    try {
      const updated = await apiRequest(`/payments/${encodeURIComponent(turn.paymentRunId)}`);
      if (state.token !== sessionToken) return;
      turn.content = updated.message;
      turn.approval = updated.approval;
      renderConversation();
    } catch (error) { handleChatError(error); }
    finally { refresh.disabled = false; }
  });
  card.append(refresh);
}

const supervisorReviewButton = document.createElement("button");
supervisorReviewButton.textContent = "Payment reviews";
supervisorReviewButton.hidden = true;
elements.newChatButton.after(supervisorReviewButton);
supervisorReviewButton.addEventListener("click", async () => {
  supervisorReviewButton.disabled = true;
  const sessionToken = state.token;
  try {
    const reviews = await apiRequest("/payments/reviews");
    if (state.token !== sessionToken) return;
    for (const response of reviews) {
      const existing = state.turns.find(turn => turn.paymentRunId === response.payment_run_id);
      if (existing) {
        existing.content = response.message;
        existing.approval = response.approval;
      } else appendAssistantResponse(response);
    }
    renderConversation();
    setStatus(reviews.length ? "" : "No payment requests.");
  } catch (error) { handleChatError(error); }
  finally { supervisorReviewButton.disabled = false; }
});
