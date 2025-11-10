from fastapi import APIRouter, HTTPException
from models.requests.version_requests import VersionEmbeddingRequest, SearchEmbeddingRequest, MockDataCreateRequest
from models.responses.version_responses import VersionEmbeddingResponse, SearchEmbeddingResponse, MockDataCreateResponse
from core.llm.openai_client import openai_client
from services.embedding_service import embedding_service
from services.mock_data_service import mock_data_service
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/version", tags=["Version"])


@router.post("/embedding", response_model=VersionEmbeddingResponse)
async def create_version_embedding(request: VersionEmbeddingRequest) -> VersionEmbeddingResponse:
    """
    버전 저장 시 가중치 기반 임베딩 생성 API

    Spring에서 버전 생성 시 호출됨:
    1. 각 필드(프로젝트명, 설명, 버전명, SQL)를 개별 임베딩
    2. 가중치를 적용하여 합성
    3. 생성된 벡터를 Spring으로 반환
    4. Spring에서 PostgreSQL vector 컬럼과 Elasticsearch에 저장

    가중치 커스터마이징:
    - weights 파라미터로 각 필드의 중요도 조정 가능
    - 기본값: {"sql": 0.5, "project_name": 0.25, "project_desc": 0.15,
                "version_name": 0.07, "version_desc": 0.03}
    """
    try:
        # 필드 데이터 준비
        fields = {
            "project_name": request.project_name,
            "project_desc": request.project_description,
            "version_name": request.version_name,
            "version_desc": request.version_description,
            "sql": request.sql_content
        }

        # 가중치 기반 임베딩 생성
        vector = await embedding_service.create_weighted_embedding(
            fields=fields,
            weights=request.weights
        )

        return VersionEmbeddingResponse(
            version_id=request.version_id,
            project_id=request.project_id,
            version_vector=vector,
            dimension=len(vector)
        )

    except Exception as e:
        logger.error(f"버전 임베딩 생성 중 오류: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/search/embedding", response_model=SearchEmbeddingResponse)
async def create_search_embedding(request: SearchEmbeddingRequest) -> SearchEmbeddingResponse:
    """
    클라이언트 검색 시 쿼리 임베딩 생성 API

    Spring에서 검색 요청 시 호출됨:
    1. 클라이언트 검색어를 임베딩으로 변환
    2. Spring에서 Elasticsearch knn 검색에 사용
    """
    try:
        logger.info(f"검색 쿼리 임베딩 생성 요청 - Query: {request.query}")

        # 임베딩 생성
        query_vector = await openai_client.create_embedding(request.query)

        logger.info(f"검색 쿼리 임베딩 생성 완료 - Dimension: {len(query_vector)}")

        return SearchEmbeddingResponse(
            query_vector=query_vector,
            dimension=len(query_vector)
        )

    except Exception as e:
        logger.error(f"검색 쿼리 임베딩 생성 중 오류: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/mock-data", response_model=MockDataCreateResponse)
async def create_mock_data(request: MockDataCreateRequest) -> MockDataCreateResponse:
    """
    Mock Data 생성 API

    Spring Kafka Consumer에서 호출됨:
    1. 스키마 정보(테이블, 컬럼, 제약조건)와 행 수를 받음
    2. LLM을 사용하여 현실적인 더미 데이터 생성
    3. 제약조건을 준수하는 INSERT 문 생성
    4. Spring에서 SQL 파일로 저장 후 S3 업로드

    제약조건 처리:
    - PRIMARY KEY + AUTO_INCREMENT: INSERT 문에서 컬럼 생략
    - UNIQUE: 중복 없는 값 생성
    - NOT NULL: NULL 아닌 값 생성
    - FOREIGN KEY: 참조 테이블의 기존 값 사용

    데이터 특성:
    - 컬럼명과 타입을 고려한 현실적인 값 생성
    - email, name, age 등 의미 있는 데이터
    """
    try:
        logger.info(f"Mock Data 생성 요청 - 테이블 수: {len(request.schema_data.tables)}, 행 수: {request.row_count}")

        # Mock Data SQL 생성
        sql_statements = await mock_data_service.generate_mock_data(request)

        logger.info(f"Mock Data 생성 완료 - SQL 길이: {len(sql_statements)} bytes")

        return MockDataCreateResponse(sql=sql_statements)

    except Exception as e:
        logger.error(f"Mock Data 생성 중 오류: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=str(e))
