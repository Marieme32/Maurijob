const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");
const Post = require("../models/Post");
const authMiddleware = require("../middleware/authMiddleware");

const router = express.Router();
const POSTS_UPLOAD_DIR = path.join(__dirname, "..", "uploads", "posts");
const MAX_IMAGE_SIZE = 5 * 1024 * 1024; // 5MB

const ensureUploadDir = () => {
  if (!fs.existsSync(POSTS_UPLOAD_DIR)) {
    fs.mkdirSync(POSTS_UPLOAD_DIR, { recursive: true });
  }
};

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    ensureUploadDir();
    cb(null, POSTS_UPLOAD_DIR);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `post-${req.user.id}-${Date.now()}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: {
    fileSize: MAX_IMAGE_SIZE,
    files: 1,
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/gif", "image/webp"];
    if (!allowedTypes.includes(file.mimetype)) {
      return cb(new Error("Seules les images (JPEG, PNG, GIF, WEBP) sont autorisées"));
    }
    cb(null, true);
  },
});

/* =========================
   Get All Posts (Feed)
========================= */
router.get("/", async (req, res) => {
  try {
    const posts = await Post.find()
      .populate("author", "name role city bio profilePicture")
      .sort({ createdAt: -1 });
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================
   Create a Post (Candidates only)
========================= */
router.post("/", authMiddleware, upload.single("image"), async (req, res) => {
  try {
    if (req.user.role !== "candidate") {
      return res.status(403).json({ message: "Seuls les candidats peuvent publier du contenu" });
    }

    const { content } = req.body;
    if (!content) {
      return res.status(400).json({ message: "Le contenu de la publication est requis" });
    }

    let imagePath = "";
    if (req.file) {
      imagePath = `/uploads/posts/${req.file.filename}`;
    }

    const newPost = new Post({
      author: req.user.id,
      content,
      image: imagePath,
      reactions: [],
    });

    await newPost.save();
    
    const populatedPost = await Post.findById(newPost._id).populate("author", "name role city bio profilePicture");

    res.status(201).json({
      message: "Publication créée avec succès",
      post: populatedPost,
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================
   React to a Post (Toggle Like)
========================= */
router.post("/:id/react", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Publication introuvable" });
    }

    const userIndex = post.reactions.indexOf(req.user.id);
    if (userIndex >= 0) {
      post.reactions.splice(userIndex, 1);
    } else {
      post.reactions.push(req.user.id);
    }

    await post.save();
    
    const updatedPost = await Post.findById(post._id).populate("author", "name role city bio profilePicture");

    res.status(200).json(updatedPost);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

/* =========================
   Delete Own Post
========================= */
router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) {
      return res.status(404).json({ message: "Publication introuvable" });
    }

    // Check if the current user is the author
    if (post.author.toString() !== req.user.id) {
      return res.status(403).json({ message: "Vous n'êtes pas autorisé à supprimer cette publication" });
    }

    await Post.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Publication supprimée avec succès" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
