from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field

class ReportBase(BaseModel):
    category: str
    description: str
    location: str
    type: str = "violation" # violation or hazard
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    evidence_url: Optional[str] = None
    evidence_type: Optional[str] = "image"
    severity: Optional[str] = "Medium"

class ReportCreate(ReportBase):
    pass

class ReportUpdateStatus(BaseModel):
    status: str # Pending, Under Review, Verified, Rejected, Resolved
    officer_remarks: Optional[str] = None
    officer_name: Optional[str] = "Traffic Officer"

class ReportResponse(ReportBase):
    id: str
    date: str
    status: str
    officer_remarks: Optional[str] = None
    assigned_officer: Optional[str] = None
    is_public_approved: bool = False

    class Config:
        from_attributes = True
