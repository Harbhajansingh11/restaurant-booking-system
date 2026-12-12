import express from "express";
import {
  createTable,
  getTables,
  updateTableStatus,
  updateTable,
  deleteTable,
} from "../controllers/tableController.js";
import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all tables (supports ?restaurant=...&location=...&status=...)
router.get("/", getTables);

// Protected table management routes
router.post("/", authMiddleware, createTable);
router.patch("/:id/status", authMiddleware, updateTableStatus);
router.put("/:id", authMiddleware, updateTable);
router.delete("/:id", authMiddleware, deleteTable);

export default router;