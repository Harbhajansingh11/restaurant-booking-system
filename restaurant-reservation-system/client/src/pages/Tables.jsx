import { useState, useEffect, useMemo } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import BookingModal from "../components/BookingModal";
import { tableService, restaurantService } from "../services/api";
import { useAuth } from "../context/AuthContext";
import {
  Armchair,
  Users,
  MapPin,
  SlidersHorizontal,
  CheckCircle2,
  CalendarCheck,
  Search,
  Building2,
  Wine,
  Plus,
  X,
  RefreshCw,
  AlertCircle,
  Sparkles,
  ShieldAlert,
} from "lucide-react";

export default function Tables() {
  const { user } = useAuth();
  const [tables, setTables] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updatingTableId, setUpdatingTableId] = useState(null);
  const [toastMessage, setToastMessage] = useState(null);

  // Filters
  const [selectedLocation, setSelectedLocation] = useState("All");
  const [selectedStatus, setSelectedStatus] = useState("All");
  const [selectedCapacity, setSelectedCapacity] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal State for Booking & Add Table
  const [bookingRestaurant, setBookingRestaurant] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newTableData, setNewTableData] = useState({
    tableNumber: "",
    capacity: 2,
    location: "Bar Table",
    status: "Available",
    restaurant: "",
  });
  const [isCreatingTable, setIsCreatingTable] = useState(false);
  const [modalError, setModalError] = useState("");

  const showToast = (message, type = "success") => {
    setToastMessage({ message, type });
    setTimeout(() => {
      setToastMessage(null);
    }, 3500);
  };

  const fetchTablesAndRestaurants = () => {
    setLoading(true);
    Promise.all([tableService.getAll(), restaurantService.getAll()])
      .then(([tablesRes, restRes]) => {
        if (tablesRes.data?.tables) {
          setTables(tablesRes.data.tables);
        }
        if (restRes.data?.restaurants) {
          setRestaurants(restRes.data.restaurants);
          if (restRes.data.restaurants.length > 0) {
            setNewTableData((prev) =>
              prev.restaurant
                ? prev
                : { ...prev, restaurant: restRes.data.restaurants[0]._id }
            );
          }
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
    let cancelled = false;
    Promise.all([tableService.getAll(), restaurantService.getAll()])
      .then(([tablesRes, restRes]) => {
        if (cancelled) return;
        if (tablesRes.data?.tables) {
          setTables(tablesRes.data.tables);
        }
        if (restRes.data?.restaurants) {
          setRestaurants(restRes.data.restaurants);
          if (restRes.data.restaurants.length > 0) {
            setNewTableData((prev) =>
              prev.restaurant
                ? prev
                : { ...prev, restaurant: restRes.data.restaurants[0]._id }
            );
          }
        }
      })
      .catch((err) => {
        console.error("Error fetching tables & restaurants:", err);
      })
      .finally(() => {
        if (!cancelled) {
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // Handle changing table state/status (Available, Reserved, Occupied, Maintenance)
  const handleStateChange = async (tableId, newStatus) => {
    setUpdatingTableId(tableId);
    try {
      const response = await tableService.updateStatus(tableId, newStatus);
      const updatedTable = response.data.table;

      // Update table state locally in list
      setTables((prev) =>
        prev.map((t) => (t._id === tableId ? { ...t, status: newStatus } : t))
      );

      showToast(
        `Table #${updatedTable.tableNumber} status changed to ${newStatus}!`,
        "success"
      );
    } catch (err) {
      console.error("Failed to update table status:", err);
      showToast(
        err.response?.data?.message || "Failed to update table state. Try again.",
        "error"
      );
    } finally {
      setUpdatingTableId(null);
    }
  };

  // Handle creating a new table
  const handleCreateTableSubmit = async (e) => {
    e.preventDefault();
    setIsCreatingTable(true);
    setModalError("");

    try {
      const response = await tableService.create({
        ...newTableData,
        tableNumber: Number(newTableData.tableNumber),
        capacity: Number(newTableData.capacity),
      });

      setTables((prev) => [...prev, response.data.table]);
      showToast(
        `Table #${newTableData.tableNumber} (${newTableData.location}) added successfully!`,
        "success"
      );
      setIsAddModalOpen(false);
      setNewTableData((prev) => ({
        ...prev,
        tableNumber: "",
        capacity: 2,
        location: "Bar Table",
      }));
    } catch (err) {
      console.error("Failed to create table:", err);
      setModalError(
        err.response?.data?.message || "Failed to create table. Check table number."
      );
    } finally {
      setIsCreatingTable(false);
    }
  };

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

      // Search (restaurant name, city, or table number)
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const restName = rest?.name?.toLowerCase() || "";
        const restCity = rest?.city?.toLowerCase() || "";
        const tableNum = String(table.tableNumber);
        const loc = table.location?.toLowerCase() || "";
        if (
          !restName.includes(query) &&
          !restCity.includes(query) &&
          !tableNum.includes(query) &&
          !loc.includes(query)
        ) {
          return false;
        }
      }

      // Location / Ambience filter
      if (selectedLocation !== "All") {
        if (selectedLocation === "Bar") {
          if (!table.location?.toLowerCase().includes("bar")) return false;
        } else if (
          !table.location?.toLowerCase().includes(selectedLocation.toLowerCase())
        ) {
          return false;
        }
      }

      // Status / State filter
      if (selectedStatus !== "All" && table.status !== selectedStatus) {
        return false;
      }

      // Capacity filter
      if (selectedCapacity !== "All" && table.capacity < Number(selectedCapacity)) {
        return false;
      }

      return true;
    });
  }, [
    tables,
    restaurantMap,
    searchQuery,
    selectedLocation,
    selectedStatus,
    selectedCapacity,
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

  // Metrics
  const availableCount = tables.filter((t) => t.status === "Available").length;
  const occupiedCount = tables.filter((t) => t.status === "Occupied").length;
  const reservedCount = tables.filter((t) => t.status === "Reserved").length;
  const barTables = tables.filter((t) => t.location?.toLowerCase().includes("bar"));
  const availableBarTables = barTables.filter((t) => t.status === "Available").length;

  const getStatusBadge = (status) => {
    switch (status) {
      case "Available":
        return "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 border-emerald-300/60 dark:border-emerald-800";
      case "Occupied":
        return "bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300 border-rose-300/60 dark:border-rose-800";
      case "Reserved":
        return "bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 border-amber-300/60 dark:border-amber-800";
      case "Maintenance":
        return "bg-gray-200 dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-700";
      default:
        return "bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300";
    }
  };

  const isBar = (loc) => loc?.toLowerCase().includes("bar");

  if (!user || user.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#f8f9fa] dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col">
        <Navbar />
        <main className="flex-1 max-w-md mx-auto px-4 py-24 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mb-4 shadow-xs">
            <ShieldAlert className="w-8 h-8" />
          </div>
          <h1 className="text-2xl font-black tracking-tight text-gray-900 dark:text-white">
            Admin Access Required
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
            Table management, seating floor plans, and table status controls are only accessible to restaurant administrators.
          </p>
          <Link
            to="/"
            className="mt-6 px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md shadow-red-600/20 transition cursor-pointer"
          >
            Back to Home
          </Link>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-200">
      <Navbar />

      {/* Floating Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 animate-in fade-in slide-in-from-bottom-5 duration-200">
          <div
            className={`px-4 py-3 rounded-2xl shadow-xl border flex items-center gap-2.5 text-xs font-bold ${
              toastMessage.type === "success"
                ? "bg-emerald-600 text-white border-emerald-500 shadow-emerald-600/30"
                : "bg-rose-600 text-white border-rose-500 shadow-rose-600/30"
            }`}
          >
            {toastMessage.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0" />
            )}
            <span>{toastMessage.message}</span>
          </div>
        </div>
      )}

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-8">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 mb-1">
              <Armchair className="w-3.5 h-3.5" />
              <span>Live Table Manager & Seating Directory</span>
            </div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Interactive Table Section
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">
              View seating layouts, modify live table states (Available, Reserved, Occupied), and reserve dining desks.
            </p>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Table</span>
            </button>

            <button
              type="button"
              onClick={fetchTablesAndRestaurants}
              className="p-2.5 rounded-xl bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800 transition cursor-pointer"
              title="Refresh tables"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin text-red-600" : ""}`} />
            </button>
          </div>
        </div>

        {/* Live Metrics Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs">
            <p className="text-xs text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">
              Total Tables
            </p>
            <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">
              {tables.length}
            </p>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 inline-block">
              Across all partner spots
            </span>
          </div>

          <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs">
            <p className="text-xs text-emerald-600 dark:text-emerald-400 font-bold uppercase tracking-wider flex items-center gap-1">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping inline-block" />
              Available Tables
            </p>
            <p className="text-2xl font-black text-emerald-600 dark:text-emerald-400 mt-1">
              {availableCount}
            </p>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 inline-block">
              Ready for immediate seating
            </span>
          </div>

          {/* Special Bar Table Metric */}
          <div
            onClick={() => setSelectedLocation(selectedLocation === "Bar" ? "All" : "Bar")}
            className={`p-4 rounded-2xl border shadow-xs cursor-pointer transition ${
              selectedLocation === "Bar"
                ? "bg-amber-50/80 dark:bg-amber-950/40 border-amber-300 dark:border-amber-700"
                : "bg-white dark:bg-gray-900 border-gray-200/80 dark:border-gray-800 hover:border-amber-400"
            }`}
          >
            <p className="text-xs text-amber-700 dark:text-amber-300 font-bold uppercase tracking-wider flex items-center gap-1.5">
              <Wine className="w-3.5 h-3.5 text-amber-500" />
              Bar Tables
            </p>
            <p className="text-2xl font-black text-gray-900 dark:text-white mt-1">
              {availableBarTables} <span className="text-sm font-normal text-gray-400">/ {barTables.length}</span>
            </p>
            <span className="text-[11px] text-amber-700 dark:text-amber-400 mt-0.5 inline-block font-semibold">
              {selectedLocation === "Bar" ? "Filtering active (Click to reset)" : "Click to view Bar Tables only"}
            </span>
          </div>

          <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs">
            <p className="text-xs text-rose-600 dark:text-rose-400 font-bold uppercase tracking-wider">
              Occupied & Reserved
            </p>
            <p className="text-2xl font-black text-rose-600 dark:text-rose-400 mt-1">
              {occupiedCount + reservedCount}
            </p>
            <span className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 inline-block">
              {occupiedCount} dining now, {reservedCount} held
            </span>
          </div>
        </div>

        {/* Ambience Quick Zone Tabs */}
        <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
          {[
            { id: "All", label: "All Ambience", icon: Armchair },
            { id: "Bar", label: "🍸 Bar & High Tables", icon: Wine },
            { id: "Window", label: "🪟 Window Seating", icon: Armchair },
            { id: "Outdoor", label: "🌿 Outdoor / Patio", icon: Armchair },
            { id: "Indoor", label: "🛋️ Indoor Dining", icon: Armchair },
            { id: "Private", label: "👑 Private Dining (PDR)", icon: Sparkles },
          ].map((zone) => {
            const isSelected = selectedLocation === zone.id;
            return (
              <button
                key={zone.id}
                type="button"
                onClick={() => setSelectedLocation(zone.id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition cursor-pointer border ${
                  isSelected
                    ? "bg-red-600 text-white border-red-600 shadow-xs"
                    : "bg-white dark:bg-gray-900 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800"
                }`}
              >
                {zone.label}
              </button>
            );
          })}
        </div>

        {/* Filter & Search Bar */}
        <div className="bg-white dark:bg-gray-900 p-4 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="flex items-center gap-1 text-xs font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mr-1">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              Filter State
            </span>

            {/* Status / State Filter */}
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-800 dark:text-gray-200 outline-none cursor-pointer"
            >
              <option value="All">All States</option>
              <option value="Available">🟢 Available Only</option>
              <option value="Occupied">🔴 Occupied Only</option>
              <option value="Reserved">🟡 Reserved Only</option>
              <option value="Maintenance">⚙️ Maintenance</option>
            </select>

            {/* Min Capacity Filter */}
            <select
              value={selectedCapacity}
              onChange={(e) => setSelectedCapacity(e.target.value)}
              className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-1.5 text-xs font-semibold text-gray-800 dark:text-gray-200 outline-none cursor-pointer"
            >
              <option value="All">Any Group Size</option>
              <option value="2">2+ Seats</option>
              <option value="4">4+ Seats</option>
              <option value="6">6+ Seats</option>
              <option value="8">8+ Seats</option>
            </select>

            {(selectedLocation !== "All" ||
              selectedStatus !== "All" ||
              selectedCapacity !== "All" ||
              searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSelectedLocation("All");
                  setSelectedStatus("All");
                  setSelectedCapacity("All");
                  setSearchQuery("");
                }}
                className="text-xs font-semibold text-red-600 dark:text-red-400 hover:underline px-2 py-1 cursor-pointer"
              >
                Reset filters
              </button>
            )}
          </div>

          {/* Search by Restaurant Name or Table Number */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search table #, restaurant, city..."
              className="w-full pl-8 pr-3 py-1.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-xs text-gray-800 dark:text-gray-100 outline-none placeholder-gray-400"
            />
          </div>
        </div>

        {/* Tables Matrix Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div
                key={n}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-5 animate-pulse h-56"
              />
            ))}
          </div>
        ) : filteredTables.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/80 dark:border-gray-800 p-12 text-center max-w-md mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 flex items-center justify-center mx-auto mb-4 text-2xl">
              🍸
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              No matching tables found
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Try resetting your ambience or state filter, or add a new table.
            </p>
            <button
              type="button"
              onClick={() => {
                setSelectedLocation("All");
                setSelectedStatus("All");
                setSelectedCapacity("All");
                setSearchQuery("");
              }}
              className="mt-5 px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
            >
              Show All Tables
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {filteredTables.map((table) => {
              const isAvailable = table.status === "Available";
              const isBarTable = isBar(table.location);
              const isUpdating = updatingTableId === table._id;
              const rest =
                typeof table.restaurant === "object"
                  ? table.restaurant
                  : restaurantMap[table.restaurant];

              return (
                <div
                  key={table._id}
                  className={`relative bg-white dark:bg-gray-900 rounded-2xl border shadow-xs hover:shadow-xl dark:hover:shadow-black/50 transition-all duration-200 p-5 flex flex-col justify-between ${
                    isBarTable
                      ? "border-amber-200/80 dark:border-amber-900/40 ring-1 ring-amber-400/20"
                      : "border-gray-200/80 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700"
                  }`}
                >
                  <div>
                    {/* Top Row: Table Number + Location Badge */}
                    <div className="flex items-start justify-between gap-2 mb-3">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shadow-xs ${
                            isBarTable
                              ? "bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300"
                              : "bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400"
                          }`}
                        >
                          {isBarTable ? <Wine className="w-5 h-5" /> : `#${table.tableNumber}`}
                        </div>

                        <div>
                          <div className="flex items-center gap-1.5">
                            <h3 className="text-base font-bold text-gray-900 dark:text-white leading-tight">
                              Table {table.tableNumber}
                            </h3>
                            {isBarTable && (
                              <span className="text-[10px] font-extrabold uppercase px-1.5 py-0.2 rounded bg-amber-100 dark:bg-amber-950/80 text-amber-800 dark:text-amber-300">
                                Bar
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-gray-500 dark:text-gray-400 font-medium">
                            {table.location || "Indoor"}
                          </p>
                        </div>
                      </div>

                      {/* Current Status Pill */}
                      <span
                        className={`inline-flex items-center px-2.5 py-1 rounded-full text-[11px] font-bold border ${getStatusBadge(
                          table.status
                        )}`}
                      >
                        {table.status}
                      </span>
                    </div>

                    {/* Restaurant Info */}
                    {rest && (
                      <div className="mt-2.5 pt-2.5 border-t border-gray-100 dark:border-gray-800 space-y-1">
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

                    {/* Capacity Row */}
                    <div className="mt-3 flex items-center justify-between bg-gray-50 dark:bg-gray-800/80 px-3 py-2 rounded-xl text-xs font-semibold text-gray-700 dark:text-gray-300">
                      <span className="flex items-center gap-1.5 text-gray-500 dark:text-gray-400">
                        <Users className="w-3.5 h-3.5" />
                        Seating:
                      </span>
                      <span className="text-gray-900 dark:text-white font-bold">
                        {table.capacity} {isBarTable ? "Bar Stools" : "Guests"}
                      </span>
                    </div>

                    {/* Interactive State / Status Switcher */}
                    <div className="mt-3.5 pt-3 border-t border-gray-100 dark:border-gray-800">
                      <label className="block text-[11px] font-bold text-gray-500 dark:text-gray-400 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                        <span>Change State</span>
                        {isUpdating && (
                          <span className="text-red-600 dark:text-red-400 flex items-center gap-1 text-[10px]">
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            Updating...
                          </span>
                        )}
                      </label>

                      <div className="grid grid-cols-2 gap-1.5">
                        {[
                          { val: "Available", label: "Available", color: "hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400" },
                          { val: "Occupied", label: "Occupied", color: "hover:bg-rose-50 dark:hover:bg-rose-950/40 text-rose-700 dark:text-rose-400" },
                          { val: "Reserved", label: "Reserved", color: "hover:bg-amber-50 dark:hover:bg-amber-950/40 text-amber-700 dark:text-amber-400" },
                          { val: "Maintenance", label: "Repair", color: "hover:bg-gray-100 dark:hover:bg-gray-800 text-gray-600 dark:text-gray-300" },
                        ].map((st) => (
                          <button
                            key={st.val}
                            type="button"
                            disabled={isUpdating}
                            onClick={() => handleStateChange(table._id, st.val)}
                            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition cursor-pointer text-center ${
                              table.status === st.val
                                ? "bg-gray-900 text-white dark:bg-white dark:text-gray-900 border-gray-900 dark:border-white shadow-2xs"
                                : `bg-gray-50 dark:bg-gray-800/80 border-gray-200 dark:border-gray-700 ${st.color}`
                            }`}
                          >
                            {st.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Booking Trigger Footer */}
                  <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center gap-2">
                    {isAvailable ? (
                      <button
                        type="button"
                        onClick={() => handleBookTable(table)}
                        className="w-full py-2 px-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CalendarCheck className="w-3.5 h-3.5" />
                        <span>Reserve This Table</span>
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => handleStateChange(table._id, "Available")}
                        className="w-full py-2 px-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Free Up / Mark Available</span>
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>

      {/* Add Table Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="relative w-full max-w-md bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800 p-6 sm:p-8">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 mb-1">
              <Plus className="w-3.5 h-3.5" />
              <span>Table Creator</span>
            </div>

            <h2 className="text-2xl font-black text-gray-900 dark:text-white">
              Add New Dining Table
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Add a Bar Table or dining desk to a restaurant's inventory.
            </p>

            {modalError && (
              <div className="mt-4 p-3 rounded-xl bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 text-xs font-semibold flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleCreateTableSubmit} className="mt-5 space-y-4">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                  Restaurant
                </label>
                <select
                  value={newTableData.restaurant}
                  onChange={(e) =>
                    setNewTableData((prev) => ({ ...prev, restaurant: e.target.value }))
                  }
                  required
                  className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-100 outline-none focus:border-red-500 cursor-pointer"
                >
                  {restaurants.map((r) => (
                    <option key={r._id} value={r._id}>
                      {r.name} ({r.city})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    Table Number
                  </label>
                  <input
                    type="number"
                    min="1"
                    placeholder="e.g. 9"
                    value={newTableData.tableNumber}
                    onChange={(e) =>
                      setNewTableData((prev) => ({
                        ...prev,
                        tableNumber: e.target.value,
                      }))
                    }
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-100 outline-none focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    Capacity (Seats)
                  </label>
                  <input
                    type="number"
                    min="1"
                    max="30"
                    value={newTableData.capacity}
                    onChange={(e) =>
                      setNewTableData((prev) => ({
                        ...prev,
                        capacity: e.target.value,
                      }))
                    }
                    required
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-100 outline-none focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    Ambience Zone
                  </label>
                  <select
                    value={newTableData.location}
                    onChange={(e) =>
                      setNewTableData((prev) => ({ ...prev, location: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-100 outline-none focus:border-red-500 cursor-pointer"
                  >
                    <option value="Bar Table">🍸 Bar Table</option>
                    <option value="Window">🪟 Window</option>
                    <option value="Outdoor">🌿 Outdoor</option>
                    <option value="Indoor">🛋️ Indoor</option>
                    <option value="Private">👑 Private</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                    Initial State
                  </label>
                  <select
                    value={newTableData.status}
                    onChange={(e) =>
                      setNewTableData((prev) => ({ ...prev, status: e.target.value }))
                    }
                    className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-100 outline-none focus:border-red-500 cursor-pointer"
                  >
                    <option value="Available">🟢 Available</option>
                    <option value="Occupied">🔴 Occupied</option>
                    <option value="Reserved">🟡 Reserved</option>
                    <option value="Maintenance">⚙️ Maintenance</option>
                  </select>
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isCreatingTable}
                  className="w-full py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 dark:disabled:bg-gray-800 text-white font-bold rounded-xl shadow-md transition cursor-pointer"
                >
                  {isCreatingTable ? "Adding Table..." : "Create Table"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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