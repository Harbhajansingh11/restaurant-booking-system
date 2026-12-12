import { useState, useEffect } from "react";
import {
  X,
  Star,
  MapPin,
  Clock,
  ChevronLeft,
  ChevronRight,
  ShieldCheck,
  Armchair,
  Check,
} from "lucide-react";

export default function RestaurantDetailModal({
  restaurant,
  isOpen,
  onClose,
  onBookTable,
}) {
  const [activeImageIndex, setActiveImageIndex] = useState(0);

  // Close on Escape key press
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen || !restaurant) return null;

  const images =
    restaurant.images && restaurant.images.length > 0
      ? restaurant.images
      : ["https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1200&q=80"];

  const availability = restaurant.availability || {
    totalTables: 6,
    availableTables: 4,
    totalSeats: 26,
    availableSeats: 18,
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/70 backdrop-blur-xs animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800 max-h-[88vh] flex flex-col my-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-3.5 right-3.5 z-30 w-8 h-8 rounded-full bg-black/60 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-md transition cursor-pointer shadow-md"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Hero Gallery Slider */}
        <div className="relative h-44 sm:h-52 shrink-0 bg-gray-900">
          <img
            src={images[activeImageIndex]}
            alt={`${restaurant.name} photo`}
            className="w-full h-full object-cover transition-all duration-300"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />

          {/* Carousel Arrows */}
          {images.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setActiveImageIndex((prev) =>
                    prev === 0 ? images.length - 1 : prev - 1
                  )
                }
                className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setActiveImageIndex((prev) =>
                    prev === images.length - 1 ? 0 : prev + 1
                  )
                }
                className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </>
          )}

          {/* Thumbnail preview strip */}
          <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center gap-1.5 overflow-x-auto py-0.5 scrollbar-none">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`relative w-11 h-7.5 rounded-md overflow-hidden shrink-0 border-2 transition cursor-pointer ${
                  activeImageIndex === idx
                    ? "border-red-500 scale-105"
                    : "border-white/50 opacity-70 hover:opacity-100"
                }`}
              >
                <img
                  src={img}
                  alt={`thumb ${idx}`}
                  className="w-full h-full object-cover"
                />
              </button>
            ))}
          </div>
        </div>

        {/* Scrollable Body Details */}
        <div className="p-4 sm:p-6 space-y-4 overflow-y-auto flex-1">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-gray-100 dark:border-gray-800">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[11px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 px-2 py-0.5 rounded-md">
                  {restaurant.category || "Dining Out"}
                </span>
                {restaurant.isPureVeg && (
                  <span className="text-[11px] font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md">
                    Pure Veg
                  </span>
                )}
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-gray-900 dark:text-white leading-tight">
                {restaurant.name}
              </h2>
              <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-0.5 flex flex-wrap items-center gap-1.5 font-medium">
                <span className="font-bold text-red-600 dark:text-red-400">{restaurant.city}</span>
                <span>•</span>
                <span>{restaurant.location}</span>
                {restaurant.tagline && (
                  <>
                    <span>•</span>
                    <span className="italic">{restaurant.tagline}</span>
                  </>
                )}
              </p>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="flex items-center gap-1 bg-emerald-700 text-white text-sm sm:text-base font-bold px-2.5 py-1 rounded-xl shadow-xs">
                <span>{restaurant.rating?.toFixed(1) || "4.5"}</span>
                <Star className="w-3.5 h-3.5 fill-white" />
              </div>
              <div className="text-[11px] text-gray-500 dark:text-gray-400">
                <p className="font-bold text-gray-800 dark:text-gray-200">
                  {restaurant.reviewsCount?.toLocaleString() || "1,200"}+
                </p>
                <p>Dining Reviews</p>
              </div>
            </div>
          </div>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3 sm:p-3.5 bg-gray-50 dark:bg-gray-800/80 rounded-2xl border border-gray-200/60 dark:border-gray-700/80 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-300 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <p className="font-bold text-gray-800 dark:text-gray-200">City & Area</p>
                <p className="font-bold text-gray-900 dark:text-white text-xs truncate">
                  {restaurant.city}
                </p>
                <p className="text-gray-500 dark:text-gray-400 truncate max-w-[150px] text-[11px]">
                  {restaurant.location}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-gray-800 dark:text-gray-200">Timings</p>
                <p className="text-gray-500 dark:text-gray-400 text-[11px]">{restaurant.timings}</p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <Armchair className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-gray-800 dark:text-gray-200">Live Seats</p>
                <p className="text-emerald-700 dark:text-emerald-400 font-semibold text-[11px]">
                  {availability.availableSeats} of {availability.totalSeats} seats free
                </p>
              </div>
            </div>
          </div>

          {/* Address */}
          {restaurant.address && (
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-0.5">
                Complete Address
              </h4>
              <p className="text-xs sm:text-sm text-gray-700 dark:text-gray-300">{restaurant.address}</p>
            </div>
          )}

          {/* Amenities / Features */}
          {restaurant.features && restaurant.features.length > 0 && (
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1.5">
                Features & Amenities
              </h4>
              <div className="flex flex-wrap gap-1.5">
                {restaurant.features.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold"
                  >
                    <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                    {feat}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Live Table Map Summary */}
          <div className="p-3.5 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/60 rounded-2xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs sm:text-sm font-bold text-emerald-950 dark:text-emerald-200">
                  Instant Table Confirmation
                </p>
                <p className="text-[11px] text-emerald-700 dark:text-emerald-400">
                  Zero wait-time with DineEase direct restaurant guarantee
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onClose();
                onBookTable(restaurant);
              }}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md transition cursor-pointer shrink-0"
            >
              Book Table
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
