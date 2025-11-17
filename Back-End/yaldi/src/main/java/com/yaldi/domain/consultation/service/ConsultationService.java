package com.yaldi.domain.consultation.service;

import com.yaldi.domain.consultation.client.ConsultationAiClient;
import com.yaldi.domain.consultation.dto.request.ConsultationAiRequest;
import com.yaldi.domain.consultation.dto.response.ConsultationAiResponse;
import com.yaldi.domain.consultation.dto.response.ConsultationHistoryResponse;
import com.yaldi.domain.consultation.dto.response.ConsultationMessageResponse;
import com.yaldi.domain.consultation.dto.request.SendConsultationRequest;
import com.yaldi.domain.consultation.entity.ConsultationMessage;
import com.yaldi.domain.consultation.entity.ConsultationMessageRole;
import com.yaldi.domain.consultation.repository.ConsultationMessageRepository;
import com.yaldi.domain.project.entity.Project;
import com.yaldi.domain.project.repository.ProjectRepository;
import com.yaldi.domain.project.service.ProjectAccessValidator;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Collections;
import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class ConsultationService {

    private final ConsultationMessageRepository consultationMessageRepository;
    private final ProjectRepository projectRepository;
    private final ProjectAccessValidator projectAccessValidator;
    private final ConsultationAiClient consultationAiClient;

    @Transactional
    public ConsultationMessageResponse sendMessage(Integer userKey, SendConsultationRequest request) {
        Project project = projectRepository.findById(request.projectKey())
                .orElseThrow(() -> new GeneralException(ErrorStatus.PROJECT_NOT_FOUND));

        if (project.getDeletedAt() != null) throw new GeneralException(ErrorStatus.PROJECT_NOT_FOUND);

        projectAccessValidator.validateProjectAccess(request.projectKey(), userKey);

        ConsultationMessage userMessage = ConsultationMessage.builder()
                .projectKey(request.projectKey())
                .role(ConsultationMessageRole.USER)
                .message(request.message())
                .schemaSnapshot(request.schemaData()) // 현재 스키마 스냅샷 저장
                .build();

        consultationMessageRepository.save(userMessage);
        log.info("User message saved: projectKey={}, messageKey={}", request.projectKey(), userMessage.getMessageKey());

        // 최근 대화 히스토리 조회 (AI에게 보낼 컨텍스트)
        List<ConsultationMessage> recentMessages = consultationMessageRepository
                .findTop20ByProjectKeyOrderByCreatedAtDesc(request.projectKey());
        Collections.reverse(recentMessages); // 시간순으로 변경

        // AI 요청 빌드
        ConsultationAiRequest aiRequest = buildAiRequest(request, recentMessages);

        // AI 서비스 호출
        ConsultationAiResponse aiResponse = consultationAiClient.consult(aiRequest);

        // AI 응답 저장
        ConsultationMessage assistantMessage = ConsultationMessage.builder()
                .projectKey(request.projectKey())
                .role(ConsultationMessageRole.ASSISTANT)
                .message(aiResponse.getMessage())
                .schemaModifications(aiResponse.getSchemaModifications())
                .confidence(aiResponse.getConfidence())
                .agentsUsed(aiResponse.getAgentsUsed())
                .warnings(aiResponse.getWarnings())
                .build();

        consultationMessageRepository.save(assistantMessage);
        log.info("Assistant message saved: projectKey={}, messageKey={}", request.projectKey(), assistantMessage.getMessageKey());

        return convertToResponse(assistantMessage);
    }

    @Transactional(readOnly = true)
    public ConsultationHistoryResponse getHistory(Integer userKey, Long projectKey) {
        Project project = projectRepository.findById(projectKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.PROJECT_NOT_FOUND));

        if (project.getDeletedAt() != null) throw new GeneralException(ErrorStatus.PROJECT_NOT_FOUND);

        projectAccessValidator.validateProjectAccess(projectKey, userKey);

        // 대화 내역 조회
        List<ConsultationMessage> messages = consultationMessageRepository
                .findByProjectKeyOrderByCreatedAtAsc(projectKey);

        List<ConsultationMessageResponse> messageResponses = messages.stream()
                .map(this::convertToResponse)
                .collect(Collectors.toList());

        return new ConsultationHistoryResponse(
                projectKey,
                messages.size(),
                messageResponses
        );
    }

    private ConsultationMessageResponse convertToResponse(ConsultationMessage message) {
        return new ConsultationMessageResponse(
                message.getMessageKey(),
                message.getRole(),
                message.getMessage(),
                message.getSchemaModifications(),
                message.getConfidence(),
                message.getAgentsUsed(),
                message.getWarnings(),
                message.getCreatedAt()
        );
    }

    private ConsultationAiRequest buildAiRequest(
            SendConsultationRequest request,
            List<ConsultationMessage> history
    ) {
        // 대화 히스토리를 AI 형식으로 변환
        List<ConsultationAiRequest.ConversationMessage> conversationHistory = history.stream()
                .map(msg -> ConsultationAiRequest.ConversationMessage.builder()
                        .role(msg.getRole() == ConsultationMessageRole.USER ? "user" : "assistant")
                        .content(msg.getMessage())
                        .build())
                .collect(Collectors.toList());

        return ConsultationAiRequest.builder()
                .projectKey(request.projectKey())
                .message(request.message())
                .schemaData(request.schemaData())
                .conversationHistory(conversationHistory)
                .build();
    }
}
