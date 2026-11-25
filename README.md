# RoadGuard India 🛡️🇮🇳
### Road Safety & Citizen-Powered Accident Prevention Platform

**RoadGuard India** is a modular, responsive, full-stack road-safety application designed to empower citizens to report traffic violations and road hazards, keep road users safe through verified risk maps, and enable traffic police officers to review evidence and commit official enforcement decisions.

---

## 🚀 Key Highlights & Features

1. **Official Brand & 2-Second Animated Splash Screen**
   - Features the authentic RoadGuard India emblem (shield, motorcycle, road, traffic signal, and CCTV camera).
   - High-performance, lightweight **2-second animated splash screen** on launch with smooth progress transition.
2. **Mobile-First & System-Friendly Responsive Design**
   - Optimized for budget Android phones, iPhones, tablets, laptops, and ultra-wide desktop monitors.
   - Device-specific navigation: Bottom quick-action tab bar on mobile screens, collapsible sidebar on desktops.
   - Touch targets designed for 44px+ minimum touch dimensions with responsive feedback.
3. **Public Citizen Workflow (Demo Access)**
   - **Report Traffic Violation**: 10 Indian violation categories (wrong-side driving, signal jumping, etc.), encrypted evidence upload, GPS location acquisition, instant reference ID generation.
   - **Report Road Hazard**: Community hazard reporting (potholes, open manholes, broken streetlights, waterlogging).
   - **My Reports Tracking**: Live status progression timeline (Pending → Under Review → Verified → Resolved) with official police remarks.
   - **Interactive Risk Map**: Map view with hazard markers and detail cards.
   - **Community Hazard Alerts**: Public-safe awareness feed that strictly protects citizen identities and vehicle numbers.
4. **Police Command Portal**
   - Instant 1-click **Police Demo Login** as Inspector R. Selvan.
   - **Evidence Verification Queue**: Examine citizen photo evidence, approve violations under MV Act, reject invalid submissions, or mark hazards as resolved.
   - **Safety & Incident Analytics**: Real-time breakdown of violation distribution, hotspot mapping, and resolution rates.
5. **Trilingual Localization**
   - Instant 1-click language switching across **English**, **தமிழ் (Tamil)**, and **हिन्दी (Hindi)**.
6. **Robust Backend & Database Architecture**
   - Modular **FastAPI** backend with Pydantic schemas and CORS support.
   - Production-ready **Supabase PostgreSQL** schema with UUIDs, indexes, and strict **Row Level Security (RLS)** policies.

---

## 🛠️ Technology Stack

- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React, React Router v6.
- **Backend**: Python 3.13+, FastAPI, Pydantic, Uvicorn, SQLAlchemy.
- **Database**: Supabase PostgreSQL with Row Level Security (RLS).
- **Design Tokens**: RoadGuard Navy (`#102A46`), Green (`#078A32`), Orange (`#F58220`), Light Surface (`#F5F7FA`).

---

## 📦 Quick Start Guide

### 1. Running the Frontend

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies (already installed during build)
npm install

# Start Vite development server
npm run dev
```

Visit the local server in your browser (typically `http://localhost:3000`).

To create an optimized production build:
```bash
npm run build
```

### 2. Running the Backend

```bash
# Navigate to backend folder
cd backend

# Create virtual environment (optional)
python -m venv venv
venv\Scripts\activate  # On Windows

# Install requirements
pip install -r requirements.txt

# Start FastAPI server
uvicorn app.main:app --reload --port 8000
```

FastAPI interactive OpenAPI docs will be available at `http://localhost:8000/docs`.

---

## 📂 Modular Architecture & Modifying UI Elements

For an exact guide on which file to edit for every button, icon, page, or style, refer to:
- [COMPONENT_GUIDE.md](file:///c:/Users/ADMIN/Desktop/road%20gaurd%202/docs/COMPONENT_GUIDE.md)
- [FOLDER_STRUCTURE.md](file:///c:/Users/ADMIN/Desktop/road%20gaurd%202/docs/FOLDER_STRUCTURE.md)
- [DESIGN_SYSTEM.md](file:///c:/Users/ADMIN/Desktop/road%20gaurd%202/docs/DESIGN_SYSTEM.md)
- [DEMO_MODE.md](file:///c:/Users/ADMIN/Desktop/road%20gaurd%202/docs/DEMO_MODE.md)
- [API_DOCUMENTATION.md](file:///c:/Users/ADMIN/Desktop/road%20gaurd%202/docs/API_DOCUMENTATION.md)
