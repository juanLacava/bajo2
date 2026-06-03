import { state, uiText, SESSION_KEY, DEMO_USER_KEY } from "../app-state.js";
import {
  authEmail,
  authPassword,
  authName,
  authBadge,
  authMessage,
  signOutButton,
  signInButton,
  signUpButton,
  demoSessionBox,
  recordToggle,
  recordingState,
  currentUserName,
  currentUserRole,
  currentStudentCount,
  demoUserSelect,
  audioFileInput,
  clearRecordingButton
} from "../app-dom.js";
import { escapeHtml } from "../utils.js";

export function loadStoredSession() {
  try {
    const raw = window.localStorage.getItem(SESSION_KEY);
    state.session = raw ? JSON.parse(raw) : null;
  } catch {
    state.session = null;
  }
}

export function getStoredDemoUserId() {
  return window.localStorage.getItem(DEMO_USER_KEY) || "";
}

export function setStoredDemoUserId(userId) {
  if (userId) window.localStorage.setItem(DEMO_USER_KEY, userId);
  else window.localStorage.removeItem(DEMO_USER_KEY);
}

export function saveStoredSession(session) {
  state.session = session;
  if (session) window.localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else window.localStorage.removeItem(SESSION_KEY);
}

export function usesLocalSessionPicker() {
  return Boolean(state.config?.demoMode || !state.config?.authEnabled);
}

export function authHeaders(extra = {}) {
  if (usesLocalSessionPicker()) {
    const demoUserId = getStoredDemoUserId();
    return demoUserId ? { "x-demo-user-id": demoUserId, ...extra } : { ...extra };
  }
  return state.session?.access_token
    ? { authorization: `Bearer ${state.session.access_token}`, ...extra }
    : { ...extra };
}

export async function fetchJson(url, options = {}) {
  const response = await fetch(url, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || "Error de servidor");
  return data;
}

export async function fetchConfig() {
  state.config = await fetchJson("/api/config");
}

export async function supabaseAuthRequest(path, body) {
  const response = await fetch(`${state.config.supabaseUrl}${path}`, {
    method: "POST",
    headers: {
      apikey: state.config.supabaseAnonKey,
      "content-type": "application/json"
    },
    body: JSON.stringify(body)
  });
  const data = await response.json();
  if (!response.ok) throw new Error(data.msg || data.error_description || data.error || "Error de autenticacion");
  return data;
}

export async function signIn() {
  const email = authEmail.value.trim();
  const password = authPassword.value;
  if (!email || !password) throw new Error("Completa email y contrasena");
  const data = await supabaseAuthRequest("/auth/v1/token?grant_type=password", { email, password });
  saveStoredSession(data);
  await ensureProfile(authName.value.trim());
}

export async function signUp() {
  const name = authName.value.trim();
  const email = authEmail.value.trim();
  const password = authPassword.value;
  if (!name || !email || !password) throw new Error("Completa nombre, email y contrasena");
  const data = await supabaseAuthRequest("/auth/v1/signup", {
    email,
    password,
    data: { name }
  });
  if (data.session?.access_token) {
    saveStoredSession(data.session);
    await ensureProfile(name);
  } else {
    authMessage.textContent = "Cuenta creada. Revisa tu email para confirmar antes de ingresar.";
  }
}

export async function ensureProfile(name = "") {
  await fetchJson("/api/auth/profile", {
    method: "POST",
    headers: {
      ...authHeaders(),
      "content-type": "application/json"
    },
    body: JSON.stringify({ name })
  });
}

export function renderAuthUi() {
  const localSessionPicker = usesLocalSessionPicker();
  const signedIn = localSessionPicker
    ? Boolean(state.activeUser)
    : Boolean(state.session?.access_token && state.activeUser);
  authBadge.textContent = signedIn ? `${state.activeUser.name} · ${state.activeUser.role === "teacher" ? uiText("teacher") : uiText("student")}` : uiText("unauthenticated");
  signOutButton.hidden = !signedIn;
  signInButton.disabled = !state.config?.authEnabled || localSessionPicker;
  signUpButton.disabled = !state.config?.authEnabled || localSessionPicker;
  authName.disabled = localSessionPicker;
  authEmail.disabled = localSessionPicker;
  authPassword.disabled = localSessionPicker;
  demoSessionBox.hidden = !localSessionPicker;
  document.querySelector(".auth-form:not(#demo-session-box)")?.toggleAttribute("hidden", localSessionPicker);
  const canRecord = state.activeUser?.role === "student";
  recordToggle.disabled = !canRecord;
  audioFileInput.disabled = !canRecord;
  clearRecordingButton.disabled = !canRecord || !state.audioBlob;
  if (!canRecord && state.activeUser?.role === "teacher") {
    recordingState.textContent = uiText("onlyStudents");
  } else if (!canRecord && !state.activeUser) {
    recordingState.textContent = uiText("signInPrompt");
  } else if (!state.audioBlob && recordingState.textContent !== uiText("stopRecording")) {
    recordingState.textContent = uiText("ready");
  }
}

export function renderSessionMeta() {
  if (!state.activeUser) {
    currentUserName.textContent = state.config?.demoMode ? uiText("demoMode") : state.config?.authEnabled ? uiText("signInPrompt") : uiText("localMode");
    currentUserRole.textContent = state.config?.demoMode
      ? uiText("demoPickUser")
      : state.config?.authEnabled
      ? uiText("supabasePrompt")
      : uiText("supabaseSetup");
    currentStudentCount.textContent = uiText("studentCount", { count: state.studentCount || 0 });
    return;
  }
  currentUserName.textContent = state.activeUser.name;
  currentUserRole.textContent = state.activeUser.role === "teacher"
    ? uiText("teacherOverview")
    : uiText("activeStudentProgress", { count: state.approved.length });
  currentStudentCount.textContent = uiText("studentCount", { count: state.studentCount });
}

export function renderDemoUsers() {
  if (!state.config?.demoMode) return;
  const stored = getStoredDemoUserId();
  demoUserSelect.innerHTML = `
    <option value="">${uiText("demoUserSelect")}</option>
    ${state.users.map((user) => `<option value="${escapeHtml(user.id)}" ${user.id === stored ? "selected" : ""}>${escapeHtml(user.name)} · ${user.role === "teacher" ? uiText("teacher") : uiText("student")}</option>`).join("")}
  `;
}
