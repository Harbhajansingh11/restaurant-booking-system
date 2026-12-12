import { useState, useEffect, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import Navbar from "../components/Navbar";
import {
  CalendarDays,
  Clock,
  Users,
  MapPin,
  CheckCircle2,
  XCircle,
  UtensilsCrossed,
  ArrowRight,
  Armchair,
} from "lucide-react";
import { reservationService } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function Reservations() {
  const navigate = useNavigate();
  const { token, logout } = useAuth();

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(Boolean(token));
  const [activeTab, setActiveTab] = useState("upcoming");
  const [cancellingId, setCancellingId] = useState(null);

  const fetchReservations = useCallback(() => {
    if (!token) {
      return Promise.resolve();
    }

    return reservationService
      .getMyReservations()
      .then((res) => {
        if (res.data?.reservations) {
          setReservations(res.data.reservations);
        }
      })
      .catch((err) => {
        console.error("Error loading reservations:", err);
        if (err.response?.status === 401) {
          logout();
          navigate("/login");
        }
      })
      .finally(() => {
        setLoading(false);
      });
  }, [token, navigate, logout]);

  useEffect(() => {
    fetchReservations();
  }, [fetchReservations]);

  const handleCancel = async (reservationId) => {
    if (!window.confirm("Are you sure you want to cancel this reservation?")) {
      return;
    }

    setCancellingId(reservationId);
    try {
      await reservationService.cancel(reservationId);
      fetchReservations();
    } catch (err) {
      console.error("Failed to cancel reservation:", err);
      alert(err.response?.data?.message || "Could not cancel reservation.");
    } finally {
      setCancellingId(null);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen bg-[#f8f9fa] dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-200">
        <Navbar />
        <div className="flex-1 max-w-md mx-auto px-4 py-16 text-center flex flex-col items-center justify-center">
          <div className="w-16 h-16 rounded-2xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mb-4">
            <CalendarDays className="w-8 h-8" />
          </div>
          <h2 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight">
            Sign In to View Bookings
          </h2>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">
            Track your reserved tables, view dining receipts, and manage your restaurant bookings.
          </p>
          <div className="mt-6 flex gap-3 w-full">
            <Link
              to="/login"
              className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md text-center transition cursor-pointer"
            >
              Log In
            </Link>
            <Link
              to="/register"
              className="flex-1 py-3 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 font-bold rounded-xl text-center transition cursor-pointer"
            >
              Sign Up
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const now = new Date();
  const upcomingReservations = reservations.filter((r) => {
    const resDate = new Date(r.reservationDate);
    return resDate >= now && r.status !== "Cancelled";
  });

  const pastAndCancelled = reservations.filter((r) => {
    const resDate = new Date(r.reservationDate);
    return resDate < now || r.status === "Cancelled";
  });

  const displayedList =
    activeTab === "upcoming" ? upcomingReservations : pastAndCancelled;

  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 w-full">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-gray-900 dark:text-white tracking-tight">
              My Table Reservations
            </h1>
            <p className="text-sm text-gray-500 dark:text-gray-400 mt-1 font-medium">
              Manage your upcoming visits and past dining experiences
            </p>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-2 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
          >
            <UtensilsCrossed className="w-4 h-4" />
            <span>Book Another Table</span>
          </Link>
        </div>

        {/* Tab Switcher */}
        <div className="flex items-center gap-2 border-b border-gray-200 dark:border-gray-800 mb-8 text-sm font-bold">
          <button
            type="button"
            onClick={() => setActiveTab("upcoming")}
            className={`pb-3 border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === "upcoming"
                ? "border-red-600 dark:border-red-500 text-red-600 dark:text-red-500"
                : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <span>Upcoming Reservations</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                activeTab === "upcoming"
                  ? "bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"
              }`}
            >
              {upcomingReservations.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("past")}
            className={`pb-3 border-b-2 transition cursor-pointer flex items-center gap-2 ${
              activeTab === "past"
                ? "border-red-600 dark:border-red-500 text-red-600 dark:text-red-500"
                : "border-transparent text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white"
            }`}
          >
            <span>Past & Cancelled</span>
            <span
              className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                activeTab === "past"
                  ? "bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400"
                  : "bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300"
              }`}
            >
              {pastAndCancelled.length}
            </span>
          </button>
        </div>

        {/* Reservations List */}
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div
                key={n}
                className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/60 dark:border-gray-800 p-6 animate-pulse h-36"
              />
            ))}
          </div>
        ) : displayedList.length === 0 ? (
          <div className="bg-white dark:bg-gray-900 rounded-3xl border border-gray-200/70 dark:border-gray-800 p-12 text-center max-w-md mx-auto shadow-xs">
            <div className="w-16 h-16 rounded-2xl bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 flex items-center justify-center mx-auto mb-4">
              <CalendarDays className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
              No {activeTab} bookings
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 max-w-xs mx-auto">
              {activeTab === "upcoming"
                ? "You don't have any active table bookings right now. Reserve a table at top restaurants in your city."
                : "No past dining history found."}
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
            >
              <span>Explore Restaurants</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {displayedList.map((res) => {
              const resDate = new Date(res.reservationDate);
              const isCancelled = res.status === "Cancelled";
              const restaurant = res.restaurant;
              const defaultImg =
                "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=400&q=80";

              return (
                <div
                  key={res._id}
                  className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-xs hover:shadow-md dark:hover:shadow-black/50 transition p-5 flex flex-col md:flex-row md:items-center justify-between gap-5"
                >
                  {/* Left Column: Image & Info */}
                  <div className="flex items-start gap-4">
                    <img
                      src={
                        restaurant?.images && restaurant.images.length > 0
                          ? restaurant.images[0]
                          : defaultImg
                      }
                      alt={restaurant?.name || "Restaurant"}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover shrink-0 bg-gray-100 dark:bg-gray-800 border border-gray-100 dark:border-gray-800"
                    />

                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                          {restaurant?.name || "Restaurant"}
                        </h3>
                        <span
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold ${
                            isCancelled
                              ? "bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300"
                              : "bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300"
                          }`}
                        >
                          {isCancelled ? (
                            <>
                              <XCircle className="w-3 h-3" /> Cancelled
                            </>
                          ) : (
                            <>
                              <CheckCircle2 className="w-3 h-3" /> Confirmed
                            </>
                          )}
                        </span>
                      </div>

                      {(restaurant?.location || restaurant?.city) && (
                        <p className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1.5 font-medium">
                          <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          {restaurant.city && (
                            <span className="font-bold text-gray-800 dark:text-gray-200">
                              {restaurant.city}
                            </span>
                          )}
                          {restaurant.city && restaurant.location && <span>•</span>}
                          {restaurant.location && (
                            <span className="truncate">{restaurant.location}</span>
                          )}
                        </p>
                      )}

                      {/* Meta Grid */}
                      <div className="pt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-700 dark:text-gray-300 font-medium">
                        <span className="flex items-center gap-1 text-gray-900 dark:text-gray-100 font-semibold">
                          <Clock className="w-3.5 h-3.5 text-red-500" />
                          {resDate.toLocaleString([], {
                            dateStyle: "medium",
                            timeStyle: "short",
                          })}
                        </span>

                        <span className="flex items-center gap-1">
                          <Users className="w-3.5 h-3.5 text-gray-400" />
                          {res.numberOfGuests} Guests
                        </span>

                        <span className="flex items-center gap-1">
                          <Armchair className="w-3.5 h-3.5 text-gray-400" />
                          Table {res.table?.tableNumber || "Auto"} (
                          {res.table?.location || "Indoor"})
                        </span>
                      </div>

                      {res.specialRequest && (
                        <p className="text-[11px] text-gray-500 dark:text-gray-400 italic mt-1">
                          Note: "{res.specialRequest}"
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  <div className="flex items-center gap-3 shrink-0 pt-3 md:pt-0 border-t md:border-t-0 border-gray-100 dark:border-gray-800">
                    <span className="text-xs font-mono text-gray-400 dark:text-gray-500">
                      ID: #{res._id.slice(-6).toUpperCase()}
                    </span>

                    {!isCancelled && activeTab === "upcoming" && (
                      <button
                        type="button"
                        disabled={cancellingId === res._id}
                        onClick={() => handleCancel(res._id)}
                        className="px-4 py-2 bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-900/60 text-rose-700 dark:text-rose-300 text-xs font-bold rounded-xl transition cursor-pointer disabled:opacity-50"
                      >
                        {cancellingId === res._id ? "Cancelling..." : "Cancel Booking"}
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}