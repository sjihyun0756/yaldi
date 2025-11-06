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

    List<UserTeamRelation> findByTeamKey(Integer teamKey);

    Page<UserTeamRelation> findByTeamKey(Integer teamKey, Pageable pageable);

    Optional<UserTeamRelation> findByUserKeyAndTeamKey(Integer userKey, Integer teamKey);

    boolean existsByUserKeyAndTeamKey(Integer userKey, Integer teamKey);

    //특정 팀의 관계 삭제
    void deleteByTeamKey(Integer teamKey);

    //특정 유저의 모든 팀 관계 삭제
    void deleteByUserKey(Integer userKey);

    long countByTeamKey(Integer teamKey);
}
