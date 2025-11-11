import React, { useMemo, useState } from 'react';
import FilterIcon from '../../assets/icons/filter_icon.svg?react';
import { useNavigate, useParams } from 'react-router-dom';
import Pagination from '../../components/common/Pagination';
import { useDataModelStore } from '../../stores/dataModelStore';
import type { DataModelType } from '../../types/dataModel';

const DataModelListPage: React.FC = () => {
  const navigate = useNavigate();
  const projectKey = useParams().projectKey || 1;
  const dataModels = useDataModelStore((state) => state.dataModels);

  const PAGE_SIZE = 10;

  const [filterCondition, setFilterCondition] = useState<DataModelType | 'all'>(
    'all',
  );
  const [currentPage, setCurrentPage] = useState(1);

  const filteredDataModelList = useMemo(() => {
    if (filterCondition === 'all') {
      return dataModels;
    }
    return dataModels.filter((item) => item.type === filterCondition);
  }, [dataModels, filterCondition]);

  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * PAGE_SIZE;
    const end = start + PAGE_SIZE;
    return filteredDataModelList.slice(start, end);
  }, [filteredDataModelList, currentPage]);

  const totalElements = filteredDataModelList.length;
  const totalPages =
    totalElements === 0 ? 1 : Math.ceil(totalElements / PAGE_SIZE);

  const handleItemClick = (dataModelKey: number) => {
    navigate(`/project/${projectKey}/data-model/${dataModelKey}`);
  };

  return (
    <div className="relative flex flex-col w-10/12  max-w-[1187.5px] justify-self-center justify-center content-center items-center py-4 gap-4 text-my-black">
      {/* 상단 제목 및 필터 */}
      <div className="flex flex-col w-full justify-start gap-[5px]">
        <div className="text-xl font-bold">데이터 모델</div>
        <div className="flex w-full justify-start gap-[5px] items-center">
          <FilterIcon />
          <select
            className="text-sm bg-white border border-my-border rounded-[10px] px-[10px] py-[5px] focus:outline-2"
            name="filterConditionSelect"
            id="filterConditionSelect"
            value={filterCondition}
            onChange={(e) => {
              const value = e.target.value as DataModelType | 'all';
              setFilterCondition(value);
              setCurrentPage(1);
            }}
            disabled={dataModels.length === 0}
          >
            <option value="all">전체</option>
            <option value="entity">Entity</option>
            <option value="responseDto">Response DTO</option>
            <option value="requestDto">Request DTO</option>
          </select>
        </div>
      </div>

      {/* 목록 */}
      <div className="w-full border border-my-border rounded-2xl p-1">
        <table className="w-full border-separate border-spacing-y-0.5 table-fixed">
          <colgroup>
            <col style={{ width: '10%' }} /> {/* 타입 */}
            <col style={{ width: '15%' }} /> {/* 이름 */}
            <col style={{ width: '35%' }} /> {/* 설명 */}
            <col style={{ width: '20%' }} /> {/* 관련 엔티티 */}
            <col style={{ width: '20%' }} /> {/* 생성일 */}
          </colgroup>

          <thead className="text-md fond-semibold ">
            <tr>
              <th
                className="p-3 text-left border-b border-my-border"
                scope="col"
              >
                타입
              </th>
              <th
                className="p-3 text-left border-b border-my-border"
                scope="col"
              >
                이름
              </th>
              <th
                className="p-3 text-left border-b border-my-border"
                scope="col"
              >
                설명
              </th>
              <th
                className="p-3 text-left border-b border-my-border"
                scope="col"
              >
                관련 엔티티
              </th>
              <th
                className="p-3 text-left border-b border-my-border"
                scope="col"
              >
                생성일
              </th>
            </tr>
          </thead>

          <tbody className="text-sm">
            {paginatedList.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-3 text-center">
                  데이터가 없습니다.
                </td>
              </tr>
            ) : (
              paginatedList.map((item) => (
                <tr
                  onClick={() => handleItemClick(item.dataModelKey)}
                  key={item.dataModelKey}
                  className="hover:bg-light-blue cursor-pointer"
                >
                  <td className="p-3 text-left rounded-l-xl truncate">
                    {item.type}
                  </td>
                  <td className="p-3 text-left truncate">{item.name}</td>
                  <td className="p-3 text-left truncate">{item.description}</td>
                  <td className="p-3 text-left truncate">
                    {item.relatedEntities.join(', ')}
                  </td>
                  <td className="p-3 text-left rounded-r-xl truncate">
                    {item.createAt.toLocaleDateString()}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* 페이지네이션 */}
      {totalElements > 0 && totalPages > 1 && (
        <Pagination
          totalPages={totalPages}
          currentPage={currentPage}
          onPageChange={(page: number) => setCurrentPage(page)}
          className="absolute top-[645px]"
        />
      )}
    </div>
  );
};

export default DataModelListPage;
