-- Additive migration on the existing shared database. No lead rewrites or broad SELECT grant.
-- Apply as schema owner, then grant EXECUTE only to the verified intake runtime role.
BEGIN;
CREATE OR REPLACE FUNCTION portfolio.submit_lead(p_id uuid, p_data jsonb)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = pg_catalog, portfolio
AS $$
DECLARE
  inserted integer;
  previous jsonb;
BEGIN
  INSERT INTO portfolio.leads (id, data)
    VALUES (p_id, p_data || jsonb_build_object('receivedAt', now()))
    ON CONFLICT (id) DO NOTHING;
  GET DIAGNOSTICS inserted = ROW_COUNT;
  IF inserted = 0 THEN
    SELECT data - 'receivedAt' INTO previous FROM portfolio.leads WHERE id = p_id;
    IF previous IS DISTINCT FROM p_data THEN
      RAISE EXCEPTION USING ERRCODE = 'P0001', MESSAGE = 'submission_conflict';
    END IF;
  END IF;
  RETURN inserted = 1;
END;
$$;
REVOKE ALL ON FUNCTION portfolio.submit_lead(uuid, jsonb) FROM PUBLIC;
COMMIT;
