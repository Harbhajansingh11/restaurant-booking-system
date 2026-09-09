# DineEase 🍽️ — Full-Stack Restaurant Table Reservation System

DineEase is a modern, full-stack restaurant discovery and live table reservation web application with **first-class Dark Mode support**. Built with React 19, Tailwind CSS v4, Node.js/Express, and MongoDB Atlas.

---

## 🌟 Key Features

- 🌓 **Full Dark Mode**: System-aware with manual toggle, persisted in `localStorage`, flash-free initial render, and styled across all components and pages.
- 📍 **Zomato-Style Location Selector**: Browse curated restaurants in Delhi, Gurugram, Bengaluru, Mumbai, and Kolkata.
- ⚡ **Live Table & Seat Availability**: Real-time seat inventory calculation with live availability counters per restaurant and table.
- 🪑 **Interactive Seating Directory**: Explore and filter tables by dining zone (*Window*, *Outdoor*, *Indoor*, *Private/PDR*) and guest group size (*2, 4, 6, 8+ seats*).
- 🎫 **Instant Booking & Ticket Generation**: Reserve tables with date presets (*Today*, *Tomorrow*, *Day After*), time slots, and special requests. Generates a confirmed reservation receipt instantly.
- 🔐 **Authentication & Demo User**: JWT-based authentication with quick **"Fill Demo Credentials"** for instant guest sign-in.
- 📊 **User Dashboard**: Overview KPI cards, desk reservations, and booking management with cancellation options.

---

## 🛠️ Tech Stack

### Frontend (`restaurant-reservation-system/client`)
- **React 19**
- **Tailwind CSS v4** (with `@custom-variant dark`)
- **Vite 8**
- **React Router 7**
- **Axios** (interceptor-based API client)
- **Lucide React** (icons)

### Backend (`restaurant-reservation-system/server`)
- **Node.js & Express 5**
- **MongoDB Atlas & Mongoose 8**
- **JSON Web Tokens (JWT)** & **bcryptjs**
- **CORS & dotenv**

---

## 📂 Project Structure

```
restaurant-booking-system/
├── package.json                               # Root convenience scripts
├── .gitignore
├── README.md
└── restaurant-reservation-system/
    ├── client/                                # React 19 + Tailwind v4 frontend
    │   ├── src/
    │   │   ├── components/
    │   │   │   ├── Navbar.jsx                 # Top bar with city selector & dark toggle
    │   │   │   ├── ThemeToggle.jsx            # Dark/light animated toggle
    │   │   │   ├── RestaurantCard.jsx         # Card with image slider & seat status
    │   │   │   ├── BookingModal.jsx           # Multi-step table reservation modal
    │   │   │   └── RestaurantDetailModal.jsx  # Restaurant gallery & amenities
    │   │   ├── context/
    │   │   │   ├── ThemeContext.jsx           # Dark/light theme management
    │   │   │   └── AuthContext.jsx            # Authentication state
    │   │   ├── pages/
    │   │   │   ├── home.jsx                   # Curated discovery & collections
    │   │   │   ├── Tables.jsx                 # Seating directory
    │   │   │   ├── Reservations.jsx           # User bookings history
    │   │   │   ├── Dashboard.jsx              # Quick booking & metrics
    │   │   │   ├── Login.jsx                  # Sign in with demo shortcut
    │   │   │   ├── Register.jsx               # New diner registration
    │   │   │   └── notFound.jsx               # 404 page
    │   │   └── services/
    │   │       └── api.js                     # Centralized Axios client
    │   └── package.json
    └── server/                                # Express REST API backend
        ├── config/
        │   ├── db.js                          # MongoDB Atlas connection
        │   └── seedData.js                    # Curated restaurants, tables & demo user
        ├── controllers/
        ├── middleware/
        ├── models/
        ├── routes/
        ├── app.js                             # Express entrypoint
        └── package.json
```

---

## 🚀 Quick Start

### 1. Clone the repository
```bash
git clone https://github.com/Harbhajansingh11/restaurant-booking-system.git
cd restaurant-booking-system
```

### 2. Install dependencies
```bash
# Frontend
cd restaurant-reservation-system/client
npm install

# Backend
cd ../server
npm install
```

### 3. Configure environment variables
Create a `.env` file in `restaurant-reservation-system/server`:
```env
PORT=5000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
```

### 4. Run the application
From the root directory:
```bash
# Start backend API (http://localhost:5000)
npm run server

# Start frontend (http://localhost:5173)
npm run client
```

Or from individual directories:
```bash
# In server directory:
node app.js

# In client directory:
npm run dev
```

---

## 👤 Demo Login Credentials

- **Email**: `guest@dineease.com`
- **Password**: `guest123`
*(Or click the **"Fill Demo Credentials"** button on the sign-in screen)*

---

## 📄 License

This project is licensed under the MIT License.
