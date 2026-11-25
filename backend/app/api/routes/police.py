from fastapi import APIRouter
from app.api.routes.reports import DEMO_REPORTS

router = APIRouter()

@router.get("/metrics")
def get_police_metrics():
    total = len(DEMO_REPORTS)
    pending = len([r for r in DEMO_REPORTS if r["status"] in ["Pending", "Under Review"]])
    verified = len([r for r in DEMO_REPORTS if r["status"] == "Verified"])
    resolved = len([r for r in DEMO_REPORTS if r["status"] == "Resolved"])

    return {
        "total_reports": total,
        "pending_review": pending,
        "verified_violations": verified,
        "resolved_hazards": resolved,
        "officer_desk": "Traffic Division-4 Central",
    }
