# AGRI-Connect AI 🌾

**AGRI-Connect** is a modern agriculture marketplace and AI-powered advisor designed to empower farmers with tools for direct selling, smart advice, and real-time agricultural information.

## 🚀 Key Features

- **Dual-Role Marketplace**: Toggle between "Buyer" and "Seller" modes with a premium, animated interface.
- **Smart Listings**: Farmers can upload actual crop photos directly to the cloud for better trust and visibility.
- **AI Agricultural Advisor**: Get tailored advice using Sarvam AI for local Indian farming contexts.
- **Real-time Research**: Search for live agricultural data and news via Serper integration.

---

## 🛠️ Tech Stack

- **Frontend**: React (Vite), Framer Motion (Animations), Lucide (Icons).
- **Backend**: FastAPI (Python), Uvicorn.
- **Database**: Supabase (PostgreSQL).
- **Storage**: Supabase Storage (Cloud Image Hosting).

---

## 📦 Getting Started

### 1. Backend Setup
1.  Navigate to the `backend` directory.
2.  Install dependencies:
    ```bash
    pip install -r requirements.txt
    ```
3.  Configure your credentials in `backend/.env`:
    ```env
    # AI Keys
    SERPER_API_KEY=your_key
    SARVAM_API_KEY=your_key

    # Supabase (Settings -> API)
    SUPABASE_URL=your_project_url
    SUPABASE_KEY=your_service_role_secret_key_here
    ```

### 2. Frontend Setup
1.  Navigate to the `AGRI-CONNECT` directory.
2.  Install dependencies:
    ```bash
    npm install
    ```
3.  Start the development server:
    ```bash
    npm run dev
    ```

---

## ⚠️ Important Configuration (Supabase)

To make the Marketplace work, you **must** set up these two things in your [Supabase Dashboard](https://supabase.com/):

### A. Database Table
Run this in the **SQL Editor**:
```sql
CREATE TABLE products (
  id BIGINT PRIMARY KEY GENERATED ALWAYS AS IDENTITY,
  name TEXT NOT NULL,
  category TEXT NOT NULL,
  price INTEGER NOT NULL,
  seller TEXT NOT NULL,
  image TEXT NOT NULL,
  rating FLOAT DEFAULT 4.5,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### B. Storage Bucket
1.  Go to **Storage** and create a bucket named **`crop-images`**.
2.  Set it to **Public**.
3.  Add a policy to allow **Insert** and **Select** for public users.

---

## 🔧 Troubleshooting

### 1. "ERROR: 403 Unauthorized (New row violates security policy)"
This happens when **Row-Level Security (RLS)** blocks your app. 
- **Fix**: Use your **`service_role` (secret)** key in the `.env` file instead of the `anon` key. This master key bypasses all RLS rules.

### 2. "Errno 10048: Port 8000 already in use"
This means your backend is already running in a hidden terminal.
- **Fix**: Run this command to kill the old process:
    ```powershell
    Stop-Process -Id (Get-NetTCPConnection -LocalPort 8000).OwningProcess -Force
    ```

---

## 📄 License
MIT License. Built for the **AGRI-Connect AI** initiative.
