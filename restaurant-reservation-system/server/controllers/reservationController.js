import Reservation from "../models/Reservation.js";
import Table from "../models/Table.js";

// Create a reservation
export const createReservation = async (req, res) => {
  try {
    const {
      restaurant,
      table,
      reservationDate,
      numberOfGuests,
      specialRequest,
    } = req.body;

    // Check required fields
    if (!reservationDate || !numberOfGuests) {
      return res.status(400).json({
        message: "Reservation date and number of guests are required",
      });
    }

    let selectedTable = null;

    if (table) {
      selectedTable = await Table.findById(table);
      if (!selectedTable) {
        return res.status(404).json({
          message: "Table not found",
        });
      }

      // Check table capacity
      if (numberOfGuests > selectedTable.capacity) {
        return res.status(400).json({
          message: `This table can accommodate only ${selectedTable.capacity} guests`,
        });
      }
    } else if (restaurant) {
      // Auto-assign first available table that fits the guest count
      selectedTable = await Table.findOne({
        restaurant,
        capacity: { $gte: Number(numberOfGuests) },
        status: "Available",
      }).sort({ capacity: 1 });

      if (!selectedTable) {
        // Fallback to any table in restaurant
        selectedTable = await Table.findOne({ restaurant });
      }
    } else {
      // Fallback to any available table
      selectedTable = await Table.findOne({
        capacity: { $gte: Number(numberOfGuests) },
      });
    }

    if (!selectedTable) {
      return res.status(400).json({
        message: "No suitable table available for this reservation",
      });
    }

    // Check if table is already reserved for the same time
    const existingReservation = await Reservation.findOne({
      table: selectedTable._id,
      reservationDate: new Date(reservationDate),
      status: { $ne: "Cancelled" },
    });

    if (existingReservation) {
      return res.status(400).json({
        message: "This table is already reserved for this time slot",
      });
    }

    const restaurantId = restaurant || selectedTable.restaurant;

    // Create reservation
    const reservation = await Reservation.create({
      user: req.user.id,
      restaurant: restaurantId,
      table: selectedTable._id,
      reservationDate,
      numberOfGuests,
      status: "Confirmed",
      specialRequest,
    });

    // Populate user, table, and restaurant information
    const populatedReservation = await Reservation.findById(reservation._id)
      .populate("user", "name email")
      .populate("table")
      .populate("restaurant");

    res.status(201).json({
      success: true,
      message: "Reservation confirmed successfully!",
      reservation: populatedReservation,
    });
  } catch (error) {
    console.error("Create Reservation Error:", error.message);
    res.status(500).json({
      message: "Server error creating reservation",
    });
  }
};

// Get logged-in user's reservations
export const getMyReservations = async (req, res) => {
  try {
    const reservations = await Reservation.find({
      user: req.user.id,
    })
      .populate("table")
      .populate("restaurant")
      .sort({ reservationDate: -1 });

    res.status(200).json({
      success: true,
      count: reservations.length,
      reservations,
    });
  } catch (error) {
    console.error("Get Reservations Error:", error.message);
    res.status(500).json({
      message: "Server error fetching reservations",
    });
  }
};

// Cancel a reservation
export const cancelReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        message: "Reservation not found",
      });
    }

    if (reservation.user.toString() !== req.user.id) {
      return res.status(403).json({
        message: "You can only cancel your own reservation",
      });
    }

    if (reservation.status === "Cancelled") {
      return res.status(400).json({
        message: "Reservation is already cancelled",
      });
    }

    reservation.status = "Cancelled";
    await reservation.save();

    res.status(200).json({
      success: true,
      message: "Reservation cancelled successfully",
      reservation,
    });
  } catch (error) {
    console.error("Cancel Reservation Error:", error.message);
    res.status(500).json({
      message: "Server error cancelling reservation",
    });
  }
};