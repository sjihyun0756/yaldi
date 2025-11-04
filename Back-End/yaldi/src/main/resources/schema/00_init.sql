-- =====================================================
-- 00_init.sql
-- PostgreSQL Extensions and Custom Types
-- =====================================================

-- Set timezone to UTC for consistency across all environments
SET TIMEZONE='UTC';
ALTER DATABASE yaldi SET TIMEZONE TO 'UTC';

-- Extensions
CREATE EXTENSION IF NOT EXISTS vector;

-- ENUM Types
CREATE TYPE design_verification_status_type AS ENUM ('QUEUED', 'RUNNING', 'SUCCESS', 'WARNING', 'FAILED', 'CANCELED');
CREATE TYPE relation_type AS ENUM ('OPTIONAL_ONE_TO_ONE', 'STRICT_ONE_TO_ONE', 'OPTIONAL_ONE_TO_MANY', 'STRICT_ONE_TO_MANY', 'MANY_TO_MANY', 'SELF_RELATION');
CREATE TYPE referential_action_type AS ENUM ('CASCADE', 'SET NULL', 'SET DEFAULT', 'RESTRICT', 'NO ACTION');
CREATE TYPE project_member_role_type AS ENUM ('OWNER', 'EDITOR', 'ADMIN');
