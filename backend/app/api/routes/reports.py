import uuid
import threading
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query, Header, Request, status
from app.schemas.report import ReportCreate, ReportResponse, ReportUpdateStatus, PaginatedReportResponse

router = APIRouter()

# Thread-safe lock for concurrent multi-user writes
_data_lock = threading.Lock()

# Idempotency cache: idempotency_key -> report_dict
_idempotency_cache = {}

# In-memory realistic seed storage for demonstration & fast concurrency
DEMO_REPORTS = [
    {
        "id": "RG-2026-8812A4B1",
        "type": "violation",
        "category": "Signal jumping",
        "description": "White SUV crossed red light at high speed during peak school dispersal hours.",
        "location": "Anna Salai Junction, Near Guindy Metro, Chennai",
        "latitude": 13.0067,
        "longitude": 80.2038,
        "date": "2026-11-24 16:45",
        "status": "Verified",
        "severity": "High",
        "evidence_url": "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?auto=format&fit=crop&w=800&q=80",
        "evidence_type": "image",
        "assigned_officer": "Inspector R. Selvan",
        "officer_remarks": "CCTV corroborated. Notice issued under MV Act Section 184.",
        "is_public_approved": False,
        "version": 1,
        "created_at_iso": "2026-11-24T16:45:00Z"
    },
    {
        "id": "RG-2026-9043C7F9",
        "type": "hazard",
        "category": "Potholes",
        "description": "Deep 1.5-foot crater on main arterial lane causing heavy swerving and bike skidding.",
        "location": "100 Feet Road, Near Indiranagar Metro, Bengaluru",
        "latitude": 12.9784,
        "longitude": 77.6408,
        "date": "2026-11-23 09:15",
        "status": "Under Review",
        "severity": "High",
        "evidence_url": "https://images.unsplash.com/photo-1515162816999-a0c47dc192f7?auto=format&fit=crop&w=800&q=80",
        "evidence_type": "image",
        "assigned_officer": "SI K. Murthy",
        "officer_remarks": "Emergency barricading requested.",
        "is_public_approved": True,
        "version": 1,
        "created_at_iso": "2026-11-23T09:15:00Z"
    }
]

@router.get("", response_model=PaginatedReportResponse)
def get_reports(
    type: Optional[str] = Query(None, pattern="^(violation|hazard)$"),
    status: Optional[str] = Query(None, pattern="^(Pending|Under Review|Verified|Rejected|Resolved)$"),
    min_lat: Optional[float] = Query(None, ge=-90, le=90),
    max_lat: Optional[float] = Query(None, ge=-90, le=90),
    min_lng: Optional[float] = Query(None, ge=-180, le=180),
    max_lng: Optional[float] = Query(None, ge=-180, le=180),
    page: int = Query(1, ge=1, description="Page number starting at 1"),
    page_size: int = Query(20, ge=1, le=50, description="Items per page (max 50)"),
):
    """Retrieve reports with pagination, filtering, and geographic bounding."""
    with _data_lock:
        results = DEMO_REPORTS
        if type:
            results = [r for r in results if r["type"] == type]
        if status:
            results = [r for r in results if r["status"] == status]
        if min_lat is not None and max_lat is not None:
            results = [r for r in results if r.get("latitude") and min_lat <= r["latitude"] <= max_lat]
        if min_lng is not None and max_lng is not None:
            results = [r for r in results if r.get("longitude") and min_lng <= r["longitude"] <= max_lng]

        total = len(results)
        start_idx = (page - 1) * page_size
        end_idx = start_idx + page_size
        items = results[start_idx:end_idx]

        return PaginatedReportResponse(
            items=items,
            total=total,
            page=page,
            page_size=page_size,
            has_more=end_idx < total
        )

@router.get("/{report_id}", response_model=ReportResponse)
def get_report_detail(report_id: str):
    with _data_lock:
        report = next((r for r in DEMO_REPORTS if r["id"] == report_id), None)
        if not report:
            raise HTTPException(status_code=404, detail="Report not found")
        return report

@router.post("", response_model=ReportResponse, status_code=status.HTTP_201_CREATED)
def create_report(
    payload: ReportCreate,
    x_idempotency_key: Optional[str] = Header(None, alias="X-Idempotency-Key")
):
    """
    Create a new report with collision-safe ID, atomic lock, and idempotency protection.
    """
    key = payload.idempotency_key or x_idempotency_key

    with _data_lock:
        # Check idempotency cache to prevent duplicate submission on retries
        if key and key in _idempotency_cache:
            return _idempotency_cache[key]

        # Generate collision-safe 64-bit random suffix
        while True:
            candidate_id = f"RG-2026-{uuid.uuid4().hex[:8].upper()}"
            if not any(r["id"] == candidate_id for r in DEMO_REPORTS):
                new_id = candidate_id
                break

        now = datetime.utcnow()
        now_str = now.strftime("%Y-%m-%d %H:%M")
        now_iso = now.isoformat() + "Z"

        new_report = {
            "id": new_id,
            "type": payload.type,
            "category": payload.category,
            "description": payload.description,
            "location": payload.location,
            "latitude": payload.latitude or 13.0827,
            "longitude": payload.longitude or 80.2707,
            "date": now_str,
            "created_at_iso": now_iso,
            "status": "Pending",
            "severity": payload.severity or "Medium",
            "evidence_url": payload.evidence_url,
            "evidence_type": payload.evidence_type or "image",
            "assigned_officer": None,
            "officer_remarks": None,
            "is_public_approved": payload.type == "hazard",
            "version": 1
        }

        DEMO_REPORTS.insert(0, new_report)

        if key:
            _idempotency_cache[key] = new_report

        return new_report

@router.patch("/{report_id}/status", response_model=ReportResponse)
def update_report_status(report_id: str, payload: ReportUpdateStatus):
    """
    Update report status with optimistic concurrency control.
    """
    with _data_lock:
        report = next((r for r in DEMO_REPORTS if r["id"] == report_id), None)
        if not report:
            raise HTTPException(status_code=404, detail="Report not found")

        # Optimistic concurrency check
        current_version = report.get("version", 1)
        if payload.expected_version is not None and payload.expected_version != current_version:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Conflict: Report was modified by another officer. Expected version {payload.expected_version}, current version is {current_version}."
            )

        report["status"] = payload.status
        report["version"] = current_version + 1
        if payload.officer_remarks:
            report["officer_remarks"] = payload.officer_remarks
        if payload.officer_name:
            report["assigned_officer"] = payload.officer_name
        if report["type"] == "hazard" and payload.status in ["Verified", "Resolved"]:
            report["is_public_approved"] = True

        return report
