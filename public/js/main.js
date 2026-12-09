/* ==========================================================================
   main.js — Shared UI Logic (Theme, Mobile Nav, Toast) + Home Feed Filtering
   ========================================================================== */

(function (global) {
  "use strict";

  const THEME_KEY = "codomax_theme";

  /* 1. Theme Toggle (Light / Dark) */
  function applyTheme(theme) {
    const root = document.documentElement;
    const icon = document.getElementById("theme-icon");

    if (theme === "dark") {
      root.setAttribute("data-theme", "dark");
      if (icon) icon.textContent = "☀";
    } else {
      root.removeAttribute("data-theme");
      if (icon) icon.textContent = "☾";
    }
  }

  function initTheme() {
    const saved = localStorage.getItem(THEME_KEY) || "light";
    applyTheme(saved);

    const toggleBtn = document.getElementById("theme-toggle");
    if (!toggleBtn) return;

    toggleBtn.addEventListener("click", () => {
      const isDark = document.documentElement.getAttribute("data-theme") === "dark";
      const next = isDark ? "light" : "dark";
      localStorage.setItem(THEME_KEY, next);
      applyTheme(next);
    });
  }

  /* 2. Mobile Navigation Drawer */
  function initMobileNav() {
    const burger = document.getElementById("nav-burger");
    const menu = document.getElementById("nav-menu");
    if (!burger || !menu) return;

    burger.addEventListener("click", () => {
      const expanded = burger.getAttribute("aria-expanded") === "true";
      burger.setAttribute("aria-expanded", String(!expanded));
      menu.classList.toggle("is-open", !expanded);
    });

    // Close menu when a link is clicked on small screens
    menu.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        burger.setAttribute("aria-expanded", "false");
        menu.classList.remove("is-open");
      }
    });
  }

  /* 3. Auth-Aware Header Actions */
  function renderAuthNav() {
    const container = document.getElementById("auth-nav-actions");
    if (!container || !global.CodomaxStore) return;

    const user = global.CodomaxStore.isAuthenticated()
      ? global.CodomaxStore.getSessionUser()
      : null;
    if (!user) return; // Keep default Login & Register buttons

    const firstName = global.CodomaxStore.escapeHTML(user.name.split(" ")[0]);
    container.innerHTML = `
      <a href="dashboard.html" class="btn btn--ghost btn--sm">Hi, ${firstName}</a>
      <button type="button" id="nav-logout-btn" class="btn btn--secondary btn--sm">Logout</button>
    `;

    const logoutBtn = document.getElementById("nav-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        global.CodomaxStore.clearAuthSession();
        showToast("Signed out.");
        setTimeout(() => {
          window.location.href = "index.html";
        }, 400);
      });
    }
  }

  /* 4. Toast Feedback Helper */
  let toastTimer = null;
  function showToast(message) {
    const toast = document.getElementById("toast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add("is-visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 2800);
  }

  /* 5. Shared Post Card Template (reused on Home & Related Articles) */
  function createPostCardHTML(post) {
    const { escapeHTML, formatDate } = global.CodomaxStore;
    const safeId = encodeURIComponent(post.id);

    return `
      <article class="post-card">
        <a href="post.html?id=${safeId}" class="post-card__thumb">
          <img
            src="${escapeHTML(post.image)}"
            alt="${escapeHTML(post.title)}"
            onerror="this.src='assets/images/cover-editorial-1.svg'"
          />
        </a>
        <div class="post-card__content">
          <div>
            <span class="category-badge">${escapeHTML(post.category)}</span>
          </div>
          <h3 class="post-card__title">
            <a href="post.html?id=${safeId}">${escapeHTML(post.title)}</a>
          </h3>
          <p class="post-card__excerpt">${escapeHTML(post.excerpt)}</p>
          <div class="post-meta">
            <span class="post-author">
              <img src="assets/images/avatar-author.svg" alt="${escapeHTML(post.author)}" class="post-author__avatar" />
              <span>${escapeHTML(post.author)}</span>
            </span>
            <span>${escapeHTML(formatDate(post.date))} · ${escapeHTML(post.readTime)}</span>
          </div>
        </div>
      </article>
    `;
  }

  /* 6. Home Page Feed, Search & Category Filter Logic */
  async function initHomePage() {
    const featuredSection = document.getElementById("featured-section");
    const postsGrid = document.getElementById("posts-grid");
    const feedCount = document.getElementById("feed-count");
    const feedHeading = document.getElementById("feed-heading");
    const filterContainer = document.getElementById("category-filters");
    const searchInput = document.getElementById("search-input");
    const searchClear = document.getElementById("search-clear");

    if (!postsGrid || !featuredSection) return;

    let allPosts = [];
    let activeCategory = "All";
    let searchQuery = "";

    function renderHomeFeed() {
      const { escapeHTML, formatDate } = global.CodomaxStore;
      const query = searchQuery.trim().toLowerCase();

      const filtered = allPosts.filter((post) => {
        const matchesCategory = activeCategory === "All" || post.category === activeCategory;
        const matchesSearch =
          !query ||
          post.title.toLowerCase().includes(query) ||
          post.excerpt.toLowerCase().includes(query) ||
          post.author.toLowerCase().includes(query) ||
          post.category.toLowerCase().includes(query);
        return matchesCategory && matchesSearch;
      });

      const showFeatured = activeCategory === "All" && !query && filtered.length > 0;
      let gridPosts = filtered;

      if (showFeatured) {
        const featured = filtered.find((p) => p.featured) || filtered[0];
        const safeId = encodeURIComponent(featured.id);
        featuredSection.hidden = false;
        featuredSection.innerHTML = `
          <article class="featured-card">
            <a href="post.html?id=${safeId}" class="featured-card__media">
              <img
                src="${escapeHTML(featured.image)}"
                alt="${escapeHTML(featured.title)}"
                onerror="this.src='assets/images/cover-editorial-1.svg'"
              />
            </a>
            <div class="featured-card__body">
              <div>
                <span class="category-badge">Featured · ${escapeHTML(featured.category)}</span>
                <h2 class="featured-card__title">
                  <a href="post.html?id=${safeId}">${escapeHTML(featured.title)}</a>
                </h2>
                <p class="featured-card__excerpt">${escapeHTML(featured.excerpt)}</p>
              </div>
              <div class="post-meta">
                <span class="post-author">
                  <img src="assets/images/avatar-author.svg" alt="${escapeHTML(featured.author)}" class="post-author__avatar" />
                  <span>${escapeHTML(featured.author)}</span>
                </span>
                <span>${escapeHTML(formatDate(featured.date))} · ${escapeHTML(featured.readTime)}</span>
              </div>
            </div>
          </article>
        `;
        gridPosts = filtered.filter((p) => p.id !== featured.id);
      } else {
        featuredSection.hidden = true;
        featuredSection.innerHTML = "";
      }

      if (feedHeading) {
        if (query) {
          feedHeading.textContent = `Search Results for "${searchQuery.trim()}"`;
        } else if (activeCategory !== "All") {
          feedHeading.textContent = `${activeCategory} Articles`;
        } else {
          feedHeading.textContent = "Latest Articles";
        }
      }

      if (feedCount) {
        feedCount.textContent = `${filtered.length} ${filtered.length === 1 ? "article" : "articles"}`;
      }

      if (allPosts.length === 0) {
        postsGrid.innerHTML = `
          <div class="empty-state">
            <h3>No articles published yet</h3>
            <p>The MongoDB blogs collection is currently empty. Write the first article!</p>
            <a href="create.html" class="btn btn--primary btn--sm">+ Create Blog</a>
          </div>
        `;
        return;
      }

      if (gridPosts.length === 0 && !showFeatured) {
        postsGrid.innerHTML = `
          <div class="empty-state">
            <h3>No matching articles found</h3>
            <p>Try clearing your search term or selecting another category.</p>
            <button type="button" id="clear-filters-btn" class="btn btn--secondary btn--sm">Reset Filters</button>
          </div>
        `;
        const resetBtn = document.getElementById("clear-filters-btn");
        if (resetBtn) {
          resetBtn.addEventListener("click", () => {
            activeCategory = "All";
            searchQuery = "";
            if (searchInput) searchInput.value = "";
            if (searchClear) searchClear.classList.remove("is-visible");
            updateActivePill("All");
            renderHomeFeed();
          });
        }
        return;
      }

      postsGrid.innerHTML = gridPosts.map(createPostCardHTML).join("");
    }

    function updateActivePill(category) {
      if (!filterContainer) return;
      filterContainer.querySelectorAll(".pill").forEach((btn) => {
        btn.classList.toggle("is-active", btn.dataset.category === category);
      });
    }

    if (filterContainer) {
      filterContainer.addEventListener("click", (event) => {
        const pill = event.target.closest(".pill");
        if (!pill) return;
        activeCategory = pill.dataset.category || "All";
        updateActivePill(activeCategory);
        renderHomeFeed();
      });
    }

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        searchQuery = searchInput.value;
        if (searchClear) {
          searchClear.classList.toggle("is-visible", searchQuery.length > 0);
        }
        renderHomeFeed();
      });
    }

    if (searchClear && searchInput) {
      searchClear.addEventListener("click", () => {
        searchInput.value = "";
        searchQuery = "";
        searchClear.classList.remove("is-visible");
        searchInput.focus();
        renderHomeFeed();
      });
    }

    if (feedCount) feedCount.textContent = "Loading articles...";

    try {
      allPosts = await global.CodomaxAPI.fetchBlogs();
      renderHomeFeed();
    } catch (err) {
      featuredSection.hidden = true;
      if (feedCount) feedCount.textContent = "Server unavailable";
      postsGrid.innerHTML = `
        <div class="empty-state">
          <h3>Could not load articles from backend</h3>
          <p>${global.CodomaxStore.escapeHTML(err.message)} Make sure the Express server is running (npm start).</p>
        </div>
      `;
    }
  }

  function setFieldError(inputId, errorId, message) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) input.classList.add("is-invalid");
    if (errorEl) errorEl.textContent = message;
  }

  function clearFieldError(inputId, errorId) {
    const input = document.getElementById(inputId);
    const errorEl = document.getElementById(errorId);
    if (input) input.classList.remove("is-invalid");
    if (errorEl) errorEl.textContent = "";
  }

  function showFormAlert(alertId, type, message) {
    const alertEl = document.getElementById(alertId);
    if (!alertEl) return;
    alertEl.hidden = false;
    alertEl.className = `alert alert--${type}`;
    alertEl.textContent = message;
  }

  function renderParagraphsHTML(text) {
    return String(text || "")
      .split(/\n\s*\n/)
      .map((paragraph) => paragraph.trim())
      .filter(Boolean)
      .map((paragraph) => `<p>${global.CodomaxStore.escapeHTML(paragraph)}</p>`)
      .join("");
  }

  document.addEventListener("DOMContentLoaded", () => {
    initTheme();
    initMobileNav();
    renderAuthNav();

    if (document.body.dataset.page === "home") {
      initHomePage();
    }
  });

  global.CodomaxUI = {
    showToast,
    createPostCardHTML,
    setFieldError,
    clearFieldError,
    showFormAlert,
    renderParagraphsHTML
  };
})(window);
