-- ERD 시연용 INSERT 문
-- project_key = 1000 기준

-- erd_tables INSERT
INSERT INTO erd_tables (table_key, project_key, logical_name, physical_name, x_position, y_position, color_hex, created_at, updated_at) VALUES
(1, 1000, '사용자', 'users', 0.00, 0.00, NULL, NOW(), NOW()),
(2, 1000, '상품', 'products', 200.00, 0.00, NULL, NOW(), NOW()),
(3, 1000, '주문', 'orders', 400.00, 0.00, NULL, NOW(), NOW()),
(4, 1000, '주문상품', 'order_items', 600.00, 0.00, NULL, NOW(), NOW()),
(5, 1000, 'VIP등급', 'vip_levels', 0.00, 200.00, NULL, NOW(), NOW()),
(6, 1000, 'VIP혜택', 'vip_benefits', 200.00, 200.00, NULL, NOW(), NOW()),
(7, 1000, '사용자VIP이력', 'user_vip_history', 400.00, 200.00, NULL, NOW(), NOW()),
(8, 1000, '사용자포인트', 'user_points', 600.00, 200.00, NULL, NOW(), NOW());

-- erd_columns INSERT

-- users 테이블 컬럼
INSERT INTO erd_columns (column_key, table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at) VALUES
(1, 1, '사용자ID', 'user_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW()),
(2, 1, '사용자명', 'username', 'VARCHAR(100)', false, false, false, true, false, NULL, 'NOT NULL, UNIQUE', 1, NOW(), NOW()),
(3, 1, '이메일', 'email', 'VARCHAR(255)', false, false, false, true, false, NULL, 'NOT NULL, UNIQUE', 2, NOW(), NOW()),
(4, 1, '전화번호', 'phone', 'VARCHAR(30)', true, false, false, false, false, NULL, 'NULL', 3, NOW(), NOW()),
(5, 1, '생성일시', 'created_at', 'TIMESTAMP', false, false, false, false, false, 'now()', 'NOT NULL, DEFAULT now()', 4, NOW(), NOW()),
(6, 1, '최근로그인', 'last_login_at', 'TIMESTAMP', true, false, false, false, false, NULL, 'NULL', 5, NOW(), NOW());

-- products 테이블 컬럼
INSERT INTO erd_columns (column_key, table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at) VALUES
(7, 2, '상품ID', 'product_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW()),
(8, 2, 'SKU', 'sku', 'VARCHAR(64)', false, false, false, true, false, NULL, 'NOT NULL, UNIQUE', 1, NOW(), NOW()),
(9, 2, '상품명', 'name', 'VARCHAR(255)', false, false, false, false, false, NULL, 'NOT NULL', 2, NOW(), NOW()),
(10, 2, '설명', 'description', 'TEXT', true, false, false, false, false, NULL, 'NULL', 3, NOW(), NOW()),
(11, 2, '가격', 'price', 'NUMERIC(12,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 4, NOW(), NOW()),
(12, 2, '재고수량', 'stock_quantity', 'INTEGER', false, false, false, false, false, '0', 'NOT NULL, DEFAULT 0', 5, NOW(), NOW()),
(13, 2, '생성일시', 'created_at', 'TIMESTAMP', false, false, false, false, false, 'now()', 'NOT NULL, DEFAULT now()', 6, NOW(), NOW());

-- orders 테이블 컬럼
INSERT INTO erd_columns (column_key, table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at) VALUES
(14, 3, '주문ID', 'order_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW()),
(15, 3, '사용자ID', 'user_id', 'BIGINT', false, false, true, false, false, NULL, 'NOT NULL, FK to users', 1, NOW(), NOW()),
(16, 3, '주문상태', 'order_status', 'VARCHAR(30)', false, false, false, false, false, 'PENDING', 'NOT NULL, DEFAULT PENDING', 2, NOW(), NOW()),
(17, 3, '총금액', 'total_amount', 'NUMERIC(12,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 3, NOW(), NOW()),
(18, 3, '주문일시', 'placed_at', 'TIMESTAMP', false, false, false, false, false, 'now()', 'NOT NULL, DEFAULT now()', 4, NOW(), NOW()),
(19, 3, '배송주소ID', 'shipping_address_id', 'BIGINT', true, false, false, false, false, NULL, 'NULL', 5, NOW(), NOW());

-- order_items 테이블 컬럼
INSERT INTO erd_columns (column_key, table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at) VALUES
(20, 4, '주문상품ID', 'order_item_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW()),
(21, 4, '주문ID', 'order_id', 'BIGINT', false, false, true, false, false, NULL, 'NOT NULL, FK to orders', 1, NOW(), NOW()),
(22, 4, '상품ID', 'product_id', 'BIGINT', false, false, true, false, false, NULL, 'NOT NULL, FK to products', 2, NOW(), NOW()),
(23, 4, '수량', 'quantity', 'INTEGER', false, false, false, false, false, '1', 'NOT NULL, DEFAULT 1', 3, NOW(), NOW()),
(24, 4, '단가', 'unit_price', 'NUMERIC(12,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 4, NOW(), NOW());

-- vip_levels 테이블 컬럼
INSERT INTO erd_columns (column_key, table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at) VALUES
(25, 5, 'VIP등급ID', 'vip_level_id', 'SMALLSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW()),
(26, 5, '등급명', 'name', 'VARCHAR(50)', false, false, false, true, false, NULL, 'NOT NULL, UNIQUE', 1, NOW(), NOW()),
(27, 5, '순위', 'rank', 'SMALLINT', false, false, false, true, false, NULL, 'NOT NULL, UNIQUE', 2, NOW(), NOW()),
(28, 5, '최소소비금액', 'min_spend', 'NUMERIC(12,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 3, NOW(), NOW()),
(29, 5, '최소포인트', 'min_points', 'INTEGER', false, false, false, false, false, '0', 'NOT NULL, DEFAULT 0', 4, NOW(), NOW()),
(30, 5, '할인율', 'discount_rate', 'NUMERIC(5,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 5, NOW(), NOW()),
(31, 5, '무료배송', 'free_shipping', 'BOOLEAN', false, false, false, false, false, 'FALSE', 'NOT NULL, DEFAULT FALSE', 6, NOW(), NOW()),
(32, 5, '우선지원', 'priority_support', 'BOOLEAN', false, false, false, false, false, 'FALSE', 'NOT NULL, DEFAULT FALSE', 7, NOW(), NOW()),
(33, 5, '설명', 'description', 'TEXT', true, false, false, false, false, NULL, 'NULL', 8, NOW(), NOW());

-- vip_benefits 테이블 컬럼
INSERT INTO erd_columns (column_key, table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at) VALUES
(34, 6, '혜택ID', 'benefit_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW()),
(35, 6, 'VIP등급ID', 'vip_level_id', 'SMALLINT', false, false, true, false, false, NULL, 'NOT NULL, FK to vip_levels', 1, NOW(), NOW()),
(36, 6, '혜택유형', 'benefit_type', 'VARCHAR(50)', false, false, false, false, false, NULL, 'NOT NULL', 2, NOW(), NOW()),
(37, 6, '값', 'value', 'VARCHAR(255)', true, false, false, false, false, NULL, 'NULL', 3, NOW(), NOW()),
(38, 6, '비고', 'notes', 'TEXT', true, false, false, false, false, NULL, 'NULL', 4, NOW(), NOW());

-- user_vip_history 테이블 컬럼
INSERT INTO erd_columns (column_key, table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at) VALUES
(39, 7, '사용자VIP ID', 'user_vip_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW()),
(40, 7, '사용자ID', 'user_id', 'BIGINT', false, false, true, false, false, NULL, 'NOT NULL, FK to users', 1, NOW(), NOW()),
(41, 7, 'VIP등급ID', 'vip_level_id', 'SMALLINT', false, false, true, false, false, NULL, 'NOT NULL, FK to vip_levels', 2, NOW(), NOW()),
(42, 7, '시작일시', 'start_at', 'TIMESTAMP', false, false, false, false, false, 'now()', 'NOT NULL, DEFAULT now()', 3, NOW(), NOW()),
(43, 7, '종료일시', 'end_at', 'TIMESTAMP', true, false, false, false, false, NULL, 'NULL', 4, NOW(), NOW()),
(44, 7, '활성여부', 'active', 'BOOLEAN', false, false, false, false, false, 'TRUE', 'NOT NULL, DEFAULT TRUE', 5, NOW(), NOW()),
(45, 7, '변경시포인트', 'points_at_change', 'INTEGER', false, false, false, false, false, '0', 'NOT NULL, DEFAULT 0', 6, NOW(), NOW()),
(46, 7, '변경시총소비', 'total_spend_at_change', 'NUMERIC(12,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 7, NOW(), NOW());

-- user_points 테이블 컬럼
INSERT INTO erd_columns (column_key, table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at) VALUES
(47, 8, '사용자ID', 'user_id', 'BIGINT', false, true, true, false, false, NULL, 'PRIMARY KEY, FK to users', 0, NOW(), NOW()),
(48, 8, '포인트잔액', 'points_balance', 'INTEGER', false, false, false, false, false, '0', 'NOT NULL, DEFAULT 0', 1, NOW(), NOW()),
(49, 8, '수정일시', 'updated_at', 'TIMESTAMP', false, false, false, false, false, 'now()', 'NOT NULL, DEFAULT now()', 2, NOW(), NOW());

-- erd_relations INSERT
INSERT INTO erd_relations (relation_key, project_key, from_table_key, from_column_key, to_table_key, to_column_key, relation_type, constraint_name, on_delete_action, on_update_action, created_at, updated_at) VALUES
(1, 1000, 3, 15, 1, 1, 'MANY_TO_ONE', 'fk_orders_user', 'NO_ACTION', 'NO_ACTION', NOW(), NOW()),
(2, 1000, 4, 21, 3, 14, 'MANY_TO_ONE', 'fk_order_items_order', 'CASCADE', 'NO_ACTION', NOW(), NOW()),
(3, 1000, 4, 22, 2, 7, 'MANY_TO_ONE', 'fk_order_items_product', 'NO_ACTION', 'NO_ACTION', NOW(), NOW()),
(4, 1000, 7, 40, 1, 1, 'MANY_TO_ONE', 'fk_user_vip_user', 'CASCADE', 'NO_ACTION', NOW(), NOW()),
(5, 1000, 7, 41, 5, 25, 'MANY_TO_ONE', 'fk_user_vip_vip_level', 'NO_ACTION', 'NO_ACTION', NOW(), NOW()),
(6, 1000, 6, 35, 5, 25, 'MANY_TO_ONE', 'fk_vip_benefits_vip_level', 'CASCADE', 'NO_ACTION', NOW(), NOW()),
(7, 1000, 8, 47, 1, 1, 'ONE_TO_ONE', 'fk_user_points_user', 'CASCADE', 'NO_ACTION', NOW(), NOW());

-- 시퀀스 조정 (PostgreSQL)
SELECT setval('erd_tables_table_key_seq', 8);
SELECT setval('erd_columns_column_key_seq', 49);
SELECT setval('erd_relations_relation_key_seq', 7);
