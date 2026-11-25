# RoadGuard India — API Documentation

FastAPI backend endpoints available under `/api/v1`:

### 1. Health
- `GET /api/v1/health`
  - Returns backend server health and environment status.

### 2. Reports
- `GET /api/v1/reports`
  - Query parameters: `type` (violation/hazard), `status` (Pending/Verified/etc.), `limit`.
  - Returns list of reports.
- `GET /api/v1/reports/{report_id}`
  - Returns report details and status timeline.
- `POST /api/v1/reports`
  - Accepts `ReportCreate` payload (category, description, location, coordinates, evidence URL).
  - Returns created report with generated `RG-2026-XXXX` reference code.
- `PATCH /api/v1/reports/{report_id}/status`
  - Commits officer review: `status`, `officer_remarks`, `officer_name`.

### 3. Public Hazards
- `GET /api/v1/hazards/public`
  - Returns only approved road hazards safe for public awareness.

### 4. Police Operations
- `GET /api/v1/police/metrics`
  - Returns count of total, pending, verified, and resolved reports.

### 5. Safety Analytics
- `GET /api/v1/analytics/overview`
  - Returns category distribution breakdown and hotspot summaries.
