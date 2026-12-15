import { createClient } from "https://esm.sh/@supabase/supabase-js@2";
import { SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY } from "./supabase-config.js";

const $ = (selector) => document.querySelector(selector);
const form = $("#authForm");
const emailInput = $("#email");
const passwordInput = $("#password");
const confirmInput = $("#confirmPassword");
const submitButton = $("#submitButton");
const message = $("#message");
const tabs = $("#tabs");
const query = new URLSearchParams(window.location.search);
let mode = query.get("mode") || "signin";
const recoveryLink = query.get("mode") === "update-password" || window.location.hash.includes("type=recovery");
if (recoveryLink) mode = "update-password";

function configured() {
  return SUPABASE_URL.startsWith("https://") &&
    !SUPABASE_URL.includes("YOUR_PROJECT") &&
    SUPABASE_PUBLISHABLE_KEY.startsWith("sb_publishable_") &&
    !SUPABASE_PUBLISHABLE_KEY.includes("YOUR_");
}

function announce(text, kind = "") {
  message.textContent = text;
  message.dataset.kind = kind;
}

function setMode(nextMode) {
  mode = nextMode;
  const isResetEmail = mode === "reset-email";
  const isUpdatePassword = mode === "update-password";
  const isSignup = mode === "signup";
  $("#heading").textContent = isSignup ? "Create your account" : isResetEmail ? "Reset your password" : isUpdatePassword ? "Choose a new password" : "Welcome back";
  $("#intro").textContent = isSignup ? "Use your email address to get started." : isResetEmail ? "We’ll email you a secure password reset link." : isUpdatePassword ? "Choose a new password for your account." : "Sign in with your email and password.";
  tabs.hidden = isResetEmail || isUpdatePassword;
  $("#passwordFields").hidden = isResetEmail;
  $("#confirmWrap").hidden = !isUpdatePassword;
  $("#forgotButton").hidden = isSignup || isResetEmail || isUpdatePassword;
  passwordInput.required = !isResetEmail;
  passwordInput.autocomplete = isUpdatePassword ? "new-password" : "current-password";
  confirmInput.required = isUpdatePassword;
  submitButton.textContent = isSignup ? "Create account" : isResetEmail ? "Send reset link" : isUpdatePassword ? "Save new password" : "Sign in";
  for (const tab of tabs.querySelectorAll("[data-mode]")) {
    tab.setAttribute("aria-pressed", String(tab.dataset.mode === mode));
  }
  announce("");
}

let supabase = null;
if (configured()) {
  supabase = createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
} else {
  $("#setupNotice").hidden = false;
  submitButton.disabled = true;
}

setMode(mode);

tabs.addEventListener("click", (event) => {
  const button = event.target.closest("[data-mode]");
  if (button) setMode(button.dataset.mode);
});

$("#forgotButton").addEventListener("click", () => setMode("reset-email"));

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!supabase) {
    announce("Add your Supabase project URL and publishable key to supabase-config.js first.", "error");
    return;
  }

  const submittedMode = mode;
  submitButton.disabled = true;
  submitButton.textContent = "Please wait…";
  announce("");

  try {
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    if (submittedMode === "signup") {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.href.split("?")[0] }
      });
      if (error) throw error;
      if (data.session) {
        announce("Your account is ready and you’re signed in.", "success");
        await showSession(data.session);
      } else {
        announce("Check your email for a confirmation link, then return here to sign in.", "success");
      }
    } else if (submittedMode === "signin") {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      announce("Signed in successfully.", "success");
      await showSession(data.session);
    } else if (submittedMode === "reset-email") {
      const redirectTo = new URL(window.location.pathname, window.location.origin);
      redirectTo.searchParams.set("mode", "update-password");
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: redirectTo.href });
      if (error) throw error;
      announce("If an account exists for that address, a password reset email is on its way.", "success");
    } else if (submittedMode === "update-password") {
      if (password !== confirmInput.value) throw new Error("The passwords do not match.");
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      await supabase.auth.signOut();
      window.history.replaceState({}, document.title, window.location.pathname);
      setMode("signin");
      announce("Password updated. Sign in with your new password.", "success");
    }
  } catch (error) {
    announce(error?.message || "Something went wrong. Please try again.", "error");
  } finally {
    submitButton.disabled = !supabase;
    if (mode === submittedMode) {
      submitButton.textContent = mode === "signup" ? "Create account" : mode === "reset-email" ? "Send reset link" : mode === "update-password" ? "Save new password" : "Sign in";
    }
  }
});

async function showSession(session) {
  if (!session?.user || mode === "update-password") return;
  $("#accountEmail").textContent = session.user.email || "Signed-in account";
  $("#accountPanel").hidden = false;
  form.hidden = true;
  tabs.hidden = true;
  $("#forgotButton").hidden = true;
  $("#intro").textContent = "Your Supabase Auth session is active in this browser.";
}

$("#signOutButton").addEventListener("click", async () => {
  if (!supabase) return;
  const { error } = await supabase.auth.signOut();
  if (error) announce(error.message || "Could not sign out. Please try again.", "error");
  $("#accountPanel").hidden = true;
  form.hidden = false;
  setMode("signin");
});

if (supabase) {
  const { data: { session } } = await supabase.auth.getSession();
  if (session && mode !== "update-password") await showSession(session);
  supabase.auth.onAuthStateChange((_event, nextSession) => {
    if (nextSession && mode !== "update-password") showSession(nextSession);
  });
}
