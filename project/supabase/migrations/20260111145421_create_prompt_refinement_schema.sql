/*
  # Multi-Modal Prompt Refinement System Schema

  ## Overview
  This migration creates the core database schema for a system that accepts multi-modal inputs 
  (text, images, documents) and refines them into standardized, structured prompts.

  ## New Tables
  
  ### `prompts`
  Stores the original user submissions with multi-modal inputs
  - `id` (uuid, primary key) - Unique identifier
  - `user_id` (uuid) - Reference to auth.users (nullable for now)
  - `text_input` (text) - Plain text description provided by user
  - `status` (text) - Processing status: pending, processing, completed, failed
  - `created_at` (timestamptz) - When the prompt was submitted
  - `updated_at` (timestamptz) - Last update timestamp

  ### `prompt_assets`
  Stores references to uploaded files (images, PDFs, documents)
  - `id` (uuid, primary key) - Unique identifier
  - `prompt_id` (uuid, foreign key) - Reference to prompts table
  - `asset_type` (text) - Type: image, pdf, document
  - `file_name` (text) - Original file name
  - `file_path` (text) - Path in Supabase storage
  - `file_size` (bigint) - File size in bytes
  - `mime_type` (text) - MIME type of the file
  - `created_at` (timestamptz) - When the asset was uploaded

  ### `prompt_refinements`
  Stores the refined, structured output
  - `id` (uuid, primary key) - Unique identifier
  - `prompt_id` (uuid, foreign key) - Reference to prompts table
  - `version` (integer) - Version number of the refinement
  - `core_intent` (text) - Extracted core intent/purpose
  - `functional_requirements` (jsonb) - Array of requirements with priorities
  - `technical_constraints` (jsonb) - Platform, performance, security constraints
  - `expected_deliverables` (jsonb) - Array of expected outputs
  - `assumptions` (jsonb) - Array of assumptions made
  - `ambiguities` (jsonb) - Array of questions/clarifications needed
  - `validation_status` (text) - complete, partial, rejected
  - `rejection_reason` (text) - Reason if rejected
  - `full_output` (jsonb) - Complete JSON output
  - `created_at` (timestamptz) - When the refinement was created

  ## Security
  - Enable RLS on all tables
  - Public access for demo purposes (can be restricted later with auth)
*/

CREATE TABLE IF NOT EXISTS prompts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id),
  text_input text DEFAULT '',
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'processing', 'completed', 'failed')),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS prompt_assets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_id uuid REFERENCES prompts(id) ON DELETE CASCADE NOT NULL,
  asset_type text NOT NULL CHECK (asset_type IN ('image', 'pdf', 'document', 'other')),
  file_name text NOT NULL,
  file_path text NOT NULL,
  file_size bigint DEFAULT 0,
  mime_type text,
  created_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS prompt_refinements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  prompt_id uuid REFERENCES prompts(id) ON DELETE CASCADE NOT NULL,
  version integer DEFAULT 1,
  core_intent text,
  functional_requirements jsonb DEFAULT '[]'::jsonb,
  technical_constraints jsonb DEFAULT '{}'::jsonb,
  expected_deliverables jsonb DEFAULT '[]'::jsonb,
  assumptions jsonb DEFAULT '[]'::jsonb,
  ambiguities jsonb DEFAULT '[]'::jsonb,
  validation_status text DEFAULT 'complete' CHECK (validation_status IN ('complete', 'partial', 'rejected')),
  rejection_reason text,
  full_output jsonb,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE prompts ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_assets ENABLE ROW LEVEL SECURITY;
ALTER TABLE prompt_refinements ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert prompts"
  ON prompts FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can view prompts"
  ON prompts FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can update prompts"
  ON prompts FOR UPDATE
  TO anon, authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Anyone can insert assets"
  ON prompt_assets FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can view assets"
  ON prompt_assets FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Anyone can insert refinements"
  ON prompt_refinements FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Anyone can view refinements"
  ON prompt_refinements FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE INDEX IF NOT EXISTS idx_prompt_assets_prompt_id ON prompt_assets(prompt_id);
CREATE INDEX IF NOT EXISTS idx_prompt_refinements_prompt_id ON prompt_refinements(prompt_id);
CREATE INDEX IF NOT EXISTS idx_prompts_created_at ON prompts(created_at DESC);