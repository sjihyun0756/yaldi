package com.yaldi.domain.comment.service;

import com.yaldi.domain.comment.dto.CreateReplyRequest;
import com.yaldi.domain.comment.dto.CreateReplyResponse;
import com.yaldi.domain.comment.dto.ReplyResponse;
import com.yaldi.domain.comment.entity.Comment;
import com.yaldi.domain.comment.entity.Reply;
import com.yaldi.domain.comment.repository.CommentRepository;
import com.yaldi.domain.comment.repository.ReplyRepository;
import com.yaldi.domain.team.repository.UserTeamRelationRepository;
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
public class ReplyService {

    private final ReplyRepository replyRepository;
    private final CommentRepository commentRepository;
    private final UserTeamRelationRepository userTeamRelationRepository;

    /**
     * 댓글에 대한 대댓글 생성
     */
    public CreateReplyResponse createReply(
            Integer userKey,
            Integer teamKey,
            Long commentKey,
            String content
    ) {
        boolean isBelong = userTeamRelationRepository.existsByUser_UserKeyAndTeam_TeamKey(userKey, teamKey);
        if (!isBelong) {
            throw new GeneralException(ErrorStatus.TEAM_FORBIDDEN);
        }

        Comment parentComment = commentRepository.findById(commentKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.COMMENT_NOT_FOUND));

        Reply reply = Reply.builder()
                .commentKey(parentComment.getCommentKey())
                .userKey(userKey)
                .content(content)
                .build();

        Reply savedReply = replyRepository.save(reply);

        log.info("대댓글 생성:: replyKey={}, commentKey={}, 작성자={}, 내용={}",
                savedReply.getReplyKey(), savedReply.getCommentKey(), savedReply.getUserKey(), savedReply.getContent());

        return CreateReplyResponse.from(savedReply);
    }

    /**
     * 대댓글 삭제 (작성자 본인만 가능)
     */
    @Transactional
    public void deleteReply(Integer userKey, Long replyKey) {
        Reply reply = replyRepository.findById(replyKey)
                .orElseThrow(() -> new GeneralException(ErrorStatus.REPLY_NOT_FOUND));

        if (!reply.getUserKey().equals(userKey)) {
            throw new GeneralException(ErrorStatus.REPLY_FORBIDDEN);
        }

        reply.softDelete();
        log.info("대댓글 삭제:: replyKey={}, 작성자={}", replyKey, userKey);
    }

    @Transactional(readOnly = true)
    public List<ReplyResponse> getRepliesByComment(Long commentKey) {
        List<Reply> replies = replyRepository.findAllByCommentKeyAndDeletedAtIsNull(commentKey);

        if (replies.isEmpty()) {
            throw new GeneralException(ErrorStatus.REPLY_NOT_FOUND);
        }

        return replies.stream()
                .map(ReplyResponse::from)
                .collect(Collectors.toList());
    }
}
