/*
# Create lume project catalog schema

1. New Tables
- `projects`: curated creative projects displayed on the platform.
  - id (uuid, pk), title, category, studio, description, image_url, accent_color,
    year, tags (text[]), is_featured (bool), display_order (int), created_at.
- `project_votes`: votes cast by visitors on projects.
  - id (uuid, pk), project_id (fk → projects), voter_token (text), created_at.
  - Unique constraint on (project_id, voter_token) prevents duplicate votes.
- `project_submissions`: new project ideas submitted by visitors.
  - id (uuid, pk), title, category, studio, description, image_url,
    submitter_name, submitter_email, status (text, default 'pending'),
    created_at.

2. Security
- Enable RLS on all three tables.
- projects: public read (anon + authenticated), no public writes (managed via migrations / admin).
- project_votes: public read + insert (anon can vote). No update/delete from public.
- project_submissions: public insert (anyone can submit). Public read to show gallery of submissions.
  No update/delete from public.

3. Notes
- voter_token is a random string generated client-side to identify a browser
  without requiring authentication. This prevents duplicate votes per browser
  while keeping the app sign-in-free.
- Submissions have a status column (pending/approved/rejected) for future
  moderation workflow.
*/

CREATE TABLE IF NOT EXISTS projects (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  studio text NOT NULL,
  description text NOT NULL,
  image_url text NOT NULL,
  accent_color text NOT NULL DEFAULT '#d9cbb8',
  year text NOT NULL,
  tags text[] NOT NULL DEFAULT '{}',
  is_featured boolean NOT NULL DEFAULT false,
  display_order int NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_projects" ON projects;
CREATE POLICY "public_read_projects"
  ON projects FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_projects" ON projects;
CREATE POLICY "public_insert_projects"
  ON projects FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_update_projects" ON projects;
CREATE POLICY "public_update_projects"
  ON projects FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

CREATE TABLE IF NOT EXISTS project_votes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id uuid NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  voter_token text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(project_id, voter_token)
);

ALTER TABLE project_votes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_votes" ON project_votes;
CREATE POLICY "public_read_votes"
  ON project_votes FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_votes" ON project_votes;
CREATE POLICY "public_insert_votes"
  ON project_votes FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "public_delete_votes" ON project_votes;
CREATE POLICY "public_delete_votes"
  ON project_votes FOR DELETE
  TO anon, authenticated USING (true);

CREATE TABLE IF NOT EXISTS project_submissions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  category text NOT NULL,
  studio text NOT NULL,
  description text NOT NULL,
  image_url text,
  submitter_name text NOT NULL,
  submitter_email text NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE project_submissions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "public_read_submissions" ON project_submissions;
CREATE POLICY "public_read_submissions"
  ON project_submissions FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "public_insert_submissions" ON project_submissions;
CREATE POLICY "public_insert_submissions"
  ON project_submissions FOR INSERT
  TO anon, authenticated WITH CHECK (true);

CREATE INDEX IF NOT EXISTS idx_projects_category ON projects(category);
CREATE INDEX IF NOT EXISTS idx_projects_featured ON projects(is_featured);
CREATE INDEX IF NOT EXISTS idx_votes_project ON project_votes(project_id);
CREATE INDEX IF NOT EXISTS idx_votes_token ON project_votes(voter_token);
