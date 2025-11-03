from openai import AsyncOpenAI
from config.settings import settings
import logging

logger = logging.getLogger(__name__)


class OpenAIClient:
    """OpenAI API 클라이언트 (SSAFY GMS 사용)"""

    def __init__(self):
        self.client = AsyncOpenAI(
            api_key=settings.GMS_API_KEY,
            base_url=settings.GMS_BASE_URL
        )
        self.model = settings.OPENAI_MODEL
        self.temperature = settings.OPENAI_TEMPERATURE

    async def analyze_sql_error(
        self,
        sql_content: str,
        error_message: str,
        db_type: str
    ) -> dict:
        """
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
        prompt = f"""You are a database expert. Analyze the following SQL error and provide:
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

        try:
            logger.info(f"Calling GMS API - Endpoint: {settings.GMS_BASE_URL}, Model: {self.model}")
            logger.debug(f"SQL Error to analyze: {error_message}")

            response = await self.client.chat.completions.create(
                model=self.model,
                messages=[
                    {"role": "system", "content": "You are a helpful database expert assistant."},
                    {"role": "user", "content": prompt}
                ],
                temperature=settings.ERD_TEMPERATURE,
                max_tokens=settings.ERD_MAX_TOKENS,
                response_format={"type": "json_object"}
            )

            result = response.choices[0].message.content
            logger.info(f"✅ GMS API call successful!")
            logger.info(f"Tokens used - Prompt: {response.usage.prompt_tokens}, Completion: {response.usage.completion_tokens}, Total: {response.usage.total_tokens}")
            logger.debug(f"AI Response: {result}")

            import json
            return json.loads(result)

        except Exception as e:
            logger.error(f"❌ GMS API error: {e}")
            logger.error(f"Error type: {type(e).__name__}")
            raise


# Singleton instance
openai_client = OpenAIClient()
