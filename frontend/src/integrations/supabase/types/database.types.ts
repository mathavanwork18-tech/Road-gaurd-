/**
 * RoadGuard India — Supabase Database Types
 * Generated representation of database schema for typed PostgREST queries and mutations.
 */

export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string; // UUID primary key
          full_name: string | null;
          email: string | null;
          role: 'citizen' | 'police' | 'admin';
          badge_number: string | null;
          station_code: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id: string;
          full_name?: string | null;
          email?: string | null;
          role?: 'citizen' | 'police' | 'admin';
          badge_number?: string | null;
          station_code?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          full_name?: string | null;
          email?: string | null;
          role?: 'citizen' | 'police' | 'admin';
          badge_number?: string | null;
          station_code?: string | null;
          updated_at?: string;
        };
      };
      road_issues: {
        Row: {
          id: string; // e.g. RG-2026-XXXX
          category: string;
          severity: 'Low' | 'Medium' | 'High' | 'Critical';
          title: string;
          description: string;
          location_name: string;
          latitude: number;
          longitude: number;
          accuracy_meters: number | null;
          status: 'Pending' | 'Under Review' | 'Verified' | 'Rejected' | 'Resolved';
          is_public_approved: boolean;
          confirmation_count: number;
          risk_score: number | null;
          reporter_id: string | null;
          reported_at: string;
          updated_at: string;
          resolved_at: string | null;
        };
        Insert: {
          id?: string;
          category: string;
          severity?: 'Low' | 'Medium' | 'High' | 'Critical';
          title: string;
          description: string;
          location_name: string;
          latitude: number;
          longitude: number;
          accuracy_meters?: number | null;
          status?: 'Pending' | 'Under Review' | 'Verified' | 'Rejected' | 'Resolved';
          is_public_approved?: boolean;
          confirmation_count?: number;
          risk_score?: number | null;
          reporter_id?: string | null;
          reported_at?: string;
          updated_at?: string;
          resolved_at?: string | null;
        };
        Update: {
          category?: string;
          severity?: 'Low' | 'Medium' | 'High' | 'Critical';
          title?: string;
          description?: string;
          location_name?: string;
          latitude?: number;
          longitude?: number;
          accuracy_meters?: number | null;
          status?: 'Pending' | 'Under Review' | 'Verified' | 'Rejected' | 'Resolved';
          is_public_approved?: boolean;
          confirmation_count?: number;
          risk_score?: number | null;
          updated_at?: string;
          resolved_at?: string | null;
        };
      };
      report_evidence: {
        Row: {
          id: string;
          issue_id: string;
          media_url: string;
          media_type: 'image' | 'video';
          file_size_bytes: number | null;
          is_private: boolean;
          uploaded_at: string;
        };
        Insert: {
          id?: string;
          issue_id: string;
          media_url: string;
          media_type?: 'image' | 'video';
          file_size_bytes?: number | null;
          is_private?: boolean;
          uploaded_at?: string;
        };
        Update: {
          media_url?: string;
          is_private?: boolean;
        };
      };
      issue_confirmations: {
        Row: {
          id: string;
          issue_id: string;
          user_id: string | null;
          client_fingerprint: string | null;
          confirmed_at: string;
        };
        Insert: {
          id?: string;
          issue_id: string;
          user_id?: string | null;
          client_fingerprint?: string | null;
          confirmed_at?: string;
        };
      };
      issue_status_history: {
        Row: {
          id: string;
          issue_id: string;
          changed_by: string | null;
          from_status: string | null;
          to_status: string;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          issue_id: string;
          changed_by?: string | null;
          from_status?: string | null;
          to_status: string;
          note?: string | null;
          created_at?: string;
        };
      };
    };
  };
}
