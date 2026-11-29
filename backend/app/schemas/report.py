from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field

class ReportBase(BaseModel):
    category: str = Field(..., min_length=2, max_length=100, description="Incident or hazard category")
    description: str = Field(..., min_length=3, max_length=1500, description="Detailed description")
    location: str = Field(..., min_length=3, max_length=255, description="Human readable location or landmark")
    type: str = Field(default="violation", pattern="^(violation|hazard)$", description="Type of report")
    latitude: Optional[float] = Field(None, ge=-90.0, le=90.0, description="Latitude between -90 and 90")
    longitude: Optional[float] = Field(None, ge=-180.0, le=180.0, description="Longitude between -180 and 180")
    evidence_url: Optional[str] = Field(None, max_length=1000, description="Safe evidence URL")
    evidence_type: Optional[str] = Field(default="image", pattern="^(image|video)$")
    severity: Optional[str] = Field(default="Medium", pattern="^(Low|Medium|High|Critical)$")

class ReportCreate(ReportBase):
    idempotency_key: Optional[str] = Field(None, max_length=64, description="Unique client idempotency key to prevent double submits")

class ReportUpdateStatus(BaseModel):
    status: str = Field(..., pattern="^(Pending|Under Review|Verified|Rejected|Resolved)$")
    officer_remarks: Optional[str] = Field(None, max_length=1000)
    officer_name: Optional[str] = Field(default="Traffic Officer", max_length=100)
    expected_version: Optional[int] = Field(None, description="Optimistic concurrency control version")

class ReportResponse(ReportBase):
    id: str
    date: str
    status: str
    officer_remarks: Optional[str] = None
    assigned_officer: Optional[str] = None
    is_public_approved: bool = False
    version: int = 1
    created_at_iso: Optional[str] = None

    class Config:
        from_attributes = True

class PaginatedReportResponse(BaseModel):
    items: List[ReportResponse]
    total: int
    page: int
    page_size: int
    has_more: bool
