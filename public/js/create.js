/* ==========================================================================
   create.js — Protected Create & Edit Blog Editor (Modules 4 & 5)
   Requires JWT auth, supports POST /api/blogs and PUT /api/blogs/:id (?edit=).
   ========================================================================== */

(function (global) {
  "use strict";

  document.addEventListener("DOMContentLoaded", async () => {
    if (document.body.dataset.page !== "create") return;

    const store = global.CodomaxStore;
    const api = global.CodomaxAPI;
    const ui = global.CodomaxUI;

    if (!store.requireAuth()) return;

    const form = document.getElementById("create-form");
    const titleInput = document.getElementById("post-title");
    const categoryInput = document.getElementById("post-category");
    const excerptInput = document.getElementById("post-excerpt");
    const imageInput = document.getElementById("post-image");
    const contentInput = document.getElementById("post-content");
    const wordCountHint = document.getElementById("word-count-hint");
    const publishBtn = document.getElementById("publish-btn");

    // Live Preview elements
    const previewTitle = document.getElementById("preview-title");
    const previewCategory = document.getElementById("preview-category");
    const previewExcerpt = document.getElementById("preview-excerpt");
    const previewImage = document.getElementById("preview-image");
    const previewBody = document.getElementById("preview-body");

    function updatePreview() {
      const title = titleInput.value.trim();
      const category = categoryInput.value.trim();
      const excerpt = excerptInput.value.trim();
      const image = imageInput.value.trim() || "assets/images/cover-editorial-1.svg";
      const content = contentInput.value.trim();

      previewTitle.textContent = title || "Your article title will appear here";
      previewCategory.textContent = category || "Uncategorized";
      previewExcerpt.textContent =
        excerpt || "Write a concise summary to draw readers in from the homepage feed.";

      previewImage.src = image;
      previewImage.onerror = () => {
        previewImage.src = "assets/images/cover-editorial-1.svg";
      };

      const words = content ? content.split(/\s+/).filter(Boolean).length : 0;
      wordCountHint.textContent = `${words} ${words === 1 ? "word" : "words"} · ~${store.calculateReadTime(content)}`;

      if (!content) {
        previewBody.textContent =
          "Start typing in the main content editor to preview your formatted paragraphs live.";
      } else {
        previewBody.innerHTML = ui.renderParagraphsHTML(content);
      }
    }

    // Bind live preview updates
    [titleInput, categoryInput, excerptInput, imageInput, contentInput].forEach((el) => {
      el.addEventListener("input", updatePreview);
      el.addEventListener("change", updatePreview);
    });

    // Cover image preset buttons
    document.querySelectorAll("[data-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        imageInput.value = btn.getAttribute("data-preset");
        updatePreview();
      });
    });

    const previewBtn = document.getElementById("preview-btn");
    if (previewBtn) {
      previewBtn.addEventListener("click", () => {
        updatePreview();
        ui.showToast("Preview refreshed.");
      });
    }

    let isReady = false;
    let isEditMode = false;
    const params = new URLSearchParams(window.location.search);
    const editId = params.get("edit");
    if (publishBtn) publishBtn.disabled = true;

    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (!isReady) return;

      ui.clearFieldError("post-title", "post-title-error");
      ui.clearFieldError("post-category", "post-category-error");
      ui.clearFieldError("post-excerpt", "post-excerpt-error");
      ui.clearFieldError("post-image", "post-image-error");
      ui.clearFieldError("post-content", "post-content-error");

      const title = titleInput.value.trim();
      const category = categoryInput.value.trim();
      const description = excerptInput.value.trim();
      const image = imageInput.value.trim();
      const content = contentInput.value.trim();

      let valid = true;

      if (title.length < 5) {
        ui.setFieldError("post-title", "post-title-error", "Title should be at least 5 characters.");
        valid = false;
      }

      if (!category) {
        ui.setFieldError("post-category", "post-category-error", "Please choose a category.");
        valid = false;
      }

      if (description.length < 15) {
        ui.setFieldError("post-excerpt", "post-excerpt-error", "Please write a short description (at least 15 characters).");
        valid = false;
      }

      if (!image) {
        ui.setFieldError("post-image", "post-image-error", "Please enter an image path or choose a preset.");
        valid = false;
      }

      if (content.length < 40) {
        ui.setFieldError("post-content", "post-content-error", "Main content should be at least 40 characters.");
        valid = false;
      }

      if (!valid) {
        ui.showFormAlert(
          "create-alert",
          "error",
          "Please complete all required article fields before publishing."
        );
        return;
      }

      if (publishBtn) publishBtn.disabled = true;

      try {
        const payload = { title, category, description, image, content };
        const result = isEditMode
          ? await api.updateBlog(editId, payload)
          : await api.createBlog(payload);

        if (result.status === 401) {
          store.redirectToLogin();
          return;
        }

        if (!result.ok) {
          const errors = result.data.errors || {};
          if (errors.title) ui.setFieldError("post-title", "post-title-error", errors.title);
          if (errors.category) ui.setFieldError("post-category", "post-category-error", errors.category);
          if (errors.description) ui.setFieldError("post-excerpt", "post-excerpt-error", errors.description);
          if (errors.image) ui.setFieldError("post-image", "post-image-error", errors.image);
          if (errors.content) ui.setFieldError("post-content", "post-content-error", errors.content);
          ui.showFormAlert("create-alert", "error", result.data.message || "Could not save blog post.");
          return;
        }

        const saved = result.data.blog;
        ui.showFormAlert(
          "create-alert",
          "success",
          result.data.message || (isEditMode ? "Article updated!" : "Article published!")
        );
        ui.showToast(isEditMode ? "Changes saved!" : "Article published!");

        setTimeout(() => {
          window.location.href = `post.html?id=${encodeURIComponent(saved.id)}`;
        }, 500);
      } catch (err) {
        ui.showFormAlert("create-alert", "error", "Unable to reach the backend server. Is Express running?");
      } finally {
        if (publishBtn) publishBtn.disabled = false;
      }
    });

    // Verify JWT token and optional ?edit=<id> post after submit handler is safely attached
    let currentUser = null;
    try {
      currentUser = await api.fetchCurrentUser();
      if (!currentUser) {
        store.redirectToLogin();
        return;
      }
    } catch (err) {
      ui.showFormAlert("create-alert", "error", "Could not verify your session with the server.");
      return;
    }

    if (editId) {
      try {
        const existingPost = await api.fetchBlogById(editId);
        if (!existingPost) {
          ui.showFormAlert("create-alert", "error", "Blog post not found. It may have been deleted.");
          updatePreview();
          return;
        }
        if (!existingPost.authorId || String(existingPost.authorId) !== String(currentUser.id)) {
          ui.showFormAlert("create-alert", "error", "Forbidden: You can only edit your own blog posts.");
          updatePreview();
          return;
        }
        isEditMode = true;
        document.getElementById("editor-eyebrow").textContent = "Editing Article";
        document.getElementById("editor-heading").textContent = "Update Your Story";
        publishBtn.textContent = "Save Changes";

        titleInput.value = existingPost.title;
        categoryInput.value = existingPost.category;
        excerptInput.value = existingPost.excerpt || existingPost.description;
        imageInput.value = existingPost.image;
        contentInput.value = existingPost.content;
      } catch (err) {
        ui.showFormAlert("create-alert", "error", "Failed to load article details for editing.");
        updatePreview();
        return;
      }
    }

    isReady = true;
    if (publishBtn) publishBtn.disabled = false;
    updatePreview();
  });
})(window);
