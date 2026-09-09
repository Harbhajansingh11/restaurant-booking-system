import express from "express";

import {
  createTable,
  getTables,
} from "../controllers/tableController.js";

const router = express.Router();

// Create a table
router.post("/", createTable);

// Get all tables
router.get("/", getTables);

export default router;