package com.yaldi.domain.team.repository;

import com.yaldi.domain.team.entity.UserTeamRelation;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserTeamRelationRepository extends JpaRepository<UserTeamRelation, Integer> {

    List<UserTeamRelation> findByUserKey(Integer userKey);

    Page<UserTeamRelation> findByUserKey(Integer userKey, Pageable pageable);

    /**
     * 팀에 속한 사용자 목록 조회
     */
    List<UserTeamRelation> findByTeamKey(Integer teamKey);

    Page<UserTeamRelation> findByTeamKey(Integer teamKey, Pageable pageable);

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
