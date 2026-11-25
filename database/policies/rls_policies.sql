-- ====================================================================
-- RoadGuard India — Row Level Security (RLS) Policies
-- Enforces citizen privacy and protects traffic violation evidence
-- ====================================================================

ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_evidence ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.report_status_history ENABLE ROW LEVEL SECURITY;

-- 1. Reports RLS
-- Citizens can read their own submitted reports
CREATE POLICY citizen_read_own_reports ON public.reports
    FOR SELECT
    USING (auth.uid() = user_id);

-- Citizens can view approved public road hazards (NEVER unapproved private violations)
CREATE POLICY public_read_approved_hazards ON public.reports
    FOR SELECT
    USING (type = 'hazard' AND is_public_approved = TRUE);

-- Authorized police officers can read and audit all reports
CREATE POLICY police_read_all_reports ON public.reports
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role IN ('police', 'admin')
        )
    );

-- Police officers can update status & remarks
CREATE POLICY police_update_reports ON public.reports
    FOR UPDATE
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role IN ('police', 'admin')
        )
    );

-- Citizens can insert new reports
CREATE POLICY citizen_insert_report ON public.reports
    FOR INSERT
    WITH CHECK (auth.uid() = user_id OR auth.uid() IS NULL);

-- 2. Evidence Media RLS
-- Public can only see media for approved public hazards
CREATE POLICY public_read_approved_hazard_media ON public.report_evidence
    FOR SELECT
    USING (is_private = FALSE);

-- Police can view all evidence including private traffic violations
CREATE POLICY police_read_all_evidence ON public.report_evidence
    FOR SELECT
    USING (
        EXISTS (
            SELECT 1 FROM public.users
            WHERE id = auth.uid() AND role IN ('police', 'admin')
        )
    );
