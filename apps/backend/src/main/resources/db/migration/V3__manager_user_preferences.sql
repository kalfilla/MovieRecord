ALTER TABLE manager_avatar RENAME TO manager_user;

ALTER TABLE manager_user
    ADD COLUMN preferences JSONB NOT NULL DEFAULT '{}'::jsonb,
    ADD CONSTRAINT manager_user_preferences_object
        CHECK (jsonb_typeof(preferences) = 'object');
