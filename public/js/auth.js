/* ==========================================================================
   auth.js — Login & Register JWT Integration (Module 5)
   Submits credentials to POST /api/auth/login and POST /api/auth/register,
   stores the signed JWT + safe display profile, and never stores passwords.
   ========================================================================== */

(function (global) {
  "use strict";

  function isValidEmail(email) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }

  function getSafeRedirectTarget() {
    const params = new URLSearchParams(window.location.search);
    const raw = params.get("redirect") || "";
    const allowedPages = ["dashboard.html", "create.html", "index.html", "post.html"];
    const baseName = raw.split("?")[0];
    return allowedPages.includes(baseName) ? raw : "dashboard.html";
  }

  function initPasswordToggles() {
    document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const targetId = btn.getAttribute("data-toggle-password");
        const input = document.getElementById(targetId);
        if (!input) return;

        const isHidden = input.type === "password";
        input.type = isHidden ? "text" : "password";
        btn.textContent = isHidden ? "Hide" : "Show";
        btn.setAttribute("aria-label", isHidden ? "Hide password" : "Show password");
      });
    });
  }

  function initLoginForm() {
    const form = document.getElementById("login-form");
    if (!form) return;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const email = document.getElementById("login-email").value.trim();
      const password = document.getElementById("login-password").value;
      const submitBtn = form.querySelector('button[type="submit"]');
      const { setFieldError, clearFieldError, showFormAlert } = global.CodomaxUI;

      clearFieldError("login-email", "login-email-error");
      clearFieldError("login-password", "login-password-error");

      let valid = true;

      if (!isValidEmail(email)) {
        setFieldError("login-email", "login-email-error", "Please enter a valid email address.");
        valid = false;
      }

      if (password.length < 6) {
        setFieldError("login-password", "login-password-error", "Password must be at least 6 characters.");
        valid = false;
      }

      if (!valid) {
        showFormAlert("login-alert", "error", "Please fix the highlighted fields below.");
        return;
      }

      if (submitBtn) submitBtn.disabled = true;

      try {
        const result = await global.CodomaxAPI.loginUser({ email, password });

        if (!result.ok) {
          const errors = result.data.errors || {};
          if (errors.email) setFieldError("login-email", "login-email-error", errors.email);
          if (errors.password) setFieldError("login-password", "login-password-error", errors.password);
          showFormAlert("login-alert", "error", result.data.message || "Login failed.");
          return;
        }

        // Save JWT token and safe user metadata (never passwords)
        global.CodomaxStore.setAuthSession(result.data.token, result.data.user);

        showFormAlert("login-alert", "success", result.data.message || "Login successful! Redirecting...");
        global.CodomaxUI.showToast(`Welcome back, ${result.data.user.name}!`);

        setTimeout(() => {
          window.location.href = getSafeRedirectTarget();
        }, 500);
      } catch (err) {
        showFormAlert("login-alert", "error", "Unable to reach the backend server. Is Express running?");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  function initRegisterForm() {
    const form = document.getElementById("register-form");
    if (!form) return;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();

      const name = document.getElementById("register-name").value.trim();
      const email = document.getElementById("register-email").value.trim();
      const password = document.getElementById("register-password").value;
      const confirm = document.getElementById("register-confirm").value;
      const submitBtn = form.querySelector('button[type="submit"]');
      const { setFieldError, clearFieldError, showFormAlert } = global.CodomaxUI;

      clearFieldError("register-name", "register-name-error");
      clearFieldError("register-email", "register-email-error");
      clearFieldError("register-password", "register-password-error");
      clearFieldError("register-confirm", "register-confirm-error");

      let valid = true;

      if (name.length < 2) {
        setFieldError("register-name", "register-name-error", "Please enter your full name (at least 2 characters).");
        valid = false;
      }

      if (!isValidEmail(email)) {
        setFieldError("register-email", "register-email-error", "Please enter a valid email address.");
        valid = false;
      }

      if (password.length < 6) {
        setFieldError("register-password", "register-password-error", "Password must be at least 6 characters.");
        valid = false;
      }

      if (confirm !== password || confirm.length === 0) {
        setFieldError("register-confirm", "register-confirm-error", "Passwords do not match.");
        valid = false;
      }

      if (!valid) {
        showFormAlert("register-alert", "error", "Please review the validation errors below.");
        return;
      }

      if (submitBtn) submitBtn.disabled = true;

      try {
        const result = await global.CodomaxAPI.registerUser({ name, email, password });

        if (!result.ok) {
          const errors = result.data.errors || {};
          if (errors.name) setFieldError("register-name", "register-name-error", errors.name);
          if (errors.email) setFieldError("register-email", "register-email-error", errors.email);
          if (errors.password) setFieldError("register-password", "register-password-error", errors.password);
          showFormAlert("register-alert", "error", result.data.message || "Registration failed.");
          return;
        }

        global.CodomaxStore.setAuthSession(result.data.token, result.data.user);

        showFormAlert("register-alert", "success", result.data.message || "Account registered! Redirecting...");
        global.CodomaxUI.showToast(`Welcome, ${result.data.user.name}!`);

        setTimeout(() => {
          window.location.href = getSafeRedirectTarget();
        }, 500);
      } catch (err) {
        showFormAlert("register-alert", "error", "Unable to reach the backend server. Is Express running?");
      } finally {
        if (submitBtn) submitBtn.disabled = false;
      }
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    initPasswordToggles();
    initLoginForm();
    initRegisterForm();
  });
})(window);
