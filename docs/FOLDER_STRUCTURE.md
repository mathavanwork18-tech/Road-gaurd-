# RoadGuard India — Modular Folder Structure

```text
roadguard-india/
├── frontend/
│   ├── public/
│   │   ├── logo/
│   │   │   └── roadguard-logo.jpg      # Official RoadGuard India logo
│   │   ├── manifest.json               # PWA Web App Manifest
│   │   └── favicon.ico
│   │
│   ├── src/
│   │   ├── app/
│   │   │   ├── App.tsx                 # Root application & Splash timer coordinator
│   │   │   ├── main.tsx                # React DOM entry point
│   │   │   └── router/
│   │   │       └── AppRouter.tsx       # Route definitions for Public and Police flows
│   │   │
│   │   ├── components/
│   │   │   ├── buttons/                # Isolated button components
│   │   │   ├── cards/                  # Independent card components
│   │   │   ├── feedback/               # SplashScreen, LoadingSpinner, StatusBadge
│   │   │   ├── forms/                  # FormField, FileUploader, LocationPicker
│   │   │   ├── icons/                  # Central AppIcon & iconConfig
│   │   │   ├── layout/                 # AppLayout and PoliceLayout
│   │   │   ├── modals/                 # ReportDetailModal, OfficerReviewModal
│   │   │   └── navigation/             # TopNavbar, MobileNavigation, Sidebar
│   │   │
│   │   ├── constants/
│   │   │   ├── categories.ts           # 10 Violation & 10 Hazard categories
│   │   │   └── theme.ts                # Centralized color tokens
│   │   │
│   │   ├── localization/
│   │   │   ├── LanguageContext.tsx     # Language provider & hook
│   │   │   ├── en/                     # English translation strings
│   │   │   ├── ta/                     # தமிழ் (Tamil) translation strings
│   │   │   └── hi/                     # हिन्दी (Hindi) translation strings
│   │   │
│   │   ├── pages/
│   │   │   ├── welcome/                # WelcomePage.tsx
│   │   │   ├── public/                 # Dashboard, Violations, Hazards, MyReports, RiskMap
│   │   │   └── police/                 # PoliceLogin, PoliceDashboard, Management, Analytics
│   │   │
│   │   ├── services/
│   │   │   ├── reportService.ts        # Report storage & state management
│   │   │   ├── hazardService.ts        # Approved public hazard awareness service
│   │   │   └── notificationService.ts  # Notification dispatch & read service
│   │   │
│   │   ├── styles/
│   │   │   ├── globals.css             # Tailwind base & root variables
│   │   │   ├── animations.css          # Keyframes, micro-interactions, splash exit
│   │   │   ├── components.css          # Shared card and button utility styles
│   │   │   └── utilities.css           # Safe-area and blur utilities
│   │   │
│   │   └── types/
│   │       └── index.ts                # TypeScript interfaces and union types
│   │
│   ├── package.json
│   ├── tsconfig.json
│   ├── vite.config.ts
│   └── tailwind.config.js
│
├── backend/
│   ├── app/
│   │   ├── main.py                     # FastAPI application entry point
│   │   ├── core/
│   │   │   └── config.py               # Settings & CORS config
│   │   ├── api/routes/
│   │   │   ├── health.py               # Healthcheck endpoint
│   │   │   ├── reports.py              # Report endpoints
│   │   │   ├── hazards.py              # Public hazards endpoint
│   │   │   ├── police.py               # Police command metrics
│   │   │   └── analytics.py            # Safety analytics endpoints
│   │   └── schemas/
│   │       └── report.py               # Pydantic validation models
│   ├── requirements.txt
│   └── .env.example
│
├── database/
│   ├── schema/
│   │   └── schema.sql                  # Supabase PostgreSQL DDL
│   ├── policies/
│   │   └── rls_policies.sql            # Supabase Row Level Security policies
│   └── seed/
│       └── seed_data.sql               # Seed data for demo
│
└── docs/
    ├── COMPONENT_GUIDE.md
    ├── FOLDER_STRUCTURE.md
    ├── DESIGN_SYSTEM.md
    ├── DEMO_MODE.md
    └── API_DOCUMENTATION.md
```
