-- Enable pgcrypto for gen_random_bytes(), used by generate_member_id()
-- and activate_membership/renew_membership for verification tokens.
CREATE EXTENSION IF NOT EXISTS pgcrypto;