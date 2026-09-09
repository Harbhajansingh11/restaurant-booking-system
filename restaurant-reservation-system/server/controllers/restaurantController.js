import Restaurant from "../models/Restaurant.js";
import Table from "../models/Table.js";

// Get all restaurants with search, filters, and seat availability stats
export const getRestaurants = async (req, res) => {
  try {
    const {
      search,
      category,
      city,
      isPureVeg,
      minRating,
      sort,
    } = req.query;

    const filter = {};

    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: "i" } },
        { cuisines: { $in: [new RegExp(search, "i")] } },
        { location: { $regex: search, $options: "i" } },
      ];
    }

    if (category && category !== "All") {
      filter.category = category;
    }

    if (city && city !== "All") {
      filter.city = { $regex: city, $options: "i" };
    }

    if (isPureVeg === "true") {
      filter.isPureVeg = true;
    }

    if (minRating) {
      filter.rating = { $gte: Number(minRating) };
    }

    let sortOptions = { rating: -1 };
    if (sort === "costAsc") {
      sortOptions = { costForTwo: 1 };
    } else if (sort === "costDesc") {
      sortOptions = { costForTwo: -1 };
    } else if (sort === "rating") {
      sortOptions = { rating: -1 };
    } else if (sort === "popular") {
      sortOptions = { reviewsCount: -1 };
    }

    const restaurants = await Restaurant.find(filter).sort(sortOptions);

    // Attach table & seat availability stats to each restaurant
    const restaurantIds = restaurants.map((r) => r._id);
    const tables = await Table.find({ restaurant: { $in: restaurantIds } });

    const tableMap = {};
    tables.forEach((t) => {
      const restId = t.restaurant ? t.restaurant.toString() : null;
      if (!restId) return;
      if (!tableMap[restId]) {
        tableMap[restId] = {
          totalTables: 0,
          availableTables: 0,
          totalSeats: 0,
          availableSeats: 0,
        };
      }
      tableMap[restId].totalTables += 1;
      tableMap[restId].totalSeats += t.capacity;
      if (t.status === "Available") {
        tableMap[restId].availableTables += 1;
        tableMap[restId].availableSeats += t.capacity;
      }
    });

    const enrichedRestaurants = restaurants.map((r) => {
      const stats = tableMap[r._id.toString()] || {
        totalTables: 6,
        availableTables: 4,
        totalSeats: 26,
        availableSeats: 18,
      };
      return {
        ...r.toObject(),
        availability: stats,
      };
    });

    res.status(200).json({
      success: true,
      count: enrichedRestaurants.length,
      restaurants: enrichedRestaurants,
    });
  } catch (error) {
    console.error("Get Restaurants Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching restaurants",
    });
  }
};

// Get single restaurant by ID with its tables
export const getRestaurantById = async (req, res) => {
  try {
    const restaurant = await Restaurant.findById(req.params.id);

    if (!restaurant) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Find all tables for this restaurant
    const tables = await Table.find({ restaurant: restaurant._id }).sort({
      tableNumber: 1,
    });

    const availableSeats = tables
      .filter((t) => t.status === "Available")
      .reduce((sum, t) => sum + t.capacity, 0);

    const availableTables = tables.filter((t) => t.status === "Available").length;

    res.status(200).json({
      success: true,
      restaurant: {
        ...restaurant.toObject(),
        tables,
        availability: {
          totalTables: tables.length,
          availableTables,
          totalSeats: tables.reduce((sum, t) => sum + t.capacity, 0),
          availableSeats,
        },
      },
    });
  } catch (error) {
    console.error("Get Restaurant By ID Error:", error.message);
    res.status(500).json({
      success: false,
      message: "Server error fetching restaurant details",
    });
  }
};
