import React from "react";
import { useSearchQuery } from "../../hooks/useSearchQuery";
import type { Project, PageInfo, SearchResultResponse } from "../../types/search";
import { fetchSearchResults } from "../../apis/searchApi";
import ProjectCard from "../../components/common/ProjectCard";

const SearchPage: React.FC = () => {

  const PAGE_SIZE = 8;

  const { query } = useSearchQuery();
  // const [currentPage, setCurrentPage] = React.useState<number>(0);
  const [searchResults, setSearchResults] = React.useState<Project[]>([]);
  const [pageInfo, setPagiInfo] = React.useState<PageInfo | null>(null);
  const [isLoading, setIsLoading] = React.useState<boolean>(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    const loadResults = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const results: SearchResultResponse = await fetchSearchResults(query, pageInfo ? pageInfo.currentPage : 0, pageInfo ? pageInfo.size : PAGE_SIZE);
        setSearchResults(prev => prev ? [...prev, ...results.data] : prev);
        setPagiInfo(results.meta);
        console.log("새 데이터 불러오기 완료");
      } catch (err) {
        setError("검색 결과를 불러오는 데 실패했습니다.");
      } finally {
        setIsLoading(false);
      }
    };

    if (query && query.trim() !== "") {
      loadResults();
    } else {
      setSearchResults([]);
    }
  }, [query]);

  React.useEffect(() => {
    const loadResults = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const results: SearchResultResponse = await fetchSearchResults(query, pageInfo ? pageInfo.currentPage : 0, pageInfo ? pageInfo.size : PAGE_SIZE);
        setSearchResults(prev => prev ? [...prev, ...results.data] : prev);
        setPagiInfo(results.meta);
        console.log("새 데이터 불러오기 완료");
      } catch (err) {
        setError("검색 결과를 불러오는 데 실패했습니다.");
      } finally {
        setIsLoading(false);
      }
    };

    if (query && query.trim() !== "") {
      loadResults();
    } else {
      setSearchResults([]);
    }
  }, [pageInfo?.currentPage]);

  return (
    <div className="flex flex-col w-10/12 max-w-[1187.5px] min-w-[300px] justify-self-center justify-center content-center items-center py-4 gap-6 text-my-black font-pretendard">
      <div className="w-full rounded-lg px-2 py-1 text-2xl font-semibold">
        검색 결과: <span className="text-blue">{query}</span>
      </div>
      {isLoading ? (
        <div className="w-full pt-60 flex justify-center items-center">
          {/* 스피너 */}
          <div role="status">
            <svg aria-hidden="true" className="w-8 h-8 text-gray-200 animate-spin dark:text-gray-600 fill-blue-600" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill='#CFCFCF' />
              <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill='#1E50AF' />
            </svg>
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      ) : error ? (
        <div className="w-full pt-60 flex justify-center items-center">{error}</div>
      ) : searchResults.length === 0 ? (
        <div className="w-full pt-60 flex justify-center items-center">검색 결과가 없습니다.</div>
      ) : (
        <div className="flex flex-col w-full justify-center items-center gap-5">
          <div className="w-full flex gap-x-2 gap-y-4 overflow-auto flex-wrap">
            {searchResults.map((result) => (
              <ProjectCard
                key={result.projectKey}
                name={result.name}
                updatedAt={result.updatedAt}
                onCardClick={() => { console.log(`프로젝트 ${result.projectKey} 클릭됨`); }}
                isOwner={result.role === "OWNER"}
                onDeleteClick={() => { console.log(`프로젝트 ${result.projectKey} 삭제 클릭됨`); }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;