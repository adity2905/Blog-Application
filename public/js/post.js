/* ==========================================================================
   post.js — Single Blog Reader Connected to /api/blogs (Modules 4 & 5)
   Publicly renders the article and shows Edit only to its authenticated owner.
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", async () => {
    if (document.body.dataset.page !== "post") return;

    const store = global.CodomaxStore;
    const api = global.CodomaxAPI;
    const ui = global.CodomaxUI;
    const container = document.getElementById("article-container");
    const relatedGrid = document.getElementById("related-grid");
    if (!container || !store || !api) return;

    container.innerHTML = `<p class="feed-count">Loading article...</p>`;

    try {
      const params = new URLSearchParams(window.location.search);
      const postId = params.get("id");
      const allPosts = await api.fetchBlogs();
      const post = postId ? await api.fetchBlogById(postId) : allPosts[0];

      if (!post) {
        container.innerHTML = `
          <div class="empty-state">
            <h3>Article not found</h3>
            <p>The requested article could not be located in MongoDB.</p>
            <a href="index.html" class="btn btn--primary btn--sm">Return to Home Feed</a>
          </div>
        `;
        if (relatedGrid && ui) {
          relatedGrid.innerHTML = allPosts.slice(0, 3).map(ui.createPostCardHTML).join("");
        }
        return;
      }

      document.title = `${post.title} — Codomax Journal`;
      const paragraphsHTML = ui.renderParagraphsHTML(post.content);

      const sessionUser = store.isAuthenticated() ? store.getSessionUser() : null;
      const canEdit = Boolean(
        sessionUser &&
          sessionUser.id &&
          post.authorId &&
          String(post.authorId) === String(sessionUser.id)
      );

      container.innerHTML = `
        <a href="index.html" class="back-link">&larr; Back to all articles</a>

        <header class="article-header">
          <span class="category-badge">${store.escapeHTML(post.category)}</span>
          <h1 class="article-title">${store.escapeHTML(post.title)}</h1>
          <p class="article-summary">${store.escapeHTML(post.excerpt || post.description)}</p>

          <div class="article-byline">
            <div class="post-author">
              <img src="assets/images/avatar-author.svg" alt="${store.escapeHTML(post.author)}" class="post-author__avatar" />
              <div>
                <div>${store.escapeHTML(post.author)}</div>
                <div class="article-byline__meta">
                  Published ${store.escapeHTML(store.formatDate(post.date))} · ${store.escapeHTML(post.readTime)}
                </div>
              </div>
            </div>

            ${
              canEdit
                ? `<a href="create.html?edit=${encodeURIComponent(post.id)}" class="btn btn--secondary btn--sm">Edit Article</a>`
                : ""
            }
          </div>
        </header>

        <figure class="article-cover">
          <img
            src="${store.escapeHTML(post.image)}"
            alt="${store.escapeHTML(post.title)}"
            onerror="this.src='assets/images/cover-editorial-1.svg'"
          />
        </figure>

        <div class="article-body">
          ${paragraphsHTML}
        </div>
      `;

      if (relatedGrid && ui) {
        const sameCategory = allPosts.filter(
          (item) => item.id !== post.id && item.category === post.category
        );
        const fallback = allPosts.filter(
          (item) => item.id !== post.id && item.category !== post.category
        );
        const related = [...sameCategory, ...fallback].slice(0, 3);
        relatedGrid.innerHTML = related.map(ui.createPostCardHTML).join("");
      }
    } catch (err) {
      container.innerHTML = `
        <div class="empty-state">
          <h3>Could not load article</h3>
          <p>${store.escapeHTML(err.message)} Make sure the Express server is running.</p>
          <a href="index.html" class="btn btn--primary btn--sm">Return to Home Feed</a>
        </div>
      `;
    }
  });
})(window);
