from pydantic import BaseModel, Field
from typing import Optional, Dict, List


class VersionEmbeddingRequest(BaseModel):
    """버전 저장 시 임베딩 생성 요청"""

    version_id: int = Field(..., alias="versionId", description="버전 ID")
    project_id: int = Field(..., alias="projectId", description="프로젝트 ID")

    # 임베딩용 데이터
    project_name: str = Field(..., alias="projectName", description="프로젝트명")
    project_description: Optional[str] = Field(None, alias="projectDescription", description="프로젝트 설명")
    version_name: str = Field(..., alias="versionName", description="버전명")
    version_description: Optional[str] = Field(None, alias="versionDescription", description="버전 설명")
    sql_content: str = Field(..., alias="sqlContent", description="SQL 내용")

    # 가중치 커스터마이징
    weights: Optional[Dict[str, float]] = Field(
        None,
        description="필드별 가중치 (sql, project_name, project_desc, version_name, version_desc)",
        example={
            "sql": 0.5,
            "project_name": 0.25,
            "project_desc": 0.15,
            "version_name": 0.07,
            "version_desc": 0.03
        }
    )

    class Config:
        populate_by_name = True


class SearchEmbeddingRequest(BaseModel):
    """검색 시 쿼리 임베딩 생성 요청"""

    query: str = Field(..., description="검색어")

    class Config:
        populate_by_name = True


class ColumnSchema(BaseModel):
    """컬럼 스키마 정보"""
    name: str = Field(..., description="컬럼명")
    type: str = Field(..., description="데이터 타입 (예: VARCHAR(255), INT, BIGINT, ENUM)")
    constraints: List[str] = Field(default_factory=list, description="제약조건 (예: PRIMARY KEY, NOT NULL, UNIQUE)")
    enum_values: Optional[List[str]] = Field(None, alias="enumValues", description="ENUM 타입일 경우 허용되는 값 목록")

    class Config:
        populate_by_name = True


class TableSchema(BaseModel):
    """테이블 스키마 정보"""
    name: str = Field(..., description="테이블명")
    columns: List[ColumnSchema] = Field(..., description="컬럼 목록")

    class Config:
        populate_by_name = True


class SchemaData(BaseModel):
    """스키마 데이터"""
    tables: List[TableSchema] = Field(..., description="테이블 목록")

    class Config:
        populate_by_name = True


class MockDataCreateRequest(BaseModel):
    """Mock Data 생성 요청"""
    schema_data: SchemaData = Field(..., alias="schemaData", description="스키마 데이터")
    row_count: int = Field(..., alias="rowCount", ge=1, le=100, description="생성할 행 수 (1-100)")

    class Config:
        populate_by_name = True
