import { useState, useEffect, useMemo } from "react";
import Navbar from "../components/Navbar";
import BookingModal from "../components/BookingModal";
import { tableService, restaurantService } from "../services/api";
import {
  Armchair,
  Users,
  MapPin,
  SlidersHorizontal,
  CheckCircle2,
  CalendarCheck,
  Search,
  Building2,
} from "lucide-react";

export default function Tables() {
  const [tables, setTables] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedCapacity, setSelectedCapacity] = useState("All");
  const [filterAvailableOnly, setFilterAvailableOnly] = useState(false);
  const [searchRestaurant, setSearchRestaurant] = useState("");

  // Modal State
  const [bookingRestaurant, setBookingRestaurant] = useState(null);

  const fetchTablesAndRestaurants = () => {
    setLoading(true);
    Promise.all([tableService.getAll(), restaurantService.getAll()])
      .then(([tablesRes, restRes]) => {
        if (tablesRes.data?.tables) {
          setTables(tablesRes.data.tables);
        }
        if (restRes.data?.restaurants) {
          setRestaurants(restRes.data.restaurants);
        }
      })
      .catch((err) => {
        console.error("Error fetching tables & restaurants:", err);
      })
      .finally(() => {
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchTablesAndRestaurants();
  }, []);

  // Create restaurant lookup dictionary
  const restaurantMap = useMemo(() => {
    const map = {};
    restaurants.forEach((r) => {
      map[r._id] = r;
    });
    return map;
  }, [restaurants]);

  // Filtered tables
  const filteredTables = useMemo(() => {
    return tables.filter((table) => {
      const rest =
        typeof table.restaurant === "object"
          ? table.restaurant
          : restaurantMap[table.restaurant];

      // Restaurant Search
      if (searchRestaurant.trim()) {
        const query = searchRestaurant.toLowerCase();
        const restName = rest?.name?.toLowerCase() || "";
        const restCity = rest?.city?.toLowerCase() || "";
        if (!restName.includes(query) && !restCity.includes(query)) {
          return false;
        }
      }

      // Location filter
      if (selectedLocation !== "All" && table.location !== selectedLocation) {
        return false;
      }

      // Capacity filter
      if (selectedCapacity !== "All" && table.capacity < Number(selectedCapacity)) {
        return false;
      }

      // Status filter
      if (filterAvailableOnly && table.status !== "Available") {
        return false;
      }

      return true;
    });
  }, [
    tables,
    restaurantMap,
    searchRestaurant,
    selectedLocation,
    selectedCapacity,
    filterAvailableOnly,
  ]);

  const handleBookTable = (table) => {
    const rest =
      typeof table.restaurant === "object"
        ? table.restaurant
        : restaurantMap[table.restaurant];

    if (rest) {
      setBookingRestaurant(rest);
    }
  };

  const availableCount = tables.filter((t) => t.status === "Available").length;
  const totalSeats = tables.reduce((sum, t) => sum + (t.capacity || 0), 0);

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 mb-1">
              <Armchair className="w-3.5 h-3.5" />
              <span>Table Inventory</span>
            </div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Live Tables & Seating Directory
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">
              Explore available seating options across partner dining venues in real-time.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="flex items-center gap-3">
            <div className="bg-white dark:bg-gray-900 px-4 py-2.5 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs text-xs">
              <p className="text-gray-400 font-bold uppercase">Free Tables</p>
              <p className="text-base font-black text-emerald-600 dark:text-emerald-400">
                {availableCount} / {tables.length}
              </p>
            </div>

            <div className="bg-white dark:bg-gray-900 px-4 py-2.5 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs text-xs">
              <p className="text-gray-400 font-bold uppercase">Total Capacity</p>
              <p className="text-base font-black text-gray-900 dark:text-white">
                {totalSeats} Seats
              </p>
            </div>
          </div>
        </div>

        {/* Filter Controls Bar */}
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="flex items-center gap-1.5 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filter By
            </span>

            {/* Location Filter */}
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-800 dark:text-gray-200 outline-none cursor-pointer"
            >
              <option value="All">All Ambience</option>
              <option value="Window">Window Seating</option>
              <option value="Outdoor">Outdoor / Garden</option>
              <option value="Indoor">Indoor Main Hall</option>
              <option value="Private">Private Dining (PDR)</option>
            </select>

            {/* Min Capacity Filter */}
            <select
              value={selectedCapacity}
              onChange={(e) => setSelectedCapacity(e.target.value)}
              className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-800 dark:text-gray-200 outline-none cursor-pointer"
            >
              <option value="All">Any Group Size</option>
              <option value="2">2+ Guests</option>
              <option value="4">4+ Guests</option>
              <option value="6">6+ Guests</option>
              <option value="8">8+ Guests</option>
            </select>

            {/* Available Only Filter */}
            <button
              type="button"
              onClick={() => setFilterAvailableOnly(!filterAvailableOnly)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer flex items-center gap-1.5 ${
                filterAvailableOnly
                  ? "bg-emerald-600 text-white border-emerald-600 shadow-xs"
                  : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Available Tables Only</span>
            </button>
          </div>

          {/* Search by Restaurant Name */}
          <div className="relative min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchRestaurant}
              onChange={(e) => setSearchRestaurant(e.target.value)}
              placeholder="Filter by restaurant name..."
              className="w-full pl-8 pr-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-800 dark:text-gray-100 outline-none placeholder-gray-400"
            />
          </div>
        </div>

        {/* Tables Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 animate-pulse h-48"
              />
            ))}
          </div>
        ) : filteredTables.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/80 dark:border-gray-800 p-12 text-center max-w-md mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 flex items-center justify-center mx-auto mb-4">
              <Armchair className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              No matching tables found
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Try adjusting your ambience, capacity, or search criteria.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredTables.map((table) => {
              const isAvailable = table.status === "Available";
              const rest =
                typeof table.restaurant === "object"
                  ? table.restaurant
                  : restaurantMap[table.restaurant];

              return (
                <div
                  key={table._id}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 shadow-xs hover:shadow-lg dark:hover:shadow-black/50 transition p-5 flex flex-col justify-between"
                >
                  <div>
                    {/* Top Row: Table Number & Status Badge */}
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center font-bold text-sm">
                          #{table.tableNumber}
                        </div>
                        <div>
                          <h3 className="text-base font-bold text-gray-900 dark:text-white">
                            Table {table.tableNumber}
                          </h3>
                          <span className="text-[11px] text-gray-400 dark:text-gray-500 font-medium">
                            {table.location || "Indoor"} Zone
                          </span>
                        </div>
                      </div>

                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                          isAvailable
                            ? "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300"
                            : "bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300"
                        }`}
                      >
                        {table.status}
                      </span>
                    </div>

                    {/* Restaurant Info */}
                    {rest && (
                      <div className="mt-3 pt-3 border-t border-gray-100 dark:border-gray-800 space-y-1">
                        <p className="text-xs font-bold text-gray-800 dark:text-gray-200 flex items-center gap-1 line-clamp-1">
                          <Building2 className="w-3.5 h-3.5 text-gray-400 shrink-0" />
                          <span>{rest.name}</span>
                        </p>
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-gray-400 shrink-0" />
                          <span className="truncate">{rest.location || rest.city}</span>
                        </p>
                      </div>
                    )}

                    {/* Capacity Visual */}
                    <div className="mt-4 flex items-center justify-between bg-gray-50 dark:bg-gray-800/80 p-2.5 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-300">
                      <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                        <Users className="w-3.5 h-3.5" />
                        Capacity:
                      </span>
                      <span className="text-gray-900 dark:text-white font-bold">
                        {table.capacity} Guests
                      </span>
                    </div>
                  </div>

                  {/* Book Button */}
                  <div className="mt-5 pt-3 border-t border-gray-100 dark:border-gray-800">
                    <button
                      type="button"
                      disabled={!isAvailable}
                      onClick={() => handleBookTable(table)}
                      className="w-full py-2.5 px-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:text-gray-400 dark:disabled:text-gray-600 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <CalendarCheck className="w-3.5 h-3.5" />
                      <span>{isAvailable ? "Reserve Table" : "Unavailable"}</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Booking Modal */}
      <BookingModal
        restaurant={bookingRestaurant}
        isOpen={Boolean(bookingRestaurant)}
        onClose={() => setBookingRestaurant(null)}
        onBookingSuccess={() => {
          fetchTablesAndRestaurants();
        }}
      />
    </div>
  );
}