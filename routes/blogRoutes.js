/* ==========================================================================
   routes/blogRoutes.js — Blog REST API Routes (Modules 4 & 5)
   Public reads; JWT-protected writes with server-side ownership checks.
   ========================================================================== */

const express = require("express");
const blogController = require("../controllers/blogController");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", blogController.getBlogs);
router.get("/:id", blogController.getBlogById);

router.post("/", authMiddleware, blogController.createBlog);
router.put("/:id", authMiddleware, blogController.updateBlog);
router.delete("/:id", authMiddleware, blogController.deleteBlog);

module.exports = router;
