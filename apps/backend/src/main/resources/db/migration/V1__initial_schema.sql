CREATE TABLE televisions (
  id VARCHAR(36) PRIMARY KEY,
  owner_id VARCHAR(128) NOT NULL,
  label VARCHAR(64) NOT NULL,
  token_hash VARCHAR(64) UNIQUE NOT NULL
);

CREATE TABLE manager_film (
    id UUID PRIMARY KEY,
    title VARCHAR(200) NOT NULL CHECK (CHAR_LENGTH(TRIM(title)) > 0),
    release_year INTEGER CHECK (release_year BETWEEN 1888 AND 2100)
);

CREATE INDEX manager_film_display_order ON manager_film (title, id);
