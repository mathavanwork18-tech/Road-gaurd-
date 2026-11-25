from fastapi import APIRouter
from app.api.routes.reports import DEMO_REPORTS

router = APIRouter()

@router.get("/overview")
def get_analytics_overview():
    category_counts = {}
    for r in DEMO_REPORTS:
        cat = r["category"]
        category_counts[cat] = category_counts.get(cat, 0) + 1

    return {
        "category_distribution": category_counts,
        "hotspots": [
            {"name": "Anna Salai Junction, Chennai", "count": 14, "risk_level": "High"},
            {"name": "Hebbal Flyover, Bengaluru", "count": 21, "risk_level": "Severe"},
            {"name": "Ring Road, South Ext, Delhi", "count": 18, "risk_level": "High"},
        ],
        "monthly_reduction_rate": "+18.4%"
    }
