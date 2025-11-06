package com.yaldi.domain.team.repository;

import com.yaldi.domain.team.entity.Team;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface TeamRepository extends JpaRepository<Team, Integer> {

    /**
     * 소유자로 활성 팀 목록 조회 (삭제되지 않은)
     */
    @Query("SELECT t FROM Team t WHERE t.ownedBy = :ownedBy AND t.deletedAt IS NULL")
    List<Team> findByOwnedBy(Integer ownedBy);

    /**
     * 여러 ID로 활성 팀 목록 조회 (삭제되지 않은)
     */
    @Query("SELECT t FROM Team t WHERE t.teamKey IN :teamKeys AND t.deletedAt IS NULL")
    List<Team> findActiveTeamsByIds(List<Integer> teamKeys);

    /**
     * 삭제된 팀 포함 전체 조회
     * Dev 환경에서만 사용
     */
    @Query(value = "SELECT * FROM teams", nativeQuery = true)
    List<Team> findAllIncludingDeleted();

    /**
     * 삭제된 팀 포함 ID로 조회
     */
    @Query(value = "SELECT * FROM teams WHERE team_key = :teamKey", nativeQuery = true)
    Optional<Team> findByIdIncludingDeleted(Integer teamKey);

    /**
     * 활성 팀 조회 (삭제되지 않은)
     */
    @Query("SELECT t FROM Team t WHERE t.teamKey = :teamKey AND t.deletedAt IS NULL")
    Optional<Team> findActiveTeamById(Integer teamKey);


    @Query("SELECT t FROM Team t WHERE t.name = :name AND t.deletedAt IS NULL")
    Optional<Team> findByName(String name);

    @Query("SELECT CASE WHEN COUNT(t) > 0 THEN true ELSE false END FROM Team t WHERE t.name = :name AND t.deletedAt IS NULL")
    boolean existsByName(String name);
}
