package com.yaldi.domain.team.repository;

import com.yaldi.domain.team.entity.UserTeamRelation;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserTeamRelationRepository extends JpaRepository<UserTeamRelation, Integer> {

    /**
     * 사용자가 속한 팀 목록 조회
     */
    List<UserTeamRelation> findByUserKey(Integer userKey);

    /**
     * 팀에 속한 사용자 목록 조회
     */
    List<UserTeamRelation> findByTeamKey(Integer teamKey);

    /**
     * 특정 사용자와 팀의 관계 조회
     */
    Optional<UserTeamRelation> findByUserKeyAndTeamKey(Integer userKey, Integer teamKey);

    /**
     * 특정 사용자와 팀의 관계 존재 여부
     */
    boolean existsByUserKeyAndTeamKey(Integer userKey, Integer teamKey);

    /**
     * 특정 팀의 관계 삭제
     */
    void deleteByTeamKey(Integer teamKey);
}
