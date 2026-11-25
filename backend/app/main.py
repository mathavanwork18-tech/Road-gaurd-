from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.api.routes import health, reports, hazards, police, analytics

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="RoadGuard India Core Road Safety & Citizen Reporting API",
    openapi_url=f"{settings.API_V1_STR}/openapi.json",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS setup
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.BACKEND_CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount Routes
app.include_router(health.router, prefix=settings.API_V1_STR, tags=["Health"])
app.include_router(reports.router, prefix=f"{settings.API_V1_STR}/reports", tags=["Reports"])
app.include_router(hazards.router, prefix=f"{settings.API_V1_STR}/hazards", tags=["Hazards"])
app.include_router(police.router, prefix=f"{settings.API_V1_STR}/police", tags=["Police Operations"])
app.include_router(analytics.router, prefix=f"{settings.API_V1_STR}/analytics", tags=["Safety Analytics"])

@app.get("/")
def root():
    return {
        "app": "RoadGuard India Core API",
        "status": "online",
        "documentation": "/docs",
        "mode": "Demonstration / Hackathon Edition"
    }
