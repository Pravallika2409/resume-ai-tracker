/*
# Create analyses table for Resume AI Tracker

1. New Tables
- `analyses`
  - `id` (uuid, primary key)
  - `user_id` (uuid, references auth.users, defaults to authenticated user)
  - `resume_name` (text, optional name of uploaded resume file)
  - `resume_text` (text, full extracted resume text)
  - `job_title` (text, optional job title the user is targeting)
  - `job_description` (text, the job description text)
  - `result` (jsonb, the full structured analysis result)
  - `ats_score` (integer, 0-100 overall ATS match score, for quick sorting/trending)
  - `created_at` (timestamptz, defaults to now)
2. Security
- Enable RLS on `analyses`.
- Owner-scoped CRUD: each authenticated user can only access rows they own.
- `user_id` defaults to `auth.uid()` so inserts omitting it still succeed.
3. Notes
- Email confirmation stays OFF.
- One analysis row per resume-vs-JD comparison; history is built from these rows.
*/

CREATE TABLE IF NOT EXISTS analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  resume_name text,
  resume_text text NOT NULL,
  job_title text,
  job_description text NOT NULL,
  result jsonb NOT NULL DEFAULT '{}'::jsonb,
  ats_score integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "select_own_analyses" ON analyses;
CREATE POLICY "select_own_analyses" ON analyses
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "insert_own_analyses" ON analyses;
CREATE POLICY "insert_own_analyses" ON analyses
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "update_own_analyses" ON analyses;
CREATE POLICY "update_own_analyses" ON analyses
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "delete_own_analyses" ON analyses;
CREATE POLICY "delete_own_analyses" ON analyses
  FOR DELETE TO authenticated USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_analyses_user_created ON analyses (user_id, created_at DESC);
