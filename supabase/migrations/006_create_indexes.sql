-- Migration 006: Create Performance Indexes
-- Description: Indexes for sub-millisecond geographic bounding, category filtering, and status lookups.
-- Execution Order: 6

CREATE INDEX IF NOT EXISTS idx_road_issues_location ON public.road_issues (latitude, longitude);
CREATE INDEX IF NOT EXISTS idx_road_issues_category ON public.road_issues (category);
CREATE INDEX IF NOT EXISTS idx_road_issues_status ON public.road_issues (status);
CREATE INDEX IF NOT EXISTS idx_road_issues_severity ON public.road_issues (severity);
CREATE INDEX IF NOT EXISTS idx_road_issues_reported_at ON public.road_issues (reported_at DESC);
CREATE INDEX IF NOT EXISTS idx_issue_confirmations_issue_id ON public.issue_confirmations (issue_id);
CREATE INDEX IF NOT EXISTS idx_report_evidence_issue_id ON public.report_evidence (issue_id);
