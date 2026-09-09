import Restaurant from "../models/Restaurant.js";
import Table from "../models/Table.js";
import User from "../models/User.js";
import bcrypt from "bcryptjs";

const initialRestaurants = [
  {
    name: "The Royal Biryani & Kebabs",
        tagline: "Authentic Awadhi & Hyderabadi Dum Delicacies",
        cuisines: ["North Indian", "Biryani", "Mughlai", "Kebab"],
        rating: 4.6,
        reviewsCount: 2840,
        costForTwo: 1100,
        location: "Connaught Place, Central Delhi",
        city: "New Delhi",
        address: "M-34, Outer Circle, Connaught Place, New Delhi",
        timings: "11:30 AM - 11:30 PM",
        featured: true,
        isPureVeg: false,
        category: "Dining Out",
        offer: "FLAT 20% OFF on DineEase Booking",
        features: ["Live Kitchen", "Valet Parking", "Full Bar", "AC Dining", "Family Friendly"],
        images: [
          "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
        ],
      },
      {
        name: "Olive & Pine Bistro",
        tagline: "European Woodfired Pizzas & Handcrafted Pasta",
        cuisines: ["Italian", "Mediterranean", "Continental", "Desserts"],
        rating: 4.8,
        reviewsCount: 1950,
        costForTwo: 1800,
        location: "Cyber Hub, DLF Phase 2",
        city: "Gurugram",
        address: "Shop 12, Ground Floor, Cyber Hub, Gurugram",
        timings: "12:00 PM - 12:00 AM",
        featured: true,
        isPureVeg: false,
        category: "Fine Dining",
        offer: "15% OFF on Table Reservations",
        features: ["Outdoor Seating", "Wine Cellar", "Woodfired Oven", "Cocktail Bar", "Free Wi-Fi"],
        images: [
          "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1537047902294-62a40c20a6ae?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1550966871-3ed3cdb5ed0c?auto=format&fit=crop&w=1200&q=80",
        ],
      },
      {
        name: "Saffron Grand Indian",
        tagline: "Royal Heritage Dining with Live Classical Music",
        cuisines: ["North Indian", "Rajasthani", "Mughlai"],
        rating: 4.7,
        reviewsCount: 3120,
        costForTwo: 2200,
        location: "Aerocity, Worldmark 1",
        city: "New Delhi",
        address: "Lower Ground Floor, Worldmark 1, Aerocity, New Delhi",
        timings: "12:30 PM - 11:00 PM",
        featured: true,
        isPureVeg: false,
        category: "Fine Dining",
        offer: "Complimentary Chef's Dessert Platter",
        features: ["Private Dining Rooms", "Live Classical Sitar", "Sommelier Service", "Valet Parking"],
        images: [
          "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1560611588-163f295eb145?auto=format&fit=crop&w=1200&q=80",
        ],
      },
      {
        name: "Sakura Asian & Sushi Lounge",
        tagline: "Contemporary Pan-Asian, Dim Sum & Robata Grill",
        cuisines: ["Japanese", "Sushi", "Asian", "Thai"],
        rating: 4.5,
        reviewsCount: 1420,
        costForTwo: 1600,
        location: "Indiranagar, 100 Feet Road",
        city: "Bengaluru",
        address: "748, 100 Feet Road, HAL 2nd Stage, Indiranagar, Bengaluru",
        timings: "12:00 PM - 11:30 PM",
        featured: false,
        isPureVeg: false,
        category: "Dining Out",
        offer: "Buy 1 Get 1 on Signature Cocktails",
        features: ["Sushi Conveyor", "Zen Garden Seating", "Craft Cocktails", "Vegan Options"],
        images: [
          "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1611143669185-af224c5e3252?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1553621042-f6e147245754?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
        ],
      },
      {
        name: "SkyHigh Rooftop & Bar",
        tagline: "Panoramic Cityline Views & Global Tapas",
        cuisines: ["Finger Food", "Continental", "North Indian", "Cocktails"],
        rating: 4.4,
        reviewsCount: 4200,
        costForTwo: 2400,
        location: "Hauz Khas Village",
        city: "New Delhi",
        address: "Building 21, Rooftop Terrace, Hauz Khas Village, New Delhi",
        timings: "1:00 PM - 1:00 AM",
        featured: true,
        isPureVeg: false,
        category: "Nightlife",
        offer: "25% OFF on Early Dinner (6 PM - 8 PM)",
        features: ["Rooftop Sunset View", "Live DJ", "Outdoor Cabanas", "Shisha / Sheesha Lounge", "Full Bar"],
        images: [
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1578474846511-04ba529f0b88?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1470337458703-46ad1756a187?auto=format&fit=crop&w=1200&q=80",
        ],
      },
      {
        name: "Shree Vrindavan Pure Veg",
        tagline: "Pure Vegetarian Thalis, South Indian & Street Food",
        cuisines: ["Pure Veg", "South Indian", "North Indian", "Chaat"],
        rating: 4.6,
        reviewsCount: 3890,
        costForTwo: 650,
        location: "Karol Bagh",
        city: "New Delhi",
        address: "15/A, Gurudwara Road, Karol Bagh, New Delhi",
        timings: "8:00 AM - 11:00 PM",
        featured: false,
        isPureVeg: true,
        category: "Dining Out",
        offer: "FLAT 10% OFF on Family Thali Bookings",
        features: ["100% Pure Vegetarian", "Jain Food Available", "AC Family Hall", "Fast Service"],
        images: [
          "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=1200&q=80",
        ],
      },
      {
        name: "The Velvet Roastery & Bakery",
        tagline: "Artisanal Specialty Coffee, Croissants & Brunch",
        cuisines: ["Cafe", "Bakery", "Desserts", "Healthy Food"],
        rating: 4.7,
        reviewsCount: 1670,
        costForTwo: 900,
        location: "Bandra West, Pali Hill",
        city: "Mumbai",
        address: "Plot 42, Zig Zag Road, Pali Hill, Bandra West, Mumbai",
        timings: "8:30 AM - 10:30 PM",
        featured: false,
        isPureVeg: false,
        category: "Cafes",
        offer: "Free Artisanal Cookie with Coffee Booking",
        features: ["Pet Friendly", "Co-working Space", "High Speed Wi-Fi", "Outdoor Patio"],
        images: [
          "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
        ],
      },
      {
        name: "Copper Chimney Grill & Tandoor",
        tagline: "Rich North Indian Curries & Tandoori Masterpieces",
        cuisines: ["North Indian", "Tandoori", "Biryani"],
        rating: 4.5,
        reviewsCount: 2240,
        costForTwo: 1400,
        location: "Sector 29, City Center",
        city: "Gurugram",
        address: "SCO 38, Main Market, Sector 29, Gurugram",
        timings: "12:00 PM - 11:30 PM",
        featured: true,
        isPureVeg: false,
        category: "Dining Out",
        offer: "FLAT 20% OFF on DineEase Booking",
        features: ["Full Bar", "Family Seating", "Live Tandoor", "Valet Parking"],
        images: [
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80",
        ],
      },
      {
        name: "Peter Cat",
        tagline: "Home of the Legendary Chelo Kebabs Since 1975",
        cuisines: ["Continental", "North Indian", "Kebab", "Mughlai"],
        rating: 4.8,
        reviewsCount: 6200,
        costForTwo: 1200,
        location: "Park Street, Central Kolkata",
        city: "Kolkata",
        address: "18A, Park Street, Park Street Area, Kolkata",
        timings: "11:00 AM - 11:15 PM",
        featured: true,
        isPureVeg: false,
        category: "Dining Out",
        offer: "FLAT 20% OFF on DineEase Booking",
        features: ["Vintage European Ambience", "Full Bar", "AC Dining", "Iconic Heritage"],
        images: [
          "https://images.unsplash.com/photo-1544025162-d76694265947?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80",
        ],
      },
      {
        name: "Arsalan Restaurant & Biryani",
        tagline: "Authentic Kolkata Dum Biryani with Fragrant Saffron & Potatoes",
        cuisines: ["Kolkata Biryani", "Mughlai", "Awadhi", "Kebab"],
        rating: 4.7,
        reviewsCount: 7800,
        costForTwo: 900,
        location: "Park Circus, 7-Point Crossing",
        city: "Kolkata",
        address: "138, Marina Garden Court, Park Circus, Kolkata",
        timings: "11:00 AM - 11:45 PM",
        featured: true,
        isPureVeg: false,
        category: "Dining Out",
        offer: "Complimentary Shahi Firni on Table Booking",
        features: ["AC Family Seating", "Pure Mutton Biryani", "Fast Service", "Halal Certified"],
        images: [
          "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80",
        ],
      },
      {
        name: "6 Ballygunge Place",
        tagline: "Grand Zamindari Bengali Heritage Dining",
        cuisines: ["Bengali", "Seafood", "Thali", "Sweets"],
        rating: 4.6,
        reviewsCount: 4500,
        costForTwo: 1600,
        location: "Ballygunge, South Kolkata",
        city: "Kolkata",
        address: "6, Ballygunge Place, Ballygunge, Kolkata",
        timings: "12:00 PM - 10:30 PM",
        featured: true,
        isPureVeg: false,
        category: "Fine Dining",
        offer: "15% OFF on Mahabhoj Thali Booking",
        features: ["Colonial Mansion Ambience", "Ilish & Chingri Delicacies", "Valet Parking", "AC Dining"],
        images: [
          "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1589301760014-d929f3979dbc?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1200&q=80",
        ],
      },
      {
        name: "Flurys Tearoom & Bakery",
        tagline: "Legendary European Tearoom on Park Street Since 1927",
        cuisines: ["Cafe", "Bakery", "Desserts", "European"],
        rating: 4.6,
        reviewsCount: 5200,
        costForTwo: 850,
        location: "Park Street, Central Kolkata",
        city: "Kolkata",
        address: "18, Park Street, Park Street Area, Kolkata",
        timings: "8:00 AM - 10:30 PM",
        featured: false,
        isPureVeg: false,
        category: "Cafes",
        offer: "Free Rum Ball with English Breakfast",
        features: ["Heritage English Breakfast", "Artisanal Pastries", "Outdoor Seating", "High Speed Wi-Fi"],
        images: [
          "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1200&q=80",
          "https://images.unsplash.com/photo-1554118811-1e0d58224f24?auto=format&fit=crop&w=1200&q=80",
        ],
      },
    ];

export const seedRestaurantsAndTables = async () => {
  try {
    let restaurants = await Restaurant.find();
    if (restaurants.length === 0) {
      console.log("🌱 Seeding curated restaurants...");
      restaurants = await Restaurant.insertMany(initialRestaurants);
      console.log(`✅ Seeded ${restaurants.length} restaurants.`);
    } else {
      // Check if Kolkata restaurants are missing, and seed them
      const kolkataCount = await Restaurant.countDocuments({ city: "Kolkata" });
      if (kolkataCount === 0) {
        const kolkataToInsert = initialRestaurants.filter((r) => r.city === "Kolkata");
        const addedKolkata = await Restaurant.insertMany(kolkataToInsert);
        console.log(`✅ Seeded ${addedKolkata.length} Kolkata restaurants.`);
        restaurants = await Restaurant.find();
      }
    }

    // Attach tables to each restaurant if missing
    const tableTemplates = [
      { tableNumber: 1, capacity: 2, location: "Window", status: "Available" },
      { tableNumber: 2, capacity: 2, location: "Outdoor", status: "Available" },
      { tableNumber: 3, capacity: 4, location: "Indoor", status: "Available" },
      { tableNumber: 4, capacity: 4, location: "Window", status: "Available" },
      { tableNumber: 5, capacity: 6, location: "Indoor", status: "Available" },
      { tableNumber: 6, capacity: 8, location: "Private", status: "Available" },
      { tableNumber: 7, capacity: 2, location: "Bar Table", status: "Available" },
      { tableNumber: 8, capacity: 4, location: "Bar Table", status: "Available" },
    ];

    let seededTablesCount = 0;
    for (const rest of restaurants) {
      const existingTablesCount = await Table.countDocuments({ restaurant: rest._id });
      if (existingTablesCount === 0) {
        const toInsert = tableTemplates.map((t) => ({
          ...t,
          restaurant: rest._id,
        }));
        await Table.insertMany(toInsert);
        seededTablesCount += toInsert.length;
      } else {
        // Ensure Bar tables exist for this restaurant
        const hasBarTable = await Table.findOne({
          restaurant: rest._id,
          location: { $regex: "bar", $options: "i" },
        });
        if (!hasBarTable) {
          await Table.insertMany([
            { tableNumber: 7, capacity: 2, location: "Bar Table", status: "Available", restaurant: rest._id },
            { tableNumber: 8, capacity: 4, location: "Bar Table", status: "Available", restaurant: rest._id },
          ]);
          seededTablesCount += 2;
        }
      }
    }

    if (seededTablesCount > 0) {
      console.log(`✅ Seeded ${seededTablesCount} tables across restaurants.`);
    }


    // Ensure demo user exists for seamless one-click demo testing
    const demoUser = await User.findOne({ email: "guest@dineease.com" });
    if (!demoUser) {
      const hashedPassword = await bcrypt.hash("guest123", 10);
      await User.create({
        name: "Guest Gourmet",
        email: "guest@dineease.com",
        password: hashedPassword,
        role: "user",
      });
      console.log("✅ Seeded demo user: guest@dineease.com / guest123");
    }
  } catch (err) {
    console.error("Error seeding restaurants & tables:", err);
  }
};

