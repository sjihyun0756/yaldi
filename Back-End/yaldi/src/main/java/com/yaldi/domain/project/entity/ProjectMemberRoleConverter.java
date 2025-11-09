package com.yaldi.domain.project.entity;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;

/**
 * PostgreSQL ENUM 타입(project_member_role_type)과 Java Enum(ProjectMemberRole)을 매핑하는 Converter
 *
 * <p>JPA는 PostgreSQL ENUM 타입을 직접 지원하지 않으므로,
 * String으로 변환하여 처리합니다.</p>
 *
 * <p>PostgreSQL ENUM 타입 정의 (00_init.sql):
 * CREATE TYPE project_member_role_type AS ENUM ('OWNER', 'EDITOR', 'ADMIN');</p>
 *
 * <p>테이블 정의 (01_ddl.sql):
 * role project_member_role_type NOT NULL</p>
 */
@Converter(autoApply = true)
public class ProjectMemberRoleConverter implements AttributeConverter<ProjectMemberRole, String> {

    @Override
    public String convertToDatabaseColumn(ProjectMemberRole role) {
        if (role == null) {
            return null;
        }
        return role.getValue();
    }

    @Override
    public ProjectMemberRole convertToEntityAttribute(String dbData) {
        if (dbData == null || dbData.isEmpty()) {
            return null;
        }

        for (ProjectMemberRole role : ProjectMemberRole.values()) {
            if (role.getValue().equals(dbData)) {
                return role;
            }
        }

        throw new IllegalArgumentException("Unknown project_member_role_type value: " + dbData);
    }
}
