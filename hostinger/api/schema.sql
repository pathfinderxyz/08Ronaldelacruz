CREATE TABLE IF NOT EXISTS users (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  email VARCHAR(191) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(32) NOT NULL DEFAULT 'admin',
  created_at VARCHAR(40) NOT NULL,
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS settings (
  id VARCHAR(32) NOT NULL PRIMARY KEY,
  notify_email VARCHAR(255) NOT NULL DEFAULT '',
  smtp_host VARCHAR(255) NOT NULL DEFAULT '',
  smtp_port INT NOT NULL DEFAULT 465,
  smtp_user VARCHAR(255) NOT NULL DEFAULT '',
  smtp_pass VARCHAR(255) NOT NULL DEFAULT '',
  smtp_from VARCHAR(255) NOT NULL DEFAULT '',
  from_name VARCHAR(255) NOT NULL DEFAULT 'Ronald De la Cruz',
  encryption VARCHAR(8) NOT NULL DEFAULT 'ssl',
  updated_at VARCHAR(40) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS articles (
  slug VARCHAR(191) NOT NULL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  category VARCHAR(191) NOT NULL DEFAULT 'Blog',
  excerpt TEXT,
  tldr TEXT,
  hero_image TEXT,
  date VARCHAR(20) NOT NULL DEFAULT '',
  read_time VARCHAR(20) NOT NULL DEFAULT '6 min',
  tags TEXT,
  content_html MEDIUMTEXT,
  video_url TEXT NULL,
  updated_at VARCHAR(40) NULL,
  KEY idx_articles_category (category),
  KEY idx_articles_date (date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS videos (
  slug VARCHAR(191) NOT NULL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  category VARCHAR(191) NOT NULL,
  youtube_id VARCHAR(64) NOT NULL DEFAULT '',
  video_url TEXT NULL,
  thumbnail TEXT NULL,
  description TEXT,
  content_html MEDIUMTEXT NULL,
  updated_at VARCHAR(40) NULL,
  KEY idx_videos_category (category)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS faqs (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  category VARCHAR(191) NOT NULL,
  question TEXT NOT NULL,
  answer MEDIUMTEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS certifications (
  slug VARCHAR(191) NOT NULL PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  category VARCHAR(191) NULL,
  icon VARCHAR(64) NULL,
  tldr TEXT,
  questions MEDIUMTEXT,
  sort_order INT NOT NULL DEFAULT 0,
  updated_at VARCHAR(40) NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS leads (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  name VARCHAR(255) NOT NULL DEFAULT '',
  email VARCHAR(255) NOT NULL,
  phone VARCHAR(64) NULL,
  company VARCHAR(255) NULL,
  cargo VARCHAR(255) NULL,
  profile_tier VARCHAR(64) NULL,
  inquiry_type VARCHAR(64) NULL,
  message TEXT NULL,
  event_type VARCHAR(64) NOT NULL,
  source_url VARCHAR(500) NULL,
  certification_slug VARCHAR(191) NULL,
  tool_name VARCHAR(255) NULL,
  tool_inputs_and_results MEDIUMTEXT NULL,
  assigned_bonus TEXT NULL,
  created_at VARCHAR(40) NOT NULL,
  KEY idx_leads_created (created_at),
  KEY idx_leads_profile (profile_tier),
  KEY idx_leads_event (event_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS newsletter (
  email VARCHAR(191) NOT NULL PRIMARY KEY,
  name VARCHAR(255) NULL,
  source_url VARCHAR(500) NULL,
  created_at VARCHAR(40) NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS automation_logs (
  id VARCHAR(36) NOT NULL PRIMARY KEY,
  event_id VARCHAR(36) NOT NULL,
  event_type VARCHAR(64) NOT NULL,
  payload MEDIUMTEXT NOT NULL,
  status VARCHAR(16) NOT NULL,
  http_code INT NULL,
  response TEXT NULL,
  created_at VARCHAR(40) NOT NULL,
  updated_at VARCHAR(40) NOT NULL,
  KEY idx_auto_created (created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
