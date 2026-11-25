import uuid
from datetime import datetime
from typing import List, Optional
from fastapi import APIRouter, HTTPException, Query
from app.schemas.report import ReportCreate, ReportResponse, ReportUpdateStatus

router = APIRouter()

# In-memory realistic seed storage for demonstration
DEMO_REPORTS = [
    {
        "id": "RG-2026-8812",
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
    },
    {
        "id": "RG-2026-9043",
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
    }
]

@router.get("", response_model=List[ReportResponse])
def get_reports(
    type: Optional[str] = None,
    status: Optional[str] = None,
    limit: int = 50
):
    results = DEMO_REPORTS
    if type:
        results = [r for r in results if r["type"] == type]
    if status:
        results = [r for r in results if r["status"] == status]
    return results[:limit]

@router.get("/{report_id}", response_model=ReportResponse)
def get_report_detail(report_id: str):
    report = next((r for r in DEMO_REPORTS if r["id"] == report_id), None)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    return report

@router.post("", response_model=ReportResponse, status_code=201)
def create_report(payload: ReportCreate):
    new_id = f"RG-2026-{uuid.uuid4().hex[:4].upper()}"
    now_str = datetime.now().strftime("%Y-%m-%d %H:%M")

    new_report = {
        "id": new_id,
        "type": payload.type,
        "category": payload.category,
        "description": payload.description,
        "location": payload.location,
        "latitude": payload.latitude or 13.0827,
        "longitude": payload.longitude or 80.2707,
        "date": now_str,
        "status": "Pending",
        "severity": payload.severity or "Medium",
        "evidence_url": payload.evidence_url,
        "evidence_type": payload.evidence_type or "image",
        "assigned_officer": None,
        "officer_remarks": None,
        "is_public_approved": payload.type == "hazard",
    }
    DEMO_REPORTS.insert(0, new_report)
    return new_report

@router.patch("/{report_id}/status", response_model=ReportResponse)
def update_report_status(report_id: str, payload: ReportUpdateStatus):
    report = next((r for r in DEMO_REPORTS if r["id"] == report_id), None)
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
    
    report["status"] = payload.status
    if payload.officer_remarks:
        report["officer_remarks"] = payload.officer_remarks
    if payload.officer_name:
        report["assigned_officer"] = payload.officer_name
    if report["type"] == "hazard" and payload.status in ["Verified", "Resolved"]:
        report["is_public_approved"] = True

    return report
