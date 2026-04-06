# 💹 Zorvyn: Premium Finance Analytics Suite

**Zorvyn** is a sophisticated, end-to-end financial management dashboard designed for precision and security. It combines a high-performance Node.js/Express backend with a stunning, interactive React/Vite frontend to provide real-time insights into income, expenses, and monthly financial trends through a modern glassmorphic interface.

---

## 🚀 Features

### 👤 Role-Based Authentication & Dashboards
*   **JWT-Based Auth**: Secure authentication with name/email and password encryption.
*   **Three Distinct Roles**:
    *   **Admin**: Full system authority including user management and record modification.
    *   **Analyst**: Full access to all financial records and the advanced analytics suite.
    *   **Viewer**: Read-only access to records and the visual dashboard.
*   **Access Control**: Granular middleware ensuring users only interact with authorized data.

### 💰 Financial Management
*   **High-Fidelity CRUD**: Create, read, update, and manage financial transactions.
*   **Soft Deletion**: Records are marked as `isDeleted` rather than removed, preserving audit trails.
*   **Advanced search & Pagination**: Manage thousands of records with global search and efficient skip-limit pagination.
*   **Category breakdown**: Categorize transactions (Food, Rent, Salary, etc.) for detailed analysis.

### 🖥️ Premium Visualization (Frontend)
*   **Glassmorphic UI**: A state-of-the-art design language using **Tailwind CSS 4.0** and custom blur effects.
*   **Dynamic Charts**:
    *   **Income vs Expense**: Multi-bar charts with linear gradients and overflow scrolling.
    *   **Distributions**: Interactive donut charts with dynamic percentage tooltips.
*   **Micro-Animations**: Fluid transitions powered by **Framer Motion** for a premium UX.

### 🛡️ Security & Reliability
*   **Rate Limiting**: Protection against brute-force attacks on sensitive endpoints.
*   **JWT Payloads**: Roles embedded directly in tokens for low-latency authorization.
*   **API Documentation**: Integrated **Swagger UI** for real-time testing.

---

## 🛠️ Tech Stack

### Backend
*   **Node.js & Express 5.0**: Robust server architecture.
*   **MongoDB & Mongoose**: Flexible document storage with schema validation.
*   **JWT (jsonwebtoken)**: Secure token-based authentication.
*   **BcryptJS**: Industry-standard password hashing.
*   **Swagger**: Interactive OpenAPI 3.0 documentation.

### Frontend
*   **React 19 & Vite 8**: Bleeding-edge frontend development.
*   **Tailwind CSS 4.0**: Utility-first styling with modern CSS features.
*   **Recharts**: Composable charting library for React.
*   **Framer Motion**: Production-ready animation library.
*   **Lucide React**: Clean, consistent iconography.

---

## 📋 Prerequisites
*   **Node.js** (v18 or higher)
*   **MongoDB** (Local instance or **MongoDB Atlas** cloud)
*   **npm** or **yarn**

---

## 🔧 Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/akshyaravi/Finance-Data-.git
cd Zorvyn
```

### 2. Install Dependencies
```bash
# Install root dependencies
npm install

# Install server dependencies
npm run install-server

# Install client dependencies
npm run install-client
```

### 3. Environment Configuration
#### Backend (`backend/.env`)
```env
PORT=5000
MONGO_URI=
JWT_SECRET=supersecretkey_12345
NODE_ENV=production
```

#### Frontend (`frontend/.env`)
```env
VITE_API_URL=https://finance-data-e3wl.onrender.com/api
```

### 4. Database Setup
Ensure MongoDB is running or update the `MONGO_URI` in the backend configuration to point to your cluster. For production access (Render), ensure `0.0.0.0/0` is added to your MongoDB Atlas IP Access List.

### 5. Start the Application
#### Development Mode (Concurrent)
```bash
npm run dev
```

#### Individual Components
```bash
# Start backend only
npm run server

# Start frontend only
npm run client
```

---

## 🌐 API Documentation

### Interactive Swagger UI
Access the interactive documentation for real-time testing:
- **Local**: [http://localhost:5000/api-docs](http://localhost:5000/api-docs)
- **Production**: [https://finance-data-e3wl.onrender.com/api-docs](https://finance-data-e3wl.onrender.com/api-docs)

### Core Endpoints Summary

| Module | Method | Endpoint | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST` | `/api/auth/register` | Create a new user profile |
| **Auth** | `POST` | `/api/auth/login` | Authenticate and receive JWT token |
| **Auth** | `GET` | `/api/auth/me` | Retrieve profile of current user |
| **Records** | `GET` | `/api/records` | List records (filtered/paged) |
| **Records** | `POST` | `/api/records` | Create record (**Admin Only**) |
| **Records** | `DELETE`| `/api/records/:id` | Soft delete record (**Admin Only**) |
| **Dash** | `GET` | `/api/dashboard` | Consolidated metrics & charts |
| **Users** | `PUT` | `/api/users/:id/role` | Change user role (**Admin Only**) |

---

## 👥 Sample User Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@gmail.com` | `pass123` |
| **Analyst** | `analyst@gmail.com` | `pass123` |
| **Viewer** | `viewer@gmail.com` | `pass123` |
*(The first registered user is automatically granted Admin status)*

---

## 🏗️ Architecture Overview

### Backend Structure (`/backend`)
- `config/`: Database and Swagger configuration.
- `controllers/`: Real-time aggregation logic for dashboard metrics.
- `middleware/`: RBAC enforcement and error filtering.
- `models/`: Mongoose schemas for **Users** and **Records**.
- `routes/`: RESTful module definitions.

### Frontend Structure (`/frontend/src`)
- `components/`: Glassmorphic UI elements and charting wrappers.
- `context/`: Auth state management for secure routing.
- `pages/`: Interactive Dashboard, Records Table, and Auth views.
- `api/`: Centralized Axios configuration using `VITE_API_URL`.

---

## 🗄️ Database Schema

---

### 👤 1. User Schema (`backend/models/User.js`)

Responsible for **user accounts, authentication, and role-based permissions**.

| Field              | Type    | Description                                                     |
| ------------------ | ------- | --------------------------------------------------------------- |
| `name`             | String  | User's full name (Required)                                     |
| `email`            | String  | Unique email address with regex validation (Required)           |
| `password`         | String  | Hashed password (Bcrypt). Hidden from default API queries       |
| `role`             | Enum    | Privileges: `ADMIN`, `ANALYST`, or `VIEWER` (Default: `VIEWER`) |
| `isActive`         | Boolean | Account status (Default: `true`)                                |
| `resetPasswordOTP` | String  | Temporary field for password recovery                           |
| `timestamps`       | Date    | Automatically tracks `createdAt` and `updatedAt`                |

---

#### ⚙️ Note

The **User model includes a Pre-Save Hook** that automatically hashes the password before storing it in the database.

---

### 💰 2. Record Schema (`backend/models/Record.js`)

Responsible for **tracking all financial transactions (Income & Expense records)**.

| Field        | Type     | Description                                       |
| ------------ | -------- | ------------------------------------------------- |
| `amount`     | Number   | Transaction value (must be positive)              |
| `type`       | Enum     | `INCOME` or `EXPENSE`                             |
| `category`   | String   | Transaction label (e.g., Salary, Rent, Groceries) |
| `date`       | Date     | Transaction date (Default: current date)          |
| `user`       | ObjectId | Reference to the User who created the record      |
| `note`       | String   | Optional description or memo                      |
| `isDeleted`  | Boolean  | Soft-delete flag for data integrity               |
| `timestamps` | Date     | Automatically tracks `createdAt` and `updatedAt`  |

---

### 🔗 Key Relationship

The **Record model references the User model**:

```javascript
user: {
  type: mongoose.Schema.ObjectId,
  ref: 'User',
  required: true
}
```

## 🔄 Workflow

1.  **Entry**: Admin or Users create financial records (Income/Expense).
2.  **Aggregation**: The backend calculates metrics (Balance, Category Split) using MongoDB's aggregation framework.
3.  **Visualization**: Data is served to the frontend and rendered into interactive **Recharts** visuals.
4.  **Audit**: Admins can soft-delete records or update user roles to manage who sees what.

---

## 🚀 Deployment

### Backend (Render)
- **Root Directory**: `backend`
- **Build Command**: `npm install`
- **Start Command**: `node server.js`
- **Env**: Set your `MONGO_URI` and `JWT_SECRET` in the Render dashboard.

### Frontend (Vercel)
- **Framework Preset**: `Vite`
- **Root Directory**: `frontend`
- **Env**: Set `VITE_API_URL` to your Render backend URL (appending `/api`).

---

## 📊 Features Implemented
- ✅ **Role-Based Access Control (RBAC)**: Admin, Analyst, Viewer.
- ✅ **Glassmorphic UI**: Ultra-modern Tailwind 4 design.
- ✅ **Real-time Analytics**: High-performance MongoDB aggregations.
- ✅ **Security**: JWT tokens, bcrypt hashing, and Rate Limiting.
- ✅ **Soft Delete**: Data auditability layer for records.
- ✅ **Swagger UI**: Integrated API testing ground.
- ✅ **Responsive Design**: Fluid layout for mobile and desktop.
- ✅ **Search & Paging**: Optimized for large financial data sets.
