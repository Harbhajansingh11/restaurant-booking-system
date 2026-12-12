import { useState } from "react";
import {
  Star,
  MapPin,
  ChevronLeft,
  ChevronRight,
  Armchair,
  CalendarCheck,
  Sparkles,
  Heart,
  Clock,
} from "lucide-react";

export default function RestaurantCard({
  restaurant,
  onBookTable = () => {},
  onViewDetails = () => {},
}) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isFavorite, setIsFavorite] = useState(false);

  const images =
    restaurant.images && restaurant.images.length > 0
      ? restaurant.images
      : [
          "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=1000&q=80",
        ];

  const handlePrevImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const handleNextImage = (e) => {
    e.stopPropagation();
    setCurrentImageIndex((prev) => (prev === images.length - 1 ? 0 : prev + 1));
  };

  const handleDotClick = (e, index) => {
    e.stopPropagation();
    setCurrentImageIndex(index);
  };

  const availability = restaurant.availability || {
    availableSeats: 16,
    totalSeats: 24,
    availableTables: 4,
    totalTables: 6,
  };

  const isLowSeats = availability.availableSeats <= 4;
  const isSoldOut = availability.availableSeats === 0;

  return (
    <article
      onClick={() => onViewDetails(restaurant)}
      className="group bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 hover:border-gray-300 dark:hover:border-gray-700 shadow-xs hover:shadow-xl dark:hover:shadow-black/60 transition-all duration-300 overflow-hidden flex flex-col cursor-pointer"
    >
      {/* Sliding Image Carousel Section */}
      <div className="relative w-full h-54 sm:h-58 overflow-hidden bg-gray-100 dark:bg-gray-800">
        <img
          src={images[currentImageIndex]}
          alt={`${restaurant.name} photo ${currentImageIndex + 1}`}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-103"
        />

        {/* Gradient Overlay for badges readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

        {/* Offer / Featured Tag / City Badge */}
        <div className="absolute top-3 left-3 flex flex-col gap-1 z-10">
          {restaurant.city && (
            <span className="inline-flex items-center gap-1 bg-black/65 backdrop-blur-md text-white text-[11px] font-bold px-2.5 py-0.5 rounded-lg border border-white/20 shadow-xs w-max">
              <MapPin className="w-3 h-3 text-red-400 shrink-0" />
              <span>{restaurant.city}</span>
            </span>
          )}
          {restaurant.offer && (
            <span className="inline-flex items-center gap-1 bg-red-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow-md uppercase tracking-wider">
              <Sparkles className="w-3 h-3" />
              {restaurant.offer}
            </span>
          )}
          {restaurant.isPureVeg && (
            <span className="inline-flex items-center bg-emerald-600 text-white text-[11px] font-bold px-2 py-0.5 rounded-md shadow-xs w-max">
              Pure Veg
            </span>
          )}
        </div>

        {/* Favorite Icon */}
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setIsFavorite(!isFavorite);
          }}
          aria-label="Save to favorites"
          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 backdrop-blur-md flex items-center justify-center text-white hover:bg-black/60 transition z-10 cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              isFavorite ? "fill-red-500 text-red-500" : "text-white"
            }`}
          />
        </button>

        {/* Carousel Prev & Next Controls */}
        {images.length > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevImage}
              aria-label="Previous image"
              className="absolute left-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 z-10 backdrop-blur-xs cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextImage}
              aria-label="Next image"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 z-10 backdrop-blur-xs cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Indicator Dots */}
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
              {images.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={(e) => handleDotClick(e, idx)}
                  aria-label={`Go to slide ${idx + 1}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    currentImageIndex === idx
                      ? "w-5 bg-white shadow-xs"
                      : "w-1.5 bg-white/60 hover:bg-white/90"
                  }`}
                />
              ))}
            </div>
          </>
        )}

        {/* Timings bottom chip */}
        {restaurant.timings && (
          <div className="absolute bottom-2.5 left-3 flex items-center gap-1 text-[11px] text-white/90 font-medium">
            <Clock className="w-3 h-3 text-red-400" />
            <span>{restaurant.timings}</span>
          </div>
        )}
      </div>

      {/* Restaurant Meta Details */}
      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          {/* Title & Rating */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg font-bold text-gray-900 dark:text-gray-100 group-hover:text-red-600 dark:group-hover:text-red-400 transition-colors line-clamp-1">
              {restaurant.name}
            </h3>

            {/* Rating Badge */}
            <div className="shrink-0 flex items-center gap-1 bg-emerald-700 text-white text-xs font-bold px-2 py-0.5 rounded-md shadow-xs">
              <span>{restaurant.rating?.toFixed(1) || "4.3"}</span>
              <Star className="w-3 h-3 fill-white" />
            </div>
          </div>

          {/* Cuisines & Price */}
          <div className="mt-1.5 flex items-center justify-between text-xs text-gray-500 dark:text-gray-400">
            <p className="truncate max-w-[65%] font-medium">
              {restaurant.cuisines?.join(", ") || "Multi-Cuisine"}
            </p>
            <p className="font-semibold text-gray-700 dark:text-gray-300">
              ₹{restaurant.costForTwo} for two
            </p>
          </div>

          {/* Location with City & Area */}
          <div className="mt-2 flex items-center gap-1.5 text-xs text-gray-600 dark:text-gray-300">
            <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0" />
            <span className="font-bold text-gray-900 dark:text-white shrink-0">
              {restaurant.city}
            </span>
            {restaurant.location && (
              <>
                <span className="text-gray-300 dark:text-gray-600 font-bold">•</span>
                <span className="truncate text-gray-500 dark:text-gray-400 font-medium">
                  {restaurant.location}
                </span>
              </>
            )}
          </div>
        </div>

        {/* Live Availability Banner & Booking Trigger */}
        <div className="mt-4 pt-3 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between gap-2">
          {/* Seat Status Indicator */}
          <div className="flex items-center gap-2">
            <div
              className={`w-2 h-2 rounded-full animate-pulse shrink-0 ${
                isSoldOut
                  ? "bg-red-500"
                  : isLowSeats
                  ? "bg-amber-500"
                  : "bg-emerald-500"
              }`}
            />
            <div className="flex items-center gap-1 text-xs font-semibold text-gray-700 dark:text-gray-300">
              <Armchair className="w-3.5 h-3.5 text-gray-400" />
              <span>
                {isSoldOut ? (
                  <span className="text-red-600 dark:text-red-400">Fully Booked</span>
                ) : (
                  <>
                    <span className="text-emerald-700 dark:text-emerald-400 font-bold">
                      {availability.availableSeats} seats
                    </span>{" "}
                    free
                  </>
                )}
              </span>
            </div>
          </div>

          {/* Book Table Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onBookTable(restaurant);
            }}
            disabled={isSoldOut}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-red-600 hover:bg-red-700 disabled:bg-gray-200 dark:disabled:bg-gray-800 disabled:text-gray-400 dark:disabled:text-gray-600 text-white text-xs font-bold rounded-xl shadow-xs hover:shadow-md transition cursor-pointer shrink-0"
          >
            <CalendarCheck className="w-3.5 h-3.5" />
            <span>Book Table</span>
          </button>
        </div>
      </div>
    </article>
  );
}
