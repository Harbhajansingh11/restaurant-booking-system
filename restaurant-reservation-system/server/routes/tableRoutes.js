import express from "express";
import {
  createTable,
  getTables,
  updateTableStatus,
  updateTable,
  deleteTable,
} from "../controllers/tableController.js";

const router = express.Router();

// Get all tables (supports ?restaurant=...&location=...&status=...)
router.get("/", getTables);

// Create a new table
router.post("/", createTable);

// Quick update table status (state)
router.patch("/:id/status", updateTableStatus);

// Full update a table
router.put("/:id", updateTable);

// Delete a table
router.delete("/:id", deleteTable);

export default router;