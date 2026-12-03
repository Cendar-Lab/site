-- Additive CRM in the existing portfolio schema. No import/rewrite of historical leads.
BEGIN;
CREATE TABLE IF NOT EXISTS portfolio.contacts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id text NOT NULL,
  email text NOT NULL,
  name text NOT NULL,
  organization text NOT NULL,
  email_suppressed boolean NOT NULL DEFAULT false,
  suppression_reason text,
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(company_id, email),
  UNIQUE(company_id, id)
);
CREATE TABLE IF NOT EXISTS portfolio.opportunities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id text NOT NULL,
  contact_id uuid NOT NULL,
  lead_id uuid NOT NULL UNIQUE REFERENCES portfolio.leads(id),
  stage text NOT NULL DEFAULT 'new' CHECK (stage IN ('new','qualifying','scoped','proposal_sent','negotiation','won','lost','on_hold')),
  owner_id text,
  next_action text,
  next_action_at timestamptz,
  version integer NOT NULL DEFAULT 1,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(company_id,id),
  FOREIGN KEY(company_id,contact_id) REFERENCES portfolio.contacts(company_id,id)
);
CREATE TABLE IF NOT EXISTS portfolio.activities (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_id text NOT NULL,
  opportunity_id uuid NOT NULL,
  actor_id text,
  kind text NOT NULL,
  note text NOT NULL DEFAULT '',
  changes jsonb NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  FOREIGN KEY(company_id,opportunity_id) REFERENCES portfolio.opportunities(company_id,id)
);
CREATE INDEX IF NOT EXISTS opportunities_company_created ON portfolio.opportunities(company_id,created_at DESC);
CREATE INDEX IF NOT EXISTS activities_opportunity_created ON portfolio.activities(opportunity_id,created_at DESC);

CREATE OR REPLACE FUNCTION portfolio.submit_lead(p_id uuid, p_data jsonb)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, portfolio
AS $$
DECLARE inserted integer; previous jsonb; contact uuid; opportunity uuid;
BEGIN
  INSERT INTO portfolio.leads (id,data) VALUES(p_id,p_data || jsonb_build_object('receivedAt',now())) ON CONFLICT(id) DO NOTHING;
  GET DIAGNOSTICS inserted = ROW_COUNT;
  IF inserted = 0 THEN
    SELECT data - 'receivedAt' INTO previous FROM portfolio.leads WHERE id = p_id;
    IF previous IS DISTINCT FROM p_data THEN
      RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'submission_conflict';
    END IF;
    RETURN false;
  END IF;
  -- Public callers cannot choose the tenant, owner, stage or suppression state.
  INSERT INTO portfolio.contacts(company_id,email,name,organization)
    VALUES('cendar-lab',lower(trim(p_data->>'email')),p_data->>'name',p_data->>'company')
    ON CONFLICT(company_id,email) DO NOTHING;
  SELECT id INTO contact FROM portfolio.contacts WHERE company_id='cendar-lab' AND email=lower(trim(p_data->>'email'));
  INSERT INTO portfolio.opportunities(company_id,contact_id,lead_id)
    VALUES('cendar-lab',contact,p_id) RETURNING id INTO opportunity;
  INSERT INTO portfolio.activities(company_id,opportunity_id,kind)
    VALUES('cendar-lab',opportunity,'inquiry_received');
  RETURN true;
END;
$$;
REVOKE ALL ON FUNCTION portfolio.submit_lead(uuid,jsonb) FROM PUBLIC;
-- Existing explicit EXECUTE grants survive CREATE OR REPLACE. CRM runtime grants are separate.
COMMIT;
