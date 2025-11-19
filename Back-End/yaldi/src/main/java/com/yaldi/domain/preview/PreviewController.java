package com.yaldi.domain.preview;


import com.yaldi.domain.erd.dto.response.ErdResponse;
import com.yaldi.domain.erd.service.ErdService;
import com.yaldi.domain.version.dto.request.CreateVersionRequest;
import com.yaldi.domain.version.dto.response.VersionResponse;
import com.yaldi.global.response.ApiResponse;
import com.yaldi.infra.security.util.SecurityUtil;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.io.ClassPathResource;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.Map;

@Slf4j
@RestController
@RequestMapping("/api/v2")
@RequiredArgsConstructor
public class PreviewController {

    private final ErdService erdService;

    @PostMapping(value = "/erd-generation")
    public void generateErd(HttpServletResponse response) throws IOException {
        ClassPathResource resource = new ClassPathResource("preview/ai_draft_response.txt");
        String content = new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);

        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write(content);
    }

    @PostMapping(value = "/consultation")
    public void sendMessage(@RequestBody Map<String, Object> request, HttpServletResponse response) throws IOException {
        String message = (String) request.get("message");

        String fileName = (message != null && message.toLowerCase().contains("user"))
                ? "preview/consultation-1.txt"
                : "preview/consultation-2.txt";

        ClassPathResource resource = new ClassPathResource(fileName);
        String content = new String(resource.getInputStream().readAllBytes(), StandardCharsets.UTF_8);

        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write(content);
    }

    @Operation(summary = "프로젝트 ERD 조회", description = "프로젝트의 전체 ERD 데이터를 조회합니다.")
    @GetMapping("/projects/{projectKey}")
    public ApiResponse<ErdResponse> getProjectErd(@PathVariable Long projectKey) {

        ErdResponse erd = erdService.getErdByProjectKey(projectKey);
        return ApiResponse.onSuccess(erd);
    }
}
