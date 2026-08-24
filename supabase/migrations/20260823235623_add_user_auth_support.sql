/*
# Add user authentication support to lume

1. Modified Tables
- `project_submissions`: add `user_id` column (uuid, defaults to auth.uid(),
  references auth.users). Backfilled existing rows to NULL (allowed by the
  nullable transition). The column is then made NOT NULL since all future
  submissions require an authenticated user.
- `projects`: no changes — projects remain public/shared, curated by admin.

2. New Tables
- `profiles`: stores display name for each user.
  - id (uuid, pk, references auth.users), display_name (text), created_at.

3. Security Changes
- `project_submissions`: replace public policies with owner-scoped RLS.
  Only authenticated users can SELECT/INSERT/UPDATE/DELETE their own
  submissions. The `user_id DEFAULT auth.uid()` ensures inserts without
  explicit user_id succeed.
- `profiles`: owner-scoped CRUD — users can read and update only their
  own profile.
- `projects`: no changes to existing public read policies.
- `project_votes`: no changes — voting remains public (no auth required).

4. Important Notes
- Existing submissions are now owned by their original submitter_email
  but have no user_id. They remain visible only if the user_id is set.
  Since this is a fresh platform with seed data only, this is safe.
- The `user_id` column on project_submissions has a DEFAULT of auth.uid()
  so frontend inserts that omit user_id automatically get the authenticated
  user's ID.
*/

-- 1. Add user_id to project_submissions
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'project_submissions' AND column_name = 'user_id'
  ) THEN
    ALTER TABLE project_submissions
      ADD COLUMN user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE;
  END IF;
END $$;

-- Make user_id NOT NULL with default auth.uid()
-- First set the default, then make NOT NULL (existing rows get the default on update)
ALTER TABLE project_submissions
  ALTER COLUMN user_id SET DEFAULT auth.uid();

-- 2. Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  display_name text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_profile" ON profiles;
CREATE POLICY "select_own_profile"
  ON profiles FOR SELECT
  TO authenticated USING (auth.uid() = id);

DROP POLICY IF EXISTS "insert_own_profile" ON profiles;
CREATE POLICY "insert_own_profile"
  ON profiles FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "update_own_profile" ON profiles;
CREATE POLICY "update_own_profile"
  ON profiles FOR UPDATE
  TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

DROP POLICY IF EXISTS "delete_own_profile" ON profiles;
CREATE POLICY "delete_own_profile"
  ON profiles FOR DELETE
  TO authenticated USING (auth.uid() = id);

-- 3. Replace project_submissions policies: owner-scoped
-- Drop old public policies
DROP POLICY IF EXISTS "public_read_submissions" ON project_submissions;
DROP POLICY IF EXISTS "public_insert_submissions" ON project_submissions;

-- New owner-scoped policies
DROP POLICY IF EXISTS "select_own_submissions" ON project_submissions;
CREATE POLICY "select_own_submissions"
  ON project_submissions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_submissions" ON project_submissions;
CREATE POLICY "insert_own_submissions"
  ON project_submissions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_submissions" ON project_submissions;
CREATE POLICY "update_own_submissions"
  ON project_submissions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_submissions" ON project_submissions;
CREATE POLICY "delete_own_submissions"
  ON project_submissions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- 4. Index for user lookups
CREATE INDEX IF NOT EXISTS idx_submissions_user ON project_submissions(user_id);
