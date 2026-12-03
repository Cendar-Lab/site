-- Apply to the existing shared PostgreSQL database at deployment, not a new database.
CREATE SCHEMA IF NOT EXISTS portfolio;
CREATE TABLE IF NOT EXISTS portfolio.leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  data jsonb NOT NULL
);
CREATE TABLE IF NOT EXISTS portfolio.events (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz NOT NULL DEFAULT now(),
  data jsonb NOT NULL
);
CREATE INDEX IF NOT EXISTS portfolio_leads_created ON portfolio.leads(created_at);
CREATE INDEX IF NOT EXISTS portfolio_events_created ON portfolio.events(created_at);
