# RoadGuard India — Row Level Security (RLS) Policy Guide

This document explains the security architecture, citizen privacy boundaries, and police access controls enforced by PostgreSQL Row Level Security (RLS) in RoadGuard India.

---

## 1. Security Architecture Principles

1. **Public-First Access Without Auth Gates**:
   Ordinary citizens can open RoadGuard India, view approved road hazards on the live map, inspect road conditions, and submit new incident reports without creating an account or logging in.

2. **Citizen Privacy & Evidence Protection**:
   Traffic violations submitted by citizens may contain vehicle registration numbers or bystander images. Such evidence is marked `is_private = TRUE` and is never exposed to public queries. Only approved road hazards (`is_public_approved = TRUE`) are rendered on public maps.

3. **Least Privilege Enforcement**:
   Status updates (e.g., changing status to `Verified`, `Rejected`, or `Resolved`) and officer remark annotations are strictly reserved for users authenticated with `police` or `admin` roles.

---

## 2. Table-by-Table Policy Summary

### A. `public.road_issues`
- **`Public read approved road issues`**:
  `FOR SELECT USING (is_public_approved = TRUE)`  
  Allows anonymous and authenticated users alike to fetch active road hazards within the visible map viewport.
- **`Public insert road issue`**:
  `FOR INSERT WITH CHECK (TRUE)`  
  Permits any citizen to report a road defect or hazard.
- **`Police update road issues`**:
  `FOR UPDATE USING (EXISTS (SELECT 1 FROM public.profiles WHERE id = auth.uid() AND role IN ('police', 'admin')))`  
  Ensures only official department officers can alter status or attach official notices.

### B. `public.report_evidence`
- **`Public read evidence`**:
  `FOR SELECT USING (is_private = FALSE)`  
  Only non-private hazard media is queryable by public users.
- **`Public insert evidence`**:
  `FOR INSERT WITH CHECK (TRUE)`  
  Permits citizens to attach photos to new reports.

### C. `public.issue_confirmations`
- **`Public read confirmations`**: `FOR SELECT USING (TRUE)`
- **`Public insert confirmations`**: `FOR INSERT WITH CHECK (TRUE)`  
  Enables crowdsourced affirmations ("Still exists") with optional client fingerprinting.
