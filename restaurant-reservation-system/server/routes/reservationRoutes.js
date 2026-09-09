import express from "express";

import {
  createReservation,
  getMyReservations,
  cancelReservation,
} from "../controllers/reservationController.js";

import authMiddleware from "../middleware/authMiddleware.js";

const router = express.Router();

// Create reservation
router.post("/", authMiddleware, createReservation);

// Get my reservations
router.get("/my", authMiddleware, getMyReservations);

// Cancel reservation
router.delete("/:id", authMiddleware, cancelReservation);

export default router;