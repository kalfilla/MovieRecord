CREATE TABLE agent_pairing_token (
  id UUID PRIMARY KEY,
  code_hash VARCHAR(128) NOT NULL UNIQUE,
  agent_name VARCHAR(120) NOT NULL,
  server_url VARCHAR(512) NOT NULL,
  created_by VARCHAR(128) NOT NULL,
  expires_at TIMESTAMPTZ NOT NULL,
  redeemed_at TIMESTAMPTZ,
  agent_id UUID
);

ALTER TABLE discovery_agent
  ADD COLUMN IF NOT EXISTS server_url VARCHAR(512),
  ADD COLUMN IF NOT EXISTS allow_mutations BOOLEAN NOT NULL DEFAULT FALSE,
  ADD COLUMN IF NOT EXISTS allowed_roots_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  ADD COLUMN IF NOT EXISTS revoked_at TIMESTAMPTZ;
