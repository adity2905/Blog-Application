/* ==========================================================================
   controllers/blogController.js — Full CRUD + Ownership Checks (Modules 4 & 5)
   ========================================================================== */

const mongoose = require("mongoose");
const Blog = require("../models/Blog");

function validateBlogInput(body = {}) {
  const { title, category, description, excerpt, content, image } = body;
  const summary = description !== undefined ? description : excerpt;
  const errors = {};

  if (!title || String(title).trim().length < 5) {
    errors.title = "Title must be at least 5 characters.";
  }
  if (!category || String(category).trim().length === 0) {
    errors.category = "Category is required.";
  }
  if (!summary || String(summary).trim().length < 15) {
    errors.description = "Description must be at least 15 characters.";
  }
  if (!content || String(content).trim().length < 40) {
    errors.content = "Main content must be at least 40 characters.";
  }
  if (!image || String(image).trim().length === 0) {
    errors.image = "Featured image URL is required.";
  }

  return {
    errors,
    cleanData: {
      title: String(title || "").trim(),
      category: String(category || "").trim(),
      description: String(summary || "").trim(),
      excerpt: String(summary || "").trim(),
      content: String(content || "").trim(),
      image: String(image || "").trim()
    }
  };
}

function handleMongooseValidation(err, res) {
  const errors = {};
  for (const [field, detail] of Object.entries(err.errors || {})) {
    errors[field] = detail.message;
  }
  return res.status(400).json({
    success: false,
    message: "Validation failed. Please check your blog fields.",
    errors
  });
}

// Seeded legacy blogs have `authorId: null`; only an explicit matching ObjectId grants ownership.
function isBlogOwner(blog, user) {
  return Boolean(
    blog &&
      blog.authorId &&
      user &&
      user._id &&
      blog.authorId.toString() === user._id.toString()
  );
}

/**
 * GET /api/blogs
 * Public — fetches all blog posts from MongoDB sorted newest first.
 */
async function getBlogs(req, res, next) {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    return res.status(200).json({
      success: true,
      count: blogs.length,
      blogs
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * GET /api/blogs/:id
 * Public — fetches a single blog post by MongoDB ObjectId.
 */
async function getBlogById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID format."
      });
    }

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog post not found."
      });
    }

    return res.status(200).json({
      success: true,
      blog
    });
  } catch (err) {
    return next(err);
  }
}

/**
 * POST /api/blogs
 * Protected — derives authorId, author, and authorEmail strictly from req.user.
 */
async function createBlog(req, res, next) {
  try {
    const { errors, cleanData } = validateBlogInput(req.body);

    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed. Please complete all required blog fields.",
        errors
      });
    }

    const blog = await Blog.create({
      ...cleanData,
      authorId: req.user._id,
      author: req.user.name,
      authorEmail: req.user.email
    });

    return res.status(201).json({
      success: true,
      message: "Blog post created successfully.",
      blog
    });
  } catch (err) {
    if (err && err.name === "ValidationError") {
      return handleMongooseValidation(err, res);
    }
    return next(err);
  }
}

/**
 * PUT /api/blogs/:id
 * Protected + Owner-Only — updates an existing blog owned by req.user.
 */
async function updateBlog(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID format."
      });
    }

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog post not found."
      });
    }

    if (!isBlogOwner(blog, req.user)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only edit your own blog posts."
      });
    }

    const { errors, cleanData } = validateBlogInput(req.body);
    if (Object.keys(errors).length > 0) {
      return res.status(400).json({
        success: false,
        message: "Validation failed. Please complete all required blog fields.",
        errors
      });
    }

    blog.title = cleanData.title;
    blog.category = cleanData.category;
    blog.description = cleanData.description;
    blog.excerpt = cleanData.excerpt;
    blog.content = cleanData.content;
    blog.image = cleanData.image;

    await blog.save();

    return res.status(200).json({
      success: true,
      message: "Blog post updated successfully.",
      blog
    });
  } catch (err) {
    if (err && err.name === "ValidationError") {
      return handleMongooseValidation(err, res);
    }
    return next(err);
  }
}

/**
 * DELETE /api/blogs/:id
 * Protected + Owner-Only — deletes an existing blog owned by req.user.
 */
async function deleteBlog(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid blog ID format."
      });
    }

    const blog = await Blog.findById(id);
    if (!blog) {
      return res.status(404).json({
        success: false,
        message: "Blog post not found."
      });
    }

    if (!isBlogOwner(blog, req.user)) {
      return res.status(403).json({
        success: false,
        message: "Forbidden: You can only delete your own blog posts."
      });
    }

    await blog.deleteOne();

    return res.status(200).json({
      success: true,
      message: "Blog post deleted successfully.",
      deletedId: id
    });
  } catch (err) {
    return next(err);
  }
}

module.exports = {
  getBlogs,
  getBlogById,
  createBlog,
  updateBlog,
  deleteBlog
};
