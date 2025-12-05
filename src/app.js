import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { router } from "./routes/index.js";
import { employeeRouter } from "./routes/employee.routes.js";
import { authRouter } from "./routes/auth.routes.js";
import { auth, requireRole } from "./middleware/auth.js";

export const app = express();

app.use(helmet());
app.use(cors({ origin: ["http://localhost:3000", "http://127.0.0.1:3000"] }));
app.use(express.json());
app.use(morgan("dev"));

app.use("/api", router);
app.use("/api/auth", authRouter);

// open reads:
app.use("/api/employees", employeeRouter); // mount first

// lock writes (PATCH/POST/DELETE) by applying auth inside the router file OR here as route guards.
// If your employee.routes has distinct handlers, you can add guards there.
// Example quick guard here (optional pattern):
// app.post("/api/employees", auth, requireRole("admin"), createEmployeeHandler)
// app.patch("/api/employees/:id", auth, requireRole("admin"), updateHandler)
// app.delete("/api/employees/:id", auth, requireRole("admin"), deleteHandler)

// minimal 404
app.use((_req, res) => res.status(404).json({ error: { message: "Route not found" } }));
