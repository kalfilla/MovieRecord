CREATE TABLE master_entry (
  id UUID PRIMARY KEY,
  category VARCHAR(40) NOT NULL,
  code VARCHAR(64) NOT NULL,
  label VARCHAR(160) NOT NULL,
  metadata_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  UNIQUE (category, code)
);

CREATE TABLE catalog_library (
  id UUID PRIMARY KEY,
  code VARCHAR(64) UNIQUE NOT NULL,
  name VARCHAR(160) NOT NULL,
  catalog_profile VARCHAR(40) NOT NULL,
  root_paths_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE library_ingestion_proposal (
  id UUID PRIMARY KEY,
  library_id UUID NOT NULL REFERENCES catalog_library (id) ON DELETE CASCADE,
  title VARCHAR(200) NOT NULL,
  source_path VARCHAR(512) NOT NULL,
  status VARCHAR(24) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
