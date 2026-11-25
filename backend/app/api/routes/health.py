from fastapi import APIRouter

router = APIRouter()

@router.get("/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "RoadGuard India Core API",
        "environment": "demonstration",
        "timestamp": "2026-11-25T10:00:00Z"
    }
