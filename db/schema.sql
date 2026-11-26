-- macOS Web — MySQL schema
-- The API also creates these tables automatically on first use.
-- Run this manually if your database user cannot CREATE tables.
--
--   mysql -h HOST -u USER -p DATABASE < db/schema.sql

CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(64) NOT NULL,
  created_at BIGINT NOT NULL,
  PRIMARY KEY (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS bookmarks (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id VARCHAR(64) NOT NULL,
  url VARCHAR(2048) NOT NULL,
  url_hash CHAR(64) NOT NULL,
  title VARCHAR(512) NOT NULL DEFAULT '',
  created_at BIGINT NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uniq_bookmark (user_id, url_hash),
  KEY idx_bookmark_user (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS history (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id VARCHAR(64) NOT NULL,
  url VARCHAR(2048) NOT NULL,
  title VARCHAR(512) NOT NULL DEFAULT '',
  visited_at BIGINT NOT NULL,
  PRIMARY KEY (id),
  KEY idx_history_user (user_id, visited_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS notes (
  id VARCHAR(64) NOT NULL,
  user_id VARCHAR(64) NOT NULL,
  body MEDIUMTEXT NOT NULL,
  updated_at BIGINT NOT NULL,
  PRIMARY KEY (user_id, id),
  KEY idx_notes_user (user_id, updated_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
