CREATE TABLE storage_unit (
  id UUID PRIMARY KEY,
  code VARCHAR(64) UNIQUE NOT NULL,
  label VARCHAR(160) NOT NULL,
  mount_path VARCHAR(512) NOT NULL,
  access_mode VARCHAR(8) NOT NULL CHECK (access_mode IN ('RO', 'RW')),
  status VARCHAR(16) NOT NULL,
  total_bytes BIGINT,
  free_bytes BIGINT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE discovery_agent (
  id UUID PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  host_label VARCHAR(160) NOT NULL,
  token_hash VARCHAR(64) UNIQUE NOT NULL,
  allow_mutations BOOLEAN NOT NULL DEFAULT FALSE,
  status VARCHAR(16) NOT NULL,
  allowed_roots_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  last_heartbeat_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE storage_move_plan (
  id UUID PRIMARY KEY,
  source_unit_id UUID NOT NULL REFERENCES storage_unit (id),
  target_unit_id UUID NOT NULL REFERENCES storage_unit (id),
  source_path VARCHAR(512) NOT NULL,
  target_path VARCHAR(512) NOT NULL,
  mode VARCHAR(16) NOT NULL,
  status VARCHAR(16) NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
