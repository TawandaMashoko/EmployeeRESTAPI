import { Router } from "express";
import mongoose from "mongoose";

export const router = Router();

router.get("/health", (_req, res) =>
  res.json({ status: "ok", time: new Date().toISOString() })
);

router.get("/dbping", async (_req, res) => {
  try {
    const result = await mongoose.connection.db.admin().ping();
    res.json({ mongo: result, state: mongoose.connection.readyState });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});
