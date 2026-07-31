const app = require("express").Router();
const { Post, User, Category } = require("../models/index");
const { authMiddleware } = require("../utils/auth");

// GET all posts (public) — supports ?category=<id> filtering
app.get("/", async (req, res) => {
  try {
    const where = {};
    if (req.query.category) {
      where.categoryId = req.query.category;
    }

    const posts = await Post.findAll({
      where,
      order: [["createdOn", "DESC"]],
      include: [
        { model: User, attributes: ["id", "username"] },
        { model: Category, as: "category", attributes: ["id", "category_name"] },
      ],
    });
    res.json(posts);
  } catch (error) {
    res.status(500).json({ error: "Error retrieving posts" });
  }
});

// GET single post (public)
app.get("/:id", async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id, {
      include: [
        { model: User, attributes: ["id", "username"] },
        { model: Category, as: "category", attributes: ["id", "category_name"] },
      ],
    });
    if (!post) return res.status(404).json({ message: "No post found with this id" });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: "Error retrieving post" });
  }
});

// CREATE post — must be logged in; author is taken from the token, not the body
app.post("/", authMiddleware, async (req, res) => {
  try {
    const { title, content, categoryId } = req.body;
    const post = await Post.create({
      title,
      content,
      categoryId: categoryId || null,
      userId: req.user.id,
    });
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: "Error adding post" });
  }
});

// UPDATE post — must be logged in AND be the author
app.put("/:id", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ message: "No post found with this id" });
    if (post.userId !== req.user.id) {
      return res.status(403).json({ message: "You can only edit your own posts" });
    }

    const { title, content, categoryId } = req.body;
    await post.update({ title, content, categoryId });
    res.json(post);
  } catch (error) {
    res.status(500).json({ error: "Error updating post" });
  }
});

// DELETE post — must be logged in AND be the author
app.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findByPk(req.params.id);
    if (!post) return res.status(404).json({ message: "No post found with this id" });
    if (post.userId !== req.user.id) {
      return res.status(403).json({ message: "You can only delete your own posts" });
    }

    await post.destroy();
    res.json({ message: "Post deleted" });
  } catch (error) {
    res.status(500).json({ error: "Error deleting post" });
  }
});

module.exports = app;