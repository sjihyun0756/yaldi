import React from "react";
import FilterIcon from "../../assets/icons/filter_icon.svg?react";
import { useNavigate, useParams } from "react-router-dom";
import Pagination from "../../components/common/Pagination";
import type { PaginationInfo } from "../../types/pagination";

interface DataModelItem {
  // 임의로 적은 것.
  dataModelKey: number;
  name: string;
  type: string;
  description: string;
  relatedEntities: string[];
  createAt: Date;
}

const DataModelListPage: React.FC = () => {

  const navigate = useNavigate();
  const projectKey = useParams().projectKey || 1;

  // 10개 더미 데이터
  const dummyDataModelItems: DataModelItem[] = [
    {
      dataModelKey: 101,
      name: 'UserAccount',
      type: 'entity',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      relatedEntities: ['UserSession', 'UserProfile', 'Team'],
      createAt: new Date('2025-05-01T10:00:00Z'),
    },
    {
      dataModelKey: 102,
      name: 'ProjectDiagram',
      type: 'entity',
      description: '캔버스에 배치된 모든 다이어그램 요소의 JSON 구조를 저장합니다.',
      relatedEntities: ['Project', 'DiagramSnapshot', 'UserAccount'],
      createAt: new Date('2025-06-15T15:30:00Z'),
    },
    {
      dataModelKey: 103,
      name: 'NotificationLog',
      type: 'entity',
      description: '사용자에게 전송된 알림 기록 및 상태(읽음 여부)를 기록합니다.',
      relatedEntities: ['UserAccount', 'Project'],
      createAt: new Date('2025-10-20T08:45:00Z'),
    },
    {
      dataModelKey: 101,
      name: 'UserAccount',
      type: 'entity',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      relatedEntities: ['UserSession', 'UserProfile', 'Team'],
      createAt: new Date('2025-05-01T10:00:00Z'),
    },
    {
      dataModelKey: 102,
      name: 'ProjectDiagram',
      type: 'responseDto',
      description: '캔버스에 배치된 모든 다이어그램 요소의 JSON 구조를 저장합니다.',
      relatedEntities: ['Project', 'DiagramSnapshot', 'UserAccount'],
      createAt: new Date('2025-06-15T15:30:00Z'),
    },
    {
      dataModelKey: 103,
      name: 'NotificationLog',
      type: 'requestDto',
      description: '사용자에게 전송된 알림 기록 및 상태(읽음 여부)를 기록합니다.',
      relatedEntities: ['UserAccount', 'Project'],
      createAt: new Date('2025-10-20T08:45:00Z'),
    },
    {
      dataModelKey: 101,
      name: 'UserAccount',
      type: 'responseDto',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      relatedEntities: ['UserSession', 'UserProfile', 'Team'],
      createAt: new Date('2025-05-01T10:00:00Z'),
    },
    {
      dataModelKey: 102,
      name: 'ProjectDiagram',
      type: 'responseDto',
      description: '캔버스에 배치된 모든 다이어그램 요소의 JSON 구조를 저장합니다.',
      relatedEntities: ['Project', 'DiagramSnapshot', 'UserAccount'],
      createAt: new Date('2025-06-15T15:30:00Z'),
    },
    {
      dataModelKey: 103,
      name: 'NotificationLog',
      type: 'responseDto',
      description: '사용자에게 전송된 알림 기록 및 상태(읽음 여부)를 기록합니다.',
      relatedEntities: ['UserAccount', 'Project'],
      createAt: new Date('2025-10-20T08:45:00Z'),
    },
    {
      dataModelKey: 101,
      name: 'UserAccount',
      type: 'responseDto',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      relatedEntities: ['UserSession', 'UserProfile', 'Team'],
      createAt: new Date('2025-05-01T10:00:00Z'),
    },
  ];
  const dymmyPaginationInfo: PaginationInfo = {
    currentPage: 1,
    size: 10,
    totalElements: 3,
    hasNext: true,
  };

  React.useEffect(() => {
    setDataModelList(dummyDataModelItems);
    setPagiInfo(dymmyPaginationInfo);
  }, []);

  const [dataModelList, setDataModelList] = React.useState<DataModelItem[]>([]);
  const [filterCondition, setFilterCondition] = React.useState<string>("all");
  const [pageInfo, setPagiInfo] = React.useState<PaginationInfo>({
    currentPage: 1,
    size: 10,
    totalElements: 0,
    hasNext: false,
  });

  React.useEffect(() => {
    // filterCondition 또는 pageInfo 변경 시 목록 다시 요청
    // setDataModelList(필터링된_목록);
    //setPagiInfo(업데이트된_페이지정보);
  }, [filterCondition, pageInfo]);

  const handleItemClick = (dataModelKey: number) => {
    navigate(`/project/${projectKey}/data-model/${dataModelKey}`);
  }

  return (
    <div className="relative flex flex-col w-10/12  max-w-[1187.5px] justify-self-center justify-center content-center items-center py-4 gap-4 text-my-black">

      {/* 상단 제목 및 필터 */}
      <div className="flex flex-col w-full justify-start gap-[5px]">
        <div className="text-xl font-bold">
          데이터 모델
        </div>
        <div className="flex w-full justify-start gap-[5px] items-center">
          <FilterIcon />
          <select
            className="text-sm bg-white border border-my-border rounded-[10px] px-[10px] py-[5px] focus:outline-2"
            name="filterConditionSelect" id="filterConditionSelect"
            onChange={(e) => setFilterCondition(e.target.value)}
            disabled={dataModelList.length === 0}
          >
            {/* value 값은 임의로 적음. */}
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
            <col style={{ width: '10%' }} />  {/* 타입 */}
            <col style={{ width: '15%' }} />  {/* 이름 */}
            <col style={{ width: '35%' }} />  {/* 설명 */}
            <col style={{ width: '20%' }} />  {/* 관련 엔티티 */}
            <col style={{ width: '20%' }} />  {/* 생성일 */}
          </colgroup>


          <thead className="text-md fond-semibold ">
            <tr>
              <th className="p-3 text-left border-b border-my-border" scope="col">타입</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">이름</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">설명</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">관련 엔티티</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">생성일</th>
            </tr>
          </thead>

          <tbody className="text-sm">
            {dataModelList.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-3 text-center">데이터가 없습니다.</td>
              </tr>
            ) : (
              dataModelList.map((item) => (
                <tr onClick={() => handleItemClick(item.dataModelKey)} key={item.dataModelKey} className="hover:bg-light-blue cursor-pointer">
                  <td className="p-3 text-left rounded-l-xl truncate">{item.type}</td>
                  <td className="p-3 text-left truncate">{item.name}</td>
                  <td className="p-3 text-left truncate">{item.description}</td>
                  <td className="p-3 text-left truncate">{item.relatedEntities.join(", ")}</td>
                  <td className="p-3 text-left rounded-r-xl truncate">{item.createAt.toLocaleDateString()}</td>
                </tr>
              )
              ))}
          </tbody>
        </table>
      </div>

      {/* 페이지네이션 */}
      {(pageInfo && pageInfo.totalElements > 0) && <Pagination totalPages={Math.ceil(pageInfo.totalElements / pageInfo.size)} currentPage={pageInfo.currentPage} onPageChange={(page: number) => setPagiInfo(prev => ({ ...(prev as PaginationInfo), currentPage: page }))} className="absolute top-[645px]" />}

    </div>
  );
};

export default DataModelListPage;