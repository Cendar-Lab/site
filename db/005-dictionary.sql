-- Dictionary: what each table and column of the portfolio schema means. Comments only, safe to run again.
-- Applied to production on 2026-12-27.

COMMENT ON TABLE portfolio.activities IS 'Uma linha é um registro no histórico de uma oportunidade comercial. Grava o envio do formulário de contato do site, só para pedido novo. Sem leitor no código em 27/12/2026.';
COMMENT ON COLUMN portfolio.activities.actor_id IS 'Autor do registro. Fica vazio no que o formulário do site grava.';
COMMENT ON COLUMN portfolio.activities.changes IS 'Objeto JSON de alterações. O código do site não o preenche: fica no padrão {} (vazio).';
COMMENT ON COLUMN portfolio.activities.company_id IS 'Empresa dona do registro. O formulário do site grava sempre cendar-lab.';
COMMENT ON COLUMN portfolio.activities.kind IS 'Tipo do registro. O código só grava inquiry_received (pedido de contato recebido). O banco não limita a lista.';
COMMENT ON COLUMN portfolio.activities.opportunity_id IS 'Oportunidade do registro: portfolio.opportunities.id, da mesma empresa (company_id).';

COMMENT ON TABLE portfolio.contacts IS 'Uma linha é um contato, único por empresa dona e e-mail. Grava o envio do formulário do site; e-mail repetido não muda o que já existe. Lido só pela própria gravação, para ligar a oportunidade.';
COMMENT ON COLUMN portfolio.contacts.company_id IS 'Empresa dona do contato. O formulário do site grava sempre cendar-lab.';
COMMENT ON COLUMN portfolio.contacts.email IS 'Dado pessoal: e-mail informado no formulário, gravado em minúsculas e sem espaços nas pontas.';
COMMENT ON COLUMN portfolio.contacts.email_suppressed IS 'Marca de e-mail suprimido. Começa em false; o código do site não a altera nem a consulta.';
COMMENT ON COLUMN portfolio.contacts.name IS 'Dado pessoal: nome informado no formulário.';
COMMENT ON COLUMN portfolio.contacts.organization IS 'Nome da empresa do contato, como informado no formulário.';

COMMENT ON TABLE portfolio.events IS 'Uma linha é uma interação de visitante que aceitou a medição. Grava /api/events; sem leitor no código. source: linkedin, github, base, direct, google, meta, instagram, facebook, imprensa, email, other. project: atlas, logos, gateway, artemis, arquimedes, null.';
COMMENT ON COLUMN portfolio.events.data IS 'event: page_view, work_open, project_open, contact_open, game_open, resume_view/download, github/linkedin/email_click, form_start, lead_sent. source. project (ou null).';

COMMENT ON TABLE portfolio.leads IS 'Uma linha é um pedido do formulário do site, validado e normalizado. Grava e relê: submit_lead. entryPoint: home, workflow, blog, pt, legal, teste. source: linkedin, github, base, direct, google, meta, instagram, facebook, imprensa, email, other.';
COMMENT ON COLUMN portfolio.leads.data IS 'Pessoal: name, email, phone, message etc. budgetRange: under-3000, 3000-10000, over-10000 em US$ (form inglês); no pt: até R$15 mil, 15-50 mil, acima de 50 mil; not-sure; vazio.';

COMMENT ON TABLE portfolio.opportunities IS 'Uma linha é uma oportunidade comercial aberta por um pedido do formulário do site (no máximo uma por pedido; pedidos anteriores ao CRM não têm). Grava submit_lead. Sem leitor no código em 27/12/2026.';
COMMENT ON COLUMN portfolio.opportunities.company_id IS 'Empresa dona da oportunidade. O formulário do site grava sempre cendar-lab.';
COMMENT ON COLUMN portfolio.opportunities.contact_id IS 'Contato da oportunidade: portfolio.contacts.id, da mesma empresa (company_id).';
COMMENT ON COLUMN portfolio.opportunities.lead_id IS 'Pedido que abriu a oportunidade: portfolio.leads.id. No máximo uma oportunidade por pedido.';
COMMENT ON COLUMN portfolio.opportunities.owner_id IS 'Dono da oportunidade. Fica vazio na criação pelo formulário do site.';
COMMENT ON COLUMN portfolio.opportunities.stage IS 'Etapa: new (nova), qualifying (qualificando), scoped (escopo definido), proposal_sent (proposta enviada), negotiation, won (ganha), lost (perdida), on_hold (pausada).';
