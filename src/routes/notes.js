import express from "express";
import prisma from "../prisma.js";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();

// Create Note 
router.post("/", authenticate, async (req, res) => {
  const { title, body } = req.body;
  const { userId, tenantId, role } = req.user;

  try {
    // check subscription limit
    const tenant = await prisma.tenant.findUnique({ where: { id: tenantId } });

    const noteCount = await prisma.note.count({ where: { tenantId } });
    if (tenant.plan === "free" && noteCount >= 3) {
      return res.status(403).json({ error: "Free plan limit reached" });
    }

    const note = await prisma.note.create({
      data: { title, body, tenantId, ownerId: userId },
    });

    res.json(note);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// List Notes (tenant only)
router.get("/", authenticate, async (req, res) => {
  const { tenantId } = req.user;
  try {
    const notes = await prisma.note.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
    });
    res.json(notes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get specific note
router.get("/:id", authenticate, async (req, res) => {
  const { tenantId } = req.user;
  try {
    const note = await prisma.note.findFirst({
      where: { id: req.params.id, tenantId },
    });
    if (!note) return res.status(404).json({ error: "Note not found" });
    res.json(note);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update Note
router.put("/:id", authenticate, async (req, res) => {
  const { tenantId, userId, role } = req.user;

  try {
    const note = await prisma.note.findFirst({
      where: { id: req.params.id, tenantId },
    });
    if (!note) return res.status(404).json({ error: "Note not found" });

    if (role === "member" && note.ownerId !== userId) {
      return res.status(403).json({ error: "Not authorized to update this note" });
    }

    const updated = await prisma.note.update({
      where: { id: req.params.id },
      data: req.body,
    });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete Note
router.delete("/:id", authenticate, async (req, res) => {
  const { tenantId, userId, role } = req.user;

  try {
    const note = await prisma.note.findFirst({
      where: { id: req.params.id, tenantId },
    });
    if (!note) return res.status(404).json({ error: "Note not found" });

    if (role === "member" && note.ownerId !== userId) {
      return res.status(403).json({ error: "Not authorized to delete this note" });
    }

    await prisma.note.delete({ where: { id: req.params.id } });
    res.json({ message: "Deleted successfully" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;
