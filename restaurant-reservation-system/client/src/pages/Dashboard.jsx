import { useEffect, useState, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  CalendarDays,
  Clock,
  Users,
  Armchair,
  Sparkles,
  CheckCircle2,
  XCircle,
  AlertCircle,
  UtensilsCrossed,
  LayoutGrid,
} from "lucide-react";
import {
  restaurantService,
  tableService,
  reservationService,
} from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Dashboard() {
  const navigate = useNavigate();
  const { token, user, logout } = useAuth();

  const [restaurants, setRestaurants] = useState([]);
  const [tables, setTables] = useState([]);
  const [reservations, setReservations] = useState([]);

  // Form State
  const [selectedRestaurant, setSelectedRestaurant] = useState("");
  const [selectedTable, setSelectedTable] = useState("");
  const [reservationDate, setReservationDate] = useState("");
  const [numberOfGuests, setNumberOfGuests] = useState(2);
  const [specialRequest, setSpecialRequest] = useState("");

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState({ type: "", message: "" });

  const fetchData = useCallback(() => {
    return Promise.all([
      restaurantService.getAll(),
      tableService.getAll(),
      reservationService.getMyReservations(),
    ])
      .then(([restRes, tablesRes, resRes]) => {
        if (restRes.data?.restaurants) {
          setRestaurants(restRes.data.restaurants);
          if (!selectedRestaurant && restRes.data.restaurants.length > 0) {
            setSelectedRestaurant(restRes.data.restaurants[0]._id);
          }
        }
        if (tablesRes.data?.tables) {
          setTables(tablesRes.data.tables);
        }
        if (resRes.data?.reservations) {
          setReservations(resRes.data.reservations);
        }
      })
      .catch((error) => {
        console.error("Dashboard data error:", error);
        if (error.response?.status === 401) {
          logout();
          navigate("/login");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [logout, navigate, selectedRestaurant]);

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchData();
  }, [token, navigate, fetchData]);

  const handleReservation = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFeedback({ type: "", message: "" });

    try {
      await reservationService.create({
        restaurant: selectedRestaurant || undefined,
        table: selectedTable || undefined,
        reservationDate,
        numberOfGuests: Number(numberOfGuests),
        specialRequest,
      });

      setFeedback({
        type: "success",
        message: "Table reserved successfully! Check your bookings below.",
      });

      setSelectedTable("");
      setReservationDate("");
      setNumberOfGuests(2);
      setSpecialRequest("");

      fetchData();
    } catch (error) {
      console.error("Reservation error:", error);
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Failed to create reservation",
      });
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelReservation = async (reservationId) => {
    if (!window.confirm("Are you sure you want to cancel this reservation?")) {
      return;
    }

    try {
      await reservationService.cancel(reservationId);
      setFeedback({
        type: "success",
        message: "Reservation cancelled successfully.",
      });
      fetchData();
    } catch (error) {
      console.error("Cancel reservation error:", error);
      setFeedback({
        type: "error",
        message:
          error.response?.data?.message || "Failed to cancel reservation",
      });
    }
  };

  const now = new Date();
  const upcomingCount = reservations.filter(
    (r) => new Date(r.reservationDate) >= now && r.status !== "Cancelled"
  ).length;

  const filteredTables = selectedRestaurant
    ? tables.filter(
        (t) =>
          !t.restaurant ||
          t.restaurant === selectedRestaurant ||
          t.restaurant?._id === selectedRestaurant
      )
    : tables;

  if (loading) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] dark:bg-gray-950 flex flex-col">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin" />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full space-y-10">
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              Welcome back, {user?.name || "Foodie"}! 👋
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">
              Manage your tables, quick reservations, and dining stats in one place.
            </p>
          </div>

          <div className="flex items-center gap-3">
            {user?.role === "admin" ? (
              <Link
                to="/tables"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-800 text-xs font-bold rounded-xl shadow-xs text-gray-800 dark:text-gray-200 transition"
              >
                <LayoutGrid className="w-4 h-4 text-red-500" />
                <span>Manage Tables (Admin)</span>
              </Link>
            ) : (
              <Link
                to="/reservations"
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-800 text-xs font-bold rounded-xl shadow-xs text-gray-800 dark:text-gray-200 transition"
              >
                <CalendarDays className="w-4 h-4 text-red-500" />
                <span>My Bookings</span>
              </Link>
            )}
            <Link
              to="/"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>Explore Restaurants</span>
            </Link>
          </div>
        </div>

        {/* Feedback Alert */}
        {feedback.message && (
          <div
            className={`p-4 rounded-2xl border text-xs font-semibold flex items-center gap-2 ${
              feedback.type === "success"
                ? "bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300"
                : "bg-red-50 dark:bg-red-950/40 border-red-200 dark:border-red-800/60 text-red-800 dark:text-red-300"
            }`}
          >
            {feedback.type === "success" ? (
              <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="w-4 h-4 shrink-0 text-red-600 dark:text-red-400" />
            )}
            <span>{feedback.message}</span>
          </div>
        )}

        {/* Stat Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Total Bookings
              </span>
              <div className="w-9 h-9 rounded-xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center">
                <CalendarDays className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-gray-900 dark:text-white mt-3">
              {reservations.length}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Lifetime bookings made</p>
          </div>

          <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Upcoming Dinners
              </span>
              <div className="w-9 h-9 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                <Clock className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-emerald-600 dark:text-emerald-400 mt-3">
              {upcomingCount}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Confirmed tables waiting</p>
          </div>

          <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Partner Restaurants
              </span>
              <div className="w-9 h-9 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                <Sparkles className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-gray-900 dark:text-white mt-3">
              {restaurants.length}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Curated dining spots</p>
          </div>

          <div className="bg-white dark:bg-gray-900 p-5 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400">
                Tables Tracked
              </span>
              <div className="w-9 h-9 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 flex items-center justify-center">
                <Armchair className="w-4 h-4" />
              </div>
            </div>
            <p className="text-3xl font-black text-gray-900 dark:text-white mt-3">
              {tables.length}
            </p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">Live restaurant tables</p>
          </div>
        </div>

        {/* Quick Table Booking Panel */}
        <section className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/80 dark:border-gray-800 shadow-xs p-6 sm:p-8">
          <div className="max-w-2xl mb-6">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 mb-1">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Instant Desk Booking</span>
            </div>
            <h2 className="text-2xl font-black text-gray-900 dark:text-white">
              Reserve a Table Directly
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Need a quick booking? Fill in your reservation requirements below.
            </p>
          </div>

          <form
            onSubmit={handleReservation}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
          >
            {/* Restaurant Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                Select Restaurant
              </label>
              <select
                value={selectedRestaurant}
                onChange={(e) => setSelectedRestaurant(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-100 outline-none focus:border-red-500 cursor-pointer"
              >
                <option value="">Choose restaurant</option>
                {restaurants.map((r) => (
                  <option key={r._id} value={r._id}>
                    {r.name} ({r.city})
                  </option>
                ))}
              </select>
            </div>

            {/* Table Selector */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                Select Table
              </label>
              <select
                value={selectedTable}
                onChange={(e) => setSelectedTable(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-100 outline-none focus:border-red-500 cursor-pointer"
              >
                <option value="">✨ Auto Allocate Best Table</option>
                {filteredTables.map((table) => (
                  <option
                    key={table._id}
                    value={table._id}
                    disabled={table.status !== "Available"}
                  >
                    Table {table.tableNumber} - {table.capacity} guests ({table.location})
                  </option>
                ))}
              </select>
            </div>

            {/* Date & Time */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                Date & Time
              </label>
              <input
                type="datetime-local"
                value={reservationDate}
                onChange={(e) => setReservationDate(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-100 outline-none focus:border-red-500"
              />
            </div>

            {/* Guests */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                Number of Guests
              </label>
              <input
                type="number"
                min="1"
                max="20"
                value={numberOfGuests}
                onChange={(e) => setNumberOfGuests(e.target.value)}
                required
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-100 outline-none focus:border-red-500"
              />
            </div>

            {/* Special Request */}
            <div className="lg:col-span-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                Special Request (Optional)
              </label>
              <input
                type="text"
                value={specialRequest}
                onChange={(e) => setSpecialRequest(e.target.value)}
                placeholder="Window seat, anniversary celebration, high chair..."
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:border-red-500"
              />
            </div>

            {/* Submit */}
            <div className="lg:col-span-3 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 dark:disabled:bg-gray-800 text-white font-bold rounded-xl shadow-md transition cursor-pointer"
              >
                {submitting ? "Confirming..." : "Confirm Quick Reservation"}
              </button>
            </div>
          </form>
        </section>

        {/* Recent Reservations Table */}
        <section className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/80 dark:border-gray-800 shadow-xs p-6 sm:p-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-gray-900 dark:text-white">
                Recent Bookings
              </h2>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                Latest dining reservations made from your account
              </p>
            </div>

            <Link
              to="/reservations"
              className="text-xs font-bold text-red-600 dark:text-red-400 hover:underline"
            >
              View all bookings →
            </Link>
          </div>

          {reservations.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-xs text-gray-500 dark:text-gray-400">
                You haven't made any reservations yet.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-gray-100 dark:border-gray-800 text-gray-400 dark:text-gray-500 font-bold uppercase tracking-wider">
                    <th className="pb-3">Restaurant</th>
                    <th className="pb-3">Date & Time</th>
                    <th className="pb-3">Guests</th>
                    <th className="pb-3">Table</th>
                    <th className="pb-3">Status</th>
                    <th className="pb-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800 font-medium">
                  {reservations.slice(0, 5).map((res) => {
                    const isCancelled = res.status === "Cancelled";
                    return (
                      <tr key={res._id} className="hover:bg-gray-50/50 dark:hover:bg-gray-800/40 transition">
                        <td className="py-3.5 text-gray-900 dark:text-white font-bold">
                          {res.restaurant?.name || "Restaurant"}
                        </td>
                        <td className="py-3.5 text-gray-700 dark:text-gray-300">
                          {new Date(res.reservationDate).toLocaleString([], {
                            dateStyle: "short",
                            timeStyle: "short",
                          })}
                        </td>
                        <td className="py-3.5 text-gray-700 dark:text-gray-300">
                          {res.numberOfGuests}
                        </td>
                        <td className="py-3.5 text-gray-700 dark:text-gray-300">
                          Table {res.table?.tableNumber || "Auto"} ({res.table?.location || "Indoor"})
                        </td>
                        <td className="py-3.5">
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold ${
                              isCancelled
                                ? "bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300"
                                : "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300"
                            }`}
                          >
                            {res.status}
                          </span>
                        </td>
                        <td className="py-3.5 text-right">
                          {!isCancelled && (
                            <button
                              type="button"
                              onClick={() => handleCancelReservation(res._id)}
                              className="text-xs text-rose-600 dark:text-rose-400 hover:underline font-semibold cursor-pointer"
                            >
                              Cancel
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}