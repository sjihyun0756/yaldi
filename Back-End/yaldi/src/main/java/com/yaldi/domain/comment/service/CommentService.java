package com.yaldi.domain.comment.service;

import com.yaldi.domain.comment.dto.event.CommentCreatedEvent;
import com.yaldi.domain.comment.dto.event.CommentDeletedEvent;
import com.yaldi.domain.comment.dto.event.CommentResolvedEvent;
import com.yaldi.domain.comment.dto.response.CommentResponse;
import com.yaldi.domain.comment.dto.response.CreateCommentWithTableResponse;
import com.yaldi.domain.comment.dto.response.CreateCommentWithoutTableResponse;
import com.yaldi.domain.comment.entity.Comment;
import com.yaldi.domain.comment.repository.CommentRepository;
import com.yaldi.domain.team.repository.UserTeamRelationRepository;
import com.yaldi.domain.user.entity.User;
import com.yaldi.domain.user.repository.UserRepository;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import com.yaldi.infra.websocket.dto.ErdBroadcastEvent;
import com.yaldi.infra.websocket.service.ErdBroadcastBatchService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class CommentService {

    private final CommentRepository commentRepository;
    private final UserTeamRelationRepository userTeamRelationRepository;
    private final UserRepository userRepository;
    private final ErdBroadcastBatchService erdBroadcastBatchService;

    public CreateCommentWithTableResponse createCommentWithTable(
            Integer userKey,
            Integer teamKey,
            Long projectKey,
            Long tableKey,
            String content,
            String colorHex
    ) {
        boolean isBelong = userTeamRelationRepository.existsByUser_UserKeyAndTeam_TeamKey(userKey, teamKey);
        if (!isBelong) {
            throw new GeneralException(ErrorStatus.TEAM_FORBIDDEN);
        }

        Comment comment = Comment.builder()
                .userKey(userKey)
                .tableKey(tableKey)
                .projectKey(projectKey)
                .content(content)
                .colorHex(colorHex)
                .build();

        Comment savedComment = commentRepository.save(comment);
        log.info("댓글 생성:: 댓글키={}, 작성자={}, 프로젝트 ={}, 색상={}, 테이블키={}",
                savedComment.getCommentKey(), savedComment.getUserKey(), savedComment.getProjectKey(),
                savedComment.getColorHex(), savedComment.getTableKey());

        
        publishCommentCreatedEvent(savedComment);

        return CreateCommentWithTableResponse.from(savedComment);
    }

    public CreateCommentWithoutTableResponse createCommentWithoutTable(
            Integer userKey,
            Integer teamKey,
            Long projectKey,
            String content,
            String colorHex,
            BigDecimal xPosition,
            BigDecimal yPosition
    ) {
        boolean isBelong = userTeamRelationRepository.existsByUser_UserKeyAndTeam_TeamKey(userKey, teamKey);
        if (!isBelong) {
            throw new GeneralException(ErrorStatus.TEAM_FORBIDDEN);
        }

        Comment comment = Comment.builder()
                .userKey(userKey)
                .projectKey(projectKey)
                .content(content)
                .colorHex(colorHex)
                .xPosition(xPosition)
                .yPosition(yPosition)
                .build();

        Comment savedComment = commentRepository.save(comment);
        log.info("댓글 생성:: 댓글키={}, 작성자={}, 색상={}, x좌표={}, y좌표={}",
                savedComment.getCommentKey(), savedComment.getUserKey(), savedComment.getColorHex(),
                savedComment.getXPosition(), savedComment.getYPosition());

        
        publishCommentCreatedEvent(savedComment);

        return CreateCommentWithoutTableResponse.from(savedComment);
    }

    @Transactional
    public void deleteComment(Integer userKey, Long commentKey) {
        Comment comment = commentRepository.findById(commentKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.COMMENT_NOT_FOUND));

        if (!comment.getUserKey().equals(userKey)) {
            throw new GeneralException(ErrorStatus.COMMENT_FORBIDDEN);
        }
        comment.softDelete();
        log.info("댓글 삭제:: commentKey={}, 작성자={}", commentKey, userKey);

        
        publishCommentDeletedEvent(comment);
    }

    @Transactional
    public void resolveComment(Long commentKey) {
        Comment comment = commentRepository.findById(commentKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.COMMENT_NOT_FOUND));
        comment.resolve();
        log.info("댓글 해결:: commentKey={}", commentKey);

        
        publishCommentResolvedEvent(comment, true);
    }

    @Transactional
    public void unResolveComment(Long commentKey) {
        Comment comment = commentRepository.findById(commentKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.COMMENT_NOT_FOUND));
        comment.unresolve();
        log.info("댓글 해결 취소:: commentKey={}", commentKey);

        
        publishCommentResolvedEvent(comment, false);
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> getCommentsByProject(Long projectKey) {
        List<Comment> comments = commentRepository.findAllByProjectKeyAndDeletedAtIsNullAndIsResolvedFalse(projectKey);

        if (comments.isEmpty()) {
            throw new GeneralException(ErrorStatus.COMMENT_NOT_FOUND);
        }

        return comments.stream()
                .map(CommentResponse::from)
                .collect(Collectors.toList());
    }

    private void publishCommentCreatedEvent(Comment comment) {
        User user = userRepository.findById(comment.getUserKey())
                .orElse(null);

        CommentCreatedEvent event = CommentCreatedEvent.builder()
                .commentKey(comment.getCommentKey())
                .projectKey(comment.getProjectKey())
                .tableKey(comment.getTableKey())
                .userKey(comment.getUserKey())
                .userName(user != null ? user.getNickname() : null)
                .content(comment.getContent())
                .colorHex(comment.getColorHex())
                .xPosition(comment.getXPosition())
                .yPosition(comment.getYPosition())
                .isResolved(comment.getIsResolved())
                .build();

        ErdBroadcastEvent broadcastEvent = ErdBroadcastEvent.builder()
                .projectKey(comment.getProjectKey())
                .userKey(comment.getUserKey())
                .event(event)
                .build();

        erdBroadcastBatchService.collectEvent(broadcastEvent);
    }

    private void publishCommentDeletedEvent(Comment comment) {
        CommentDeletedEvent event = CommentDeletedEvent.builder()
                .commentKey(comment.getCommentKey())
                .projectKey(comment.getProjectKey())
                .build();

        ErdBroadcastEvent broadcastEvent = ErdBroadcastEvent.builder()
                .projectKey(comment.getProjectKey())
                .userKey(comment.getUserKey())
                .event(event)
                .build();

        erdBroadcastBatchService.collectEvent(broadcastEvent);
    }

    private void publishCommentResolvedEvent(Comment comment, boolean resolved) {
        CommentResolvedEvent event = CommentResolvedEvent.builder()
                .commentKey(comment.getCommentKey())
                .projectKey(comment.getProjectKey())
                .resolved(resolved)
                .build();

        ErdBroadcastEvent broadcastEvent = ErdBroadcastEvent.builder()
                .projectKey(comment.getProjectKey())
                .userKey(comment.getUserKey())
                .event(event)
                .build();

        erdBroadcastBatchService.collectEvent(broadcastEvent);
    }
}
