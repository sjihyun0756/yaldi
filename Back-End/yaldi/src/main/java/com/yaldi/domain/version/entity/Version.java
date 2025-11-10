package com.yaldi.domain.version.entity;

import com.yaldi.domain.version.DesignVerificationStatus;
import com.yaldi.domain.version.DesignVerificationStatusConverter;
import com.yaldi.global.common.BaseSoftDeleteEntity;
import io.hypersistence.utils.hibernate.type.json.JsonBinaryType;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.SQLRestriction;
import org.hibernate.annotations.Type;

import java.util.Map;

/**
 * Version 엔티티
 */
@Entity
@Table(name = "versions")
@SQLRestriction("deleted_at IS NULL")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Version extends BaseSoftDeleteEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "version_key")
    private Long versionKey;

    @Column(name = "project_key", nullable = false)
    private Long projectKey;

    @Column(name = "name", length = 255, nullable = false)
    @Builder.Default
    private String name = "";

    @Type(JsonBinaryType.class)
    @Column(name = "schema_data", columnDefinition = "jsonb", nullable = false)
    private Map<String, Object> schemaData;

    @Column(name = "description", length = 1000, nullable = false)
    @Builder.Default
    private String description = "";

    @Convert(converter = DesignVerificationStatusConverter.class)
    @Column(name = "design_verification_status", nullable = false, columnDefinition = "design_verification_status_type")
    @Builder.Default
    private DesignVerificationStatus designVerificationStatus = DesignVerificationStatus.QUEUED;

    @Column(name = "is_public", nullable = false)
    @Builder.Default
    private Boolean isPublic = false;

    @Column(name = "vector", columnDefinition = "vector(1536)")
    private String vector;

    // 비즈니스 로직
    public void updateName(String name) {
        this.name = name;
    }

    public void updateDescription(String description) {
        this.description = description;
    }

    public void updateSchemaData(Map<String, Object> schemaData) {
        this.schemaData = schemaData;
    }

    public void updateVerificationStatus(DesignVerificationStatus status) {
        this.designVerificationStatus = status;
    }

    public void makePublic() {
        this.isPublic = true;
    }

    public void makePrivate() {
        this.isPublic = false;
    }
}
