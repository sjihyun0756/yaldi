-- =====================================================
-- 04_triggers.sql
-- Soft Delete Cascade Triggers
-- =====================================================

-- Team 삭제 시 하위 Projects도 soft delete
CREATE OR REPLACE FUNCTION soft_delete_cascade_team_projects()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.deleted_at IS NOT NULL AND OLD.deleted_at IS NULL THEN
        UPDATE projects
        SET deleted_at = NEW.deleted_at
        WHERE team_key = NEW.team_key
          AND deleted_at IS NULL;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_soft_delete_cascade_team_projects
AFTER UPDATE ON teams
FOR EACH ROW
EXECUTE FUNCTION soft_delete_cascade_team_projects();

-- Project 삭제 시 하위 ERD Tables도 soft delete
CREATE OR REPLACE FUNCTION soft_delete_cascade_project_tables()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.deleted_at IS NOT NULL AND OLD.deleted_at IS NULL THEN
        UPDATE erd_tables
        SET deleted_at = NEW.deleted_at
        WHERE project_key = NEW.project_key
          AND deleted_at IS NULL;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_soft_delete_cascade_project_tables
AFTER UPDATE ON projects
FOR EACH ROW
EXECUTE FUNCTION soft_delete_cascade_project_tables();

-- Table 삭제 시 하위 Columns와 Relations도 soft delete
CREATE OR REPLACE FUNCTION soft_delete_cascade_table_children()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.deleted_at IS NOT NULL AND OLD.deleted_at IS NULL THEN
        -- Columns 삭제
        UPDATE erd_columns
        SET deleted_at = NEW.deleted_at
        WHERE table_key = NEW.table_key
          AND deleted_at IS NULL;

        -- Relations 삭제 (from_table 또는 to_table)
        UPDATE erd_relations
        SET deleted_at = NEW.deleted_at
        WHERE (from_table_key = NEW.table_key OR to_table_key = NEW.table_key)
          AND deleted_at IS NULL;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_soft_delete_cascade_table_children
AFTER UPDATE ON erd_tables
FOR EACH ROW
EXECUTE FUNCTION soft_delete_cascade_table_children();

-- User 삭제 시 연관 데이터 처리
CREATE OR REPLACE FUNCTION soft_delete_cascade_user_data()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.deleted_at IS NOT NULL AND OLD.deleted_at IS NULL THEN
        -- 1. User Social Accounts 완전 삭제
        DELETE FROM user_social_accounts
        WHERE user_key = NEW.user_key;

        -- 2. Snapshots 완전 삭제
        DELETE FROM snapshots
        WHERE created_by = NEW.user_key;

        -- 3. Agent Interactions 완전 삭제 (먼저 삭제해야 함)
        DELETE FROM agent_interactions
        WHERE request_key IN (
            SELECT request_key FROM agent_requests WHERE user_key = NEW.user_key
        );

        -- 4. Agent Requests 완전 삭제
        DELETE FROM agent_requests
        WHERE user_key = NEW.user_key;

        -- 5. Comments & Replies Soft Delete
        UPDATE comments
        SET deleted_at = NEW.deleted_at
        WHERE user_key = NEW.user_key
          AND deleted_at IS NULL;

        UPDATE replies
        SET deleted_at = NEW.deleted_at
        WHERE user_key = NEW.user_key
          AND deleted_at IS NULL;

        -- 6. Notifications 완전 삭제
        DELETE FROM notifications
        WHERE user_key = NEW.user_key;

        -- 7. Edit History 완전 삭제
        DELETE FROM edit_history
        WHERE user_key = NEW.user_key;

        -- 8. User Team History -> MEMBER_WITHDRAWAL 이력 삽입 (Relations 삭제 전에 먼저!)
        INSERT INTO user_team_history (team_key, actor_key, target_key, email, action_type, reason, created_at, updated_at)
        SELECT
            utr.team_key,
            NEW.user_key,
            NEW.user_key,
            NEW.email,
            'MEMBER_WITHDRAWAL',
            'User account deleted',
            NEW.deleted_at,
            NEW.deleted_at
        FROM user_team_relations utr
        WHERE utr.user_key = NEW.user_key;

        -- 9. User Team Relations 완전 삭제
        DELETE FROM user_team_relations
        WHERE user_key = NEW.user_key;

        -- 10. Project Member History -> WITHDRAWAL 이력 삽입 (Relations 삭제 전에 먼저!)
        INSERT INTO project_member_history (project_key, actor_key, target_key, action_type, created_at)
        SELECT
            pmr.project_key,
            NEW.user_key,
            NEW.user_key,
            'WITHDRAWAL',
            NEW.deleted_at
        FROM project_member_relations pmr
        WHERE pmr.member_key = NEW.user_key;

        -- 11. Project Member Relations 완전 삭제
        DELETE FROM project_member_relations
        WHERE member_key = NEW.user_key;

    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_soft_delete_cascade_user_data
AFTER UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION soft_delete_cascade_user_data();

-- User 재가입 시 연관 데이터 복구 및 이력 기록
CREATE OR REPLACE FUNCTION restore_user_on_reactivation()
RETURNS TRIGGER AS $$
BEGIN
    -- deleted_at이 NULL로 변경된 경우 (재가입)
    IF OLD.deleted_at IS NOT NULL AND NEW.deleted_at IS NULL THEN
        -- Comments & Replies 복구
        UPDATE comments
        SET deleted_at = NULL
        WHERE user_key = NEW.user_key
          AND deleted_at = OLD.deleted_at;

        UPDATE replies
        SET deleted_at = NULL
        WHERE user_key = NEW.user_key
          AND deleted_at = OLD.deleted_at;

        -- User Team History -> MEMBER_REJOIN 이력 삽입 및 멤버십 복구
        -- 재가입 전에 MEMBER_WITHDRAWAL 이력이 있는 팀들에 대해 REJOIN 기록
        INSERT INTO user_team_history (team_key, actor_key, target_key, email, action_type, reason, created_at, updated_at)
        SELECT DISTINCT
            uth.team_key,
            NEW.user_key,
            NEW.user_key,
            NEW.email,
            'MEMBER_REJOIN',
            'User account reactivated',
            now(),
            now()
        FROM user_team_history uth
        WHERE uth.target_key = NEW.user_key
          AND uth.action_type = 'MEMBER_WITHDRAWAL'
          AND uth.created_at >= OLD.deleted_at;

        -- User Team Relations 복구 (팀 멤버십 재추가)
        INSERT INTO user_team_relations (user_key, team_key, created_at, updated_at)
        SELECT DISTINCT
            NEW.user_key,
            uth.team_key,
            now(),
            now()
        FROM user_team_history uth
        WHERE uth.target_key = NEW.user_key
          AND uth.action_type = 'MEMBER_WITHDRAWAL'
          AND uth.created_at >= OLD.deleted_at
        ON CONFLICT (user_key, team_key) DO NOTHING;  -- 이미 존재하면 무시

        -- Project Member History -> REJOIN 이력 삽입 및 멤버십 복구
        -- 재가입 전에 WITHDRAWAL 이력이 있는 프로젝트들에 대해 REJOIN 기록
        INSERT INTO project_member_history (project_key, actor_key, target_key, action_type, created_at)
        SELECT DISTINCT
            pmh.project_key,
            NEW.user_key,
            NEW.user_key,
            'REJOIN',
            now()
        FROM project_member_history pmh
        WHERE pmh.target_key = NEW.user_key
          AND pmh.action_type = 'WITHDRAWAL'
          AND pmh.created_at >= OLD.deleted_at;

        -- Project Member Relations 복구 (프로젝트 멤버십 재추가)
        INSERT INTO project_member_relations (project_key, member_key, role, created_at, updated_at)
        SELECT DISTINCT
            pmh.project_key,
            NEW.user_key,
            'EDITOR'::project_member_role_type,  -- 기본 역할로 복구 (타입 캐스팅)
            now(),
            now()
        FROM project_member_history pmh
        WHERE pmh.target_key = NEW.user_key
          AND pmh.action_type = 'WITHDRAWAL'
          AND pmh.created_at >= OLD.deleted_at
        ON CONFLICT (project_key, member_key) DO NOTHING;  -- 이미 존재하면 무시

        -- 참고: user_social_accounts, notifications 등 완전 삭제된 데이터는 복구 불가
        -- 필요시 애플리케이션 레벨에서 재생성 필요
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_restore_user_on_reactivation
AFTER UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION restore_user_on_reactivation();
