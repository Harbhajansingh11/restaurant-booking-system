import { useState, useEffect, useMemo, useCallback } from "react";
import Navbar from "../components/Navbar";
import RestaurantCard from "../components/RestaurantCard";
import BookingModal from "../components/BookingModal";
import RestaurantDetailModal from "../components/RestaurantDetailModal";
import { restaurantService } from "../services/api";
import {
  Utensils,
  Wine,
  Coffee,
  Sparkles,
  SlidersHorizontal,
  Flame,
  ShieldCheck,
  CheckCircle,
  X,
  ChevronRight,
} from "lucide-react";

export default function Home() {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCity, setSelectedCity] = useState("New Delhi");
  const [activeCategory, setActiveCategory] = useState("Dining Out");
  const [filterRating, setFilterRating] = useState(false);
  const [filterVeg, setFilterVeg] = useState(false);
  const [filterSeats, setFilterSeats] = useState(false);
  const [sortBy, setSortBy] = useState("rating");

  // Modals state
  const [bookingRestaurant, setBookingRestaurant] = useState(null);
  const [detailRestaurant, setDetailRestaurant] = useState(null);

  const fetchRestaurants = useCallback(() => {
    return restaurantService
      .getAll({ city: selectedCity })
      .then((res) => {
        if (res.data?.restaurants) {
          setRestaurants(res.data.restaurants);
        }
      })
      .catch((err) => {
        console.error("Error fetching restaurants:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  }, [selectedCity]);

  useEffect(() => {
    fetchRestaurants();
  }, [fetchRestaurants]);

  // Curated collections (Zomato style)
  const collections = [
    {
      title: "Top Trending Spots",
      subtitle: "Most reserved tables this week",
      places: "6 Places",
      image: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Romantic Rooftops",
      subtitle: "Sunset views and candle-lit dinners",
      places: "5 Places",
      image: "https://images.unsplash.com/photo-1543007630-9710e4a00a20?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Royal Biryani & Mughlai",
      subtitle: "Authentic slow-cooked aromatic feasts",
      places: "4 Places",
      image: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80",
    },
    {
      title: "Artisanal Cafes & Roasteries",
      subtitle: "Fresh brews and sourdough pastries",
      places: "7 Places",
      image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?auto=format&fit=crop&w=800&q=80",
    },
  ];

  // Client-side filtering & sorting
  const filteredRestaurants = useMemo(() => {
    return restaurants
      .filter((r) => {
        // Category Filter
        if (activeCategory !== "All" && r.category && r.category !== activeCategory) {
          if (!searchQuery) return false;
        }

        // Search Filter (Name, Cuisines, Location)
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          const matchesName = r.name?.toLowerCase().includes(q);
          const matchesLocation = r.location?.toLowerCase().includes(q);
          const matchesCuisine = r.cuisines?.some((c) => c.toLowerCase().includes(q));
          if (!matchesName && !matchesLocation && !matchesCuisine) {
            return false;
          }
        }

        // 4.5+ Rating Filter
        if (filterRating && (r.rating || 0) < 4.5) {
          return false;
        }

        // Pure Veg Filter
        if (filterVeg && !r.isPureVeg) {
          return false;
        }

        // Available Seats Filter
        if (filterSeats && (r.availability?.availableSeats || 0) <= 0) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        if (sortBy === "rating") return (b.rating || 0) - (a.rating || 0);
        if (sortBy === "costAsc") return (a.costForTwo || 0) - (b.costForTwo || 0);
        if (sortBy === "costDesc") return (b.costForTwo || 0) - (a.costForTwo || 0);
        return 0;
      });
  }, [restaurants, activeCategory, searchQuery, filterRating, filterVeg, filterSeats, sortBy]);

  const resetFilters = () => {
    setActiveCategory("Dining Out");
    setSearchQuery("");
    setFilterRating(false);
    setFilterVeg(false);
    setFilterSeats(false);
    setSortBy("rating");
  };

  const hasActiveFilters =
    searchQuery || filterRating || filterVeg || filterSeats || sortBy !== "rating";

  return (
    <div className="min-h-screen bg-[#fcfcfd] dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-200">
      {/* Header */}
      <Navbar
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        selectedCity={selectedCity}
        setSelectedCity={setSelectedCity}
      />

      {/* Category Tabs */}
      <div className="bg-white dark:bg-gray-900 border-b border-gray-100 dark:border-gray-800 transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8 overflow-x-auto scrollbar-none py-3">
            {[
              { id: "Dining Out", label: "Dining Out", icon: Utensils },
              { id: "Nightlife", label: "Nightlife & Bars", icon: Wine },
              { id: "Cafes", label: "Cafes & Roasteries", icon: Coffee },
              { id: "Fine Dining", label: "Fine Dining", icon: Sparkles },
            ].map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat.id);
                  }}
                  className={`flex items-center gap-3 pb-2 pt-1 border-b-2 font-bold text-sm tracking-tight transition cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "border-red-600 dark:border-red-500 text-red-600 dark:text-red-500"
                      : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
                  }`}
                >
                  <div
                    className={`w-9 h-9 rounded-xl flex items-center justify-center transition ${
                      isActive
                        ? "bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400"
                        : "bg-gray-100 dark:bg-gray-800 text-gray-500 dark:text-gray-400"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </div>
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 w-full">
        {/* Curated Collections Showcase */}
        {!searchQuery && (
          <section className="mb-10">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h2 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white flex items-center gap-2">
                  <Flame className="w-5 h-5 text-red-600 dark:text-red-500" />
                  Curated Collections in {selectedCity}
                </h2>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                  Explore handpicked restaurants, rooftops, and cafes for your next dining reservation
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {collections.map((col, idx) => (
                <div
                  key={idx}
                  onClick={() => setSearchQuery(col.title.split(" ")[0])}
                  className="group relative h-48 rounded-2xl overflow-hidden shadow-xs hover:shadow-lg dark:hover:shadow-black/60 transition-all duration-300 cursor-pointer"
                >
                  <img
                    src={col.image}
                    alt={col.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent" />
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 text-white">
                    <h3 className="text-sm font-bold leading-tight group-hover:text-red-400 transition-colors">
                      {col.title}
                    </h3>
                    <p className="text-[11px] text-gray-300 mt-0.5 line-clamp-1">
                      {col.subtitle}
                    </p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-red-300 mt-1">
                      {col.places} <ChevronRight className="w-3 h-3" />
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Filters Bar */}
        <section className="mb-8">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-gray-200/80 dark:border-gray-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mr-1">
                <SlidersHorizontal className="w-3.5 h-3.5" />
                Filters
              </span>

              {/* Rating Filter Chip */}
              <button
                type="button"
                onClick={() => setFilterRating(!filterRating)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                  filterRating
                    ? "bg-red-600 text-white border-red-600 shadow-xs"
                    : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                <span>Rating 4.5+</span>
              </button>

              {/* Pure Veg Filter Chip */}
              <button
                type="button"
                onClick={() => setFilterVeg(!filterVeg)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                  filterVeg
                    ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                    : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                <span>Pure Veg</span>
              </button>

              {/* Seats Available Now Filter */}
              <button
                type="button"
                onClick={() => setFilterSeats(!filterSeats)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                  filterSeats
                    ? "bg-red-600 text-white border-red-600 shadow-xs"
                    : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                <span>Seats Free Now</span>
              </button>

              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-2.5 py-1.5 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition cursor-pointer flex items-center gap-1"
                >
                  <X className="w-3.5 h-3.5" />
                  Reset all
                </button>
              )}
            </div>

            {/* Sorting Dropdown */}
            <div className="flex items-center gap-2 text-xs">
              <span className="text-gray-500 dark:text-gray-400 font-medium">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-2.5 py-1.5 text-xs font-semibold text-gray-800 dark:text-gray-200 outline-none focus:border-red-500 cursor-pointer"
              >
                <option value="rating">Highest Rated</option>
                <option value="costAsc">Cost: Low to High</option>
                <option value="costDesc">Cost: High to Low</option>
              </select>
            </div>
          </div>
        </section>

        {/* Restaurant Cards Listing */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
                {searchQuery
                  ? `Search results for "${searchQuery}"`
                  : `Best ${activeCategory} in ${selectedCity}`}
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5 font-medium">
                Showing {filteredRestaurants.length} verified restaurants with live table booking
              </p>
            </div>
          </div>

          {loading ? (
            /* Loading Skeletons */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                <div
                  key={n}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800 p-3 animate-pulse space-y-3"
                >
                  <div className="h-52 bg-gray-200 dark:bg-gray-800 rounded-xl" />
                  <div className="h-4 bg-gray-200 dark:bg-gray-800 rounded-md w-3/4" />
                  <div className="h-3 bg-gray-200 dark:bg-gray-800 rounded-md w-1/2" />
                  <div className="h-8 bg-gray-200 dark:bg-gray-800 rounded-xl" />
                </div>
              ))}
            </div>
          ) : filteredRestaurants.length === 0 ? (
            /* Empty State */
            <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/80 dark:border-gray-800 p-12 text-center max-w-md mx-auto my-12 shadow-xs">
              <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-4 text-2xl">
                🍽️
              </div>
              <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                No matching restaurants found
              </h3>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                We couldn't find any spots matching your current filters in {selectedCity}.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="mt-5 px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
              >
                Clear all filters
              </button>
            </div>
          ) : (
            /* Restaurant Cards Grid */
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant._id}
                  restaurant={restaurant}
                  onBookTable={(r) => setBookingRestaurant(r)}
                  onViewDetails={(r) => setDetailRestaurant(r)}
                />
              ))}
            </div>
          )}
        </section>

        {/* DineEase Guarantee */}
        <section className="mt-20 pt-12 border-t border-gray-200/80 dark:border-gray-800">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold uppercase tracking-widest text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 px-3 py-1 rounded-full">
              DineEase Guarantee
            </span>
            <h3 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight mt-3">
              Why book tables through DineEase?
            </h3>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
              Skip lines, guarantee your table, and enjoy exclusive restaurant dining privileges.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200/70 dark:border-gray-800 shadow-xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">
                100% Instant Confirmation
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                Direct integration with restaurant table managers ensures your reserved table is held and waiting for your arrival.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200/70 dark:border-gray-800 shadow-xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">
                Exclusive Dine-in Discounts
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                Enjoy up to 25% off on total food and beverage bills when you reserve your table through the DineEase app.
              </p>
            </div>

            <div className="bg-white dark:bg-gray-900 p-6 rounded-2xl border border-gray-200/70 dark:border-gray-800 shadow-xs hover:shadow-md transition">
              <div className="w-12 h-12 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <CheckCircle className="w-6 h-6" />
              </div>
              <h4 className="text-base font-bold text-gray-900 dark:text-white">
                Interactive Seating & Real-Time Availability
              </h4>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 leading-relaxed">
                View live seat capacities and choose between Outdoor, Window, Rooftop, or Private dining areas.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Booking Modal */}
      <BookingModal
        restaurant={bookingRestaurant}
        isOpen={Boolean(bookingRestaurant)}
        onClose={() => setBookingRestaurant(null)}
        onBookingSuccess={() => {
          fetchRestaurants(); // refresh seat availability counts
        }}
      />

      {/* Restaurant Detail Modal */}
      <RestaurantDetailModal
        restaurant={detailRestaurant}
        isOpen={Boolean(detailRestaurant)}
        onClose={() => setDetailRestaurant(null)}
        onBookTable={(r) => {
          setDetailRestaurant(null);
          setBookingRestaurant(r);
        }}
      />

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-400 mt-20 border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-8 border-b border-gray-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-600 text-white flex items-center justify-center font-bold">
                🍽️
              </div>
              <div>
                <span className="text-xl font-black text-white tracking-tight">
                  Dine<span className="text-red-500">Ease</span>
                </span>
                <p className="text-xs text-gray-500">
                  India's leading restaurant table reservation network
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6 text-xs text-gray-400 font-medium">
              <span className="hover:text-white transition cursor-pointer">About Us</span>
              <span className="hover:text-white transition cursor-pointer">For Restaurants</span>
              <span className="hover:text-white transition cursor-pointer">Privacy Policy</span>
              <span className="hover:text-white transition cursor-pointer">Terms of Service</span>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-gray-500 gap-4">
            <p>© 2026 DineEase Technologies Pvt. Ltd. All rights reserved.</p>
            <p>Built with enterprise modern web architecture.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}