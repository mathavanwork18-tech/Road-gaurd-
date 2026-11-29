-- Query 01: Test Database Connection
-- Purpose: Verify basic connectivity, current database user, and server time.
-- Type: Read-only
-- Execution: Paste and run in Supabase SQL Editor.

SELECT
    NOW() AS current_server_time,
    CURRENT_USER AS connected_user,
    CURRENT_DATABASE() AS database_name,
    VERSION() AS postgres_version;
