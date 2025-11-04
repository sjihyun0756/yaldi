from core.llm.openai_client import openai_client
from config.settings import settings
from typing import Dict, Any
import logging

logger = logging.getLogger(__name__)


class ERDImportAgent:
    """ERD 도메인 import 전용 AI 에이전트"""

    def __init__(self):
        self.llm = openai_client

    async def analyze_sql_error(
        self,
        sql_content: str,
        error_message: str,
        db_type: str
    ) -> Dict[str, Any]:
        """
        build 후,
        SQL 오류를 분석하고 사용자 친화적인 메시지와 수정안 제시

        Args:
            sql_content: 원본 SQL
            error_message: 데이터베이스 오류 메시지
            db_type: 데이터베이스 타입 (postgresql/mysql)

        Returns:
            {
                "user_friendly_message": str,
                "corrected_sql": str,
                "suggestions": [...]
            }
        """
        logger.info(f"Starting SQL error analysis for {db_type}")
        
        prompt = self._build_sql_error_prompt(sql_content, error_message, db_type)
        
        messages = [
            {"role": "system", "content": "You are a helpful database expert assistant."},
            {"role": "user", "content": prompt}
        ]

        result = await self.llm.json_completion(
            messages=messages,
            temperature=settings.ERD_TEMPERATURE,
            max_tokens=settings.ERD_MAX_TOKENS
        )

        logger.info("SQL error analysis completed successfully")
        return result

    def _build_sql_error_prompt(
        self,
        sql_content: str,
        error_message: str,
        db_type: str
    ) -> str:
        """SQL 오류 분석용 프롬프트 생성"""
        return f"""You are a database expert. Analyze the following SQL error and provide:
1. A user-friendly explanation in Korean (max 2 sentences)
2. Corrected SQL that fixes the error
3. Specific suggestions for the fix

Database Type: {db_type}

Original SQL:
```sql
{sql_content}
```

Error Message:
{error_message}

Respond in JSON format:
{{
  "user_friendly_message": "Korean explanation here",
  "corrected_sql": "Fixed SQL here",
  "suggestions": [
    {{
      "type": "rename_column|change_type|add_constraint|remove_duplicate",
      "table": "table_name",
      "original": "original_value",
      "suggested": "suggested_value",
      "reason": "Korean explanation"
    }}
  ]
}}
"""


# Singleton instance
erd_import_agent = ERDImportAgent()
