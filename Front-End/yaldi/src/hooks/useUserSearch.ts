// hooks/useUserSearch.ts

import { useState, useCallback } from 'react';
// import { apiController } from '../apis/apiController.ts';

export interface SearchedUser {
  userKey: number;
  nickname: string;
  email: string;
  status: string;
}

interface UseUserSearchReturn {
  searchResults: SearchedUser[];
  isSearching: boolean;
  searchError: string | null;
  searchUsers: (keyword: string) => Promise<void>;
  clearSearch: () => void;
}

export const useUserSearch = (): UseUserSearchReturn => {
  const [searchResults, setSearchResults] = useState<SearchedUser[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);

  const searchUsers = useCallback(async (keyword: string) => {
    const trimmedKeyword = keyword.trim();

    // 빈 검색어면 결과 클리어
    if (trimmedKeyword.length === 0) {
      setSearchResults([]);
      setSearchError(null);
      return;
    }

    // 최소 2글자 이상
    if (trimmedKeyword.length < 2) {
      setSearchError('최소 2글자 이상 입력해주세요.');
      return;
    }

    setIsSearching(true);
    setSearchError(null);

    try {
      console.log('🔍 [useUserSearch] Searching users:', trimmedKeyword);

      // 🎯 더미 데이터 (실제로는 API 호출)
      await new Promise(resolve => setTimeout(resolve, 500));

      // 더미: 검색 결과
      const dummyResults: SearchedUser[] = [
        {
            "userKey": 233,
            "nickname": "이서연",
            "email": "leesy@kakao.com",
            "status": "ALREADY_MEMBER"
        },
        {
            "userKey": 311,
            "nickname": "박민수",
            "email": "parkms@gmail.com",
            "status": "INVITABLE"
        },
        {
            "userKey": 337,
            "nickname": "한수진",
            "email": "hansu@naver.com",
            "status": "INVITABLE"
        },
        {
            "userKey": 811,
            "nickname": "오준석",
            "email": "ohjs@gmail.com",
            "status": "INVITABLE"
        },
        {
            "userKey": 933,
            "nickname": "테스트",
            "email": "test@naver.com",
            "status": "INVITABLE"
        },
        {
            "userKey": 1111,
            "nickname": "지효니",
            "email": "sjihyun0756@gmail.com",
            "status": "ALREADY_MEMBER"
        }
    ];

      // 실제 API 호출 시:
      // const response = await apiController.get<SearchedUser[]>(
      //   `/users/search?keyword=${encodeURIComponent(trimmedKeyword)}`
      // );
      // setSearchResults(response.data);

      setSearchResults(dummyResults);
      console.log('✅ [useUserSearch] Search completed:', dummyResults);

    } catch (err) {
      const error = err as Error;
      console.error('❌ [useUserSearch] Search failed:', error);
      setSearchError('사용자 검색에 실패했습니다.');
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  }, []);

  const clearSearch = useCallback(() => {
    setSearchResults([]);
    setSearchError(null);
  }, []);

  return {
    searchResults,
    isSearching,
    searchError,
    searchUsers,
    clearSearch,
  };
};