# RoadGuard India — Supabase Setup & Operations Guide

This guide details the complete, safe, and modular setup procedure for integrating RoadGuard India with a live Supabase PostgreSQL backend.

---

## 1. Supabase Project Creation
1. Go to [https://supabase.com](https://supabase.com) and create a free project named `roadguard-india`.
2. Select your nearest AWS region (e.g., `ap-south-1` Mumbai).
3. Set a strong database password and copy your project URL and anon public key from **Project Settings -> API**.

---

## 2. Environment Configuration
Create or update your `.env.local` in the `frontend/` directory (never commit this file):
```bash
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR...
```
*(Only `anon` public key is used. NEVER place `service_role` key in frontend environment variables).*

---

## 3. Migration Execution Order
Open the **Supabase Dashboard -> SQL Editor** and execute the migration files sequentially:

| Order | Migration File | Description |
| :---: | :--- | :--- |
| **1** | `migrations/001_create_profiles.sql` | Creates user profiles table linked to `auth.users`. |
| **2** | `migrations/002_create_road_issues.sql` | Creates main road problems table with coordinate constraints. |
| **3** | `migrations/003_create_report_evidence.sql` | Creates evidence media table with privacy flags. |
| **4** | `migrations/004_create_issue_confirmations.sql` | Creates community affirmations table with uniqueness constraint. |
| **5** | `migrations/005_create_issue_status_history.sql` | Creates immutable lifecycle status history audit ledger. |
| **6** | `migrations/006_create_indexes.sql` | Builds B-Tree spatial and status query indexes. |
| **7** | `migrations/007_enable_rls.sql` | Enables PostgreSQL Row Level Security across all 5 tables. |
| **8** | `migrations/008_create_rls_policies.sql` | Enforces public hazard read + private evidence protection. |
| **9** | `migrations/009_create_functions.sql` | Installs `get_issues_in_viewport()` and `increment_issue_confirmation()`. |
| **10**| `migrations/010_create_triggers.sql` | Sets up automated `updated_at` and status audit triggers. |

---

## 4. Seed Initial Data
In SQL Editor, paste and execute:
```sql
-- Paste contents of supabase/seed/development_seed.sql
```

---

## 5. Verification & Testing
Execute queries from `supabase/queries/`:
1. `01_test_connection.sql` -> Verifies connection and server version.
2. `03_get_issues_in_viewport.sql` -> Confirms spatial bounding query function.
3. `11_verify_rls.sql` -> Verifies `rowsecurity = true` on all tables.

---

## 6. TypeScript Type Generation
To regenerate TypeScript types from live Supabase schema:
```bash
npx supabase gen types typescript --project-id <your-project-id> > frontend/src/integrations/supabase/types/database.types.ts
```

---

## 7. Security Best Practices
- **Never expose `service_role`**: Frontend client only uses the `anon` public key.
- **RLS verification**: Verified via `queries/11_verify_rls.sql`.
- **Public-first**: Anonymous citizens can view public hazards without being forced to authenticate.
