
# GeoDiscover 🌍 🧭

GeoDiscover is a full-stack, interactive map exploration application that allows users to navigate the globe, discover historical landmarks, and curate personal scrapbooks of their geographical findings. Built with a premium vintage-explorer aesthetic, the app features a highly responsive, glass-morphic UI, dynamic data fetching from Wikipedia, and seamless Google authentication.

## ✨ Features

* **Interactive Global Map:** A sleek, dark-themed interactive map powered by Mapbox GL. Includes custom cinematic camera flights (e.g., "Fly to Afro-Eurasia").
* **Intelligent Search & Discovery:** * Search for any city globally using the Mapbox Geocoding API.
* Discover nearby historical landmarks automatically via the Wikipedia GeoSearch API when zooming into specific regions.


* **Curated Collections (Scrapbooks):** Save interesting locations and historical facts into custom folders.
* **Drag-and-Drop Organization:** Effortlessly reorder saved facts within your collections using smooth drag-and-drop mechanics.
* **Responsive Architecture:** A flawless mobile-first experience featuring sliding bottom-sheets for mobile devices and elegant sidebars for desktop users.
* **Secure Authentication:** Integrated Laravel Sanctum stateful authentication, alongside a frictionless One-Click Google OAuth flow using Laravel Socialite.

## 🛠️ Tech Stack

**Frontend:**

* React 18 (TypeScript)
* Vite
* Tailwind CSS (Custom animations & glass-morphism)
* Mapbox GL JS (`react-map-gl`)
* React Query (`@tanstack/react-query`) for state & caching
* DnD Kit (`@dnd-kit/core`) for drag-and-drop
* Lucide React (Icons)

**Backend:**

* Laravel 11 (PHP)
* Laravel Sanctum (API Authentication / Stateful Cookies)
* Laravel Socialite (Google OAuth)
* SQLite / MySQL

**External APIs:**

* Mapbox Geocoding API
* Wikipedia REST API (Page Summaries)
* Wikipedia Action API (GeoSearch)

---

## 🚀 Installation & Setup

### Prerequisites

Before you begin, ensure you have the following installed:

* [Node.js](https://nodejs.org/) (v18 or higher)
* [PHP](https://www.php.net/) (v8.2 or higher) & [Composer](https://getcomposer.org/)
* A Mapbox Account & API Token
* A Google Cloud Console Project (for OAuth Client ID & Secret)

### 1. Backend Setup (Laravel)

Navigate to the backend directory and install PHP dependencies:

```bash
cd backend
composer install

```

Duplicate the `.env.example` file and rename it to `.env`, then generate your application key:

```bash
cp .env.example .env
php artisan key:generate

```

Configure your `.env` file with your database and Google OAuth credentials:

```env
DB_CONNECTION=sqlite # Or mysql if preferred

FRONTEND_URL=http://localhost:5173
SESSION_DOMAIN=localhost
SANCTUM_STATEFUL_DOMAINS=localhost:5173

GOOGLE_CLIENT_ID=your_google_client_id
GOOGLE_CLIENT_SECRET=your_google_client_secret
GOOGLE_REDIRECT_URI=http://localhost:8000/auth/google/callback

```

Run the database migrations and seed the database (optional):

```bash
php artisan migrate

```

Start the Laravel development server:

```bash
php artisan serve

```

*Note: The backend must run on `http://localhost:8000` for the Google OAuth redirects to function correctly.*

### 2. Frontend Setup (React/Vite)

Open a new terminal, navigate to the frontend directory, and install dependencies:

```bash
cd frontend
npm install

```

Create a `.env` file in the root of your frontend directory and add your Mapbox token:

```env
VITE_MAPBOX_TOKEN=your_mapbox_public_token_here

```

Start the Vite development server:

```bash
npm run dev

```

The frontend will be available at `http://localhost:5173`.

---

## 🛑 Troubleshooting Google Login (Windows Users)

If you encounter a `cURL error 60: SSL certificate problem` when attempting to log in with Google on a local Windows environment:

1. Download the official `cacert.pem` file from [curl.se](https://www.google.com/search?q=https://curl.se/ca/cacert.pem).
2. Save it to a secure location on your machine (e.g., inside your PHP installation folder).
3. Open your `php.ini` file, find `curl.cainfo`, uncomment it, and point it to the file:
```ini
curl.cainfo = "C:/path/to/your/cacert.pem"

```


4. Restart your Laravel server.

## 👨‍💻 Author

**Esam Abduljalil AL-SHAMERI** *Computer Science @ Eötvös Loránd University (ELTE)*

## 📄 License

This project is open-source and available under the [MIT License](https://www.google.com/search?q=LICENSE).