package com.yaldi.domain.project.repository;

import com.yaldi.domain.project.entity.Project;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProjectRepository extends JpaRepository<Project, Long> {

    /**
     * 팀의 프로젝트 목록 조회
     */
    List<Project> findByTeamKey(Integer teamKey);

    /**
     * 삭제된 프로젝트 포함 전체 조회
     * Dev 환경에서만 사용
     */
    @Query(value = "SELECT * FROM projects", nativeQuery = true)
    List<Project> findAllIncludingDeleted();

    /**
     * 삭제된 프로젝트 포함 ID로 조회
     */
    @Query(value = "SELECT * FROM projects WHERE project_key = :projectKey", nativeQuery = true)
    Optional<Project> findByIdIncludingDeleted(Long projectKey);

    /**
     * 활성 프로젝트 조회 (삭제되지 않은)
     */
    @Query("SELECT p FROM Project p WHERE p.projectKey = :projectKey AND p.deletedAt IS NULL")
    Optional<Project> findActiveProjectById(Long projectKey);

    /**
     * 특정 팀의 활성 프로젝트 수 조회
     */
    @Query("SELECT COUNT(p) FROM Project p WHERE p.teamKey = :teamKey AND p.deletedAt IS NULL")
    long countActiveProjectsByTeamKey(Integer teamKey);
}
