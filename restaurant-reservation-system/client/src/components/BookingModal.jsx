import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  X,
  Calendar,
  CheckCircle2,
  Sparkles,
  MapPin,
  AlertCircle,
  ChevronRight,
} from "lucide-react";
import { restaurantService, reservationService } from "../services/api";
import { useAuth } from "../context/AuthContext";

export default function BookingModal({
  restaurant,
  isOpen,
  onClose,
  onBookingSuccess = () => {},
}) {
  const navigate = useNavigate();
  const { token } = useAuth();

  // Booking Form State
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedTime, setSelectedTime] = useState("19:30");
  const [numberOfGuests, setNumberOfGuests] = useState(2);
  const [selectedTableId, setSelectedTableId] = useState("");
  const [specialRequest, setSpecialRequest] = useState("");
  const [tables, setTables] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [confirmedBooking, setConfirmedBooking] = useState(null);

  // Quick Date presets
  const today = new Date();
  const tomorrow = new Date();
  tomorrow.setDate(today.getDate() + 1);
  const dayAfter = new Date();
  dayAfter.setDate(today.getDate() + 2);

  const formatDateValue = (d) => d.toISOString().split("T")[0];

  const timeSlots = [
    { label: "12:30 PM", value: "12:30" },
    { label: "01:00 PM", value: "13:00" },
    { label: "01:30 PM", value: "13:30" },
    { label: "02:00 PM", value: "14:00" },
    { label: "07:00 PM", value: "19:00" },
    { label: "07:30 PM", value: "19:30" },
    { label: "08:00 PM", value: "20:00" },
    { label: "08:30 PM", value: "20:30" },
    { label: "09:00 PM", value: "21:00" },
    { label: "09:30 PM", value: "21:30" },
  ];

  const handleClose = useCallback(() => {
    setErrorMsg("");
    setConfirmedBooking(null);
    onClose();
  }, [onClose]);

  // Fetch tables for the restaurant
  useEffect(() => {
    if (!restaurant?._id || !isOpen) return;

    restaurantService
      .getById(restaurant._id)
      .then((res) => {
        if (res.data?.restaurant?.tables) {
          setTables(res.data.restaurant.tables);
        }
      })
      .catch((err) => {
        console.error("Error fetching restaurant tables:", err);
      });
  }, [restaurant?._id, isOpen]);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === "Escape" && isOpen) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, handleClose]);

  if (!isOpen || !restaurant) return null;

  const handleBookingSubmit = async (e) => {
    e.preventDefault();

    if (!token) {
      navigate("/login");
      return;
    }

    setSubmitting(true);
    setErrorMsg("");

    try {
      // Combine date and time
      const dateTimeString = `${selectedDate}T${selectedTime}:00`;

      const payload = {
        restaurant: restaurant._id,
        table: selectedTableId || undefined,
        reservationDate: dateTimeString,
        numberOfGuests: Number(numberOfGuests),
        specialRequest: specialRequest.trim(),
      };

      const response = await reservationService.create(payload);

      setConfirmedBooking(response.data.reservation);
      onBookingSuccess(response.data.reservation);
    } catch (err) {
      console.error("Booking error:", err);
      setErrorMsg(
        err.response?.data?.message ||
          "Could not complete reservation. Please select a different time or table."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const suitableTables = tables.filter((t) => t.capacity >= numberOfGuests);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={handleClose}
    >
      <div
        className="relative w-full max-w-xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800 max-h-[90vh] flex flex-col my-auto transition-colors duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header with Restaurant Mini-Card */}
        <div className="bg-gradient-to-r from-red-600 to-rose-600 p-5 text-white relative shrink-0">
          <button
            type="button"
            onClick={handleClose}
            aria-label="Close modal"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-red-100 text-xs font-semibold uppercase tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Table Reservation</span>
          </div>

          <h2 className="text-2xl font-bold">{restaurant.name}</h2>

          <div className="flex items-center gap-2 mt-1 text-xs text-white/95">
            <MapPin className="w-3.5 h-3.5 text-red-200 shrink-0" />
            <span className="font-bold text-white">{restaurant.city}</span>
            <span className="text-red-200">•</span>
            <span className="truncate">{restaurant.location}</span>
          </div>
        </div>

        {confirmedBooking ? (
          /* Confirmation Success Screen */
          <div className="p-8 text-center flex flex-col items-center overflow-y-auto flex-1">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4 animate-bounce">
              <CheckCircle2 className="w-10 h-10" />
            </div>

            <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
              Booking Confirmed! 🎉
            </h3>

            <p className="text-gray-500 dark:text-gray-400 text-sm mt-1 max-w-sm">
              Your table at <strong className="text-gray-800 dark:text-gray-200">{restaurant.name}</strong> has been secured.
            </p>

            {/* Booking Ticket Card */}
            <div className="w-full mt-6 p-5 bg-gray-50 dark:bg-gray-800/80 rounded-2xl border border-gray-200/80 dark:border-gray-700/80 text-left space-y-3 text-sm">
              <div className="flex justify-between items-center pb-2 border-b border-gray-200 dark:border-gray-700">
                <span className="text-gray-500 dark:text-gray-400 font-medium">Reservation ID</span>
                <span className="font-mono font-bold text-gray-800 dark:text-gray-200">
                  #{confirmedBooking._id?.slice(-6).toUpperCase()}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400 font-medium">Date & Time</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {new Date(confirmedBooking.reservationDate).toLocaleString([], {
                    dateStyle: "medium",
                    timeStyle: "short",
                  })}
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400 font-medium">Guests</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  {confirmedBooking.numberOfGuests} Guests
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400 font-medium">Location</span>
                <span className="font-semibold text-gray-900 dark:text-white truncate max-w-[220px]">
                  {restaurant.city} ({restaurant.location})
                </span>
              </div>

              <div className="flex justify-between items-center">
                <span className="text-gray-500 dark:text-gray-400 font-medium">Table Assigned</span>
                <span className="font-semibold text-gray-900 dark:text-white">
                  Table {confirmedBooking.table?.tableNumber || "Reserved"} (
                  {confirmedBooking.table?.location || "Indoor"})
                </span>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-gray-200 dark:border-gray-700">
                <span className="text-gray-500 dark:text-gray-400 font-medium">Status</span>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300">
                  Confirmed
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-col sm:flex-row gap-3 w-full">
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  navigate("/reservations");
                }}
                className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl shadow-md transition cursor-pointer"
              >
                View in My Bookings
              </button>

              <button
                type="button"
                onClick={handleClose}
                className="py-3 px-6 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-200 font-semibold rounded-xl transition cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        ) : (
          /* Interactive Booking Form */
          <form onSubmit={handleBookingSubmit} className="p-6 space-y-6 overflow-y-auto flex-1">
            {errorMsg && (
              <div className="p-3.5 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-700 dark:text-red-300 rounded-xl text-xs flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMsg}</span>
              </div>
            )}

            {!token && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-xl text-xs text-amber-800 dark:text-amber-200 flex items-center justify-between">
                <span>Please log in to finalize your booking</span>
                <button
                  type="button"
                  onClick={() => navigate("/login")}
                  className="font-bold underline cursor-pointer"
                >
                  Log in now
                </button>
              </div>
            )}

            {/* 1. Date Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                1. Select Date
              </label>
              <div className="grid grid-cols-3 gap-2 mb-2.5">
                {[
                  { label: "Today", date: formatDateValue(today) },
                  { label: "Tomorrow", date: formatDateValue(tomorrow) },
                  { label: "Day After", date: formatDateValue(dayAfter) },
                ].map((preset) => (
                  <button
                    key={preset.date}
                    type="button"
                    onClick={() => setSelectedDate(preset.date)}
                    className={`py-2 px-3 text-xs font-semibold rounded-xl border transition cursor-pointer text-center ${
                      selectedDate === preset.date
                        ? "bg-red-600 text-white border-red-600 shadow-xs"
                        : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="relative">
                <Calendar className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="date"
                  value={selectedDate}
                  min={formatDateValue(today)}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm font-medium text-gray-800 dark:text-gray-100 outline-none focus:border-red-500 focus:bg-white dark:focus:bg-gray-800"
                  required
                />
              </div>
            </div>

            {/* 2. Time Slot Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center justify-between">
                <span>2. Select Time Slot</span>
                <span className="text-[11px] font-medium text-gray-400">
                  Lunch & Dinner
                </span>
              </label>

              <div className="grid grid-cols-5 gap-2">
                {timeSlots.map((slot) => (
                  <button
                    key={slot.value}
                    type="button"
                    onClick={() => setSelectedTime(slot.value)}
                    className={`py-2 text-xs font-semibold rounded-xl border transition cursor-pointer ${
                      selectedTime === slot.value
                        ? "bg-red-600 text-white border-red-600 shadow-xs"
                        : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    {slot.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 3. Number of Guests */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2">
                3. Number of Guests
              </label>
              <div className="flex items-center gap-2">
                {[1, 2, 3, 4, 5, 6, 8].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => {
                      setNumberOfGuests(num);
                      setSelectedTableId(""); // reset manual table pick to recalculate
                    }}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      numberOfGuests === num
                        ? "bg-red-600 text-white border-red-600 shadow-xs"
                        : "bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }`}
                  >
                    {num}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Table Selection */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-2 flex items-center justify-between">
                <span>4. Choose Table & Ambience</span>
                <span className="text-[11px] text-emerald-600 dark:text-emerald-400 font-semibold">
                  {suitableTables.length} tables fit your group
                </span>
              </label>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 max-h-36 overflow-y-auto pr-1">
                {/* Auto-assign option */}
                <button
                  type="button"
                  onClick={() => setSelectedTableId("")}
                  className={`p-2.5 rounded-xl border text-left transition cursor-pointer ${
                    selectedTableId === ""
                      ? "border-red-600 dark:border-red-500 bg-red-50/60 dark:bg-red-950/40 ring-1 ring-red-600"
                      : "border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700"
                  }`}
                >
                  <p className="text-xs font-bold text-gray-900 dark:text-white">
                    ✨ Best Available
                  </p>
                  <p className="text-[11px] text-gray-500 dark:text-gray-400">Auto-allocated</p>
                </button>

                {tables.map((t) => {
                  const isTooSmall = t.capacity < numberOfGuests;
                  return (
                    <button
                      key={t._id}
                      type="button"
                      disabled={isTooSmall}
                      onClick={() => setSelectedTableId(t._id)}
                      className={`p-2.5 rounded-xl border text-left transition ${
                        isTooSmall
                          ? "opacity-40 bg-gray-100 dark:bg-gray-800/40 cursor-not-allowed border-gray-200 dark:border-gray-800"
                          : selectedTableId === t._id
                          ? "border-red-600 dark:border-red-500 bg-red-50/60 dark:bg-red-950/40 ring-1 ring-red-600 cursor-pointer"
                          : "border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 cursor-pointer"
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-900 dark:text-white">
                          Table {t.tableNumber}
                        </span>
                        <span className="text-[10px] bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 px-1.5 py-0.5 rounded-md font-semibold">
                          {t.capacity} seats
                        </span>
                      </div>
                      <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 font-medium">
                        📍 {t.location}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 5. Special Requests */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-1.5">
                Special Requests (Optional)
              </label>
              <input
                type="text"
                value={specialRequest}
                onChange={(e) => setSpecialRequest(e.target.value)}
                placeholder="e.g. Window seat, anniversary, high chair..."
                className="w-full px-3.5 py-2.5 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none focus:border-red-500 focus:bg-white dark:focus:bg-gray-800"
              />
            </div>

            {/* Confirm Submit Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 text-white font-bold rounded-xl shadow-lg shadow-red-600/20 transition flex items-center justify-center gap-2 cursor-pointer"
              >
                {submitting ? (
                  <span>Securing Table...</span>
                ) : (
                  <>
                    <span>Confirm Reservation</span>
                    <ChevronRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
