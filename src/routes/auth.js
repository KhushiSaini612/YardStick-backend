import express from "express";
import bcrypt from "bcrypt";
import { PrismaClient } from "@prisma/client";
import jwt from "jsonwebtoken";
import { authenticate } from "../middleware/auth.js";

const router = express.Router();
const prisma = new PrismaClient();  


// Signup
router.post("/signup", async (req, res) => {
  try {
    const { email, password, role, tenant } = req.body; 

   
    const tenantRecord = await prisma.tenant.findUnique({
      where: { slug: tenant },
    });

    if (!tenantRecord) {
      return res.status(400).json({ error: "Invalid tenant selected" });
    }


    const hashedPassword = await bcrypt.hash(password, 10);

   
    const newUser = await prisma.user.create({
      data: {
        email,
        passwordHash: hashedPassword,
        role,
        tenantId: tenantRecord.id,
      },
    });

    res.status(201).json({
      message: "User created successfully",
      user: {
        id: newUser.id,
        email: newUser.email,
        role: newUser.role,
        tenant: tenantRecord.slug,
      },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Signup failed", details: err.message });
  }
});


//Get logged-in user
router.get("/me", authenticate, async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.userId },
      include: { tenant: true },
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    res.json({
      id: user.id,
      email: user.email,
      role: user.role,
      tenant: {
        id: user.tenant.id,
        slug: user.tenant.slug,
        plan: user.tenant.plan,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// Login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(400).json({ error: "User not found" });

    const validPass = await bcrypt.compare(password, user.passwordHash); 
    if (!validPass) return res.status(400).json({ error: "Invalid password" });

    const token = jwt.sign(
      { userId: user.id, role: user.role, tenantId: user.tenantId },
      "supersecretkey",
      { expiresIn: "1h" }
    );

    res.json({ token });
  } catch (err) {
    res.status(500).json({ error: "Login failed", details: err.message });
  }
});

export default router;
