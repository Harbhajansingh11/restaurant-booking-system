import { useState } from "react";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto bg-black/70 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-3xl bg-white dark:bg-gray-900 rounded-3xl shadow-2xl overflow-hidden border border-gray-100 dark:border-gray-800 my-8"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Hero Gallery Slider */}
        <div className="relative h-64 sm:h-80 bg-gray-900">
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
          <div className="absolute bottom-3 left-4 right-4 flex items-center gap-2 overflow-x-auto py-1">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIndex(idx)}
                className={`relative w-14 h-10 rounded-lg overflow-hidden shrink-0 border-2 transition cursor-pointer ${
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

        {/* Body Details */}
        <div className="p-6 sm:p-8 space-y-6 max-h-[60vh] overflow-y-auto">
          {/* Header Row */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-gray-100 dark:border-gray-800">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold uppercase tracking-wider text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/50 px-2 py-0.5 rounded-md">
                  {restaurant.category || "Dining Out"}
                </span>
                {restaurant.isPureVeg && (
                  <span className="text-xs font-bold bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 px-2 py-0.5 rounded-md">
                    Pure Veg
                  </span>
                )}
              </div>
              <h2 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">
                {restaurant.name}
              </h2>
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                {restaurant.tagline || restaurant.cuisines?.join(" • ")}
              </p>
            </div>

            {/* Rating */}
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1 bg-emerald-700 text-white text-base font-bold px-3 py-1 rounded-xl shadow-xs">
                <span>{restaurant.rating?.toFixed(1) || "4.5"}</span>
                <Star className="w-4 h-4 fill-white" />
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400">
                <p className="font-bold text-gray-800 dark:text-gray-200">
                  {restaurant.reviewsCount?.toLocaleString() || "1,200"}+
                </p>
                <p>Dining Reviews</p>
              </div>
            </div>
          </div>

          {/* Quick Info Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-800/80 rounded-2xl border border-gray-200/60 dark:border-gray-700/80 text-xs">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-red-100 dark:bg-red-950/80 text-red-600 dark:text-red-300 flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-gray-800 dark:text-gray-200">Location</p>
                <p className="text-gray-500 dark:text-gray-400 truncate max-w-[150px]">
                  {restaurant.location}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300 flex items-center justify-center shrink-0">
                <Clock className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-gray-800 dark:text-gray-200">Timings</p>
                <p className="text-gray-500 dark:text-gray-400">{restaurant.timings}</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300 flex items-center justify-center shrink-0">
                <Armchair className="w-4 h-4" />
              </div>
              <div>
                <p className="font-bold text-gray-800 dark:text-gray-200">Live Seats</p>
                <p className="text-emerald-700 dark:text-emerald-400 font-semibold">
                  {availability.availableSeats} of {availability.totalSeats} seats free
                </p>
              </div>
            </div>
          </div>

          {/* Address */}
          {restaurant.address && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-1">
                Complete Address
              </h4>
              <p className="text-sm text-gray-700 dark:text-gray-300">{restaurant.address}</p>
            </div>
          )}

          {/* Amenities / Features */}
          {restaurant.features && restaurant.features.length > 0 && (
            <div>
              <h4 className="text-xs font-bold uppercase tracking-wider text-gray-400 dark:text-gray-500 mb-2">
                Features & Amenities
              </h4>
              <div className="flex flex-wrap gap-2">
                {restaurant.features.map((feat) => (
                  <span
                    key={feat}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-semibold"
                  >
                    <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    {feat}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Live Table Map Summary */}
          <div className="p-4 bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/60 dark:border-emerald-800/60 rounded-2xl flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold text-emerald-950 dark:text-emerald-200">
                  Instant Table Confirmation
                </p>
                <p className="text-xs text-emerald-700 dark:text-emerald-400">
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
              className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-bold rounded-xl shadow-md transition cursor-pointer shrink-0"
            >
              Book Table Now
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
