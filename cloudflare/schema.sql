-- Cloudflare D1 Schema for 執筆本陣 (Writing Honjin)
-- Zero private Vault data or API keys are stored in schema.

CREATE TABLE IF NOT EXISTS characters (
  id TEXT PRIMARY KEY,
  owner_token TEXT NOT NULL,
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_characters_owner ON characters(owner_token);

CREATE TABLE IF NOT EXISTS posts (
  id TEXT PRIMARY KEY,
  owner_token TEXT NOT NULL,
  group_id TEXT NOT NULL DEFAULT '',
  character_id TEXT NOT NULL,
  data_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_posts_owner ON posts(owner_token, created_at DESC);

CREATE TABLE IF NOT EXISTS revisions (
  id TEXT PRIMARY KEY,
  owner_token TEXT NOT NULL,
  group_id TEXT NOT NULL DEFAULT '',
  character_id TEXT NOT NULL,
  data_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_revisions_owner ON revisions(owner_token, created_at DESC);

CREATE TABLE IF NOT EXISTS shared_patterns (
  id TEXT PRIMARY KEY,
  owner_token TEXT NOT NULL,
  group_id TEXT NOT NULL DEFAULT '',
  target_type TEXT NOT NULL,
  first_line_key TEXT NOT NULL,
  data_json TEXT NOT NULL,
  use_count INTEGER NOT NULL DEFAULT 1,
  last_used_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_patterns_type ON shared_patterns(target_type, last_used_at DESC);
CREATE INDEX IF NOT EXISTS idx_patterns_group ON shared_patterns(group_id, target_type, last_used_at DESC);

CREATE TABLE IF NOT EXISTS generations (
  id TEXT PRIMARY KEY,
  owner_token TEXT NOT NULL,
  group_id TEXT NOT NULL DEFAULT '',
  character_id TEXT NOT NULL,
  data_json TEXT NOT NULL,
  created_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_generations_owner ON generations(owner_token, created_at DESC);

CREATE TABLE IF NOT EXISTS dm_leads (
  id TEXT PRIMARY KEY,
  owner_token TEXT NOT NULL,
  target_handle TEXT NOT NULL,
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_dm_leads_owner ON dm_leads(owner_token, updated_at DESC);

CREATE TABLE IF NOT EXISTS x_connections (
  id TEXT PRIMARY KEY,
  owner_token TEXT NOT NULL,
  character_id TEXT NOT NULL,
  x_username TEXT NOT NULL,
  encrypted_json TEXT NOT NULL,
  meta_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_x_connections_owner ON x_connections(owner_token);

CREATE TABLE IF NOT EXISTS oauth_states (
  state TEXT PRIMARY KEY,
  encrypted_json TEXT NOT NULL,
  expires_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS groups (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  invite_code TEXT UNIQUE NOT NULL,
  owner_token TEXT NOT NULL,
  created_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS group_members (
  group_id TEXT NOT NULL,
  owner_token TEXT NOT NULL,
  display_name TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member',
  joined_at TEXT NOT NULL,
  PRIMARY KEY (group_id, owner_token)
);
CREATE INDEX IF NOT EXISTS idx_group_members_owner ON group_members(owner_token);

CREATE TABLE IF NOT EXISTS knowledge_assets (
  id TEXT PRIMARY KEY,
  scope_type TEXT NOT NULL,
  scope_id TEXT NOT NULL,
  kind TEXT NOT NULL,
  norm_key TEXT NOT NULL,
  data_json TEXT NOT NULL,
  use_count INTEGER NOT NULL DEFAULT 1,
  last_used_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_ka_scope ON knowledge_assets(scope_type, scope_id, kind, use_count DESC, last_used_at DESC);

CREATE TABLE IF NOT EXISTS daily_logs (
  id TEXT PRIMARY KEY,
  owner_token TEXT NOT NULL,
  date_key TEXT NOT NULL,
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_daily_logs_owner ON daily_logs(owner_token, date_key DESC);

CREATE TABLE IF NOT EXISTS corpus_items (
  id TEXT PRIMARY KEY,
  owner_token TEXT NOT NULL,
  group_id TEXT NOT NULL DEFAULT '',
  content_type TEXT NOT NULL,
  funnel_fit TEXT NOT NULL DEFAULT 'all',
  title TEXT NOT NULL,
  search_text TEXT NOT NULL,
  data_json TEXT NOT NULL,
  use_count INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_corpus_owner ON corpus_items(owner_token, updated_at DESC);
CREATE INDEX IF NOT EXISTS idx_corpus_group ON corpus_items(group_id, content_type, updated_at DESC);

CREATE TABLE IF NOT EXISTS campaigns (
  id TEXT PRIMARY KEY,
  owner_token TEXT NOT NULL,
  character_id TEXT NOT NULL,
  title TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'draft',
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_campaigns_owner ON campaigns(owner_token, updated_at DESC);

CREATE TABLE IF NOT EXISTS campaign_items (
  id TEXT PRIMARY KEY,
  campaign_id TEXT NOT NULL,
  owner_token TEXT NOT NULL,
  day_number INTEGER NOT NULL,
  slot_index INTEGER NOT NULL,
  item_type TEXT NOT NULL,
  funnel_stage TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'planned',
  data_json TEXT NOT NULL,
  updated_at TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_campaign_items_camp ON campaign_items(campaign_id, slot_index ASC);
CREATE INDEX IF NOT EXISTS idx_campaign_items_owner ON campaign_items(owner_token, campaign_id);
