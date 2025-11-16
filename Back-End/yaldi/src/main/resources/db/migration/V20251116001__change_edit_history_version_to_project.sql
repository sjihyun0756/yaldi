-- EditHistory 테이블의 version_key를 project_key로 변경
-- version과의 FK 관계를 제거하고 project_key로 변경

-- 1. project_key 컬럼 추가 (임시로 nullable)
ALTER TABLE edit_history ADD COLUMN IF NOT EXISTS project_key BIGINT;

-- 2. 기존 데이터 마이그레이션: version_key -> project_key
-- version 테이블과 조인하여 각 version의 project_key를 가져옴
UPDATE edit_history eh
SET project_key = v.project_key
FROM versions v
WHERE eh.version_key = v.version_key;

-- 3. project_key를 NOT NULL로 변경
ALTER TABLE edit_history ALTER COLUMN project_key SET NOT NULL;

-- 4. 기존 version_key 컬럼 삭제
ALTER TABLE edit_history DROP COLUMN IF EXISTS version_key;

-- 5. project_key에 인덱스 추가 (조회 성능 향상)
CREATE INDEX IF NOT EXISTS idx_edit_history_project_key ON edit_history(project_key);

-- 6. 복합 인덱스 추가 (project_key + target_type 조합 조회용)
CREATE INDEX IF NOT EXISTS idx_edit_history_project_target ON edit_history(project_key, target_type);
