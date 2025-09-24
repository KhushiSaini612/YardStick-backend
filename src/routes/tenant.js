import express from "express";
import { PrismaClient } from "@prisma/client";
import { authenticate, authorizeRole } from "../middleware/auth.js";

const router = express.Router();
const prisma = new PrismaClient();
router.get("/", async (req, res) => {
  try {
    const tenants = await prisma.tenant.findMany({
      select: { slug: true } 
    });
    res.json(tenants);
  } catch (err) {
    res.status(500).json({ error: "Failed to fetch tenants" });
  }
});

router.post("/:slug/upgrade", authenticate, authorizeRole("admin"), async (req, res) => {
  const { slug } = req.params;
  const { tenantId } = req.user; 

  try {
    const tenant = await prisma.tenant.findUnique({ where: { slug } });
    if (!tenant) return res.status(404).json({ error: "Tenant not found" });

    
    if (tenant.id !== tenantId) {
      return res.status(403).json({ error: "Cannot upgrade another tenant" });
    }

    // Upgrade plan
    const updated = await prisma.tenant.update({
      where: { id: tenantId },
      data: { plan: "pro" },
    });

    res.json({ message: `Tenant ${slug} upgraded to Pro`, tenant: updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

export default router;
