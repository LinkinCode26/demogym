import { Router } from "express";
import Post from "../models/Post.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();

// GET /api/posts  (muro de comunidad, todos los usuarios logueados)
router.get("/", requireAuth, async (_req, res) => {
  const posts = await Post.find().sort({ createdAt: -1 }).limit(50);
  res.json(posts);
});

// POST /api/posts  (publicar — socio con su perfil, admin a nombre del gimnasio)
router.post("/", requireAuth, async (req, res) => {
  const { content, imageUrl, asGym } = req.body || {};
  if (!content?.trim()) return res.status(400).json({ message: "El mensaje no puede estar vacío" });

  const isAdminAskingAsGym = req.user.role === "admin" && Boolean(asGym);

  const post = await Post.create({
    author: req.user.id,
    authorName: isAdminAskingAsGym ? "Gimnasio LinkinCode" : req.user.name,
    asGym: isAdminAskingAsGym,
    content: content.trim(),
    imageUrl: imageUrl || "",
  });
  res.status(201).json(post);
});

// POST /api/posts/:id/clap  (aplaudir un post, una vez por usuario)
router.post("/:id/clap", requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Publicación no encontrada" });

  if (post.clappedBy.includes(req.user.id)) {
    return res.status(409).json({ message: "Ya aplaudiste esta publicación" });
  }
  post.clappedBy.push(req.user.id);
  post.claps += 1;
  await post.save();
  res.json({ claps: post.claps });
});

// DELETE /api/posts/:id  (borrar: el autor o el admin)
router.delete("/:id", requireAuth, async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) return res.status(404).json({ message: "Publicación no encontrada" });

  const isOwner = post.author.toString() === req.user.id;
  if (!isOwner && req.user.role !== "admin") {
    return res.status(403).json({ message: "Solo el autor o el admin pueden borrarla" });
  }
  await post.deleteOne();
  res.json({ ok: true });
});

export default router;
