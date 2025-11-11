import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import Pagination from "../../components/common/Pagination";
import type { PaginationInfo } from "../../types/pagination";
import ToggleButton from "../../components/common/ToggleButton";

interface VersionItem {
  // 임의로 적은 것.
  versionKey: number;
  versionName: string;
  description: string;
  createAt: Date;
  status: string;
  isPublic: boolean;
}

const VersionListPage: React.FC = () => {

  const navigate = useNavigate();
  const projectKey = useParams().projectKey || 0;

  // 더미 데이터
  const dummyVersionItems: VersionItem[] = [
    {
      versionKey: 101,
      versionName: 'UserAccount UserAccount UserAccount UserAccount',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다. 사용자 인증 및 기본 프로필 정보를 저장합니다.사용자 인증 및 기본 프로필 정보를 저장합니다.',
      createAt: new Date('2025-05-01T10:00:00Z'),
      status: 'success',
      isPublic: true,
    },
    {
      versionKey: 102,
      versionName: 'UserAccount',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      createAt: new Date('2025-05-01T10:00:00Z'),
      status: 'success',
      isPublic: true,
    },
    {
      versionKey: 103,
      versionName: 'UserAccount',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      createAt: new Date('2025-05-01T10:00:00Z'),
      status: 'success',
      isPublic: true,
    },
    {
      versionKey: 104,
      versionName: 'UserAccount',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      createAt: new Date('2025-05-01T10:00:00Z'),
      status: 'success',
      isPublic: true,
    },
    {
      versionKey: 105,
      versionName: 'UserAccount',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      createAt: new Date('2025-05-01T10:00:00Z'),
      status: 'success',
      isPublic: true,
    },
    {
      versionKey: 106,
      versionName: 'UserAccount',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      createAt: new Date('2025-05-01T10:00:00Z'),
      status: 'success',
      isPublic: true,
    },
    {
      versionKey: 107,
      versionName: 'UserAccount',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      createAt: new Date('2025-05-01T10:00:00Z'),
      status: 'success',
      isPublic: true,
    },
    {
      versionKey: 108,
      versionName: 'UserAccount',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      createAt: new Date('2025-05-01T10:00:00Z'),
      status: 'success',
      isPublic: true,
    },
    {
      versionKey: 109,
      versionName: 'UserAccount',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      createAt: new Date('2025-05-01T10:00:00Z'),
      status: 'success',
      isPublic: true,
    },
    {
      versionKey: 110,
      versionName: 'UserAccount',
      description: '사용자 인증 및 기본 프로필 정보를 저장합니다.',
      createAt: new Date('2025-05-01T10:00:00Z'),
      status: 'success',
      isPublic: true,
    },
  ];
  const dymmyPaginationInfo: PaginationInfo = {
    currentPage: 1,
    size: 10,
    totalElements: 1,
    hasNext: false,
  };

  React.useEffect(() => {
    setVersionList(dummyVersionItems);
    setPagiInfo(dymmyPaginationInfo);
  }, []);

  const [versionList, setVersionList] = React.useState<VersionItem[]>([]);
  const [pageInfo, setPagiInfo] = React.useState<PaginationInfo>({
    currentPage: 1,
    size: 10,
    totalElements: 0,
    hasNext: false,
  });


  const handleItemClick = (versionKey: number) => {
    navigate(`/project/${projectKey}/version/${versionKey}`);
  }

  const handleToggle = (versionKey: number) => {
    // isPublic 바꾸는 요청(versionKey, !versionList.versionKey.isPublic)
    setVersionList(prevList =>
      prevList.map(item => {
        // 2. versionKey가 일치하는 아이템을 찾습니다.
        if (item.versionKey === versionKey) {
          // 3. 일치하면 해당 아이템의 isPublic만 토글합니다 (불변성 유지)
          return {
            ...item,
            isPublic: !item.isPublic, // 현재 값의 반대로 설정
            updatedAt: new Date()
          };
        }
        // 4. 일치하지 않으면 원본 아이템 그대로 반환
        return item;
      })
    );
  }


  return (
    <div className="relative flex flex-col w-10/12  max-w-[1187.5px] justify-self-center justify-center content-center items-center py-4 gap-4 text-my-black">

      {/* 상단 제목 및 필터 */}
      <div className="flex flex-col w-full justify-start gap-[5px]">
        <div className="text-xl font-bold">
          버전
        </div>
      </div>

      {/* 목록 */}
      <div className="w-full border border-my-border rounded-2xl p-1">
        <table className="w-full border-separate border-spacing-y-0.5 table-fixed">
          <colgroup>
            <col style={{ width: '10%' }} />  {/* 상태 */}
            <col style={{ width: '20%' }} />  {/* 버전명 */}
            <col style={{ width: '45%' }} />  {/* 설명 */}
            <col style={{ width: '15%' }} />  {/* 생성일 */}
            <col style={{ width: '10%' }} />  {/* 공개여부 */}
          </colgroup>
          <thead className="text-md fond-semibold ">
            <tr>
              <th className="p-3 text-left border-b border-my-border" scope="col">상태</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">버전명</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">설명</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">생성일</th>
              <th className="p-3 text-left border-b border-my-border" scope="col">공개여부</th>
            </tr>
          </thead>

          <tbody className="text-sm">
            {versionList.length === 0 ? (
              <tr>
                <td colSpan={5} className="p-3 text-center">데이터가 없습니다.</td>
              </tr>
            ) : (
              versionList.map((item) => (
                <tr key={item.versionKey} className="h-[44px] overflow-hidden hover:bg-light-blue">
                  <td className="p-2 text-left rounded-l-xl">
                    <div className="hover:underline hover:cursor-pointer truncate" onClick={() => handleItemClick(item.versionKey)} >
                      {item.status}
                    </div>
                  </td>
                  <td className="p-2 text-left">
                    <div className="hover:underline hover:cursor-pointer truncate" onClick={() => handleItemClick(item.versionKey)} >
                      {item.versionName}
                    </div>
                  </td>
                  <td className="p-2 text-left">
                    <div className="hover:underline hover:cursor-pointer truncate" onClick={() => handleItemClick(item.versionKey)} >
                      {item.description}
                    </div>
                  </td>
                  <td className="p-2 text-left">
                    <div className="hover:underline hover:cursor-pointer truncate" onClick={() => handleItemClick(item.versionKey)} >
                      {item.createAt.toLocaleDateString()}
                    </div>
                  </td>
                  <td className="p-2 text-left rounded-r-xl h-full items-center">
                    <div className="flex w-full h-full items-center justify-start">
                      <ToggleButton isOn={item.isPublic} onToggle={() => { handleToggle(item.versionKey); }} className="h-[30px]" />
                    </div>

                  </td>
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

export default VersionListPage;