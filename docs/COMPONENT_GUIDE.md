# RoadGuard India — Component Guide

This guide lists the exact file location for every major UI component so you can locate and modify any button, icon, card, or modal independently.

| UI Element | File Location | Description |
|---|---|---|
| **2-Second Splash Screen** | `frontend/src/components/feedback/SplashScreen.tsx` | Animated 2.0s launch screen displaying RoadGuard logo |
| **Primary Buttons** | `frontend/src/components/buttons/PrimaryButton.tsx` | Navy, Green, and Orange action buttons |
| **Secondary Buttons** | `frontend/src/components/buttons/SecondaryButton.tsx` | Subtle outline and ghost buttons |
| **Icon Button & Badge** | `frontend/src/components/buttons/IconButton.tsx` | Notification bell, menu toggles, badges |
| **Submit Button** | `frontend/src/components/buttons/SubmitButton.tsx` | Form submission button with spinner state |
| **Icon System & Config** | `frontend/src/components/icons/AppIcon.tsx` & `iconConfig.ts` | Centralized Lucide icon wrapper and sizes |
| **Top Navbar** | `frontend/src/components/navigation/TopNavbar.tsx` | Header with logo, language selector, role switcher |
| **Mobile Bottom Nav** | `frontend/src/components/navigation/MobileNavigation.tsx` | Mobile-first 5-tab quick touch navigation |
| **Sidebar** | `frontend/src/components/navigation/Sidebar.tsx` | Collapsible desktop and tablet side navigation |
| **Report Card** | `frontend/src/components/cards/ReportCard.tsx` | Violation & hazard card preview |
| **Hazard Card** | `frontend/src/components/cards/HazardCard.tsx` | Public hazard card with amber border accent |
| **Stat Card** | `frontend/src/components/cards/StatCard.tsx` | Metric indicators with trend percentage |
| **Notification Card** | `frontend/src/components/cards/NotificationCard.tsx` | Notification list item with read state |
| **Status Badge** | `frontend/src/components/feedback/StatusBadge.tsx` | Status pill (Pending, Verified, Resolved, etc.) |
| **File Uploader** | `frontend/src/components/forms/FileUploader.tsx` | Touch-friendly drag-and-drop media upload |
| **Location Picker** | `frontend/src/components/forms/LocationPicker.tsx` | GPS coordinate acquisition and address field |
| **Report Details Modal** | `frontend/src/components/modals/ReportDetailModal.tsx` | Full report tracking timeline and evidence viewer |
| **Officer Review Modal** | `frontend/src/components/modals/OfficerReviewModal.tsx` | Police verification decision and remarks modal |
| **Public Dashboard** | `frontend/src/pages/public/dashboard/PublicDashboard.tsx` | Citizen home page with quick action cards |
| **Report Violation Page** | `frontend/src/pages/public/report-violation/ReportViolationPage.tsx` | Private traffic violation submission page |
| **Report Hazard Page** | `frontend/src/pages/public/report-hazard/ReportHazardPage.tsx` | Community road hazard submission page |
| **Risk Map Page** | `frontend/src/pages/public/risk-map/RiskMapPage.tsx` | Interactive road risk map with hazard pins |
| **Police Dashboard** | `frontend/src/pages/police/dashboard/PoliceDashboard.tsx` | Police command console and urgent review queue |
| **Police Analytics** | `frontend/src/pages/police/analytics/PoliceAnalyticsPage.tsx` | Violation breakdown and safety trends |
