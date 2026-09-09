import Table from "../models/Table.js";

// Create a table
export const createTable = async (req, res) => {
  try {
    const { tableNumber, capacity, location } = req.body;

    if (!tableNumber || !capacity) {
      return res.status(400).json({
        message: "Table number and capacity are required",
      });
    }

    const existingTable = await Table.findOne({ tableNumber });

    if (existingTable) {
      return res.status(400).json({
        message: "Table number already exists",
      });
    }

    const table = await Table.create({
      tableNumber,
      capacity,
      location,
    });

    res.status(201).json({
      message: "Table created successfully",
      table,
    });
  } catch (error) {
    console.error("Create Table Error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};

// Get all tables
export const getTables = async (req, res) => {
  try {
    const tables = await Table.find().sort({ tableNumber: 1 });

    res.status(200).json({
      count: tables.length,
      tables,
    });
  } catch (error) {
    console.error("Get Tables Error:", error.message);

    res.status(500).json({
      message: "Server error",
    });
  }
};