/* ==========================================================================
   models/Blog.js — Mongoose Schema & Model for Blog Articles (Module 3)
   ========================================================================== */

const mongoose = require("mongoose");

function computeReadTime(content) {
  const words = String(content || "").trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(words / 180));
  return `${minutes} min read`;
}

const blogSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required."],
      trim: true,
      minlength: [5, "Title must be at least 5 characters."]
    },
    category: {
      type: String,
      required: [true, "Category is required."],
      trim: true
    },
    description: {
      type: String,
      required: [true, "Description is required."],
      trim: true,
      minlength: [15, "Description must be at least 15 characters."]
    },
    excerpt: {
      type: String,
      trim: true
    },
    content: {
      type: String,
      required: [true, "Main content is required."],
      trim: true,
      minlength: [40, "Main content must be at least 40 characters."]
    },
    image: {
      type: String,
      required: [true, "Featured image URL is required."],
      trim: true,
      default: "assets/images/cover-editorial-1.svg"
    },
    author: {
      type: String,
      trim: true,
      default: "Aarav Mehta"
    },
    authorEmail: {
      type: String,
      trim: true,
      lowercase: true,
      default: "aarav@codomax.dev"
    },
    // Optional reference to User._id (will be enforced by JWT ownership in Module 5)
    authorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    },
    readTime: {
      type: String
    },
    featured: {
      type: Boolean,
      default: false
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        ret.authorId = ret.authorId ? ret.authorId.toString() : null;
        ret.excerpt = ret.excerpt || ret.description;
        ret.date = ret.createdAt
          ? new Date(ret.createdAt).toISOString().slice(0, 10)
          : new Date().toISOString().slice(0, 10);
        delete ret._id;
        delete ret.__v;
        return ret;
      }
    }
  }
);

// Keep `excerpt` and `readTime` automatically in sync before saving
blogSchema.pre("save", function () {
  if (!this.excerpt && this.description) {
    this.excerpt = this.description;
  }
  if (this.isModified("content") || !this.readTime) {
    this.readTime = computeReadTime(this.content);
  }
});

module.exports = mongoose.model("Blog", blogSchema);
