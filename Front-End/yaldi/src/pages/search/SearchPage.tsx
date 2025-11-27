import React from "react";
import { useSearchQuery } from "../../hooks/useSearchQuery";
import { useSearchResults } from "../../hooks/useSearchResult";
import ProjectCard from "../../components/common/ProjectCard";
import MyNavigation from "../../utils/MyNavigation";
import Spinner from "../../components/common/Spinner";


const SearchPage: React.FC = () => {

  const { query } = useSearchQuery();

  const {
    isLoading,
    data,
    error
  } = useSearchResults(query);

  const searchResults = data || [];

  const handleClickProject = (projectKey: number, projectName: string) => {
    MyNavigation.goTo(`/search/${encodeURIComponent(projectKey)}/${encodeURIComponent(projectName)}`);
  };


  return (
    <div className="flex flex-col w-10/12 max-w-[1187.5px] min-w-[300px] justify-self-center justify-center content-center items-center py-4 gap-6 text-my-black font-pretendard">
      <div className="w-full rounded-lg px-2 py-1 text-2xl font-semibold">
        검색 결과: <span className="text-blue">{query}</span>
      </div>
      {isLoading ? (
        <Spinner />
      ) : error ? (
        <div className="w-full pt-60 flex justify-center items-center">{error}</div>
      ) : searchResults.length === 0 ? (
        <div className="w-full pt-60 flex justify-center items-center">검색 결과가 없습니다.</div>
      ) : (
        <div className="flex flex-col w-full justify-center items-center gap-5">
          <div className="w-full flex gap-x-2 gap-y-4 overflow-auto flex-wrap">
            {searchResults.map((item) => (
              <ProjectCard
                key={item.projectKey}
                projectKey={item.projectKey}
                teamKey={0}
                name={item.projectName}
                updatedAt={""}
                imageUrl={item.imageUrl || undefined}
                isOwner={false}
                isMember={false}
                onProjectDeleted={(projectKey) => { console.log(projectKey) }}
                onClick={() => { handleClickProject(item.projectKey, item.projectName) }}
                onSuccessEditProject={() => { console.log("검색 결과 다시 가져올까?") }}
              />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchPage;