-- Migration 008: Create Row Level Security Policies
-- Description: Enforces public read of approved road hazards while protecting citizen privacy.
-- Execution Order: 8

-- 1. Profiles
CREATE POLICY "Public profiles are readable" ON public.profiles
    FOR SELECT USING (TRUE);

CREATE POLICY "Users can update own profile" ON public.profiles
    FOR UPDATE USING (auth.uid() = id);

-- 2. Road Issues
-- Anyone (including anonymous citizens) can read public approved hazards
CREATE POLICY "Public read approved road issues" ON public.road_issues
    FOR SELECT USING (is_public_approved = TRUE);

-- Anyone can submit a road issue
CREATE POLICY "Public insert road issue" ON public.road_issues
    FOR INSERT WITH CHECK (TRUE);

-- Police officers can update status & details
CREATE POLICY "Police update road issues" ON public.road_issues
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM public.profiles
            WHERE id = auth.uid() AND role IN ('police', 'admin')
        )
    );

-- 3. Evidence
CREATE POLICY "Public read evidence" ON public.report_evidence
    FOR SELECT USING (is_private = FALSE);

CREATE POLICY "Public insert evidence" ON public.report_evidence
    FOR INSERT WITH CHECK (TRUE);

-- 4. Confirmations
CREATE POLICY "Public read confirmations" ON public.issue_confirmations
    FOR SELECT USING (TRUE);

CREATE POLICY "Public insert confirmations" ON public.issue_confirmations
    FOR INSERT WITH CHECK (TRUE);
