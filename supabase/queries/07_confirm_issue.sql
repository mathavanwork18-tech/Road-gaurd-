-- Query 07: Confirm Road Problem Still Exists
-- Purpose: Atomically records a confirmation and increments count.
-- Type: Data modification

SELECT increment_issue_confirmation('RG-2026-TEST001');
