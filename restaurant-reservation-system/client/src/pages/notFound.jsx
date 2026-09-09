import { Link } from "react-router-dom";
import { UtensilsCrossed, Home, LayoutGrid } from "lucide-react";
import ThemeToggle from "../components/ThemeToggle";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#f8f9fa] dark:bg-gray-950 text-gray-900 dark:text-gray-100 flex flex-col justify-center items-center px-4 py-12 transition-colors duration-200 relative">
      <div className="absolute top-6 right-6">
        <ThemeToggle />
      </div>

      <div className="text-center max-w-md">
        <div className="w-20 h-20 rounded-3xl bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 flex items-center justify-center mx-auto mb-6 shadow-sm">
          <UtensilsCrossed className="w-10 h-10" />
        </div>

        <span className="text-7xl font-black text-red-600 dark:text-red-500 tracking-tight">
          404
        </span>

        <h1 className="text-2xl font-black text-gray-900 dark:text-white tracking-tight mt-3">
          This Table Isn't on the Menu
        </h1>

        <p className="text-sm text-gray-500 dark:text-gray-400 mt-2 leading-relaxed">
          The page you are looking for might have been removed, moved, or is temporarily reserved by another diner.
        </p>

        <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-3">
          <Link
            to="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl shadow-md shadow-red-600/20 transition cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Back to Home</span>
          </Link>

          <Link
            to="/tables"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3 bg-white dark:bg-gray-900 hover:bg-gray-50 dark:hover:bg-gray-800 border border-gray-200 dark:border-gray-800 text-gray-700 dark:text-gray-200 text-xs font-bold rounded-xl transition cursor-pointer"
          >
            <LayoutGrid className="w-4 h-4 text-red-500" />
            <span>Explore Tables</span>
          </Link>
        </div>
      </div>
    </div>
  );
}