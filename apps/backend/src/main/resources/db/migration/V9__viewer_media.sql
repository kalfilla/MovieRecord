CREATE TABLE viewer_media_item (
  id UUID PRIMARY KEY,
  title VARCHAR(200) NOT NULL,
  media_kind VARCHAR(24) NOT NULL,
  mime_type VARCHAR(120) NOT NULL,
  summary TEXT NOT NULL,
  inline_content TEXT,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb
);
