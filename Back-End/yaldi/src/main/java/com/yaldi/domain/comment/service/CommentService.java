package com.yaldi.domain.comment.service;

import com.yaldi.domain.comment.dto.CommentResponse;
import com.yaldi.domain.comment.dto.CreateCommentWithTableResponse;
import com.yaldi.domain.comment.dto.CreateCommentWithoutTableResponse;
import com.yaldi.domain.comment.entity.Comment;
import com.yaldi.domain.comment.repository.CommentRepository;
import com.yaldi.domain.team.repository.UserTeamRelationRepository;
import com.yaldi.domain.user.repository.UserRepository;
import com.yaldi.global.exception.GeneralException;
import com.yaldi.global.response.status.ErrorStatus;
import java.util.List;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Slf4j
public class CommentService {
    private final CommentRepository commentRepository;
    private final TableRepository tableRepository;
    private final UserRepository userRepository;
    private final UserTeamRelationRepository userTeamRelationRepository;


    public CreateCommentWithTableResponse createCommentWithTable(
            Integer userKey,
            Integer teamKey,
            Long projectKey,
            Long tableKey, String content,
            String colorHex
    ) {
        boolean isBelong = userTeamRelationRepository.existsByUser_UserKeyAndTeam_TeamKey(userKey, teamKey);

        if(!isBelong){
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
                savedComment.getCommentKey(),savedComment.getUserKey(), savedComment.getProjectKey(),
                savedComment.getColorHex(), savedComment.getTableKey());
        return CreateCommentWithTableResponse.from(savedComment);
    }


    public CreateCommentWithoutTableResponse createCommentWithoutTable(
            Integer userKey,
            Integer teamKey,
            Long projectKey,
            String content,
            String colorHex,
            Double xPosition,
            Double yPosition
    ) {
        boolean isBelong = userTeamRelationRepository.existsByUser_UserKeyAndTeam_TeamKey(userKey, teamKey);

        if(!isBelong){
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
        return CreateCommentWithoutTableResponse.from(savedComment);
    }

    @Transactional
    public void deleteComment(Integer userKey ,Long commentKey){
        Comment comment = commentRepository.findById(commentKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.COMMENT_NOT_FOUND));
        if(!comment.getUserKey().equals(userKey)){
            throw new GeneralException(ErrorStatus.COMMENT_FORBIDDEN);
        }
        comment.softDelete();
    }

    @Transactional
    public void resolveComment(Long commentKey) {
        Comment comment = commentRepository.findById(commentKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.COMMENT_NOT_FOUND));
        comment.resolve();
    }

    @Transactional
    public void unResolveComment(Long commentKey) {
        Comment comment = commentRepository.findById(commentKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.COMMENT_NOT_FOUND));
        comment.unresolve();
    }

    @Transactional(readOnly = true)
    public List<CommentResponse> getCommentsByProject(Long projectKey) {
        List<Comment> comments = commentRepository.findAllByProjectKeyAndDeletedAtIsNull(projectKey);

        if (comments.isEmpty()) {
            throw new GeneralException(ErrorStatus.COMMENT_NOT_FOUND);
        }

        return comments.stream()
                .map(CommentResponse::from)
                .collect(Collectors.toList());
    }
}
