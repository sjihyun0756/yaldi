-- ERD 시연용 INSERT 문
-- project_key = 1101 기준
-- PostgreSQL용

-- 먼저 시연용 프로젝트 생성
INSERT INTO projects (project_key, team_key, name, description, created_at, updated_at, last_activity_at)
VALUES (1101, 1, '시연용 프로젝트2', 'ERD 시연을 위한 프로젝트입니다.', NOW(), NOW(), NOW())
ON CONFLICT (project_key) DO NOTHING;

-- 프로젝트 멤버 관계 추가 (1번 사용자를 owner로 지정)
INSERT INTO project_member_relations (project_key, member_key, role, created_at, updated_at)
VALUES (1101, 1, 'OWNER', NOW(), NOW())
ON CONFLICT (project_key, member_key) DO NOTHING;

DO $$
DECLARE
    t_users BIGINT;
    t_products BIGINT;
    t_orders BIGINT;
    t_order_items BIGINT;
    t_vip_levels BIGINT;
    t_vip_benefits BIGINT;
    t_user_vip_history BIGINT;
    t_user_points BIGINT;
    t_addresses BIGINT;
    t_payments BIGINT;

    -- column keys for relations
    c_users_id BIGINT;
    c_products_id BIGINT;
    c_orders_id BIGINT;
    c_orders_user_id BIGINT;
    c_order_items_order_id BIGINT;
    c_order_items_product_id BIGINT;
    c_vip_levels_id BIGINT;
    c_vip_benefits_level_id BIGINT;
    c_user_vip_user_id BIGINT;
    c_user_vip_level_id BIGINT;
    c_user_points_user_id BIGINT;
    c_addresses_user_id BIGINT;
    c_payments_order_id BIGINT;
BEGIN
    -- erd_tables INSERT
    -- 레이아웃: 관계 흐름에 맞게 배치 (테이블 간격 300~350px)
    -- 1행: users(중심) -> orders -> order_items -> products
    -- 2행: addresses, user_points, user_vip_history, payments
    -- 3행: vip_levels -> vip_benefits

    INSERT INTO erd_tables (project_key, logical_name, physical_name, x_position, y_position, color_hex, created_at, updated_at)
    VALUES (1101, '사용자', 'users', 100.00, 100.00, NULL, NOW(), NOW()) RETURNING table_key INTO t_users;

    INSERT INTO erd_tables (project_key, logical_name, physical_name, x_position, y_position, color_hex, created_at, updated_at)
    VALUES (1101, '상품', 'products', 1050.00, 100.00, NULL, NOW(), NOW()) RETURNING table_key INTO t_products;

    INSERT INTO erd_tables (project_key, logical_name, physical_name, x_position, y_position, color_hex, created_at, updated_at)
    VALUES (1101, '주문', 'orders', 450.00, 100.00, NULL, NOW(), NOW()) RETURNING table_key INTO t_orders;

    INSERT INTO erd_tables (project_key, logical_name, physical_name, x_position, y_position, color_hex, created_at, updated_at)
    VALUES (1101, '주문상품', 'order_items', 750.00, 100.00, NULL, NOW(), NOW()) RETURNING table_key INTO t_order_items;

    INSERT INTO erd_tables (project_key, logical_name, physical_name, x_position, y_position, color_hex, created_at, updated_at)
    VALUES (1101, 'VIP등급', 'vip_levels', 100.00, 600.00, NULL, NOW(), NOW()) RETURNING table_key INTO t_vip_levels;

    INSERT INTO erd_tables (project_key, logical_name, physical_name, x_position, y_position, color_hex, created_at, updated_at)
    VALUES (1101, 'VIP혜택', 'vip_benefits', 450.00, 600.00, NULL, NOW(), NOW()) RETURNING table_key INTO t_vip_benefits;

    INSERT INTO erd_tables (project_key, logical_name, physical_name, x_position, y_position, color_hex, created_at, updated_at)
    VALUES (1101, '사용자VIP이력', 'user_vip_history', 275.00, 350.00, NULL, NOW(), NOW()) RETURNING table_key INTO t_user_vip_history;

    INSERT INTO erd_tables (project_key, logical_name, physical_name, x_position, y_position, color_hex, created_at, updated_at)
    VALUES (1101, '사용자포인트', 'user_points', 100.00, 350.00, NULL, NOW(), NOW()) RETURNING table_key INTO t_user_points;

    INSERT INTO erd_tables (project_key, logical_name, physical_name, x_position, y_position, color_hex, created_at, updated_at)
    VALUES (1101, '주소', 'addresses', 450.00, 350.00, NULL, NOW(), NOW()) RETURNING table_key INTO t_addresses;

    INSERT INTO erd_tables (project_key, logical_name, physical_name, x_position, y_position, color_hex, created_at, updated_at)
    VALUES (1101, '결제', 'payments', 750.00, 350.00, NULL, NOW(), NOW()) RETURNING table_key INTO t_payments;

    -- users 테이블 컬럼
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_users, '사용자ID', 'user_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW()) RETURNING column_key INTO c_users_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_users, '사용자명', 'username', 'VARCHAR(100)', false, false, false, true, false, NULL, 'NOT NULL, UNIQUE', 1, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_users, '이메일', 'email', 'VARCHAR(255)', false, false, false, true, false, NULL, 'NOT NULL, UNIQUE', 2, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_users, '전화번호', 'phone', 'VARCHAR(30)', true, false, false, false, false, NULL, 'NULL', 3, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_users, '생성일시', 'created_at', 'TIMESTAMP', false, false, false, false, false, 'now()', 'NOT NULL, DEFAULT now()', 4, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_users, '최근로그인', 'last_login_at', 'TIMESTAMP', true, false, false, false, false, NULL, 'NULL', 5, NOW(), NOW());

    -- products 테이블 컬럼
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_products, '상품ID', 'product_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW()) RETURNING column_key INTO c_products_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_products, 'SKU', 'sku', 'VARCHAR(64)', false, false, false, true, false, NULL, 'NOT NULL, UNIQUE', 1, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_products, '상품명', 'name', 'VARCHAR(255)', false, false, false, false, false, NULL, 'NOT NULL', 2, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_products, '설명', 'description', 'TEXT', true, false, false, false, false, NULL, 'NULL', 3, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_products, '가격', 'price', 'NUMERIC(12,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 4, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_products, '재고수량', 'stock_quantity', 'INTEGER', false, false, false, false, false, '0', 'NOT NULL, DEFAULT 0', 5, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_products, '생성일시', 'created_at', 'TIMESTAMP', false, false, false, false, false, 'now()', 'NOT NULL, DEFAULT now()', 6, NOW(), NOW());

    -- orders 테이블 컬럼
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_orders, '주문ID', 'order_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW()) RETURNING column_key INTO c_orders_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_orders, '사용자ID', 'user_id', 'BIGINT', false, false, true, false, false, NULL, 'NOT NULL, FK to users', 1, NOW(), NOW()) RETURNING column_key INTO c_orders_user_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_orders, '주문상태', 'order_status', 'VARCHAR(30)', false, false, false, false, false, 'PENDING', 'NOT NULL, DEFAULT PENDING', 2, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_orders, '총금액', 'total_amount', 'NUMERIC(12,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 3, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_orders, '주문일시', 'placed_at', 'TIMESTAMP', false, false, false, false, false, 'now()', 'NOT NULL, DEFAULT now()', 4, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_orders, '배송주소ID', 'shipping_address_id', 'BIGINT', true, false, false, false, false, NULL, 'NULL', 5, NOW(), NOW());

    -- order_items 테이블 컬럼
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_order_items, '주문상품ID', 'order_item_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_order_items, '주문ID', 'order_id', 'BIGINT', false, false, true, false, false, NULL, 'NOT NULL, FK to orders', 1, NOW(), NOW()) RETURNING column_key INTO c_order_items_order_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_order_items, '상품ID', 'product_id', 'BIGINT', false, false, true, false, false, NULL, 'NOT NULL, FK to products', 2, NOW(), NOW()) RETURNING column_key INTO c_order_items_product_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_order_items, '수량', 'quantity', 'INTEGER', false, false, false, false, false, '1', 'NOT NULL, DEFAULT 1', 3, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_order_items, '단가', 'unit_price', 'NUMERIC(12,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 4, NOW(), NOW());

    -- vip_levels 테이블 컬럼
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_levels, 'VIP등급ID', 'vip_level_id', 'SMALLSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW()) RETURNING column_key INTO c_vip_levels_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_levels, '등급명', 'name', 'VARCHAR(50)', false, false, false, true, false, NULL, 'NOT NULL, UNIQUE', 1, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_levels, '순위', 'rank', 'SMALLINT', false, false, false, true, false, NULL, 'NOT NULL, UNIQUE', 2, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_levels, '최소소비금액', 'min_spend', 'NUMERIC(12,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 3, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_levels, '최소포인트', 'min_points', 'INTEGER', false, false, false, false, false, '0', 'NOT NULL, DEFAULT 0', 4, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_levels, '할인율', 'discount_rate', 'NUMERIC(5,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 5, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_levels, '무료배송', 'free_shipping', 'BOOLEAN', false, false, false, false, false, 'FALSE', 'NOT NULL, DEFAULT FALSE', 6, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_levels, '우선지원', 'priority_support', 'BOOLEAN', false, false, false, false, false, 'FALSE', 'NOT NULL, DEFAULT FALSE', 7, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_levels, '설명', 'description', 'TEXT', true, false, false, false, false, NULL, 'NULL', 8, NOW(), NOW());

    -- vip_benefits 테이블 컬럼
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_benefits, '혜택ID', 'benefit_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_benefits, 'VIP등급ID', 'vip_level_id', 'SMALLINT', false, false, true, false, false, NULL, 'NOT NULL, FK to vip_levels', 1, NOW(), NOW()) RETURNING column_key INTO c_vip_benefits_level_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_benefits, '혜택유형', 'benefit_type', 'VARCHAR(50)', false, false, false, false, false, NULL, 'NOT NULL', 2, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_benefits, '값', 'value', 'VARCHAR(255)', true, false, false, false, false, NULL, 'NULL', 3, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_vip_benefits, '비고', 'notes', 'TEXT', true, false, false, false, false, NULL, 'NULL', 4, NOW(), NOW());

    -- user_vip_history 테이블 컬럼
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_user_vip_history, '사용자VIP ID', 'user_vip_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_user_vip_history, '사용자ID', 'user_id', 'BIGINT', false, false, true, false, false, NULL, 'NOT NULL, FK to users', 1, NOW(), NOW()) RETURNING column_key INTO c_user_vip_user_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_user_vip_history, 'VIP등급ID', 'vip_level_id', 'SMALLINT', false, false, true, false, false, NULL, 'NOT NULL, FK to vip_levels', 2, NOW(), NOW()) RETURNING column_key INTO c_user_vip_level_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_user_vip_history, '시작일시', 'start_at', 'TIMESTAMP', false, false, false, false, false, 'now()', 'NOT NULL, DEFAULT now()', 3, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_user_vip_history, '종료일시', 'end_at', 'TIMESTAMP', true, false, false, false, false, NULL, 'NULL', 4, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_user_vip_history, '활성여부', 'active', 'BOOLEAN', false, false, false, false, false, 'TRUE', 'NOT NULL, DEFAULT TRUE', 5, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_user_vip_history, '변경시포인트', 'points_at_change', 'INTEGER', false, false, false, false, false, '0', 'NOT NULL, DEFAULT 0', 6, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_user_vip_history, '변경시총소비', 'total_spend_at_change', 'NUMERIC(12,2)', false, false, false, false, false, '0.00', 'NOT NULL, DEFAULT 0.00', 7, NOW(), NOW());

    -- user_points 테이블 컬럼
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_user_points, '사용자ID', 'user_id', 'BIGINT', false, true, true, false, false, NULL, 'PRIMARY KEY, FK to users', 0, NOW(), NOW()) RETURNING column_key INTO c_user_points_user_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_user_points, '포인트잔액', 'points_balance', 'INTEGER', false, false, false, false, false, '0', 'NOT NULL, DEFAULT 0', 1, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_user_points, '수정일시', 'updated_at', 'TIMESTAMP', false, false, false, false, false, 'now()', 'NOT NULL, DEFAULT now()', 2, NOW(), NOW());

    -- addresses 테이블 컬럼
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_addresses, '주소ID', 'address_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_addresses, '사용자ID', 'user_id', 'BIGINT', false, false, true, false, false, NULL, 'NOT NULL, FK to users', 1, NOW(), NOW()) RETURNING column_key INTO c_addresses_user_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_addresses, '수령인명', 'recipient_name', 'VARCHAR(100)', false, false, false, false, false, NULL, 'NOT NULL', 2, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_addresses, '수령인연락처', 'recipient_phone', 'VARCHAR(30)', false, false, false, false, false, NULL, 'NOT NULL', 3, NOW(), NOW());

    -- payments 테이블 컬럼
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_payments, '결제ID', 'payment_id', 'BIGSERIAL', false, true, false, false, true, NULL, 'PRIMARY KEY', 0, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_payments, '주문ID', 'order_id', 'BIGINT', false, false, true, false, false, NULL, 'NOT NULL, FK to orders', 1, NOW(), NOW()) RETURNING column_key INTO c_payments_order_id;
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_payments, '결제수단', 'method', 'VARCHAR(50)', false, false, false, false, false, NULL, 'NOT NULL', 2, NOW(), NOW());
    INSERT INTO erd_columns (table_key, logical_name, physical_name, data_type, is_nullable, is_primary_key, is_foreign_key, is_unique, is_incremental, default_value, comment, column_order, created_at, updated_at)
    VALUES (t_payments, '결제금액', 'amount', 'NUMERIC(12,2)', false, false, false, false, false, NULL, 'NOT NULL', 3, NOW(), NOW());

    -- erd_relations INSERT
    INSERT INTO erd_relations (project_key, from_table_key, from_column_key, to_table_key, to_column_key, relation_type, constraint_name, on_delete_action, on_update_action, created_at, updated_at)
    VALUES (1101, t_orders, c_orders_user_id, t_users, c_users_id, 'OPTIONAL_ONE_TO_MANY', 'fk_orders_user', 'NO_ACTION', 'NO_ACTION', NOW(), NOW());

    INSERT INTO erd_relations (project_key, from_table_key, from_column_key, to_table_key, to_column_key, relation_type, constraint_name, on_delete_action, on_update_action, created_at, updated_at)
    VALUES (1101, t_order_items, c_order_items_order_id, t_orders, c_orders_id, 'OPTIONAL_ONE_TO_MANY', 'fk_order_items_order', 'CASCADE', 'NO_ACTION', NOW(), NOW());

    INSERT INTO erd_relations (project_key, from_table_key, from_column_key, to_table_key, to_column_key, relation_type, constraint_name, on_delete_action, on_update_action, created_at, updated_at)
    VALUES (1101, t_order_items, c_order_items_product_id, t_products, c_products_id, 'OPTIONAL_ONE_TO_MANY', 'fk_order_items_product', 'NO_ACTION', 'NO_ACTION', NOW(), NOW());

    INSERT INTO erd_relations (project_key, from_table_key, from_column_key, to_table_key, to_column_key, relation_type, constraint_name, on_delete_action, on_update_action, created_at, updated_at)
    VALUES (1101, t_user_vip_history, c_user_vip_user_id, t_users, c_users_id, 'OPTIONAL_ONE_TO_MANY', 'fk_user_vip_user', 'CASCADE', 'NO_ACTION', NOW(), NOW());

    INSERT INTO erd_relations (project_key, from_table_key, from_column_key, to_table_key, to_column_key, relation_type, constraint_name, on_delete_action, on_update_action, created_at, updated_at)
    VALUES (1101, t_user_vip_history, c_user_vip_level_id, t_vip_levels, c_vip_levels_id, 'OPTIONAL_ONE_TO_MANY', 'fk_user_vip_vip_level', 'NO_ACTION', 'NO_ACTION', NOW(), NOW());

    INSERT INTO erd_relations (project_key, from_table_key, from_column_key, to_table_key, to_column_key, relation_type, constraint_name, on_delete_action, on_update_action, created_at, updated_at)
    VALUES (1101, t_vip_benefits, c_vip_benefits_level_id, t_vip_levels, c_vip_levels_id, 'OPTIONAL_ONE_TO_MANY', 'fk_vip_benefits_vip_level', 'CASCADE', 'NO_ACTION', NOW(), NOW());

    INSERT INTO erd_relations (project_key, from_table_key, from_column_key, to_table_key, to_column_key, relation_type, constraint_name, on_delete_action, on_update_action, created_at, updated_at)
    VALUES (1101, t_user_points, c_user_points_user_id, t_users, c_users_id, 'OPTIONAL_ONE_TO_ONE', 'fk_user_points_user', 'CASCADE', 'NO_ACTION', NOW(), NOW());

    INSERT INTO erd_relations (project_key, from_table_key, from_column_key, to_table_key, to_column_key, relation_type, constraint_name, on_delete_action, on_update_action, created_at, updated_at)
    VALUES (1101, t_addresses, c_addresses_user_id, t_users, c_users_id, 'OPTIONAL_ONE_TO_MANY', 'fk_addresses_user', 'CASCADE', 'NO_ACTION', NOW(), NOW());

    INSERT INTO erd_relations (project_key, from_table_key, from_column_key, to_table_key, to_column_key, relation_type, constraint_name, on_delete_action, on_update_action, created_at, updated_at)
    VALUES (1101, t_payments, c_payments_order_id, t_orders, c_orders_id, 'OPTIONAL_ONE_TO_MANY', 'fk_payments_order', 'CASCADE', 'NO_ACTION', NOW(), NOW());

END $$;
