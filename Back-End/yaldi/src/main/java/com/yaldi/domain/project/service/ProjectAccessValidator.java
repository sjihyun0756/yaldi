package com.yaldi.domain.project.service;

import com.yaldi.domain.project.repository.ProjectMemberRelationRepository;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Component;

/**
 * 프로젝트 접근 권한 검증 유틸리티
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class ProjectAccessValidator {

    private final ProjectMemberRelationRepository projectMemberRelationRepository;

    /**
     * 사용자가 프로젝트 멤버인지 검증
     *
     * @param projectKey 프로젝트 ID
     * @param userKey 사용자 ID
     * @throws GeneralException 멤버가 아닌 경우 PROJECT_FORBIDDEN
     */
    public void validateProjectAccess(Long projectKey, Integer userKey) {
        if (!projectMemberRelationRepository.existsByProjectKeyAndMemberKey(projectKey, userKey)) {
            log.warn("Unauthorized project access attempt: projectKey={}, userKey={}", projectKey, userKey);
            throw new GeneralException(ErrorStatus.PROJECT_FORBIDDEN);
        }
    }

    /**
     * 사용자가 프로젝트 멤버인지 확인 (예외 발생 없음)
     *
     * @param projectKey 프로젝트 ID
     * @param userKey 사용자 ID
     * @return 멤버 여부
     */
    public boolean isProjectMember(Long projectKey, Integer userKey) {
        return projectMemberRelationRepository.existsByProjectKeyAndMemberKey(projectKey, userKey);
    }
}
