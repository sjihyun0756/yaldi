package com.yaldi.domain.version.dto.response;

import io.swagger.v3.oas.annotations.media.Schema;

@Schema(description = "Mock 데이터 생성 응답")
public record MockDataGenerateResponse(

        @Schema(description = "mock 데이터 Key", example = "1")
        Long mockDataKey,

        @Schema(description = "버전 Key", example = "10")
        Long versionKey,

        @Schema(description = "버전 이름", example = "v1.0.0")
        String name,

        @Schema(description = "생성된 SQL 파일명", example = "mock_data_v1_0_0_1704844800000.sql")
        String filePath,

        @Schema(description = "S3 업로드 URL", example = "https://yaldi-bucket.s3.ap-northeast-2.amazonaws.com/mock-data/mock_data_v1_0_0_1704844800000.sql")
        String s3Url,

        @Schema(description = "테이블당 생성된 행 수", example = "100")
        Integer rowCount
) {
}
