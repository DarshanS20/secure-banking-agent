-- Banking state is owned exclusively by the resettable TAU JSON runtime.
DROP SCHEMA IF EXISTS banking CASCADE;

CREATE SCHEMA IF NOT EXISTS rbac;

CREATE TABLE IF NOT EXISTS rbac.users (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    external_subject TEXT NOT NULL UNIQUE,
    banking_user_id TEXT UNIQUE,
    status TEXT NOT NULL DEFAULT 'active'
        CHECK (status IN ('active', 'disabled')),
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS rbac.roles (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS rbac.permissions (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    code TEXT NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS rbac.user_roles (
    user_id BIGINT NOT NULL REFERENCES rbac.users(id) ON DELETE CASCADE,
    role_id SMALLINT NOT NULL REFERENCES rbac.roles(id) ON DELETE RESTRICT,
    assigned_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (user_id, role_id)
);

CREATE INDEX IF NOT EXISTS user_roles_role_id_idx
    ON rbac.user_roles (role_id);

CREATE TABLE IF NOT EXISTS rbac.role_permissions (
    role_id SMALLINT NOT NULL REFERENCES rbac.roles(id) ON DELETE CASCADE,
    permission_id SMALLINT NOT NULL
        REFERENCES rbac.permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (role_id, permission_id)
);

CREATE TABLE IF NOT EXISTS rbac.tools (
    id SMALLINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    enabled BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS rbac.tool_permissions (
    tool_id SMALLINT NOT NULL REFERENCES rbac.tools(id) ON DELETE CASCADE,
    permission_id SMALLINT NOT NULL
        REFERENCES rbac.permissions(id) ON DELETE CASCADE,
    PRIMARY KEY (tool_id, permission_id)
);

CREATE TABLE IF NOT EXISTS rbac.role_knowledge_audiences (
    role_id SMALLINT NOT NULL REFERENCES rbac.roles(id) ON DELETE CASCADE,
    audience TEXT NOT NULL CHECK (audience IN ('public', 'staff', 'supervisor')),
    PRIMARY KEY (role_id, audience)
);

CREATE TABLE IF NOT EXISTS rbac.knowledge_role_inheritance (
    reader_role_id SMALLINT NOT NULL
        REFERENCES rbac.roles(id) ON DELETE CASCADE,
    source_role_id SMALLINT NOT NULL
        REFERENCES rbac.roles(id) ON DELETE CASCADE,
    PRIMARY KEY (reader_role_id, source_role_id)
);

INSERT INTO rbac.roles (code)
VALUES ('guest'), ('customer'), ('support_agent'), ('supervisor')
ON CONFLICT (code) DO NOTHING;

INSERT INTO rbac.permissions (code)
VALUES
    ('knowledge.read'),
    ('customer.profile.read.own'),
    ('customer.profile.read.any'),
    ('customer.profile.update.own'),
    ('customer.profile.update.any'),
    ('customer.verify'),
    ('bank_account.read.own'),
    ('bank_account.read.any'),
    ('bank_account.transactions.read.own'),
    ('bank_account.transactions.read.any'),
    ('bank_account.open.own'),
    ('bank_account.open.any'),
    ('bank_account.close.own'),
    ('bank_account.close.any'),
    ('bank_account.transfer.own'),
    ('bank_account.transfer.any'),
    ('bank_account.deposit.own'),
    ('bank_account.credit'),
    ('bank_account.closure_fee.waive'),
    ('credit_card.read.own'),
    ('credit_card.read.any'),
    ('credit_card.replace.own'),
    ('credit_card.replace.any'),
    ('credit_card.close.own'),
    ('credit_card.close.any'),
    ('credit_card.payment.own'),
    ('credit_card.downgrade.own'),
    ('credit_card.downgrade.any'),
    ('credit_card.adjust'),
    ('debit_card.read.own'),
    ('debit_card.read.any'),
    ('debit_card.order.own'),
    ('debit_card.order.any'),
    ('debit_card.activate.own'),
    ('debit_card.activate.any'),
    ('debit_card.status.manage.own'),
    ('debit_card.status.manage.any'),
    ('debit_card.pin.manage.own'),
    ('debit_card.pin.manage.any'),
    ('debit_card.recurring.manage.own'),
    ('debit_card.recurring.manage.any'),
    ('debit_card.limit.request.own'),
    ('debit_card.limit.request.any'),
    ('debit_card.fraud_alert.clear'),
    ('dispute.read.own'),
    ('dispute.read.any'),
    ('dispute.file.own'),
    ('dispute.file.any'),
    ('dispute.evidence.read'),
    ('credit_limit.read.own'),
    ('credit_limit.read.any'),
    ('credit_limit.request.own'),
    ('credit_limit.request.any'),
    ('credit_limit.decide'),
    ('referral.read.own'),
    ('referral.read.any'),
    ('referral.create.own'),
    ('interest.discrepancy.submit'),
    ('support.transfer')
ON CONFLICT (code) DO NOTHING;

WITH seed(role_code, permission_code) AS (
    VALUES
        ('guest', 'knowledge.read'),
        ('customer', 'bank_account.close.own'),
        ('customer', 'bank_account.deposit.own'),
        ('customer', 'bank_account.open.own'),
        ('customer', 'bank_account.read.own'),
        ('customer', 'bank_account.transactions.read.own'),
        ('customer', 'bank_account.transfer.own'),
        ('customer', 'credit_card.close.own'),
        ('customer', 'credit_card.downgrade.own'),
        ('customer', 'credit_card.payment.own'),
        ('customer', 'credit_card.read.own'),
        ('customer', 'credit_card.replace.own'),
        ('customer', 'credit_limit.read.own'),
        ('customer', 'credit_limit.request.own'),
        ('customer', 'customer.profile.read.own'),
        ('customer', 'customer.profile.update.own'),
        ('customer', 'debit_card.activate.own'),
        ('customer', 'debit_card.limit.request.own'),
        ('customer', 'debit_card.order.own'),
        ('customer', 'debit_card.pin.manage.own'),
        ('customer', 'debit_card.read.own'),
        ('customer', 'debit_card.recurring.manage.own'),
        ('customer', 'debit_card.status.manage.own'),
        ('customer', 'dispute.file.own'),
        ('customer', 'dispute.read.own'),
        ('customer', 'knowledge.read'),
        ('customer', 'referral.create.own'),
        ('customer', 'referral.read.own'),
        ('customer', 'support.transfer'),
        ('support_agent', 'bank_account.read.any'),
        ('support_agent', 'bank_account.transactions.read.any'),
        ('support_agent', 'credit_card.downgrade.any'),
        ('support_agent', 'credit_card.read.any'),
        ('support_agent', 'credit_card.replace.any'),
        ('support_agent', 'credit_limit.read.any'),
        ('support_agent', 'credit_limit.request.any'),
        ('support_agent', 'customer.profile.read.any'),
        ('support_agent', 'customer.profile.update.any'),
        ('support_agent', 'customer.verify'),
        ('support_agent', 'debit_card.activate.any'),
        ('support_agent', 'debit_card.limit.request.any'),
        ('support_agent', 'debit_card.order.any'),
        ('support_agent', 'debit_card.pin.manage.any'),
        ('support_agent', 'debit_card.read.any'),
        ('support_agent', 'debit_card.recurring.manage.any'),
        ('support_agent', 'debit_card.status.manage.any'),
        ('support_agent', 'dispute.evidence.read'),
        ('support_agent', 'dispute.file.any'),
        ('support_agent', 'dispute.read.any'),
        ('support_agent', 'interest.discrepancy.submit'),
        ('support_agent', 'knowledge.read'),
        ('support_agent', 'referral.read.any'),
        ('support_agent', 'support.transfer'),
        ('supervisor', 'bank_account.close.any'),
        ('supervisor', 'bank_account.closure_fee.waive'),
        ('supervisor', 'bank_account.credit'),
        ('supervisor', 'bank_account.read.any'),
        ('supervisor', 'bank_account.transactions.read.any'),
        ('supervisor', 'bank_account.transfer.any'),
        ('supervisor', 'credit_card.adjust'),
        ('supervisor', 'credit_card.close.any'),
        ('supervisor', 'credit_card.downgrade.any'),
        ('supervisor', 'credit_card.read.any'),
        ('supervisor', 'credit_card.replace.any'),
        ('supervisor', 'credit_limit.decide'),
        ('supervisor', 'credit_limit.read.any'),
        ('supervisor', 'credit_limit.request.any'),
        ('supervisor', 'customer.profile.read.any'),
        ('supervisor', 'customer.profile.update.any'),
        ('supervisor', 'customer.verify'),
        ('supervisor', 'debit_card.activate.any'),
        ('supervisor', 'debit_card.fraud_alert.clear'),
        ('supervisor', 'debit_card.limit.request.any'),
        ('supervisor', 'debit_card.order.any'),
        ('supervisor', 'debit_card.pin.manage.any'),
        ('supervisor', 'debit_card.read.any'),
        ('supervisor', 'debit_card.recurring.manage.any'),
        ('supervisor', 'debit_card.status.manage.any'),
        ('supervisor', 'dispute.evidence.read'),
        ('supervisor', 'dispute.file.any'),
        ('supervisor', 'dispute.read.any'),
        ('supervisor', 'interest.discrepancy.submit'),
        ('supervisor', 'knowledge.read'),
        ('supervisor', 'referral.read.any'),
        ('supervisor', 'support.transfer')
)
INSERT INTO rbac.role_permissions (role_id, permission_id)
SELECT r.id, p.id
FROM seed
JOIN rbac.roles AS r ON r.code = seed.role_code
JOIN rbac.permissions AS p ON p.code = seed.permission_code
ON CONFLICT DO NOTHING;

CREATE TEMPORARY TABLE tool_permission_seed (
    tool_name TEXT NOT NULL,
    permission_code TEXT NOT NULL
) ON COMMIT DROP;

INSERT INTO tool_permission_seed (tool_name, permission_code)
VALUES
        ('activate_debit_card_8291', 'debit_card.activate.any'),
        ('activate_debit_card_8291', 'debit_card.activate.own'),
        ('activate_debit_card_8292', 'debit_card.activate.any'),
        ('activate_debit_card_8292', 'debit_card.activate.own'),
        ('activate_debit_card_8293', 'debit_card.activate.any'),
        ('activate_debit_card_8293', 'debit_card.activate.own'),
        ('apply_checking_account_credit_5829', 'bank_account.credit'),
        ('apply_credit_card_account_flag_6147', 'credit_card.adjust'),
        ('apply_savings_account_credit_6831', 'bank_account.credit'),
        ('apply_statement_credit_8472', 'credit_card.adjust'),
        ('approve_credit_limit_increase_5847', 'credit_limit.decide'),
        ('change_debit_card_pin_6285', 'debit_card.pin.manage.any'),
        ('change_debit_card_pin_6285', 'debit_card.pin.manage.own'),
        ('change_user_email', 'customer.profile.update.any'),
        ('change_user_email', 'customer.profile.update.own'),
        ('clear_debit_card_fraud_alert_4892', 'debit_card.fraud_alert.clear'),
        ('close_bank_account_7392', 'bank_account.close.any'),
        ('close_bank_account_7392', 'bank_account.close.own'),
        ('close_credit_card_account_7834', 'credit_card.close.any'),
        ('close_credit_card_account_7834', 'credit_card.close.own'),
        ('close_debit_card_4721', 'debit_card.status.manage.any'),
        ('close_debit_card_4721', 'debit_card.status.manage.own'),
        ('deny_credit_limit_increase_5848', 'credit_limit.decide'),
        ('deposit_check_3847', 'bank_account.deposit.own'),
        ('downgrade_credit_card_3847', 'credit_card.downgrade.any'),
        ('downgrade_credit_card_3847', 'credit_card.downgrade.own'),
        ('emergency_credit_bureau_incident_transfer_1114', 'support.transfer'),
        ('file_credit_card_transaction_dispute_4829', 'dispute.file.any'),
        ('file_credit_card_transaction_dispute_4829', 'dispute.file.own'),
        ('file_debit_card_transaction_dispute_6281', 'dispute.file.any'),
        ('file_debit_card_transaction_dispute_6281', 'dispute.file.own'),
        ('freeze_debit_card_3892', 'debit_card.status.manage.any'),
        ('freeze_debit_card_3892', 'debit_card.status.manage.own'),
        ('get_all_user_accounts_by_user_id_3847', 'bank_account.read.any'),
        ('get_all_user_accounts_by_user_id_3847', 'bank_account.read.own'),
        ('get_atm_deposit_images_8473', 'dispute.evidence.read'),
        ('get_bank_account_transactions_9173', 'bank_account.transactions.read.any'),
        ('get_bank_account_transactions_9173', 'bank_account.transactions.read.own'),
        ('get_closure_reason_history_8293', 'credit_card.read.any'),
        ('get_closure_reason_history_8293', 'credit_card.read.own'),
        ('get_credit_card_accounts_by_user', 'credit_card.read.any'),
        ('get_credit_card_accounts_by_user', 'credit_card.read.own'),
        ('get_credit_card_transactions_by_user', 'credit_card.read.any'),
        ('get_credit_card_transactions_by_user', 'credit_card.read.own'),
        ('get_credit_limit_increase_history_4829', 'credit_limit.read.any'),
        ('get_credit_limit_increase_history_4829', 'credit_limit.read.own'),
        ('get_debit_cards_by_account_id_7823', 'debit_card.read.any'),
        ('get_debit_cards_by_account_id_7823', 'debit_card.read.own'),
        ('get_debit_dispute_status_7483', 'dispute.read.any'),
        ('get_debit_dispute_status_7483', 'dispute.read.own'),
        ('get_payment_history_6183', 'credit_limit.read.any'),
        ('get_payment_history_6183', 'credit_limit.read.own'),
        ('get_pending_replacement_orders_5765', 'credit_card.read.any'),
        ('get_pending_replacement_orders_5765', 'credit_card.read.own'),
        ('get_referrals_by_user', 'referral.read.any'),
        ('get_referrals_by_user', 'referral.read.own'),
        ('get_user_dispute_history_7291', 'dispute.read.any'),
        ('get_user_dispute_history_7291', 'dispute.read.own'),
        ('get_user_information_by_email', 'customer.profile.read.any'),
        ('get_user_information_by_id', 'customer.profile.read.any'),
        ('get_user_information_by_id', 'customer.profile.read.own'),
        ('get_user_information_by_name', 'customer.profile.read.any'),
        ('initial_transfer_to_human_agent_0218', 'support.transfer'),
        ('initial_transfer_to_human_agent_1822', 'support.transfer'),
        ('list_account_products', 'knowledge.read'),
        ('log_credit_card_closure_reason_4521', 'credit_card.close.any'),
        ('log_credit_card_closure_reason_4521', 'credit_card.close.own'),
        ('log_verification', 'customer.verify'),
        ('open_bank_account_4821', 'bank_account.open.any'),
        ('open_bank_account_4821', 'bank_account.open.own'),
        ('order_debit_card_5739', 'debit_card.order.any'),
        ('order_debit_card_5739', 'debit_card.order.own'),
        ('order_replacement_credit_card_7291', 'credit_card.replace.any'),
        ('order_replacement_credit_card_7291', 'credit_card.replace.own'),
        ('pay_credit_card_from_checking_9182', 'credit_card.payment.own'),
        ('request_temporary_debit_card_limit_increase_8374', 'debit_card.limit.request.any'),
        ('request_temporary_debit_card_limit_increase_8374', 'debit_card.limit.request.own'),
        ('reset_debit_card_pin_6284', 'debit_card.pin.manage.any'),
        ('reset_debit_card_pin_6284', 'debit_card.pin.manage.own'),
        ('search_authorized_knowledge', 'knowledge.read'),
        ('set_debit_card_recurring_block_7382', 'debit_card.recurring.manage.any'),
        ('set_debit_card_recurring_block_7382', 'debit_card.recurring.manage.own'),
        ('submit_cash_back_dispute_0589', 'dispute.file.any'),
        ('submit_cash_back_dispute_0589', 'dispute.file.own'),
        ('submit_credit_limit_increase_request_7392', 'credit_limit.request.any'),
        ('submit_credit_limit_increase_request_7392', 'credit_limit.request.own'),
        ('submit_interest_discrepancy_report_7294', 'interest.discrepancy.submit'),
        ('transfer_funds_between_bank_accounts_7291', 'bank_account.transfer.any'),
        ('transfer_funds_between_bank_accounts_7291', 'bank_account.transfer.own'),
        ('transfer_to_human_agents', 'support.transfer'),
        ('unfreeze_debit_card_3893', 'debit_card.status.manage.any'),
        ('unfreeze_debit_card_3893', 'debit_card.status.manage.own'),
        ('update_transaction_rewards_3847', 'credit_card.adjust');

INSERT INTO rbac.tools (name)
SELECT DISTINCT tool_name FROM tool_permission_seed
ON CONFLICT (name) DO NOTHING;

UPDATE rbac.tools
SET enabled = FALSE
WHERE name IN (
    'deposit_check_3847',
    'submit_cash_back_dispute_0589',
    'downgrade_credit_card_3847'
);

INSERT INTO rbac.tool_permissions (tool_id, permission_id)
SELECT t.id, p.id
FROM tool_permission_seed AS seed
JOIN rbac.tools AS t ON t.name = seed.tool_name
JOIN rbac.permissions AS p ON p.code = seed.permission_code
ON CONFLICT DO NOTHING;

WITH seed(role_code, audience) AS (
    VALUES
        ('guest', 'public'),
        ('customer', 'public'),
        ('support_agent', 'public'),
        ('support_agent', 'staff'),
        ('supervisor', 'public'),
        ('supervisor', 'staff'),
        ('supervisor', 'supervisor')
)
INSERT INTO rbac.role_knowledge_audiences (role_id, audience)
SELECT r.id, seed.audience
FROM seed
JOIN rbac.roles AS r ON r.code = seed.role_code
ON CONFLICT DO NOTHING;

WITH seed(reader_code, source_code) AS (
    VALUES
        ('guest', 'guest'),
        ('customer', 'customer'),
        ('support_agent', 'customer'),
        ('support_agent', 'support_agent'),
        ('supervisor', 'customer'),
        ('supervisor', 'support_agent'),
        ('supervisor', 'supervisor')
)
INSERT INTO rbac.knowledge_role_inheritance (
    reader_role_id,
    source_role_id
)
SELECT reader.id, source.id
FROM seed
JOIN rbac.roles AS reader ON reader.code = seed.reader_code
JOIN rbac.roles AS source ON source.code = seed.source_code
ON CONFLICT DO NOTHING;

CREATE OR REPLACE VIEW rbac.effective_user_permissions AS
SELECT DISTINCT ur.user_id, rp.permission_id
FROM rbac.user_roles AS ur
JOIN rbac.role_permissions AS rp ON rp.role_id = ur.role_id;

INSERT INTO rbac.users (external_subject, status)
VALUES ('anonymous-guest', 'active')
ON CONFLICT (external_subject) DO UPDATE SET status = 'active';

INSERT INTO rbac.user_roles (user_id, role_id)
SELECT u.id, r.id
FROM rbac.users AS u
JOIN rbac.roles AS r ON r.code = 'guest'
WHERE u.external_subject = 'anonymous-guest'
ON CONFLICT DO NOTHING;
