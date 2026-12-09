/* ==========================================================================
   models/User.js — Mongoose Schema & Model for Registered Users (Module 3)
   ========================================================================== */

const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Name is required."],
      trim: true,
      minlength: [2, "Name must be at least 2 characters."]
    },
    email: {
      type: String,
      required: [true, "Email is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please provide a valid email address."]
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required."]
    },
    bio: {
      type: String,
      trim: true,
      default: "Author at Codomax Journal."
    }
  },
  {
    timestamps: true,
    toJSON: {
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        delete ret.__v;
        // Safety guard: never serialize passwordHash in JSON responses
        delete ret.passwordHash;
        return ret;
      }
    }
  }
);

module.exports = mongoose.model("User", userSchema);
