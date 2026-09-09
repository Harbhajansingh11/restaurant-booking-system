import mongoose from "mongoose";

const restaurantSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
    },
    tagline: {
      type: String,
      default: "",
    },
    cuisines: {
      type: [String],
      required: true,
      default: [],
    },
    rating: {
      type: Number,
      default: 4.2,
      min: 0,
      max: 5,
    },
    reviewsCount: {
      type: Number,
      default: 120,
    },
    costForTwo: {
      type: Number,
      required: true,
      default: 800,
    },
    location: {
      type: String,
      required: true,
      trim: true,
    },
    city: {
      type: String,
      default: "New Delhi",
    },
    address: {
      type: String,
      default: "",
    },
    timings: {
      type: String,
      default: "11:00 AM - 11:00 PM",
    },
    images: {
      type: [String],
      default: [],
    },
    featured: {
      type: Boolean,
      default: false,
    },
    features: {
      type: [String],
      default: ["AC Dining", "Wi-Fi", "Cards Accepted"],
    },
    offer: {
      type: String,
      default: "",
    },
    category: {
      type: String,
      enum: ["Dining Out", "Nightlife", "Cafes", "Fine Dining"],
      default: "Dining Out",
    },
    isPureVeg: {
      type: Boolean,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

const Restaurant = mongoose.model("Restaurant", restaurantSchema);

export default Restaurant;
