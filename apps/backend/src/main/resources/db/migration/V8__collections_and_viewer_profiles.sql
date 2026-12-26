CREATE TABLE catalog_collection (
  id UUID PRIMARY KEY,
  owner_subject VARCHAR(128) NOT NULL,
  name VARCHAR(160) NOT NULL,
  tier VARCHAR(16) NOT NULL CHECK (tier IN ('PRIVATE', 'SHARED', 'PUBLIC')),
  revision_number INT NOT NULL DEFAULT 1,
  items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE collection_acl (
  collection_id UUID NOT NULL REFERENCES catalog_collection (id) ON DELETE CASCADE,
  grantee_subject VARCHAR(128) NOT NULL,
  access_level VARCHAR(8) NOT NULL CHECK (access_level IN ('RO', 'RW')),
  PRIMARY KEY (collection_id, grantee_subject)
);

CREATE TABLE viewer_profile (
  id UUID PRIMARY KEY,
  owner_subject VARCHAR(128) NOT NULL,
  display_name VARCHAR(120) NOT NULL,
  avatar VARCHAR(64) NOT NULL,
  pin_hash VARCHAR(64),
  kids_mode BOOLEAN NOT NULL DEFAULT FALSE,
  allowed_collections_json JSONB NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE profile_playlist (
  id UUID PRIMARY KEY,
  profile_id UUID NOT NULL REFERENCES viewer_profile (id) ON DELETE CASCADE,
  name VARCHAR(160) NOT NULL,
  visibility VARCHAR(16) NOT NULL,
  items_json JSONB NOT NULL DEFAULT '[]'::jsonb
);
