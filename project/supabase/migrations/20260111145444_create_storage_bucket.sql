/*
  # Create Storage Bucket for Prompt Assets

  ## Overview
  Creates a storage bucket for storing uploaded files (images, PDFs, documents)
  
  ## Changes
  1. Create `prompt-assets` bucket
  2. Set up public access policies for uploads and downloads
  
  ## Security
  - Allow public uploads (can be restricted later)
  - Allow public downloads for viewing assets
*/

INSERT INTO storage.buckets (id, name, public)
VALUES ('prompt-assets', 'prompt-assets', true)
ON CONFLICT (id) DO NOTHING;

CREATE POLICY "Anyone can upload assets"
  ON storage.objects FOR INSERT
  TO anon, authenticated
  WITH CHECK (bucket_id = 'prompt-assets');

CREATE POLICY "Anyone can view assets"
  ON storage.objects FOR SELECT
  TO anon, authenticated
  USING (bucket_id = 'prompt-assets');

CREATE POLICY "Anyone can update assets"
  ON storage.objects FOR UPDATE
  TO anon, authenticated
  USING (bucket_id = 'prompt-assets')
  WITH CHECK (bucket_id = 'prompt-assets');