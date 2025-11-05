package com.yaldi.domain.team.repository;

import com.yaldi.domain.team.entity.UserTeamActionType;
import com.yaldi.domain.team.entity.UserTeamHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserTeamHistoryRepository extends JpaRepository<UserTeamHistory, Long> {

    /**
     * 특정 팀의 히스토리 조회
     */
    List<UserTeamHistory> findByTeamKey(Integer teamKey);

    /**
     * 특정 팀의 히스토리를 생성일 기준 내림차순 조회
     */
    List<UserTeamHistory> findByTeamKeyOrderByCreatedAtDesc(Integer teamKey);

    /**
     * 특정 사용자가 행위자인 히스토리 조회
     */
    List<UserTeamHistory> findByActorKey(Long actorKey);

    /**
     * 특정 사용자가 대상인 히스토리 조회
     */
    List<UserTeamHistory> findByTargetKey(Long targetKey);

    /**
     * 특정 액션 타입으로 히스토리 조회
     */
    List<UserTeamHistory> findByActionType(UserTeamActionType actionType);
}
