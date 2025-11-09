package com.yaldi.domain.version.entity;

import com.yaldi.global.common.BaseSoftDeleteEntity;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.SQLRestriction;

/**
 * MockData 엔티티
 */
@Entity
@Table(
    name = "mock_data",
    uniqueConstraints = {
        @UniqueConstraint(
            name = "uk_version_mock_name",
            columnNames = {"version_key", "name"}
        )
    }
)
@SQLRestriction("deleted_at IS NULL")
@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MockData extends BaseSoftDeleteEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "mock_data_key")
    private Long mockDataKey;

    @Column(name = "version_key", nullable = false)
    private Long versionKey;

    @Column(name = "name", length = 500, nullable = false)
    @Builder.Default
    private String name = "";

    @Column(name = "file_path", columnDefinition = "TEXT", nullable = false)
    private String filePath;

    @Column(name = "row_counts", nullable = false)
    private Short rowCounts;
}
