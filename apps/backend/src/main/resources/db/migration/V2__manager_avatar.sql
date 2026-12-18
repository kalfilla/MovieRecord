CREATE TABLE manager_avatar (
    subject VARCHAR(255) PRIMARY KEY,
    avatar VARCHAR(40) NOT NULL DEFAULT 'avatar-1',
    image BYTEA
);
