import type { AiChatRequest, AiChatResponse } from '../types/aiChat';
import { apiController } from './apiController';

/**
 * AI Chat 메시지 전송 API
 * @param data AI Chat 요청 데이터
 * @returns AI 응답 메시지
 */
export const sendAiChatMessage = async (
  data: AiChatRequest,
): Promise<AiChatResponse> => {
  console.log('AI Chat API 호출 데이터:', data);

  try {
    const response = await apiController({
      url: `/api/v1/consultation`,
      method: 'post',
      data,
    });

    console.log('AI Chat 응답 성공:', response.data.result);
    return response.data.result;
  } catch (error) {
    console.error('AI Chat API 호출 실패:', error);
    throw error;
  }
};
