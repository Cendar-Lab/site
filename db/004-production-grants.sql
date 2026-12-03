-- Production-only roles already inventoried in msc_company. No role/password creation.
-- Apply after 002 and 003; local tests keep their separate cendar_intake_test role.
BEGIN;
GRANT USAGE ON SCHEMA portfolio TO moises_portfolio, msc_app_user;
GRANT EXECUTE ON FUNCTION portfolio.submit_lead(uuid,jsonb) TO moises_portfolio;
GRANT INSERT ON portfolio.events TO moises_portfolio;
GRANT SELECT ON portfolio.leads,portfolio.contacts,portfolio.opportunities,portfolio.activities TO msc_app_user;
GRANT UPDATE ON portfolio.opportunities,portfolio.contacts TO msc_app_user;
GRANT INSERT ON portfolio.activities TO msc_app_user;
COMMIT;
