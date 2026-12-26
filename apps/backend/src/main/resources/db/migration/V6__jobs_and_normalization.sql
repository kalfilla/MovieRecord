CREATE TABLE durable_job (
  id UUID PRIMARY KEY,
  job_type VARCHAR(40) NOT NULL,
  status VARCHAR(24) NOT NULL,
  progress_pct INT NOT NULL DEFAULT 0 CHECK (progress_pct BETWEEN 0 AND 100),
  lease_owner VARCHAR(120),
  lease_expires_at TIMESTAMPTZ,
  fencing_token BIGINT NOT NULL DEFAULT 1,
  telemetry_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE normalization_plan_item (
  id UUID PRIMARY KEY,
  job_id UUID NOT NULL REFERENCES durable_job (id) ON DELETE CASCADE,
  original_path VARCHAR(512) NOT NULL,
  proposed_path VARCHAR(512) NOT NULL,
  rule_source VARCHAR(24) NOT NULL,
  blocked_reason VARCHAR(200),
  quarantine_state VARCHAR(24) NOT NULL DEFAULT 'NONE',
  reviewed BOOLEAN NOT NULL DEFAULT FALSE
);
