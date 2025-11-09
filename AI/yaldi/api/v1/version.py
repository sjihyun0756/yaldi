from fastapi import APIRouter, HTTPException
from models.requests.version_requests import VersionEmbeddingRequest, SearchEmbeddingRequest
from models.responses.version_responses import VersionEmbeddingResponse, SearchEmbeddingResponse
from core.llm.openai_client import openai_client
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/version", tags=["Version"])


@router.post("/embedding", response_model=VersionEmbeddingResponse)
async def create_version_embedding(request: VersionEmbeddingRequest) -> VersionEmbeddingResponse:
    """
    버전 저장 시 임베딩 생성 API

    Spring에서 버전 생성 시 호출됨:
    1. 프로젝트명 + 설명 + SQL을 조합하여 임베딩 생성
    2. 생성된 벡터를 Spring으로 반환
    3. Spring에서 PostgreSQL vector 컬럼과 Elasticsearch에 저장
    """
    try:
        logger.info(f"버전 임베딩 생성 요청 - 프로젝트: {request.project_name}")

        # 텍스트 조합: 프로젝트명, 프로젝트 설명, 버전명, 버전 설명, SQL
        combined_text = f"프로젝트명: {request.project_name}\n"
        if request.project_description:
            combined_text += f"프로젝트 설명: {request.project_description}\n"
        combined_text += f"버전명: {request.version_name}\n"
        if request.version_description:
            combined_text += f"버전 설명: {request.version_description}\n"
        combined_text += f"SQL:\n{request.sql_content}"

        logger.info(f"Combined text length: {len(combined_text)} characters")

        # 임베딩 생성
        vector = await openai_client.create_embedding(combined_text)

        logger.info(f"버전 임베딩 생성 완료 - Dimension: {len(vector)}")

        return VersionEmbeddingResponse(
            vector=vector,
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
