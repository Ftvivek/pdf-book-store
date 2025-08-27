# Full-Stack PDF E-Commerce Store

This is a complete, full-stack web application for an e-commerce platform that sells PDF books. It features user authentication, an admin panel for content management, secure payments with Razorpay, and a unique offline-first reading capability.

## Features

-   **User Authentication:** Secure user registration and login with JWT-based authentication.
-   **Admin Panel:** A dedicated section for administrators to upload new books, cover images, and set prices.
-   **Dynamic Catalog:** Browse books by category or view the latest additions.
-   **Secure Payments:** Integration with Razorpay for a seamless and secure checkout process.
-   **Persistent Library:** Purchased books are permanently linked to a user's account in the database.
-   **Secure File Access:**
    -   **Online Viewing:** PDFs are served via temporary, secure pre-signed URLs from AWS S3.
    -   **Offline Reading:** Users can "download" books for offline access. The PDF data is encrypted and stored locally in the browser's IndexedDB, making it unshareable.
-   **Responsive UI:** A modern, mobile-first interface built with React and Tailwind CSS.

## Technology Stack

### **Frontend**
-   **Framework:** React with Vite
-   **Language:** TypeScript
-   **Styling:** Tailwind CSS
-   **Client-Side Storage:** Dexie.js (for IndexedDB) & Web Crypto API
-   **PDF Viewing:** @react-pdf-viewer

### **Backend**
-   **Framework:** Node.js with Express
-   **Language:** TypeScript
-   **Database:** PostgreSQL
-   **Authentication:** JSON Web Tokens (JWT) with bcrypt for password hashing
-   **File Storage:** AWS S3 for secure object storage
-   **Payments:** Razorpay API

## Getting Started

### Prerequisites
-   Node.js (v18 or later)
-   PostgreSQL database
-   An AWS account with an S3 bucket
-   A Razorpay account for API keys

### Backend Setup (`/server`)

1.  Navigate to the `server` directory: `cd server`
2.  Install dependencies: `npm install`
3.  Create a `.env` file by copying the example: `cp .env.example .env`
4.  Fill in the required credentials in your new `.env` file (Database, AWS, Razorpay, JWT_SECRET).
5.  Set up your PostgreSQL database tables (you can add your `schema.sql` file to the repo).
6.  Start the server: `npm run dev`
    - The backend will be running at `http://localhost:4000`.

### Frontend Setup (root `/`)

1.  Navigate to the root directory.
2.  Install dependencies: `npm install`
3.  Create a `.env` file from the example: `cp .env.example .env`
4.  Fill in your `VITE_RAZORPAY_KEY_ID` in the `.env` file.
5.  Start the client: `npm run dev`
    - The frontend will be running at `http://localhost:5173` (or another port if 5173 is busy).