// import { apiController } from "./apiController";
import type { SearchResultResponse } from "../types/search";

export const fetchSearchResults = async (keyword: string, page?: number, size?: number): Promise<SearchResultResponse> => {
  if (!keyword) {
    return { data: [], meta: { totalElements: 0, currentPage: 0, size: size || 8, hasNext: false } };
  };

  try {
    // const response = await apiController.get(`/search`, {
    //   params: {
    //     keyword,
    //     page,
    //     size
    //   }
    // });

    const response = {
      data: {
        result: {
          data: [
            {
              "projectKey": 1,
              "teamKey": 1,
              "name": "샘플 프로젝트 1",
              "description": "이것은 샘플 프로젝트 1의 설명입니다.",
              "imageUrl": "https://via.placeholder.com/150",
              "createdAt": new Date(),
              "updatedAt": new Date(),
              "isMember": true,
            },
            {
              "projectKey": 2,
              "teamKey": 1,
              "name": "샘플 프로젝트 1",
              "description": "이것은 샘플 프로젝트 1의 설명입니다.",
              "imageUrl": "https://via.placeholder.com/150",
              "createdAt": new Date(),
              "updatedAt": new Date(),
              "isMember": true,
            },
            {
              "projectKey": 3,
              "teamKey": 1,
              "name": "샘플 프로젝트 1",
              "description": "이것은 샘플 프로젝트 1의 설명입니다.",
              "imageUrl": "https://via.placeholder.com/150",
              "createdAt": new Date(),
              "updatedAt": new Date(),
              "isMember": true,
            },
            {
              "projectKey": 4,
              "teamKey": 1,
              "name": "샘플 프로젝트 1",
              "description": "이것은 샘플 프로젝트 1의 설명입니다.",
              "imageUrl": "https://via.placeholder.com/150",
              "createdAt": new Date(),
              "updatedAt": new Date(),
              "isMember": true,
            },
            {
              "projectKey": 5,
              "teamKey": 1,
              "name": "샘플 프로젝트 1",
              "description": "이것은 샘플 프로젝트 1의 설명입니다.",
              "imageUrl": "https://via.placeholder.com/150",
              "createdAt": new Date(),
              "updatedAt": new Date(),
              "isMember": true,
            },
            {
              "projectKey": 6,
              "teamKey": 1,
              "name": "샘플 프로젝트 1",
              "description": "이것은 샘플 프로젝트 1의 설명입니다.",
              "imageUrl": "https://via.placeholder.com/150",
              "createdAt": new Date(),
              "updatedAt": new Date(),
              "isMember": true,
            },
            {
              "projectKey": 7,
              "teamKey": 1,
              "name": "샘플 프로젝트 1",
              "description": "이것은 샘플 프로젝트 1의 설명입니다.",
              "imageUrl": "https://via.placeholder.com/150",
              "createdAt": new Date(),
              "updatedAt": new Date(),
              "isMember": true,
            },
            {
              "projectKey": 8,
              "teamKey": 1,
              "name": "샘플 프로젝트 1",
              "description": "이것은 샘플 프로젝트 1의 설명입니다.",
              "imageUrl": "https://via.placeholder.com/150",
              "createdAt": new Date(),
              "updatedAt": new Date(),
              "isMember": true,
            },
          ],
          meta: {
            "totalElements": 30,
            "currentPage": 0,
            "size": 15,
            "hasNext": true
          }
        }
      }
    }

    return response.data.result;
  } catch (error) {
    console.error("검색 API 호출 실패:", error);
    throw error;
  }
};