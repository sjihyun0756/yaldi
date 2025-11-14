package com.yaldi.domain.comment.controller;

import com.yaldi.domain.comment.dto.CommentResponse;
import com.yaldi.domain.comment.dto.CreateCommentWithTableRequest;
import com.yaldi.domain.comment.dto.CreateCommentWithTableResponse;
import com.yaldi.domain.comment.dto.CreateCommentWithoutTableRequest;
import com.yaldi.domain.comment.dto.CreateCommentWithoutTableResponse;
import com.yaldi.domain.comment.service.CommentService;
import com.yaldi.global.response.ApiResponse;
import com.yaldi.infra.security.util.SecurityUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Comment", description = "댓글 API")
@RestController
@RequestMapping("/api/v1/comments")
@RequiredArgsConstructor
public class CommentController {

    private final CommentService commentService;

    @Operation(summary = "프로젝트별 댓글 목록 조회")
    @GetMapping("/{projectKey}")
    public ApiResponse<?> getCommentsByProject(
            @PathVariable Long projectKey
    ) {
        return ApiResponse.onSuccess(commentService.getCommentsByProject(projectKey));
    }

    @Operation(summary = "테이블에 댓글 생성")
    @PostMapping("/table")
    public ApiResponse<?> createCommentWithTable(
            @RequestBody CreateCommentWithTableRequest request
    ) {
        return ApiResponse.onSuccess(
                commentService.createCommentWithTable(
                        SecurityUtil.getCurrentUserKey(),
                        request.teamKey(),
                        request.projectKey(),
                        request.tableKey(),
                        request.content(),
                        request.colorHex()
                )
        );
    }

    @Operation(summary = "테이블 외부에 댓글 생성 (좌표 기반)")
    @PostMapping("/workspace")
    public ApiResponse<?> createCommentWithoutTable(
            @RequestBody CreateCommentWithoutTableRequest request
    ) {
        return ApiResponse.onSuccess(
                commentService.createCommentWithoutTable(
                        SecurityUtil.getCurrentUserKey(), request.teamKey(), request.projectKey(),
                        request.content(),request.colorHex(), request.xPosition(), request.yPosition()
                )
        );
    }

    @Operation(summary = "댓글 삭제")
    @DeleteMapping("/delete/{commentKey}")
    public ApiResponse<?> deleteComment(
            @PathVariable Long commentKey
    ) {
        commentService.deleteComment(SecurityUtil.getCurrentUserKey(), commentKey);
        return ApiResponse.OK;
    }

    @Operation(summary = "댓글 해결 처리")
    @PatchMapping("/{commentKey}/resolve")
    public ApiResponse<?> resolveComment(@PathVariable Long commentKey) {
        commentService.resolveComment(commentKey);
        return ApiResponse.OK;
    }

    @Operation(summary = "댓글 해결 취소")
    @PatchMapping("/{commentKey}/unresolve")
    public ApiResponse<?> unResolveComment(@PathVariable Long commentKey) {
        commentService.unResolveComment(commentKey);
        return ApiResponse.OK;
    }
}
