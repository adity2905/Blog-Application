/* ==========================================================================
   scripts/seedBlogs.js — One-Time Initial Sample Blog Seeder (Module 3)
   Populates MongoDB `blogs` collection with the 6 editorial sample articles
   only if the collection is currently empty.
   ========================================================================== */

require("dotenv").config({ quiet: true });

const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Blog = require("../models/Blog");

const INITIAL_BLOGS = [
  {
    title: "Designing Clean Client-Server Boundaries Before Writing a Single Route",
    category: "Engineering",
    description:
      "Why separating your static frontend contract from backend data models makes full-stack applications easier to debug, scale, and reason about.",
    content: [
      "When beginners start their first full-stack project, the most tempting shortcut is mixing HTML markup, database queries, and business logic into one tangled file. It works for a weekend, until you need to change a field name or add mobile support.",
      "A clean client-server boundary starts with thinking in contracts. Your frontend cares about user intent and clear visual states: loading, empty, error, and success. Your backend cares about validating input, enforcing ownership rules, and persisting clean records.",
      "Even before we spin up Express.js and MongoDB in later modules, building the frontend with modular data helpers prepares us for real API integration. Notice how every page in this application asks a single store module for posts instead of hardcoding HTML cards.",
      "When Module 4 introduces fetch() requests to our REST endpoints, we only have to swap the storage functions inside our data layer—keeping our UI components clean and untouched."
    ].join("\n\n"),
    image: "assets/images/cover-editorial-1.svg",
    author: "Aarav Mehta",
    authorEmail: "aarav@codomax.dev",
    featured: true,
    createdAt: new Date("2026-12-01T10:00:00.000Z")
  },
  {
    title: "Mastering Event Delegation and DOM Updates in Vanilla JavaScript",
    category: "JavaScript",
    description:
      "Learn how modern browsers handle click events efficiently on dynamic lists without attaching dozens of duplicate listeners.",
    content: [
      "Every time you render a list of blog cards or dashboard actions dynamically, you face a classic JavaScript question: how do you listen for clicks on elements that did not exist when the page first loaded?",
      "Instead of attaching an addEventListener call to every individual Delete or Filter button, event delegation lets you place one listener on the parent container. Because DOM events bubble upward, you can inspect event.target.closest() to identify the exact control clicked.",
      "This pattern keeps memory usage predictable and eliminates stale listener bugs whenever your list re-renders after a search query or deletion."
    ].join("\n\n"),
    image: "assets/images/cover-editorial-2.svg",
    author: "Riya Deshmukh",
    authorEmail: "riya@codomax.dev",
    featured: false,
    createdAt: new Date("2026-11-28T10:00:00.000Z")
  },
  {
    title: "Editorial Typography on the Web: Pairing Serif Headlines with Sans Body",
    category: "Design",
    description:
      "Small choices in line height, measure, and CSS custom properties can transform a plain web page into a readable digital publication.",
    content: [
      "Great publications rarely rely on flashy gradients or heavy shadows. Their secret is proportion: generous whitespace, comfortable line lengths around 65 to 75 characters, and clear hierarchy between display headlines and body copy.",
      "Pairing an expressive serif like Newsreader for headlines with a geometric sans-serif for interface labels creates immediate contrast. Readers instinctively recognize what is a story versus what is a navigation control.",
      "Using CSS custom properties for colors and typography also means adding a dark mode requires changing only a handful of root tokens rather than rewriting component styles."
    ].join("\n\n"),
    image: "assets/images/cover-editorial-3.svg",
    author: "Kabir Nair",
    authorEmail: "kabir@codomax.dev",
    featured: false,
    createdAt: new Date("2026-11-24T10:00:00.000Z")
  },
  {
    title: "Thinking in Documents: Modeling Users and Blog Posts for MongoDB",
    category: "Databases",
    description:
      "A practical primer on designing Mongoose schemas, referencing authors by ObjectId, and avoiding common beginner schema mistakes.",
    content: [
      "Moving from static arrays to a real database forces you to think carefully about relationships. In a blog platform, one user can author many posts, and every post belongs to exactly one author.",
      "In MongoDB with Mongoose, storing an author ObjectId reference on each Post document lets us verify ownership securely on the server—ensuring users can only edit or delete their own articles.",
      "Adding timestamps automatically tracks createdAt and updatedAt without manual date formatting bugs."
    ].join("\n\n"),
    image: "assets/images/cover-editorial-4.svg",
    author: "Aarav Mehta",
    authorEmail: "aarav@codomax.dev",
    featured: false,
    createdAt: new Date("2026-11-19T10:00:00.000Z")
  },
  {
    title: "What My First Engineering Internship Taught Me About Shipping Incrementally",
    category: "Career",
    description:
      "Why building and testing one small module at a time beats trying to write an entire application in a single marathon coding session.",
    content: [
      "During my second year of Computer Engineering, I used to start every project by creating twenty files before running the app once. Inevitably, something broke and I had no idea which layer caused it.",
      "Building module by module—first a responsive static UI, then REST endpoints, then database persistence, then authentication—gives you working checkpoints at every stage.",
      "Each verified milestone builds confidence and turns debugging from guesswork into a calm, systematic process."
    ].join("\n\n"),
    image: "assets/images/cover-editorial-5.svg",
    author: "Ananya Verma",
    authorEmail: "ananya@codomax.dev",
    featured: false,
    createdAt: new Date("2026-11-14T10:00:00.000Z")
  },
  {
    title: "REST API Naming Conventions Every Full-Stack Beginner Should Know",
    category: "Engineering",
    description:
      "How HTTP verbs like GET, POST, PUT, and DELETE map naturally to resource URLs in Express.js applications.",
    content: [
      "Well-designed REST APIs are predictable. Instead of inventing URLs like /getAllBlogs or /deleteBlogById, REST uses nouns for endpoints—such as /api/blogs—and relies on HTTP methods to express the action.",
      "GET /api/blogs retrieves articles, POST /api/blogs creates a new one, PUT /api/blogs/:id updates an existing record, and DELETE /api/blogs/:id removes it.",
      "Consistent status codes like 200, 201, 400, 401, and 404 let your frontend handle every server response cleanly."
    ].join("\n\n"),
    image: "assets/images/cover-editorial-6.svg",
    author: "Aarav Mehta",
    authorEmail: "aarav@codomax.dev",
    featured: false,
    createdAt: new Date("2026-11-08T10:00:00.000Z")
  }
];

async function seedBlogs() {
  await connectDB();
  const existingCount = await Blog.countDocuments();

  if (existingCount > 0) {
    console.log(`Skipped seeding: ${existingCount} blog(s) already exist in MongoDB.`);
  } else {
    for (const item of INITIAL_BLOGS) {
      await Blog.create(item);
    }
    console.log(`Seeded ${INITIAL_BLOGS.length} initial editorial blog(s) into MongoDB.`);
  }

  await mongoose.disconnect();
}

if (require.main === module) {
  seedBlogs().catch(async (err) => {
    console.error("Seed failed:", err.message);
    await mongoose.disconnect().catch(() => {});
    process.exit(1);
  });
}

module.exports = seedBlogs;
