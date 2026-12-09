/* ==========================================================================
   data.js — Frontend Helpers, JWT Session & Express API Client (Modules 4 & 5)
   NOTE: Stores JWT Bearer token and safe display user metadata (never passwords)
   in localStorage. For educational clarity: localStorage is vulnerable to XSS in
   production; HTTP-only cookies are preferred in hardened production deployments.
   ========================================================================== */

(function (global) {
  "use strict";

  const TOKEN_KEY = "codomax_auth_token_v1";
  const USER_KEY = "codomax_auth_user_v1";
  const LEGACY_DEMO_KEY = "codomax_demo_user_v1";

  function escapeHTML(value) {
    return String(value ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function calculateReadTime(content) {
    const words = String(content || "").trim().split(/\s+/).filter(Boolean).length;
    const minutes = Math.max(1, Math.ceil(words / 180));
    return `${minutes} min read`;
  }

  function formatDate(isoDate) {
    if (!isoDate) return "";
    const parsed = new Date(isoDate);
    if (Number.isNaN(parsed.getTime())) return isoDate;
    return parsed.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric"
    });
  }

  function getToken() {
    return localStorage.getItem(TOKEN_KEY) || null;
  }

  function getSessionUser() {
    try {
      const raw = localStorage.getItem(USER_KEY);
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }

  function setSessionUser(user) {
    if (!user) return null;
    const safeUser = {
      id: user.id || "",
      name: user.name || "",
      email: user.email || "",
      bio: user.bio || "Author at Codomax Journal.",
      createdAt: user.createdAt || ""
    };
    localStorage.setItem(USER_KEY, JSON.stringify(safeUser));
    return safeUser;
  }

  function setAuthSession(token, user) {
    if (token) {
      localStorage.setItem(TOKEN_KEY, token);
    }
    return setSessionUser(user);
  }

  function clearAuthSession() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(LEGACY_DEMO_KEY);
  }

  function isAuthenticated() {
    return Boolean(getToken());
  }

  function redirectToLogin() {
    const current = window.location.pathname.split("/").pop() || "dashboard.html";
    const search = window.location.search || "";
    const target = `${current}${search}`;
    window.location.replace(`login.html?redirect=${encodeURIComponent(target)}`);
  }

  function requireAuth() {
    if (!isAuthenticated()) {
      redirectToLogin();
      return false;
    }
    return true;
  }

  // --- Backend API Helpers (fetch with Bearer JWT) ---
  async function requestJSON(url, options = {}) {
    const {
      skipAuth = false,
      handleUnauthorized = true,
      headers: customHeaders = {},
      ...fetchOptions
    } = options;

    const headers = {
      "Content-Type": "application/json",
      ...customHeaders
    };

    const token = !skipAuth ? getToken() : null;
    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const response = await fetch(url, {
      ...fetchOptions,
      headers
    });

    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      return {
        ok: false,
        status: response.status,
        data: {
          message: `Server returned non-JSON (HTTP ${response.status}). Make sure you are accessing the app through the running Express server.`
        }
      };
    }

    const data = await response.json().catch(() => ({}));

    if (response.status === 401 && handleUnauthorized) {
      clearAuthSession();
    }

    return { ok: response.ok, status: response.status, data };
  }

  async function fetchCurrentUser() {
    const res = await requestJSON("/api/auth/me");
    if (res.status === 401) return null;
    if (!res.ok) {
      throw new Error(res.data.message || "Failed to verify user profile.");
    }
    if (res.data.user) {
      setSessionUser(res.data.user);
    }
    return res.data.user || null;
  }

  async function fetchBlogs() {
    const res = await requestJSON("/api/blogs", { skipAuth: true });
    if (!res.ok) {
      throw new Error(res.data.message || "Failed to load blog posts.");
    }
    return Array.isArray(res.data.blogs) ? res.data.blogs : [];
  }

  async function fetchBlogById(id) {
    const res = await requestJSON(`/api/blogs/${encodeURIComponent(id)}`, { skipAuth: true });
    if (res.status === 400 || res.status === 404) return null;
    if (!res.ok) {
      throw new Error(res.data.message || "Failed to load blog post.");
    }
    return res.data.blog || null;
  }

  async function createBlog(payload) {
    return requestJSON("/api/blogs", {
      method: "POST",
      body: JSON.stringify(payload)
    });
  }

  async function updateBlog(id, payload) {
    return requestJSON(`/api/blogs/${encodeURIComponent(id)}`, {
      method: "PUT",
      body: JSON.stringify(payload)
    });
  }

  async function deleteBlog(id) {
    return requestJSON(`/api/blogs/${encodeURIComponent(id)}`, {
      method: "DELETE"
    });
  }

  async function registerUser(payload) {
    return requestJSON("/api/auth/register", {
      method: "POST",
      skipAuth: true,
      handleUnauthorized: false,
      body: JSON.stringify(payload)
    });
  }

  async function loginUser(payload) {
    return requestJSON("/api/auth/login", {
      method: "POST",
      skipAuth: true,
      handleUnauthorized: false,
      body: JSON.stringify(payload)
    });
  }

  global.CodomaxStore = {
    escapeHTML,
    calculateReadTime,
    formatDate,
    getToken,
    getSessionUser,
    setSessionUser,
    setAuthSession,
    clearAuthSession,
    isAuthenticated,
    requireAuth,
    redirectToLogin
  };

  global.CodomaxAPI = {
    fetchCurrentUser,
    fetchBlogs,
    fetchBlogById,
    createBlog,
    updateBlog,
    deleteBlog,
    registerUser,
    loginUser
  };
})(window);
