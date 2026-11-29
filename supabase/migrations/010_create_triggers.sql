-- Migration 010: Create Database Triggers
-- Description: Automatically updates `updated_at` timestamp and tracks status history on update.
-- Execution Order: 10

-- 1. Trigger function to update updated_at
CREATE OR REPLACE FUNCTION set_updated_at_timestamp()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_road_issues_updated_at
BEFORE UPDATE ON public.road_issues
FOR EACH ROW EXECUTE FUNCTION set_updated_at_timestamp();

-- 2. Audit trigger on status changes
CREATE OR REPLACE FUNCTION log_road_issue_status_change()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.status IS DISTINCT FROM NEW.status THEN
        INSERT INTO public.issue_status_history (issue_id, from_status, to_status, note)
        VALUES (NEW.id, OLD.status, NEW.status, 'Status updated in system.');
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_road_issues_status_audit
AFTER UPDATE OF status ON public.road_issues
FOR EACH ROW EXECUTE FUNCTION log_road_issue_status_change();
