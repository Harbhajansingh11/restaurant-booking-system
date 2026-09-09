import Table from "../models/Table.js";

// Create a table
export const createTable = async (req, res) => {
  try {
    const { tableNumber, capacity, location, status, restaurant } = req.body;

    if (!tableNumber || !capacity) {
      return res.status(400).json({
        success: false,
        message: "Table number and capacity are required",
      });
    }

    // Check if table number exists for this restaurant
    const query = { tableNumber: Number(tableNumber) };
    if (restaurant) {
      query.restaurant = restaurant;
    }
    const existingTable = await Table.findOne(query);

    if (existingTable) {
      return res.status(400).json({
        success: false,
        message: `Table number ${tableNumber} already exists for this restaurant`,
      });
    }

    const table = await Table.create({
      tableNumber: Number(tableNumber),
      capacity: Number(capacity),
      location: location || "Indoor",
      status: status || "Available",
      restaurant: restaurant || undefined,
    });

    const populated = await Table.findById(table._id).populate(
      "restaurant",
      "name city location"
    );

    res.status(201).json({
      success: true,
      message: "Table created successfully",
      table: populated,
    });
  } catch (error) {
    console.error("Create Table Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Server error creating table",
    });
  }
};

// Get all tables with optional filter by restaurant, location, and status
export const getTables = async (req, res) => {
  try {
    const { restaurant, location, status, minCapacity } = req.query;
    const filter = {};

    if (restaurant && restaurant !== "All") {
      filter.restaurant = restaurant;
    }

    if (location && location !== "All") {
      filter.location = { $regex: new RegExp(location, "i") };
    }

    if (status && status !== "All") {
      filter.status = status;
    }

    if (minCapacity) {
      filter.capacity = { $gte: Number(minCapacity) };
    }

    const tables = await Table.find(filter)
      .populate("restaurant", "name city location images")
      .sort({ tableNumber: 1 });

    res.status(200).json({
      success: true,
      count: tables.length,
      tables,
    });
  } catch (error) {
    console.error("Get Tables Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching tables",
    });
  }
};

// Update table status (e.g. Available, Reserved, Occupied, Maintenance)
export const updateTableStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["Available", "Reserved", "Occupied", "Maintenance"];
    if (!status || !allowedStatuses.includes(status)) {
      return res.status(400).json({
        success: false,
        message: `Invalid status. Allowed values: ${allowedStatuses.join(", ")}`,
      });
    }

    const table = await Table.findByIdAndUpdate(
      id,
      { status },
      { new: true, runValidators: true }
    ).populate("restaurant", "name city location");

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found",
      });
    }

    res.status(200).json({
      success: true,
      message: `Table ${table.tableNumber} status updated to ${status}`,
      table,
    });
  } catch (error) {
    console.error("Update Table Status Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Server error updating table status",
    });
  }
};

// Full update for table properties
export const updateTable = async (req, res) => {
  try {
    const { id } = req.params;
    const { tableNumber, capacity, location, status, restaurant } = req.body;

    const updateData = {};
    if (tableNumber !== undefined) updateData.tableNumber = Number(tableNumber);
    if (capacity !== undefined) updateData.capacity = Number(capacity);
    if (location !== undefined) updateData.location = location;
    if (status !== undefined) updateData.status = status;
    if (restaurant !== undefined) updateData.restaurant = restaurant;

    const table = await Table.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate("restaurant", "name city location");

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Table updated successfully",
      table,
    });
  } catch (error) {
    console.error("Update Table Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Server error updating table",
    });
  }
};

// Delete a table
export const deleteTable = async (req, res) => {
  try {
    const { id } = req.params;
    const table = await Table.findByIdAndDelete(id);

    if (!table) {
      return res.status(404).json({
        success: false,
        message: "Table not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Table deleted successfully",
    });
  } catch (error) {
    console.error("Delete Table Error:", error.message);
    res.status(500).json({
      success: false,
      message: error.message || "Server error deleting table",
    });
  }
};