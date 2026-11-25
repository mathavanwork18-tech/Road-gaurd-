from fastapi import APIRouter
from typing import List
from app.api.routes.reports import DEMO_REPORTS
from app.schemas.report import ReportResponse

router = APIRouter()

@router.get("/public", response_model=List[ReportResponse])
def get_public_hazards():
    """Return only approved road hazards for public awareness (no private violations)."""
    return [
        r for r in DEMO_REPORTS
        if r["type"] == "hazard" and r["is_public_approved"]
    ]
