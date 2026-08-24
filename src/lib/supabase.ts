import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export type Project = {
  id: string;
  title: string;
  category: string;
  studio: string;
  description: string;
  image_url: string;
  accent_color: string;
  year: string;
  tags: string[];
  is_featured: boolean;
  display_order: number;
  created_at: string;
};

export type ProjectSubmission = {
  id: string;
  title: string;
  category: string;
  studio: string;
  description: string;
  image_url: string | null;
  submitter_name: string;
  submitter_email: string;
  user_id: string;
  status: string;
  created_at: string;
};

export type ProjectVote = {
  id: string;
  project_id: string;
  voter_token: string;
  created_at: string;
};

export type Profile = {
  id: string;
  display_name: string;
  created_at: string;
};

export type AuthUser = {
  id: string;
  email: string;
  display_name: string;
};
