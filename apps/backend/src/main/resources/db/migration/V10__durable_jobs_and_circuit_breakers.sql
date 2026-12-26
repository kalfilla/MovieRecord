ALTER TABLE durable_job
  ADD COLUMN payload_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  ADD COLUMN attempt_count INT NOT NULL DEFAULT 0,
  ADD COLUMN max_attempts INT NOT NULL DEFAULT 3,
  ADD COLUMN idempotency_key VARCHAR(128),
  ADD COLUMN error_code VARCHAR(64),
  ADD COLUMN cancel_requested_at TIMESTAMPTZ,
  ADD COLUMN parent_job_id UUID;

ALTER TABLE viewer_profile
  ALTER COLUMN pin_hash TYPE VARCHAR(255),
  ADD COLUMN failed_pin_attempts INT NOT NULL DEFAULT 0,
  ADD COLUMN pin_locked_until TIMESTAMPTZ;

CREATE TABLE collection_revision (
  id UUID PRIMARY KEY,
  collection_id UUID NOT NULL REFERENCES catalog_collection (id) ON DELETE CASCADE,
  revision_number INT NOT NULL,
  items_json JSONB NOT NULL DEFAULT '[]'::jsonb,
  published_by VARCHAR(128) NOT NULL,
  published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (collection_id, revision_number)
);

CREATE INDEX idx_durable_job_status_lease
  ON durable_job (status, lease_expires_at);

CREATE UNIQUE INDEX idx_durable_job_idempotency
  ON durable_job (idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE INDEX idx_norm_item_job
  ON normalization_plan_item (job_id);

CREATE INDEX idx_proposal_lib_status
  ON library_ingestion_proposal (library_id, status);

CREATE INDEX idx_collection_owner_tier
  ON catalog_collection (owner_subject, tier);

CREATE INDEX idx_viewer_profile_owner
  ON viewer_profile (owner_subject);
