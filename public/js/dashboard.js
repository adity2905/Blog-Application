/* ==========================================================================
   dashboard.js — Protected Author Dashboard (Modules 4 & 5)
   Verifies JWT via GET /api/auth/me, lists only the logged-in user's blogs,
   and wires Edit (create.html?edit=) and Delete (DELETE /api/blogs/:id).
   ========================================================================== */

(function (global) {
  "use strict";

  async function renderDashboard() {
    const store = global.CodomaxStore;
    const api = global.CodomaxAPI;
    const ui = global.CodomaxUI;
    const listEl = document.getElementById("manage-list");
    if (!store || !api || !listEl) return;

    if (!store.requireAuth()) return;

    listEl.innerHTML = `<p class="feed-count">Verifying session &amp; loading your articles...</p>`;

    try {
      // 1. Load authentic user profile from protected /api/auth/me endpoint
      const currentUser = await api.fetchCurrentUser();
      if (!currentUser) {
        store.redirectToLogin();
        return;
      }

      const nameEl = document.getElementById("profile-name");
      const emailEl = document.getElementById("profile-email");
      const bioEl = document.getElementById("profile-bio");

      if (nameEl) nameEl.textContent = currentUser.name;
      if (emailEl) emailEl.textContent = currentUser.email;
      if (bioEl) bioEl.textContent = currentUser.bio;

      // 2. Fetch blogs and filter strictly to posts owned by currentUser.id
      const allPosts = await api.fetchBlogs();
      const myPosts = allPosts.filter(
        (post) => post.authorId && String(post.authorId) === String(currentUser.id)
      );

      // 3. Update Statistics Cards
      const myCountEl = document.getElementById("stat-my-posts");
      const totalCountEl = document.getElementById("stat-total-posts");
      const categoriesEl = document.getElementById("stat-categories");
      const manageCountEl = document.getElementById("manage-count");

      const uniqueCategories = new Set(myPosts.map((p) => p.category));

      if (myCountEl) myCountEl.textContent = String(myPosts.length);
      if (totalCountEl) totalCountEl.textContent = String(allPosts.length);
      if (categoriesEl) categoriesEl.textContent = String(uniqueCategories.size);
      if (manageCountEl) {
        manageCountEl.textContent = `${myPosts.length} ${myPosts.length === 1 ? "article" : "articles"}`;
      }

      // 4. Render Only User's Owned Articles with View, Edit & Delete
      if (myPosts.length === 0) {
        listEl.innerHTML = `
          <div class="empty-state">
            <h3>You haven&apos;t published any articles yet</h3>
            <p>Articles you create while signed in will appear here with Edit and Delete controls.</p>
            <a href="create.html" class="btn btn--primary btn--sm">+ Create Blog</a>
          </div>
        `;
        return;
      }

      listEl.innerHTML = myPosts
        .map((post) => {
          const safeId = encodeURIComponent(post.id);
          return `
            <article class="manage-item" data-post-id="${store.escapeHTML(post.id)}">
              <img
                src="${store.escapeHTML(post.image)}"
                alt="${store.escapeHTML(post.title)}"
                class="manage-item__thumb"
                onerror="this.src='assets/images/cover-editorial-1.svg'"
              />
              <div>
                <span class="category-badge">${store.escapeHTML(post.category)}</span>
                <h3 class="manage-item__title">
                  <a href="post.html?id=${safeId}">${store.escapeHTML(post.title)}</a>
                </h3>
                <div class="manage-item__meta">
                  By ${store.escapeHTML(post.author)} · ${store.escapeHTML(store.formatDate(post.date))} · ${store.escapeHTML(post.readTime)}
                </div>
              </div>
              <div class="manage-item__actions">
                <a href="post.html?id=${safeId}" class="btn btn--ghost btn--sm">View</a>
                <a href="create.html?edit=${safeId}" class="btn btn--secondary btn--sm">Edit</a>
                <button type="button" class="btn btn--danger btn--sm" data-delete-id="${store.escapeHTML(post.id)}">
                  Delete
                </button>
              </div>
            </article>
          `;
        })
        .join("");

      // 5. Event delegation for Delete buttons (DELETE /api/blogs/:id)
      listEl.onclick = async (event) => {
        const deleteBtn = event.target.closest("[data-delete-id]");
        if (!deleteBtn) return;

        const id = deleteBtn.getAttribute("data-delete-id");
        const targetPost = myPosts.find((p) => String(p.id) === String(id));
        const label = targetPost ? `"${targetPost.title}"` : "this article";

        if (!window.confirm(`Delete ${label} permanently from MongoDB?`)) {
          return;
        }

        deleteBtn.disabled = true;

        try {
          const res = await api.deleteBlog(id);
          if (res.status === 401) {
            store.redirectToLogin();
            return;
          }
          if (!res.ok) {
            if (ui) ui.showToast(res.data.message || "Could not delete article.");
            deleteBtn.disabled = false;
            return;
          }

          if (ui) ui.showToast("Article deleted.");
          await renderDashboard();
        } catch (err) {
          if (ui) ui.showToast("Network error while deleting article.");
          deleteBtn.disabled = false;
        }
      };
    } catch (err) {
      listEl.innerHTML = `
        <div class="empty-state">
          <h3>Could not load dashboard articles</h3>
          <p>${store.escapeHTML(err.message)} Make sure the Express server is running.</p>
        </div>
      `;
    }
  }

  document.addEventListener("DOMContentLoaded", () => {
    if (document.body.dataset.page !== "dashboard") return;

    renderDashboard();

    const logoutBtn = document.getElementById("dashboard-logout-btn");
    if (logoutBtn) {
      logoutBtn.addEventListener("click", () => {
        global.CodomaxStore.clearAuthSession();
        if (global.CodomaxUI) global.CodomaxUI.showToast("Signed out.");
        setTimeout(() => {
          window.location.href = "login.html";
        }, 400);
      });
    }
  });
})(window);
