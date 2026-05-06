/*
  # Create letter_archives table

  1. New Tables
    - `letter_archives`
      - `id` (uuid, primary key) - Unique identifier for each letter record
      - `file_name` (text) - Original uploaded file name
      - `file_url` (text) - Storage URL for the uploaded image
      - `ocr_raw_text` (text) - Raw text extracted from OCR
      - `nomor_surat` (text) - Extracted letter number
      - `perihal` (text) - Extracted subject/perihal
      - `tanggal` (text) - Extracted or manually entered date
      - `status` (text) - Processing status: 'pending', 'processing', 'ready', 'sent'
      - `sent_to_sheets` (boolean) - Whether data has been sent to Google Sheets
      - `created_at` (timestamptz) - Record creation timestamp
      - `updated_at` (timestamptz) - Last update timestamp

  2. Security
    - Enable RLS on `letter_archives` table
    - Add policy for authenticated users to manage their own letter archives
    - Add policy for authenticated users to read their own data
*/

CREATE TABLE IF NOT EXISTS letter_archives (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  file_name text NOT NULL DEFAULT '',
  file_url text DEFAULT '',
  ocr_raw_text text DEFAULT '',
  nomor_surat text DEFAULT '',
  perihal text DEFAULT '',
  tanggal text DEFAULT '',
  status text NOT NULL DEFAULT 'pending',
  sent_to_sheets boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE letter_archives ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can view own letter archives"
  ON letter_archives FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert own letter archives"
  ON letter_archives FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own letter archives"
  ON letter_archives FOR UPDATE
  TO authenticated
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own letter archives"
  ON letter_archives FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

CREATE INDEX IF NOT EXISTS idx_letter_archives_user_id ON letter_archives(user_id);
CREATE INDEX IF NOT EXISTS idx_letter_archives_status ON letter_archives(status);
