-- Older sign-ups and clients without a checklist have an empty selection.
ALTER TABLE signups ADD COLUMN must_haves TEXT NOT NULL DEFAULT '[]'
  CHECK (json_valid(must_haves) AND json_type(must_haves) = 'array');
