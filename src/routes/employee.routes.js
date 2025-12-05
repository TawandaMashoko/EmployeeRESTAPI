import { Router } from "express";
import { Employee } from "../models/employee.model.js";

export const employeeRouter = Router();

/** Create */
employeeRouter.post("/", async (req, res) => {
  try {
    const doc = await Employee.create(req.body);
    res.status(201).json(doc);
  } catch (e) {
    // duplicate email friendly message
    if (e?.code === 11000) return res.status(409).json({ error: "Email already exists" });
    res.status(400).json({ error: e.message });
  }
});

/** List (with simple pagination, filter, sort) */
employeeRouter.get("/", async (req, res) => {
  try {
    const page  = Math.max(parseInt(req.query.page)  || 1, 1);
    const limit = Math.min(parseInt(req.query.limit) || 10, 100);
    const sort  = req.query.sort || "-createdAt";

    const q = {};
    if (req.query.department) q.department = req.query.department;
    if (req.query.isActive !== undefined) q.isActive = req.query.isActive === "true";
    if (req.query.email) q.email = new RegExp(req.query.email, "i");

    const [items, total] = await Promise.all([
      Employee.find(q).sort(sort).skip((page - 1) * limit).limit(limit),
      Employee.countDocuments(q)
    ]);

    res.json({ items, page, limit, total, pages: Math.ceil(total / limit) });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
});

/** Read one */
employeeRouter.get("/:id", async (req, res) => {
  try {
    const doc = await Employee.findById(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (e) {
    res.status(400).json({ error: "Invalid ID" });
  }
});

/** Update (partial) */
employeeRouter.patch("/:id", async (req, res) => {
  try {
    const doc = await Employee.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.json(doc);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/** Delete */
employeeRouter.delete("/:id", async (req, res) => {
  try {
    const doc = await Employee.findByIdAndDelete(req.params.id);
    if (!doc) return res.status(404).json({ error: "Not found" });
    res.sendStatus(204);
  } catch (e) {
    res.status(400).json({ error: "Invalid ID" });
  }
});
