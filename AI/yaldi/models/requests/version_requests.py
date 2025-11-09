from pydantic import BaseModel, Field
from typing import Optional


class VersionEmbeddingRequest(BaseModel):
    """버전 저장 시 임베딩 생성 요청"""

    project_name: str = Field(..., alias="projectName", description="프로젝트명")
    project_description: Optional[str] = Field(..., alias="projectDescription", description="프로젝트 설명")
    version_name: str = Field(..., alias="versionName", description="버전명")
    version_description: Optional[str] = Field(..., alias="versionDescription", description="버전 설명")
    sql_content: str = Field(..., alias="sqlContent", description="SQL 내용")

    class Config:
        populate_by_name = True


class SearchEmbeddingRequest(BaseModel):
    """검색 시 쿼리 임베딩 생성 요청"""

    query: str = Field(..., description="검색어")

    class Config:
        populate_by_name = True
