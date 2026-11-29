-- Query 09: Get Issue Details with Evidence & Status History
-- Purpose: Complete drilldown query for report detail modal.
-- Type: Read-only

SELECT
    i.*,
    COALESCE(
        json_agg(DISTINCT e.*) FILTER (WHERE e.id IS NOT NULL),
        '[]'
    ) AS evidence_files,
    COALESCE(
        json_agg(DISTINCT h.*) FILTER (WHERE h.id IS NOT NULL),
        '[]'
    ) AS timeline_history
FROM public.road_issues i
LEFT JOIN public.report_evidence e ON e.issue_id = i.id
LEFT JOIN public.issue_status_history h ON h.issue_id = i.id
WHERE i.id = 'RG-2026-TEST001'
GROUP BY i.id;
