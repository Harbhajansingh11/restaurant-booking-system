import { useState, useEffect, useRef } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import {
  UtensilsCrossed,
  MapPin,
  Search,
  CalendarDays,
  User,
  LogOut,
  ChevronDown,
  X,
  LayoutGrid,
} from "lucide-react";
import ThemeToggle from "./ThemeToggle";
import { useAuth } from "../context/AuthContext";

export default function Navbar({
  searchQuery = "",
  setSearchQuery = () => {},
  selectedCity = "New Delhi",
  setSelectedCity = () => {},
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const { token, user, logout } = useAuth();
  const userName = user?.name || "Foodie";

  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [cityMenuOpen, setCityMenuOpen] = useState(false);

  const cityMenuRef = useRef(null);
  const userMenuRef = useRef(null);

  const cities = ["New Delhi", "Gurugram", "Bengaluru", "Mumbai", "Kolkata"];

  // Close menus when clicking anywhere outside
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (cityMenuRef.current && !cityMenuRef.current.contains(event.target)) {
        setCityMenuOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setUserMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
    };
  }, []);

  const handleLogout = () => {
    logout();
    setUserMenuOpen(false);
    navigate("/");
  };

  const isHomePage = location.pathname === "/";

  return (
    <header className="sticky top-0 z-40 bg-white/95 dark:bg-gray-900/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800 shadow-xs transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-18 gap-3 sm:gap-4">
          {/* Brand Logo */}
          <Link
            to="/"
            className="flex items-center gap-2.5 shrink-0 group focus:outline-none"
          >
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-red-600 to-rose-500 flex items-center justify-center text-white shadow-md shadow-red-500/20 group-hover:scale-105 transition-transform duration-200">
              <UtensilsCrossed className="w-5 h-5" />
            </div>
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tight text-gray-900 dark:text-white leading-none">
                Dine<span className="text-red-600 dark:text-red-500">Ease</span>
              </span>
              <span className="text-[10px] font-semibold uppercase tracking-widest text-gray-400 dark:text-gray-400 mt-0.5">
                Table Reservations
              </span>
            </div>
          </Link>

          {/* Search & Location Bar (Integrated Zomato Style) */}
          <div className="hidden md:flex items-center flex-1 max-w-2xl bg-gray-50 dark:bg-gray-800/80 border border-gray-200/80 dark:border-gray-700/80 rounded-xl shadow-xs overflow-visible text-sm hover:border-gray-300 dark:hover:border-gray-600 transition-colors">
            {/* City Selector with Click Outside Detection */}
            <div className="relative" ref={cityMenuRef}>
              <button
                type="button"
                onClick={() => setCityMenuOpen((prev) => !prev)}
                className="flex items-center gap-2 px-3.5 py-2.5 text-gray-700 dark:text-gray-200 hover:text-gray-900 dark:hover:text-white font-medium whitespace-nowrap cursor-pointer focus:outline-none"
              >
                <MapPin className="w-4 h-4 text-red-500 shrink-0" />
                <span className="max-w-[110px] truncate">{selectedCity}</span>
                <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
              </button>

              {cityMenuOpen && (
                <div className="absolute left-0 top-full mt-1.5 w-48 bg-white dark:bg-gray-900 rounded-xl shadow-xl dark:shadow-2xl border border-gray-100 dark:border-gray-800 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-100">
                  <div className="px-3 py-1.5 text-[11px] font-semibold text-gray-400 dark:text-gray-400 uppercase tracking-wider">
                    Select Location
                  </div>
                  {cities.map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => {
                        setSelectedCity(c);
                        setCityMenuOpen(false);
                      }}
                      className={`w-full text-left px-3.5 py-2 text-sm flex items-center justify-between hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400 transition cursor-pointer ${
                        selectedCity === c
                          ? "text-red-600 dark:text-red-400 font-semibold bg-red-50/60 dark:bg-red-950/30"
                          : "text-gray-700 dark:text-gray-300"
                      }`}
                    >
                      {c}
                      {selectedCity === c && (
                        <span className="w-1.5 h-1.5 rounded-full bg-red-600 dark:bg-red-500" />
                      )}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="h-5 w-px bg-gray-200 dark:bg-gray-700 mx-1 shrink-0" />

            {/* Search Input */}
            <div className="relative flex-1 flex items-center">
              <Search className="w-4 h-4 text-gray-400 ml-3 shrink-0" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  if (!isHomePage) navigate("/");
                }}
                placeholder="Search for restaurant, cuisine, or a locality..."
                className="w-full bg-transparent px-3 py-2.5 text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500 outline-none"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="p-1.5 mr-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 rounded-full hover:bg-gray-200/60 dark:hover:bg-gray-700 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          </div>

          {/* Navigation Action Buttons & Theme Toggle */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* Quick Tables Explorer Link */}
            <Link
              to="/tables"
              className="hidden sm:flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50/60 dark:hover:bg-red-950/30 transition"
            >
              <LayoutGrid className="w-4 h-4 text-red-500" />
              <span>Tables</span>
            </Link>

            {/* Dark Mode Toggle */}
            <ThemeToggle />

            {token ? (
              <div className="flex items-center gap-2 sm:gap-3">
                <Link
                  to="/reservations"
                  className="flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-semibold text-gray-700 dark:text-gray-300 hover:text-red-600 dark:hover:text-red-400 hover:bg-red-50/60 dark:hover:bg-red-950/30 transition"
                >
                  <CalendarDays className="w-4 h-4 text-red-500" />
                  <span className="hidden sm:inline">My Bookings</span>
                </Link>

                {/* User Menu with Click Outside Detection */}
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setUserMenuOpen((prev) => !prev)}
                    className="flex items-center gap-2 p-1.5 pl-2.5 pr-2 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700/60 text-sm font-medium text-gray-700 dark:text-gray-200 transition cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-red-100 dark:bg-red-950/80 text-red-700 dark:text-red-300 flex items-center justify-center font-bold text-xs">
                      {userName.charAt(0).toUpperCase()}
                    </div>
                    <span className="hidden lg:inline max-w-[100px] truncate">
                      {userName}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-gray-400" />
                  </button>

                  {userMenuOpen && (
                    <div className="absolute right-0 top-full mt-1.5 w-52 bg-white dark:bg-gray-900 rounded-2xl shadow-xl dark:shadow-2xl border border-gray-100 dark:border-gray-800 py-2 z-50 animate-in fade-in zoom-in-95 duration-100">
                      <div className="px-4 py-2 border-b border-gray-100 dark:border-gray-800">
                        <p className="text-xs text-gray-400 dark:text-gray-400">Signed in as</p>
                        <p className="text-sm font-bold text-gray-900 dark:text-white truncate">
                          {userName}
                        </p>
                      </div>

                      <Link
                        to="/reservations"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400 transition"
                      >
                        <CalendarDays className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                        My Reservations
                      </Link>

                      <Link
                        to="/tables"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400 transition"
                      >
                        <LayoutGrid className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                        Live Tables
                      </Link>

                      <Link
                        to="/dashboard"
                        onClick={() => setUserMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-sm text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-950/40 hover:text-red-600 dark:hover:text-red-400 transition"
                      >
                        <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                        Quick Dashboard
                      </Link>

                      <div className="my-1 border-t border-gray-100 dark:border-gray-800" />

                      <button
                        type="button"
                        onClick={handleLogout}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 font-medium transition cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" />
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ) : (
              <div className="flex items-center gap-2 sm:gap-2.5">
                <Link
                  to="/login"
                  className="px-3.5 sm:px-4 py-2 text-sm font-semibold text-gray-700 dark:text-gray-200 hover:text-red-600 dark:hover:text-red-400 rounded-xl transition"
                >
                  Log in
                </Link>
                <Link
                  to="/register"
                  className="px-3.5 sm:px-4 py-2 text-sm font-semibold text-white bg-red-600 hover:bg-red-700 rounded-xl shadow-xs shadow-red-600/30 transition duration-150"
                >
                  Sign up
                </Link>
              </div>
            )}
          </div>
        </div>

        {/* Mobile Search & City Bar */}
        <div className="md:hidden pb-3 flex items-center gap-2">
          {/* Mobile City Selector */}
          <div className="relative shrink-0">
            <select
              value={selectedCity}
              onChange={(e) => setSelectedCity(e.target.value)}
              className="bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-2.5 py-2 text-xs font-bold text-gray-800 dark:text-gray-200 outline-none cursor-pointer"
            >
              {cities.map((c) => (
                <option key={c} value={c} className="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
                  📍 {c}
                </option>
              ))}
            </select>
          </div>

          {/* Search Input */}
          <div className="flex-1 flex items-center bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-3 py-2 text-sm">
            <Search className="w-4 h-4 text-gray-400 mr-2 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search restaurant, cuisine..."
              className="w-full bg-transparent outline-none text-sm text-gray-800 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="p-1 text-gray-400 hover:text-gray-600 dark:hover:text-gray-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Mobile Tables Link */}
          <Link
            to="/tables"
            className="p-2 rounded-xl bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-red-600 dark:text-red-400 shrink-0"
            title="Browse Tables"
          >
            <LayoutGrid className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </header>
  );
}