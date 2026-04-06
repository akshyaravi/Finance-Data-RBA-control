# Finance Dashboard Backend

A robust, secure, and scalable Node.js/Express backend for a financial management system. This project implements the core business logic, role-based access control (RBAC), and data aggregation required for a modern finance dashboard.

## 🚀 Features

- **Authentication & Authorization**: Secure JWT-based authentication with role-based access control.
- **Role-Based Access Control (RBAC)**:
  - **Admin**: Full control over records and user management.
  - **Analyst**: Access to records and comprehensive dashboard insights.
  - **Viewer**: Read-only access to records and the dashboard.
- **Financial Records Management**: Complete CRUD operations with advanced aggregate filtering (by date, type, and category).
- **Intelligent Dashboard**: Consolidated analytics calculating real-time stats for income, expenses, balance, and trends.
- **Validation & Error Handling**: Global error handling middleware with clear, consistent responses.

## 🛠️ Technology Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (via Mongoose)
- **Security**: JWT (jsonwebtoken), bcryptjs
- **Utility**: Morgan (logging), dotenv (environment variables), CORS

## 📂 Project Structure

```
backend/
├── config/             # Database connection setup
├── controllers/        # Business logic for Auth, Records, and Dashboard
├── middleware/         # Auth protection, RBAC, and error handling
├── models/             # Mongoose schemas for User and Record
├── routes/             # API endpoint definitions
├── utils/              # Helper functions (token generation, etc.)
└── server.js           # Entry point
```

## 🔒 Access Control Logic

The system strictly enforces permissions at the route and controller level using two key middlewares:

1.  **`protect`**: Verifies the JWT and ensures the user exists and is active.
2.  **`authorize(...roles)`**: Restricts access based on the user's role (Admin, Analyst, 또는 Viewer).

For instance, the Record Creation endpoint is protected as follows:
`router.post('/', protect, authorize('ADMIN'), createRecord);`

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - Create a new account
- `POST /api/auth/login` - Authenticate and receive a token
- `GET /api/auth/me` - Get current user profile

### Financial Records
- `GET /api/records` - List records (supports filtering: `type`, `category`, `date[gte]`)
- `POST /api/records` - Create a record (Admin only)
- `PUT /api/records/:id` - Update a record (Admin only)
- `DELETE /api/records/:id` - Delete a record (Admin only)

### Dashboard
- `GET /api/dashboard` - Get consolidated summary, trends, and recent activity (Admin/Analyst)

## 🏗️ Setup & Installation

1.  **Environment Variables**: Create a `.env` file in the root directory:
    ```
    PORT=5000
    MONGO_URI=your_mongodb_uri
    JWT_SECRET=your_jwt_secret
    NODE_ENV=development
    ```
2.  **Install Dependencies**: `npm install`
3.  **Run Seed Script**: `node seed.js` (Optional: Populates the DB with default roles)
4.  **Start Dev Server**: `npm run dev`

---

## 💡 Assumptions & Design Decisions
- **Real-time Aggregation**: Dashboard data is calculated "on the fly" using MongoDB's aggregation framework to ensure total accuracy without data duplication.
- **Simplicity & Clarity**: Routes are simplified to `/api` prefixes for direct access, as per the "Big Picture" workflow requirements.
- **Robust Error Handling**: All validation errors return a `400 Bad Request` with a descriptive message to guide the frontend.
