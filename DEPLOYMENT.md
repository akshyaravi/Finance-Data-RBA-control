# 🚀 Zorvyn Deployment Guide

This guide will walk you through deploying your **Backend to Render** and your **Frontend to Vercel**.

---

## 🏗️ Part 1: Backend (Render)

1.  **Sign Up / Log In**: Go to [Render](https://render.com) and sign in (GitHub recommended).
2.  **Create New Service**: Click **New +** > **Web Service**.
3.  **Connect Repo**: Select your `Finance-Data-` repository.
4.  **Configuration**:
    *   **Name**: `zorvyn-backend` (or similar)
    *   **Root Directory**: `backend`
    *   **Language**: `Node`
    *   **Build Command**: `npm install`
    *   **Start Command**: `node server.js` (or `npm start`)
5.  **Environment Variables**: Click **Advanced** > **Add Environment Variable**:
    | Key | Value |
    | :--- | :--- |
    | `MONGO_URI` | *Your MongoDB Atlas connection string* |
    | `JWT_SECRET` | *A long, random secret string* |
    | `NODE_ENV` | `production` |
6.  **Deploy**: Render will build and deploy. Once finished, copy your service URL (e.g., `https://zorvyn-backend.onrender.com`).

---

## 🎨 Part 2: Frontend (Vercel)

1.  **Sign Up / Log In**: Go to [Vercel](https://vercel.com) and sign in.
2.  **Import Project**: Click **Add New** > **Project** and select your repository.
3.  **Edit Settings**:
    *   **Framework Preset**: `Vite`
    *   **Root Directory**: `frontend`
4.  **Environment Variables**: Add this critical variable:
    | Key | Value |
    | :--- | :--- |
    | `VITE_API_URL` | *Your Render Backend URL from Part 1* (e.g., `https://zorvyn-backend.onrender.com/api`) |
5.  **Deploy**: Vercel will build and deploy. Once finished, open your new dashboard URL!

---

## 🔗 Part 3: Connecting the Two

> [!IMPORTANT]
> **MongoDB Atlas Access**: In the MongoDB Atlas dashboard, go to **Network Access** > **Add IP Address** and select **Allow Access from Anywhere (0.0.0.0/0)**. This allows Render's rotating IPs to connect.

> [!TIP]
> **CORS Troubleshooting**: Since the backend `server.js` uses `app.use(cors())`, it is already set up to accept requests from your Vercel URL. No further code changes are needed!

---

## 💡 Ongoing Maintenance
*   **Waking Up**: On Render's free tier, your backend will sleep after 15 minutes. The first visit to the site may take 30 seconds to "wake up" the server.
*   **Updates**: Simply `git push` new changes to your repository, and both Render and Vercel will automatically redeploy!
