# RoadGuard India — Demo Mode & Future Supabase Auth Integration

## 1. Hackathon Demonstration Flow

RoadGuard India is currently configured in **Demo Mode**:
- **Public Citizen Access**: Clicking **"Continue as Public User"** immediately grants access to the citizen dashboard without requiring OTP, SMS confirmation, or password input.
- **Police Console Access**: Clicking **"Police / Official Login"** allows instant inspection of the police command interface as *Inspector R. Selvan (Traffic Div-4)*.
- **Local Persistence**: Reports, hazards, and notifications are securely stored in the browser's `localStorage`, allowing the user to submit new violations, view them in *My Reports*, and see status updates reflected immediately.

## 2. Production Transition to Supabase Auth

To connect production Supabase Authentication:
1. In `frontend/src/app/App.tsx`, wrap the application in a `SupabaseAuthProvider`.
2. Replace `localStorage` calls in `reportService.ts` with Supabase client calls (`supabase.from('reports').select('*')`).
3. Set environment variables in `frontend/.env`:
   ```bash
   VITE_SUPABASE_URL=https://[YOUR-PROJECT].supabase.co
   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
   ```
4. Run the SQL schema and RLS policies from `database/schema/schema.sql` and `database/policies/rls_policies.sql`.
