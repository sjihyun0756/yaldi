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
    """컬럼 스키마 정보 (Spring Version.schemaData 형식)"""
    columnKey: int = Field(..., alias="columnKey", description="컬럼 키")
    physicalName: str = Field(..., alias="physicalName", description="물리 컬럼명")
    logicalName: str = Field(..., alias="logicalName", description="논리 컬럼명")
    dataType: str = Field(..., alias="dataType", description="데이터 타입 (VARCHAR, INT, ENUM 등)")
    dataDetail: List[str] = Field(default_factory=list, alias="dataDetail", description="데이터 상세 (크기, ENUM 값 등)")
    isPrimaryKey: bool = Field(False, alias="isPrimaryKey", description="Primary Key 여부")
    isNullable: bool = Field(True, alias="isNullable", description="NULL 허용 여부")
    isUnique: bool = Field(False, alias="isUnique", description="UNIQUE 제약조건 여부")
    isForeignKey: bool = Field(False, alias="isForeignKey", description="Foreign Key 여부")
    isIncremental: bool = Field(False, alias="isIncremental", description="AUTO_INCREMENT 여부")
    defaultValue: Optional[str] = Field(None, alias="defaultValue", description="기본값")

    class Config:
        populate_by_name = True


class RelationSchema(BaseModel):
    """관계 스키마 정보"""
    fromTableKey: int = Field(..., alias="fromTableKey", description="FROM 테이블 키")
    toTableKey: int = Field(..., alias="toTableKey", description="TO 테이블 키")
    relationType: str = Field(..., alias="relationType", description="관계 타입 (1:1, 1:N, N:1, N:M)")
    constraintName: Optional[str] = Field(None, alias="constraintName", description="제약조건명")
    onDeleteAction: Optional[str] = Field(None, alias="onDeleteAction", description="ON DELETE 동작")
    onUpdateAction: Optional[str] = Field(None, alias="onUpdateAction", description="ON UPDATE 동작")

    class Config:
        populate_by_name = True


class TableSchema(BaseModel):
    """테이블 스키마 정보 (Spring Version.schemaData 형식)"""
    tableKey: int = Field(..., alias="tableKey", description="테이블 키")
    physicalName: str = Field(..., alias="physicalName", description="물리 테이블명")
    logicalName: str = Field(..., alias="logicalName", description="논리 테이블명")
    columns: List[ColumnSchema] = Field(..., description="컬럼 목록")

    class Config:
        populate_by_name = True


class SchemaData(BaseModel):
    """스키마 데이터 (Spring Version.schemaData 형식)"""
    tables: List[TableSchema] = Field(..., description="테이블 목록")
    relations: Optional[List[RelationSchema]] = Field(default_factory=list, description="관계 목록")

    class Config:
        populate_by_name = True


class MockDataCreateRequest(BaseModel):
    """Mock Data 생성 요청"""
    schema_data: SchemaData = Field(..., alias="schemaData", description="스키마 데이터")
    row_count: int = Field(..., alias="rowCount", ge=1, le=100, description="생성할 행 수 (1-100)")

    class Config:
        populate_by_name = True
