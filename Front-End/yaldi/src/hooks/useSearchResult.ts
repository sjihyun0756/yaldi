import React from "react";
import { fetchSearchResults } from "../apis/searchApi";
// import type { SearchResultResponse } from "../types/search";
import type { Project } from "../types/search";

// - useSearchResults(query: string | null)
// - searchApi 호출
// - loading, error, data 상태 관리
// - 페이지네이션 처리
// - 검색어 변경 시 자동 재검색

export const useSearchResults = (query: string, page: number, size: number) => {

  // const [data, setData] = React.useState<SearchResultResponse | null>(null);
  const [data, setData] = React.useState<Project[] | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const loadResults = async () => {
      try {
        setIsLoading(true);
        setError(null);
        // const results: SearchResultResponse = await fetchSearchResults(query, page - 1, size);
        const results: Project[] = await fetchSearchResults(query, page - 1, size);
        console.log("새 데이터 불러오기 완료");
        setData(results);
      } catch (err) {
        console.log("Err:", err);
        setError("검색 결과를 불러오는 데 실패했습니다.");
      } finally {
        setIsLoading(false);
      }
    };

    if (query && query.trim() !== "") {
      loadResults();
    } else {
      setData(null);
    }
      

  }, [query, page, size]);

  return {
    isLoading,
    data,
    error
  } as const;
};