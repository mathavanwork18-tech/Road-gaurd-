-- Query 11: Verify Row Level Security Policies
-- Purpose: Inspect active RLS policies and table enforcement status.
-- Type: Read-only

SELECT
    schemaname,
    tablename,
    rowsecurity AS rls_enabled
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('profiles', 'road_issues', 'report_evidence', 'issue_confirmations', 'issue_status_history');
