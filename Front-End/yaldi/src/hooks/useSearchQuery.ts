import { useSearchParams } from "react-router-dom"; 


// url의 query parameter 'keyword'를 관리하는 custom hook
export const useSearchQuery = () => {
    const [searchQuery, setSearchQuery] = useSearchParams();
    const query = searchQuery.get("keyword") || "";

    const setQuery = (newQuery: string) => {
        if (newQuery) {
            setSearchQuery({ keyword: newQuery }, { replace: true });
        } else {
            searchQuery.delete("keyword");
            setSearchQuery(searchQuery, { replace: true });
        }
    };

    return { query, setQuery } as const;
};